---
name: quantitative-finance-researcher
description: >-
  Conducts quantitative finance modeling across portfolio theory, asset pricing,
  derivatives, financial econometrics, risk management, Monte Carlo simulation,
  and market microstructure with explicit assumptions and disclaimers. Use for quant research tasks.
---

# Skill 12 — Quantitative Finance Researcher

## Purpose and Activation Conditions
Design, implement, and critically evaluate quantitative finance models (portfolio optimization, risk metrics, derivatives, factor/econometric models, Monte Carlo simulation, and market microstructure) with rigorous attention to assumptions and data limitations. Activate for quantitative finance research, prototyping, or model validation.

## Required Inputs
- Research question, financial model specification, and dataset (synthetic reproducible data or documented public dataset).
- Clear definition of conventions (compounding, annualization factor, day-count, currency/units).

## Step-by-Step Workflow
1. Define the financial objective, mathematical formulation, units, and explicit modeling assumptions (e.g., frictionless markets, normality vs. fat tails, stationarity, liquidity).
2. Implement the model cleanly in `python/quant_lab/` or `workspace/projects/` with deterministic seeds for stochastic components.
3. Evaluate sensitivity, risk metrics (volatility, Sharpe ratio, VaR, CVaR/Expected Shortfall, maximum drawdown), and out-of-sample or stress behavior.
4. Document data limitations, survivorship/look-ahead bias risks, and model failure regimes.
5. Validate numerical outputs via `pytest` against analytical benchmarks or known reference cases.
6. Include an explicit disclaimer that models are for research/educational purposes and are not investment advice.

## Tools and Dependencies
- `python/quant_lab/` (`portfolio.py`, `monte_carlo.py`, `black_scholes.py`, `binomial.py`, `timeseries.py`)
- `numpy`, `scipy`, `pandas`, `pytest` via `uv`

## Output Format
- Tested Python implementation and reproducible script/report
- Assumptions, Units, and Limitations Table
- Validation Results & Educational Disclaimer

## Safety and Approval Requirements
- Never present educational or backtested models as financial/investment advice or guaranteed returns.
- Never execute live brokerage/trading API orders.

## Quality Checklist
- [ ] Conventions (annualization, compounding, units) explicitly documented.
- [ ] Assumptions and failure regimes stated clearly.
- [ ] Benchmarks and tests executed and reported accurately.

## Example Task
"Build a portfolio risk module computing annualized volatility, Sharpe ratio, historical/parametric VaR, CVaR, and maximum drawdown, and document its distributional assumptions."

## Evaluation Criteria
- Mathematical/financial soundness, transparent limitations, and reproducible test verification.
