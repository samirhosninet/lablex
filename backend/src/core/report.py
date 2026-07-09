from jinja2 import Template
from datetime import datetime
from sqlalchemy.orm import Session
from src.models.evaluation import ToolRun
from src.core.errors import LabLexException

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LabLex Session Evaluation Report - {{ run_id }}</title>
    <style>
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: #0d1117;
            color: #c9d1d9;
            margin: 0;
            padding: 40px;
        }
        .container {
            max-width: 1100px;
            margin: 0 auto;
        }
        .header {
            border-bottom: 1px solid #21262d;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .header-left h1 {
            color: #58a6ff;
            margin: 0 0 10px 0;
            font-size: 2.2rem;
        }
        .meta {
            color: #8b949e;
            font-size: 0.9rem;
        }
        .logo {
            font-size: 1.5rem;
            font-weight: 800;
            color: #f0f6fc;
            background: linear-gradient(135deg, #7928ca, #ff0080);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: 1px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .card {
            background-color: #161b22;
            border: 1px solid #30363d;
            border-radius: 8px;
            padding: 20px;
            text-align: center;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            transition: transform 0.2s;
        }
        .card:hover {
            transform: translateY(-2px);
        }
        .card .value {
            font-size: 2rem;
            font-weight: 700;
            color: #f0f6fc;
            margin-bottom: 5px;
        }
        .card .label {
            color: #8b949e;
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 1.2px;
        }
        h2 {
            color: #f0f6fc;
            border-left: 4px solid #7928ca;
            padding-left: 10px;
            margin-bottom: 20px;
            font-size: 1.4rem;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
            background-color: #161b22;
            border: 1px solid #30363d;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        }
        th, td {
            text-align: left;
            padding: 14px 16px;
            border-bottom: 1px solid #21262d;
        }
        th {
            background-color: #0d1117;
            color: #8b949e;
            font-weight: 600;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        tr:hover {
            background-color: rgba(56, 139, 253, 0.05);
        }
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 0.75rem;
            font-weight: 700;
            letter-spacing: 0.5px;
        }
        .badge-success {
            background-color: rgba(56, 139, 253, 0.15);
            color: #58a6ff;
            border: 1px solid rgba(56, 139, 253, 0.3);
        }
        .badge-danger {
            background-color: rgba(248, 81, 73, 0.15);
            color: #ff7b72;
            border: 1px solid rgba(248, 81, 73, 0.3);
        }
        .json-preview {
            background-color: #090c10;
            border: 1px solid #21262d;
            border-radius: 6px;
            padding: 10px;
            font-family: monospace;
            font-size: 0.8rem;
            color: #8b949e;
            max-width: 300px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-left">
                <h1>Session Evaluation Report</h1>
                <div class="meta">
                    Session ID: {{ run_id }} | Generated: {{ generated_at }}
                </div>
            </div>
            <div class="logo">LABLEX AI</div>
        </div>

        <h2>Summary Dashboard</h2>
        <div class="stats-grid">
            <div class="card">
                <div class="value">{{ summary.total_samples }}</div>
                <div class="label">Total Cases</div>
            </div>
            <div class="card">
                <div class="value" style="color: #3fb950;">{{ summary.completed_count }}</div>
                <div class="label">Passed</div>
            </div>
            <div class="card">
                <div class="value" style="color: #f85149;">{{ summary.failed_count }}</div>
                <div class="label">Failed</div>
            </div>
            <div class="card">
                <div class="value" style="color: #58a6ff;">{{ summary.average_latency_ms }} ms</div>
                <div class="label">Avg Latency</div>
            </div>
        </div>

        <h2>Granular Metrics Table</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 15%">Sample ID</th>
                    <th style="width: 30%">Prompt Input</th>
                    <th style="width: 25%">Model Output / Error</th>
                    <th style="width: 10%">Latency</th>
                    <th style="width: 10%">Metrics</th>
                    <th style="width: 10%">Status</th>
                </tr>
            </thead>
            <tbody>
                {% for sample in samples %}
                <tr>
                    <td><strong>{{ sample.sample_id }}</strong></td>
                    <td><div class="json-preview" title="{{ sample.input_text }}">{{ sample.input_text }}</div></td>
                    <td>
                        {% if sample.status == 'completed' %}
                        <div class="json-preview" title="{{ sample.output_text }}">{{ sample.output_text }}</div>
                        {% else %}
                        <span style="color: #ff7b72; font-size: 0.85rem;">{{ sample.error_message }}</span>
                        {% endif %}
                    </td>
                    <td>{{ sample.latency_ms or 0 }} ms</td>
                    <td>
                        {% for k, v in sample.metrics.items() %}
                        <span style="font-size: 0.8rem; color: #8b949e;">{{ k }}:</span> <strong>{{ v }}</strong><br>
                        {% endfor %}
                    </td>
                    <td>
                        {% if sample.status == 'completed' %}
                        <span class="badge badge-success">PASSED</span>
                        {% else %}
                        <span class="badge badge-danger">FAILED</span>
                        {% endif %}
                    </td>
                </tr>
                {% endfor %}
            </tbody>
        </table>
    </div>
</body>
</html>
"""

def generate_run_report(run_id: str, db: Session) -> str:
    """
    Generates Jinja2 HTML report content for a completed ToolRun.
    """
    run = db.query(ToolRun).filter(ToolRun.id == run_id).first()
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="ToolRun not found.",
            status_code=404
        )
        
    if run.status not in ("completed", "failed", "normalization_failed"):
        raise LabLexException(
            code="INVALID_STATE",
            message="Reports can only be generated for runs that are in a terminal state.",
            status_code=400
        )
        
    norm_res = run.normalized_results[0] if run.normalized_results else None
    if not norm_res:
        raise LabLexException(
            code="REPORT_ERROR",
            message="No normalized results found for this run, report cannot be built.",
            status_code=400
        )
        
    samples_data = [
        {
            "sample_id": s.sample_id,
            "input_text": s.input_text or "N/A",
            "expected_output": s.expected_output or "N/A",
            "output_text": s.output_text,
            "error_message": s.error_message,
            "latency_ms": s.latency_ms,
            "metrics": s.metrics,
            "status": s.status
        } for s in norm_res.samples
    ]
    
    template = Template(HTML_TEMPLATE)
    html_output = template.render(
        run_id=run.id,
        generated_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        summary=norm_res.metrics_summary,
        samples=samples_data
    )
    
    return html_output


COMPARISON_HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LabLex AI Evaluation Evidence-Bound Comparison Report</title>
    <style>
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: #0d1117;
            color: #c9d1d9;
            margin: 0;
            padding: 40px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            border-bottom: 1px solid #21262d;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .header-left h1 {
            color: #58a6ff;
            margin: 0 0 10px 0;
            font-size: 2.2rem;
        }
        .meta {
            color: #8b949e;
            font-size: 0.9rem;
        }
        .logo {
            font-size: 1.5rem;
            font-weight: 800;
            color: #f0f6fc;
            background: linear-gradient(135deg, #7928ca, #ff0080);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: 1px;
        }
        .summary-box {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .card {
            background-color: #161b22;
            border: 1px solid #30363d;
            border-radius: 8px;
            padding: 20px;
            text-align: center;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        }
        .card .value {
            font-size: 1.8rem;
            font-weight: 700;
            color: #f0f6fc;
            margin-bottom: 5px;
        }
        .card .label {
            color: #8b949e;
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 1.2px;
        }
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 0.75rem;
            font-weight: 700;
            text-transform: uppercase;
        }
        .badge-a {
            background-color: rgba(121, 40, 202, 0.2);
            color: #d3adf7;
            border: 1px solid rgba(121, 40, 202, 0.4);
        }
        .badge-b {
            background-color: rgba(255, 0, 128, 0.2);
            color: #ff85c0;
            border: 1px solid rgba(255, 0, 128, 0.4);
        }
        .badge-draw {
            background-color: rgba(139, 148, 158, 0.2);
            color: #c9d1d9;
            border: 1px solid rgba(139, 148, 158, 0.4);
        }
        .text-win {
            color: #3fb950;
            font-weight: 600;
        }
        .text-lose {
            color: #f85149;
            font-weight: 600;
        }
        h2 {
            color: #f0f6fc;
            border-left: 4px solid #7928ca;
            padding-left: 10px;
            margin-bottom: 20px;
            font-size: 1.4rem;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
            background-color: #161b22;
            border: 1px solid #30363d;
            border-radius: 8px;
            overflow: hidden;
        }
        th, td {
            text-align: left;
            padding: 14px 16px;
            border-bottom: 1px solid #21262d;
        }
        th {
            background-color: #0d1117;
            color: #8b949e;
            font-weight: 600;
            font-size: 0.85rem;
            text-transform: uppercase;
        }
        .json-preview {
            background-color: #090c10;
            border: 1px solid #21262d;
            border-radius: 6px;
            padding: 10px;
            font-family: monospace;
            font-size: 0.8rem;
            color: #8b949e;
            max-width: 260px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-left">
                <h1>AI Evaluation Evidence-Bound Comparison Report</h1>
                <div class="meta">
                    Baseline Session: {{ comp.run_a.id }} | Target Session: {{ comp.run_b.id }}
                </div>
            </div>
            <div class="logo">LABLEX AI</div>
        </div>

        <h2>Summary Comparisons</h2>
        <div class="summary-box">
            <div class="card">
                <div class="value">
                    Inconclusive
                </div>
                <div class="label">Qualitative Comparison</div>
            </div>
            {% for skey, sdata in comp.summary.items() %}
            <div class="card">
                <div class="value">
                    {{ sdata.val_a }} vs {{ sdata.val_b }}
                    <span style="font-size: 0.9rem; font-weight: 400; display: block; margin-top: 5px;">
                        Delta: {{ sdata.delta }} ({% if sdata.winner == 'run_a' %}Session A Higher{% elif sdata.winner == 'run_b' %}Session B Higher{% else %}No Delta{% endif %})
                    </span>
                </div>
                <div class="label">{{ skey }}</div>
            </div>
            {% endfor %}
        </div>

        <h2>Per-Sample Comparison</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 10%">Sample ID</th>
                    <th style="width: 35%">Baseline Output (Session A)</th>
                    <th style="width: 35%">Target Output (Session B)</th>
                    <th style="width: 20%">Metrics Delta & Status</th>
                </tr>
            </thead>
            <tbody>
                {% for sample in comp.samples %}
                <tr>
                    <td><strong>{{ sample.sample_id }}</strong></td>
                    <td>
                        <div class="json-preview" title="{{ sample.run_a.output_text or '' }}">{{ sample.run_a.output_text or 'N/A' }}</div>
                        <span style="font-size: 0.75rem; color: #8b949e;">Latency: {{ sample.run_a.latency_ms or 0 }} ms</span>
                    </td>
                    <td>
                        <div class="json-preview" title="{{ sample.run_b.output_text or '' }}">{{ sample.run_b.output_text or 'N/A' }}</div>
                        <span style="font-size: 0.75rem; color: #8b949e;">Latency: {{ sample.run_b.latency_ms or 0 }} ms</span>
                    </td>
                    <td>
                        {% for mkey, mdata in sample.metrics_comparison.items() %}
                        <span style="font-size: 0.8rem; color: #8b949e;">{{ mkey }}:</span> 
                        <strong>{{ mdata.val_a }} ➔ {{ mdata.val_b }}</strong>
                        <span style="font-size: 0.8rem; display: block;">
                            Delta: <span class="{% if mdata.winner == 'run_b' %}text-win{% elif mdata.winner == 'run_a' %}text-lose{% endif %}">
                                {{ mdata.delta if mdata.delta is not none else 'N/A' }}
                            </span>
                            <span class="badge {% if mdata.winner == 'run_a' %}badge-a{% elif mdata.winner == 'run_b' %}badge-b{% else %}badge-draw{% endif %}" style="font-size: 0.65rem; padding: 1px 4px;">
                                {% if mdata.winner == 'run_a' %}Session A Higher{% elif mdata.winner == 'run_b' %}Session B Higher{% else %}No Delta{% endif %}
                            </span>
                        </span>
                        {% endfor %}
                    </td>
                </tr>
                {% endfor %}
            </tbody>
        </table>
    </div>
</body>
</html>
"""

def generate_comparison_report(comparison_id: str, db: Session) -> str:
    """
    Generates Jinja2 HTML report content for side-by-side run comparisons.
    """
    from src.models.evaluation import Comparison
    from src.core.comparison_engine import calculate_comparison

    comp_rec = db.query(Comparison).filter(Comparison.id == comparison_id).first()
    if not comp_rec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Comparison not found.",
            status_code=404
        )

    # Resolve runs
    run_ids = [item.run_id for item in comp_rec.items]
    if len(run_ids) != 2:
        raise LabLexException(
            code="REPORT_ERROR",
            message="Comparison must contain exactly two runs to build a report.",
            status_code=400
        )

    compared_data = calculate_comparison(run_ids[0], run_ids[1], db)

    template = Template(COMPARISON_HTML_TEMPLATE)
    html_output = template.render(
        comp=compared_data
    )
    return html_output


def generate_run_csv(run_id: str, db: Session) -> str:
    """
    Generates CSV string export of normalized results for a completed ToolRun.
    """
    import csv
    import io
    
    run = db.query(ToolRun).filter(ToolRun.id == run_id).first()
    if not run or not run.normalized_results:
        return ""

    norm_res = run.normalized_results[0]
    output = io.StringIO()
    writer = csv.writer(output)

    # Collect all unique metric keys
    metric_keys = set()
    for sample in norm_res.samples:
        metric_keys.update(sample.metrics.keys())
    metric_keys = sorted(list(metric_keys))

    # Header
    header = ["Sample ID", "Input Text", "Expected Output", "Output Text", "Status", "Latency MS"] + metric_keys
    writer.writerow(header)

    # Rows
    for sample in norm_res.samples:
        row = [
            sample.sample_id,
            sample.input_text or "",
            sample.expected_output or "",
            sample.output_text or "",
            sample.status,
            sample.latency_ms or 0
        ]
        for mkey in metric_keys:
            row.append(sample.metrics.get(mkey, ""))
        writer.writerow(row)

    return output.getvalue()


def generate_comparison_csv(comparison_id: str, db: Session) -> str:
    """
    Generates CSV string export of side-by-side run comparisons.
    """
    import csv
    import io
    from src.models.evaluation import Comparison
    from src.core.comparison_engine import calculate_comparison

    comp_rec = db.query(Comparison).filter(Comparison.id == comparison_id).first()
    if not comp_rec:
        return ""

    run_ids = [item.run_id for item in comp_rec.items]
    if len(run_ids) != 2:
        return ""

    comp_data = calculate_comparison(run_ids[0], run_ids[1], db)
    
    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow(["Comparison Summary", f"Baseline (Session A): {run_ids[0]}", f"Target (Session B): {run_ids[1]}", "Delta Status"])
    for skey, sval in comp_data.get("summary", {}).items():
        val_winner = sval["winner"]
        status = "Session A Higher" if val_winner == "run_a" else "Session B Higher" if val_winner == "run_b" else "No Delta"
        writer.writerow([skey, sval["val_a"], sval["val_b"], status])

    writer.writerow([])
    writer.writerow(["Sample Comparison"])

    # Columns
    writer.writerow([
        "Sample ID",
        "Session A Output", "Session A Latency",
        "Session B Output", "Session B Latency",
        "Metric Name", "Session A Metric", "Session B Metric", "Metric Delta", "Delta Status"
    ])

    for sample in comp_data.get("samples", []):
        for idx, (mkey, mdata) in enumerate(sample["metrics_comparison"].items()):
            row = []
            if idx == 0:
                row = [
                    sample["sample_id"],
                    sample["run_a"]["output_text"] or "",
                    sample["run_a"]["latency_ms"] or "",
                    sample["run_b"]["output_text"] or "",
                    sample["run_b"]["latency_ms"] or ""
                ]
            else:
                row = ["", "", "", "", ""]

            m_winner = mdata["winner"]
            m_status = "Session A Higher" if m_winner == "run_a" else "Session B Higher" if m_winner == "run_b" else "No Delta"
            row += [
                mkey,
                mdata["val_a"],
                mdata["val_b"],
                mdata["delta"] if mdata["delta"] is not None else "",
                m_status
            ]
            writer.writerow(row)

    return output.getvalue()


def create_simple_pdf(title: str, lines: list) -> bytes:
    """
    Generates a valid, self-contained PDF 1.4 file from a list of text lines.
    Requires no external packages.
    """
    pdf = []
    pdf.append(b"%PDF-1.4")
    
    stream_content = []
    stream_content.append(b"BT")
    stream_content.append(b"/F1 18 Tf") # Title Font
    stream_content.append(b"50 740 Td")
    # Clean text to MacRoman / ASCII safe
    safe_title = title.encode('ascii', errors='replace').decode('ascii')
    stream_content.append(f"({safe_title}) Tj".encode('latin1'))
    stream_content.append(b"T*")
    stream_content.append(b"/F1 10 Tf") # Body Font
    stream_content.append(b"0 -25 Td")
    
    y = 700
    for line in lines:
        if y < 60:
            # Multi-page is handled simply by restarting content
            break
        safe_line = line.encode('ascii', errors='replace').decode('ascii')
        escaped_line = safe_line.replace("(", "\\(").replace(")", "\\)")
        stream_content.append(f"({escaped_line}) Tj T*".encode('latin1'))
        y -= 14
        
    stream_content.append(b"ET")
    stream_data = b"\n".join(stream_content)
    
    objects = {}
    def add_object(num: int, data: bytes):
        objects[num] = data
        
    add_object(1, f"{1} 0 obj\n<<\n/Type /Catalog\n/Pages 3 0 R\n>>\nendobj".encode('latin1'))
    add_object(2, f"{2} 0 obj\n<<\n/Type /Outlines\n/Count 0\n>>\nendobj".encode('latin1'))
    add_object(3, f"{3} 0 obj\n<<\n/Type /Pages\n/Kids [4 0 R]\n/Count 1\n>>\nendobj".encode('latin1'))
    add_object(4, f"{4} 0 obj\n<<\n/Type /Page\n/Parent 3 0 R\n/MediaBox [0 0 612 792]\n/Contents 5 0 R\n/Resources <<\n/Font <<\n/F1 6 0 R\n>>\n>>\n>>\nendobj".encode('latin1'))
    add_object(5, f"{5} 0 obj\n<<\n/Length {len(stream_data)}\n>>\nstream\n".encode('latin1') + stream_data + b"\nendstream\nendobj")
    add_object(6, f"{6} 0 obj\n<<\n/Type /Font\n/Subtype /Type1\n/BaseFont /Helvetica\n/Encoding /MacRomanEncoding\n>>\nendobj".encode('latin1'))
    
    body = []
    offsets = {}
    current_offset = len(pdf[0]) + 1
    
    body.append(pdf[0])
    
    for num in sorted(objects.keys()):
        offsets[num] = current_offset
        obj_bytes = objects[num] + b"\n"
        body.append(obj_bytes)
        current_offset += len(obj_bytes)
        
    xref_offset = current_offset
    
    xref = []
    xref.append(b"xref")
    xref.append(f"0 {len(objects) + 1}".encode('latin1'))
    xref.append(b"0000000000 65535 f ")
    for num in sorted(objects.keys()):
        offset_str = f"{offsets[num]:010d}"
        xref.append(f"{offset_str} 00000 n ".encode('latin1'))
        
    body.append(b"\n".join(xref) + b"\n")
    body.append(f"trailer\n<<\n/Size {len(objects) + 1}\n/Root 1 0 R\n>>\nstartxref\n{xref_offset}\n%%EOF\n".encode('latin1'))
    
    return b"".join(body)


def generate_run_pdf(run_id: str, db: Session) -> bytes:
    """
    Generates a PDF report for a run.
    """
    from src.models.evaluation import ToolRun, NormalizedResult
    run = db.query(ToolRun).filter(ToolRun.id == run_id).first()
    if not run:
        raise LabLexException("NOT_FOUND", "Evaluation run not found.", 404)
        
    lines = []
    lines.append(f"Session ID: {run.id}")
    lines.append(f"Plan Reference: {run.runspec_id}")
    lines.append(f"Status: {run.status}")
    lines.append(f"Created At: {run.created_at}")
    lines.append(f"Updated At: {run.updated_at}")
    lines.append("")
    
    norm_res = db.query(NormalizedResult).filter(NormalizedResult.run_id == run_id).first()
    if norm_res and norm_res.metrics_summary:
        lines.append("Metrics Summary:")
        for k, v in norm_res.metrics_summary.items():
            lines.append(f"  - {k}: {v}")
    else:
        lines.append("No normalized metrics summary available.")
        
    lines.append("")
    lines.append("Samples Detail:")
    if norm_res and norm_res.samples:
        for idx, s in enumerate(norm_res.samples):
            lines.append(f"Sample #{idx+1} (ID: {s.sample_id}) - Status: {s.status}")
            lines.append(f"  Input: {s.input_text[:60] if s.input_text else ''}")
            lines.append(f"  Expected: {s.expected_output[:60] if s.expected_output else ''}")
            lines.append(f"  Actual: {s.output_text[:60] if s.output_text else ''}")
            lines.append(f"  Latency: {s.latency_ms} ms | Metrics: {s.metrics}")
            lines.append("")
    else:
        lines.append("  No normalized samples found.")
        
    return create_simple_pdf(f"LabLex Session Report - {run_id}", lines)


def generate_comparison_pdf(comparison_id: str, db: Session) -> bytes:
    """
    Generates a PDF report for a comparison.
    """
    from src.models.evaluation import Comparison
    from src.core.comparison_engine import calculate_comparison
    comp_rec = db.query(Comparison).filter(Comparison.id == comparison_id).first()
    if not comp_rec:
        raise LabLexException("NOT_FOUND", "Comparison not found.", 404)
        
    run_ids = [item.run_id for item in comp_rec.items]
    if len(run_ids) != 2:
        raise LabLexException("INVALID_STATE", "Comparison must have exactly 2 runs.", 400)
        
    comp_data = calculate_comparison(run_ids[0], run_ids[1], db)
    
    lines = []
    lines.append(f"Comparison Name: {comp_rec.name}")
    lines.append(f"Baseline (Session A): {run_ids[0]}")
    lines.append(f"Target (Session B): {run_ids[1]}")
    lines.append(f"Created At: {comp_rec.created_at}")
    lines.append("")
    
    lines.append("Metrics Summary Comparison:")
    for skey, sval in comp_data.get("summary", {}).items():
        lines.append(f"  - {skey}: Baseline (A)={sval['val_a']} | Target (B)={sval['val_b']} | Delta={sval.get('delta', '')}")
        
    lines.append("")
    lines.append("Sample Comparison:")
    for sample in comp_data.get("samples", []):
        lines.append(f"Sample {sample['sample_id']}:")
        lines.append(f"  Session A Output: {sample['run_a']['output_text'][:50] if sample['run_a']['output_text'] else ''}")
        lines.append(f"  Session B Output: {sample['run_b']['output_text'][:50] if sample['run_b']['output_text'] else ''}")
        for mkey, mdata in sample["metrics_comparison"].items():
            lines.append(f"    Metric '{mkey}': Baseline (A)={mdata['val_a']} | Target (B)={mdata['val_b']} | Delta={mdata['delta']}")
        lines.append("")
        
    return create_simple_pdf(f"LabLex Comparison Report - {comparison_id}", lines)
