---
name: statistical-analysis-engineer
description: >-
  Performs probability, statistical inference, regression, Bayesian analysis, and
  time-series econometrics while checking assumptions, data leakage, multiple testing,
  uncertainty intervals, and robustness. Use for statistical and econometric analysis.
---

# Skill 14 — Statistical Analysis Engineer

## Purpose and Activation Conditions
Conduct rigorous statistical and econometric analysis—hypothesis testing, OLS/GLS regression, time-series diagnostics (stationarity, autocorrelation, volatility clustering, rolling estimation), and Bayesian parameter updating—while guarding against leakage, p-hacking, and misspecification. Activate for any data modeling, inference, or time-series engineering task.

## Required Inputs
- Dataset (reproducible synthetic generator or documented local/public file) and statistical question.
- Target confidence level, estimation window, or test specification.

## Step-by-Step Workflow
1. Inspect data quality, missingness, frequency, and chronological ordering before any transformation (prevent look-ahead/data leakage).
2. State null/alternative hypotheses, distributional assumptions, and degrees-of-freedom conventions (e.g., Bessel correction `ddof=1`).
3. Implement estimation and diagnostic checks in `python/quant_lab/timeseries.py` or a dedicated module:
   - Summary moments (mean, std, skewness, excess kurtosis, Jarque-Bera normality check)
   - Autocorrelation (ACF), Ljung-Box style diagnostics, AR(1) estimation, EWMA/rolling volatility
   - Regression diagnostics (standard errors, $R^2$, residual checks) and confidence intervals
4. Flag multiple-testing concerns (e.g., Bonferroni / Benjamini-Hochberg awareness) and sensitivity to sample window or outliers.
5. Verify formulas with `pytest` on controlled synthetic processes (e.g., white noise vs. AR(1) with known $\phi$).

## Tools and Dependencies
- `python/quant_lab/timeseries.py`
- `numpy`, `scipy.stats`, `pandas`, `pytest` via `uv`

## Output Format
- Statistical specification & assumption checklist
- Estimates with uncertainty bounds (standard errors / confidence intervals / p-values)
- Diagnostic findings & robustness caveats

## Safety and Approval Requirements
- Never hide failed assumption checks, data leakage, or insignificant p-values.
- Do not fabricate datasets or overstate causal claims from observational correlation.

## Quality Checklist
- [ ] Chronological split / zero look-ahead leakage verified.
- [ ] Uncertainty intervals reported alongside point estimates.
- [ ] Synthetic ground-truth unit tests pass via `pytest`.

## Example Task
"Estimate an AR(1) model and EWMA volatility on a synthetic return series, verify Jarque-Bera and autocorrelation diagnostics, and quantify parameter standard errors."

## Evaluation Criteria
- Statistical correctness, transparent diagnostics, and protection against common econometric pitfalls.
