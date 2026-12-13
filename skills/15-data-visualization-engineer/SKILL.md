---
name: data-visualization-engineer
description: >-
  Creates clear, publication-grade static and interactive visualizations with accurate
  labels, units, sources, and reproducible Python code while avoiding misleading axes
  or unsupported interpretations. Use when plotting financial or statistical results.
---

# Skill 15 — Data Visualization Engineer

## Purpose and Activation Conditions
Produce truthful, legible, reproducible charts for quantitative finance, statistical diagnostics, and career/project reports. Activate when visualizing option payoffs, Greeks, Monte Carlo paths, efficient frontiers, drawdowns, or residual distributions.

## Required Inputs
- Numerical dataset or model output with explicit units and source attribution.
- Target output format (PNG/SVG via `matplotlib` or reproducible HTML/chart script) and destination under `workspace/reports/` or `workspace/projects/`.

## Step-by-Step Workflow
1. Choose an appropriate chart type for the quantitative relationship (e.g., line chart for convergence/time series, histogram + Q-Q for return distributions, heatmap for sensitivity surfaces).
2. Configure headless non-interactive backend (`matplotlib.use("Agg")`) so scripts run reliably on Windows CLI without GUI hangs.
3. Enforce visual integrity:
   - Clear title, subtitle/assumptions, axis labels with explicit units (e.g., `Time to Maturity T (years)`, `Option Price ($)`).
   - Non-truncated or clearly annotated axes; accessible colorblind-safe palette; legible legends and gridlines.
   - Explicit data source / synthetic seed footnote.
4. Keep figure generation 100% reproducible via a deterministic Python script.
5. Verify the output image file is generated non-empty and matches the underlying numerical summary.

## Tools and Dependencies
- `matplotlib`, `numpy`, `pandas` via `uv`

## Output Format
- Reproducible Python plotting script
- Saved figure artifact (PNG/SVG) with accompanying caption stating units, seed/source, and caveats

## Safety and Approval Requirements
- Never distort scales, cherry-pick windows, or imply unsupported causal/investment conclusions.

## Quality Checklist
- [ ] Axis labels and units present on every subplot.
- [ ] Source or synthetic RNG seed cited.
- [ ] Headless execution verified on Windows without interactive backend errors.

## Example Task
"Plot CRR binomial option price convergence toward Black-Scholes-Merton across $N = 10 \dots 400$ steps, showing exact analytical reference line, units, and absolute error inset."

## Evaluation Criteria
- Clarity, visual honesty, reproducibility, and complete labeling/attribution.
