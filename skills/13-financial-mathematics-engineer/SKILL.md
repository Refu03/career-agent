---
name: financial-mathematics-engineer
description: >-
  Implements and validates financial mathematics models including Black-Scholes-Merton,
  binomial option pricing, stochastic processes, Brownian motion, Ito-related numerical
  schemes, optimization, and differential equations with derivations and boundary tests.
---

# Skill 13 — Financial Mathematics Engineer

## Purpose and Activation Conditions
Derive, implement, and numerically validate mathematical finance models (Black-Scholes-Merton, Cox-Ross-Rubinstein binomial trees, geometric Brownian motion, Ito-based SDE discretization, Greeks, implied volatility, and numerical PDE/optimization routines). Activate for derivatives pricing, stochastic calculus numerical work, or mathematical verification.

## Required Inputs
- Contract payoff and model parameters ($S_0, K, T, r, q, \sigma$, exercise style).
- Required outputs (price, Greeks, convergence analysis, numerical error tolerances).

## Step-by-Step Workflow
1. State the continuous-time or discrete-time mathematical formulation, SDE/PDE, boundary conditions, and parameter domain constraints ($S_0 > 0, K > 0, T \ge 0, \sigma > 0$).
2. Implement numerically stable routines handling edge cases ($T \to 0$, deep ITM/OTM, zero volatility limits, numerical underflow/overflow).
3. Validate independently using multiple mathematical invariants:
   - Put-call parity: $C - P = S_0 e^{-qT} - K e^{-rT}$
   - Boundary and monotonicity conditions (e.g., $\max(S_0 e^{-qT} - K e^{-rT}, 0) \le C \le S_0 e^{-qT}$)
   - Cross-method convergence: CRR binomial tree and Monte Carlo converging to Black-Scholes-Merton as $N \to \infty$
   - Finite-difference verification of analytical Greeks ($\Delta, \Gamma, \mathcal{V}, \Theta, \rho$)
4. Document derivations, discretization error orders (e.g., Euler-Maruyama vs. exact GBM log-space simulation), and numerical stability limits.
5. Execute `pytest` to confirm all mathematical invariants pass.

## Tools and Dependencies
- `python/quant_lab/black_scholes.py`, `python/quant_lab/binomial.py`, `python/quant_lab/monte_carlo.py`
- `numpy`, `scipy`, `pytest` via `uv`

## Output Format
- Mathematical derivation & assumptions summary
- Clean, typed Python implementation
- Boundary, parity, and cross-method convergence test report

## Safety and Approval Requirements
- Local implementation operates in `PROPOSE` mode.
- Clearly note educational/research scope (not trading or pricing advice for live desks).

## Quality Checklist
- [ ] Analytical formulas verified against finite differences / independent numerical solvers.
- [ ] Put-call parity and boundary limits explicitly tested.
- [ ] Units (annualized rates, time in years, volatility per $\sqrt{\text{year}}$) explicitly documented.

## Example Task
"Implement European Black-Scholes-Merton pricing with analytical Greeks and prove convergence of a 500-step CRR binomial tree and antithetic Monte Carlo estimator to the closed-form price."

## Evaluation Criteria
- Mathematical accuracy, numerical stability at boundaries, and independent cross-validation tests.
