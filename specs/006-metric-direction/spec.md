# CORE-METRIC-DIRECTION Specification

## Goal
Enforce explicit metric direction metadata inside the manifest/registry layer, so that comparison engine computations use designated direction logic (`higher_is_better`, `lower_is_better`, `target_value`, `pass_fail`) rather than keyword guessing. Unknown metric directions produce safe/inconclusive comparison behavior.

## Requirements
1. **Metadata Definition**: Allow benchmarks to declare metric direction and optional target values.
2. **Conditional Validation**: If direction is `target_value`, then `target_value` is required.
3. **Comparison Rules**:
   - `higher_is_better`: Higher values are better.
   - `lower_is_better`: Lower values are better.
   - `target_value`: Absolute difference from target is minimized.
   - `pass_fail`: Pass (True/1/"pass") is better than fail (False/0/"fail").
4. **Safe Inconclusive**: Any unknown metric (including latency if missing from metadata) must not determine a winner and must return `"inconclusive"`. No hardcoded defaults or guessing.
5. **Metadata Source Hierarchy**: Primary source is locked RunSpec snapshots. Live DB manifest fallback is allowed only as a narrow legacy/test fallback.
6. **Backward Compatibility**: Keep the legacy `is_lower_better` helper function.
