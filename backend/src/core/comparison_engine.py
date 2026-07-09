from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from src.models.evaluation import ToolRun, NormalizedResult, NormalizedSample, Manifest
from src.core.errors import LabLexException

def is_lower_better(metric_name: str) -> bool:
    """
    Heuristic to determine if a lower value is better for a given metric.
    """
    lower_better_keywords = ["latency", "cost", "error", "time", "ms", "duration", "loss"]
    name_lower = metric_name.lower()
    return any(kw in name_lower for kw in lower_better_keywords)

def is_pass(val: Any) -> bool:
    """
    Helper to determine if a value represents a 'pass' in pass_fail metrics.
    Supports booleans, numbers (>0 is pass), and common truthy strings.
    """
    if isinstance(val, bool):
        return val
    if isinstance(val, (int, float)):
        return val > 0
    if isinstance(val, str):
        v_lower = val.strip().lower()
        return v_lower in ("pass", "true", "yes", "1", "1.0")
    return False

def get_metric_metadata_from_runs(run_a: ToolRun, run_b: ToolRun, db: Session) -> Dict[str, Any]:
    """
    Extracts the metric direction configuration dictionary.
    Primary source: locked RunSpec snapshots.
    Live DB fallback: allowed only for legacy/test data (e.g. where snapshots/benchmark components are missing).
    """
    metrics_meta = {}

    def extract_from_run(run: ToolRun) -> Optional[Dict[str, Any]]:
        # 1. Primary: read from locked snapshots
        if run.runspec and run.runspec.snapshots:
            bench_snap = run.runspec.snapshots.get("benchmark")
            if bench_snap and isinstance(bench_snap, dict) and "metrics" in bench_snap:
                return bench_snap["metrics"]
        
        # 2. Legacy/Test Fallback: query database if components has benchmark but snapshots is empty/missing
        if run.runspec and run.runspec.components:
            benchmark_ref = run.runspec.components.get("benchmark")
            if benchmark_ref:
                m = db.query(Manifest).filter(
                    Manifest.tenant_id == run.tenant_id,
                    Manifest.kind == "benchmark",
                    (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
                ).first()
                if m and m.content and "metrics" in m.content:
                    return m.content["metrics"]
        return None

    meta_a = extract_from_run(run_a)
    if meta_a:
        metrics_meta.update(meta_a)
    meta_b = extract_from_run(run_b)
    if meta_b:
        metrics_meta.update(meta_b)

    return metrics_meta

def compare_single_metric(
    mkey: str,
    val_a: Any,
    val_b: Any,
    metrics_meta: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Compares two metric values based on metadata.
    Returns a dict with val_a, val_b, delta, and winner.
    """
    metric_cfg = metrics_meta.get(mkey)
    direction = metric_cfg.get("direction") if metric_cfg else None

    # 1. Handle pass_fail direction
    if direction == "pass_fail":
        pass_a = is_pass(val_a)
        pass_b = is_pass(val_b)
        
        if pass_a == pass_b:
            winner = "draw"
        elif pass_b and not pass_a:
            winner = "run_b"
        else:
            winner = "run_a"
            
        val_a_num = 1.0 if pass_a else 0.0
        val_b_num = 1.0 if pass_b else 0.0
        delta = val_b_num - val_a_num
        
        return {
            "val_a": val_a,
            "val_b": val_b,
            "delta": delta,
            "winner": winner
        }

    # 2. Handle numeric directions (higher_is_better, lower_is_better, target_value) or unknown numeric
    try:
        val_a_f = float(val_a)
        val_b_f = float(val_b)
        delta = val_b_f - val_a_f

        if direction == "higher_is_better":
            if delta == 0:
                winner = "draw"
            elif delta > 0:
                winner = "run_b"
            else:
                winner = "run_a"
        elif direction == "lower_is_better":
            if delta == 0:
                winner = "draw"
            elif delta < 0:
                winner = "run_b"
            else:
                winner = "run_a"
        elif direction == "target_value":
            target = metric_cfg.get("target_value") if metric_cfg else None
            if target is not None:
                try:
                    target_f = float(target)
                    dist_a = abs(val_a_f - target_f)
                    dist_b = abs(val_b_f - target_f)
                    if dist_a == dist_b:
                        winner = "draw"
                    elif dist_b < dist_a:
                        winner = "run_b"
                    else:
                        winner = "run_a"
                except ValueError:
                    winner = "inconclusive"
            else:
                winner = "inconclusive"
        else:
            # Unknown direction (direction is None or unrecognized)
            winner = "inconclusive"

        return {
            "val_a": val_a_f,
            "val_b": val_b_f,
            "delta": round(delta, 4),
            "winner": winner
        }
    except (ValueError, TypeError):
        # Non-numeric comparison that is not pass_fail
        return {
            "val_a": val_a,
            "val_b": val_b,
            "delta": None,
            "winner": "inconclusive" if direction else "incomparable"
        }

def calculate_comparison(run_id_a: str, run_id_b: str, db: Session) -> Dict[str, Any]:
    """
    Compares two ToolRuns side by side:
    - Matches samples by sample_id
    - Calculates delta (B - A) for each metric
    - Highlights winners per metric (both sample-level and overall)
    """
    # Fetch runs
    run_a = db.query(ToolRun).filter(ToolRun.id == run_id_a).first()
    run_b = db.query(ToolRun).filter(ToolRun.id == run_id_b).first()

    if not run_a or not run_b:
        raise LabLexException(
            code="NOT_FOUND",
            message="One or both runs to compare could not be found.",
            status_code=404
        )

    if run_a.status != "completed" or run_b.status != "completed":
        raise LabLexException(
            code="INVALID_STATE",
            message="Runs must be fully completed before performing a comparison.",
            status_code=400
        )

    norm_a: Optional[NormalizedResult] = run_a.normalized_results[0] if run_a.normalized_results else None
    norm_b: Optional[NormalizedResult] = run_b.normalized_results[0] if run_b.normalized_results else None

    if not norm_a or not norm_b:
        raise LabLexException(
            code="INVALID_STATE",
            message="Missing normalized results for one or both runs.",
            status_code=400
        )

    # Index samples by sample_id
    samples_a: Dict[str, NormalizedSample] = {s.sample_id: s for s in norm_a.samples}
    samples_b: Dict[str, NormalizedSample] = {s.sample_id: s for s in norm_b.samples}

    all_sample_ids = sorted(list(set(samples_a.keys()) | set(samples_b.keys())))

    compared_samples: List[Dict[str, Any]] = []

    # Keep track of aggregated deltas
    metrics_summary_a = norm_a.metrics_summary or {}
    metrics_summary_b = norm_b.metrics_summary or {}
    
    # Resolve metric metadata
    metrics_meta = get_metric_metadata_from_runs(run_a, run_b, db)

    # Calculate sample-level comparison
    for sid in all_sample_ids:
        sa = samples_a.get(sid)
        sb = samples_b.get(sid)

        sample_comparison = {
            "sample_id": sid,
            "run_a": {
                "status": sa.status if sa else "missing",
                "output_text": sa.output_text if sa else None,
                "latency_ms": sa.latency_ms if sa else None,
                "metrics": sa.metrics if sa else {}
            },
            "run_b": {
                "status": sb.status if sb else "missing",
                "output_text": sb.output_text if sb else None,
                "latency_ms": sb.latency_ms if sb else None,
                "metrics": sb.metrics if sb else {}
            },
            "metrics_comparison": {}
        }

        # Compare metrics
        metrics_a = sa.metrics if sa else {}
        metrics_b = sb.metrics if sb else {}
        all_metrics_keys = set(metrics_a.keys()) | set(metrics_b.keys())

        # Include latency_ms as a standard metric if available
        if (sa and sa.latency_ms is not None) or (sb and sb.latency_ms is not None):
            metrics_a = {**metrics_a, "latency_ms": sa.latency_ms} if sa else metrics_a
            metrics_b = {**metrics_b, "latency_ms": sb.latency_ms} if sb else metrics_b
            all_metrics_keys.add("latency_ms")

        for mkey in all_metrics_keys:
            val_a = metrics_a.get(mkey)
            val_b = metrics_b.get(mkey)

            if val_a is not None and val_b is not None:
                comp_res = compare_single_metric(mkey, val_a, val_b, metrics_meta)
                sample_comparison["metrics_comparison"][mkey] = comp_res

        compared_samples.append(sample_comparison)

    # Calculate run-level summary comparison
    summary_comparison: Dict[str, Any] = {}
    all_summary_keys = set(metrics_summary_a.keys()) | set(metrics_summary_b.keys())
    
    # Also add average latency if present
    if "average_latency_ms" in metrics_summary_a or "average_latency_ms" in metrics_summary_b:
        all_summary_keys.add("average_latency_ms")

    for skey in all_summary_keys:
        val_a = metrics_summary_a.get(skey)
        val_b = metrics_summary_b.get(skey)

        if val_a is not None and val_b is not None:
            comp_res = compare_single_metric(skey, val_a, val_b, metrics_meta)
            summary_comparison[skey] = comp_res

    # Overall run winner is always inconclusive to prevent automatic judgment
    overall_winner = "inconclusive"

    return {
        "run_a": {
            "id": run_a.id,
            "created_at": run_a.created_at,
            "runspec_components": run_a.runspec.components if run_a.runspec else {}
        },
        "run_b": {
            "id": run_b.id,
            "created_at": run_b.created_at,
            "runspec_components": run_b.runspec.components if run_b.runspec else {}
        },
        "summary": summary_comparison,
        "overall_winner": overall_winner,
        "samples": compared_samples
    }


def get_metric_metadata_from_run(run: ToolRun, db: Session) -> Dict[str, Any]:
    """
    Extracts the metric direction configuration dictionary from a single run.
    """
    if run.runspec and run.runspec.snapshots:
        bench_snap = run.runspec.snapshots.get("benchmark")
        if bench_snap and isinstance(bench_snap, dict) and "metrics" in bench_snap:
            return bench_snap["metrics"]

    if run.runspec and run.runspec.components:
        benchmark_ref = run.runspec.components.get("benchmark")
        if benchmark_ref:
            m = db.query(Manifest).filter(
                Manifest.tenant_id == run.tenant_id,
                Manifest.kind == "benchmark",
                (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
            ).first()
            if m and m.content and "metrics" in m.content:
                return m.content["metrics"]
    return {}


def calculate_arena_comparison(run_ids: List[str], tenant_id: str, db: Session) -> Dict[str, Any]:
    """
    Compares N runs in an arena view:
    - For each metric, shows each run's value and delta from the group mean.
    - Uses direction-aware metadata to indicate 'better' direction.
    - Does NOT declare a global winner (always 'inconclusive').
    """
    if len(run_ids) < 2:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Arena comparison requires at least 2 runs.",
            status_code=400
        )

    if len(run_ids) > 10:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Arena comparison supports a maximum of 10 runs.",
            status_code=400
        )

    # Fetch and validate all runs
    runs: List[ToolRun] = []
    for rid in run_ids:
        run = db.query(ToolRun).filter(
            ToolRun.id == rid,
            ToolRun.tenant_id == tenant_id
        ).first()
        if not run:
            raise LabLexException(
                code="NOT_FOUND",
                message=f"Run {rid} not found or access denied.",
                status_code=404
            )
        if run.status != "completed":
            raise LabLexException(
                code="INVALID_STATE",
                message=f"Run {rid} is not completed (status: {run.status}). All runs must be completed.",
                status_code=400
            )
        runs.append(run)

    # Collect normalized results for each run
    run_data: List[Dict[str, Any]] = []
    all_metric_keys: set = set()
    metrics_meta: Dict[str, Any] = {}

    for run in runs:
        norm_res = run.normalized_results[0] if run.normalized_results else None
        if not norm_res:
            raise LabLexException(
                code="INVALID_STATE",
                message=f"Run {run.id} has no normalized results.",
                status_code=400
            )

        metrics_summary = norm_res.metrics_summary or {}
        all_metric_keys.update(metrics_summary.keys())

        # Merge metric metadata from this run
        run_meta = get_metric_metadata_from_run(run, db)
        metrics_meta.update(run_meta)

        # Get model and challenge names safely
        model_name = None
        challenge_name = None
        if run.runspec:
            if run.runspec.snapshots:
                model_snap = run.runspec.snapshots.get("model")
                if model_snap and isinstance(model_snap, dict):
                    model_name = model_snap.get("name")
                bench_snap = run.runspec.snapshots.get("benchmark")
                if bench_snap and isinstance(bench_snap, dict):
                    challenge_name = bench_snap.get("name")
            if not model_name and run.runspec.components:
                model_name = run.runspec.components.get("model")
            if not challenge_name and run.runspec.components:
                challenge_name = run.runspec.components.get("benchmark")

        run_data.append({
            "id": run.id,
            "created_at": run.created_at,
            "model_name": model_name or "Unknown",
            "challenge_name": challenge_name or "Unknown",
            "metrics_summary": metrics_summary
        })

    # Build metric-centric comparison table
    metrics_table: Dict[str, Any] = {}
    sorted_metric_keys = sorted(list(all_metric_keys))

    for mkey in sorted_metric_keys:
        metric_cfg = metrics_meta.get(mkey)
        direction = metric_cfg.get("direction") if metric_cfg else None
        target_value = metric_cfg.get("target_value") if metric_cfg else None

        values = []
        for rd in run_data:
            val = rd["metrics_summary"].get(mkey)
            values.append(val)

        # Calculate group mean for numeric metrics
        numeric_vals = []
        for v in values:
            if v is not None:
                try:
                    numeric_vals.append(float(v))
                except (ValueError, TypeError):
                    pass

        group_mean = round(sum(numeric_vals) / len(numeric_vals), 4) if numeric_vals else None

        per_run = []
        for i, rd in enumerate(run_data):
            val = rd["metrics_summary"].get(mkey)
            delta_from_mean = None
            if val is not None and group_mean is not None:
                try:
                    delta_from_mean = round(float(val) - group_mean, 4)
                except (ValueError, TypeError):
                    pass

            per_run.append({
                "run_id": rd["id"],
                "value": val,
                "delta_from_mean": delta_from_mean
            })

        metrics_table[mkey] = {
            "direction": direction,
            "target_value": target_value,
            "group_mean": group_mean,
            "per_run": per_run
        }

    return {
        "runs": [
            {
                "id": rd["id"],
                "created_at": rd["created_at"],
                "model_name": rd["model_name"],
                "challenge_name": rd["challenge_name"]
            } for rd in run_data
        ],
        "metrics_table": metrics_table,
        "overall_winner": "inconclusive",
        "total_runs": len(run_data),
        "total_metrics": len(sorted_metric_keys)
    }

