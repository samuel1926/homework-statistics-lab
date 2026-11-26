# Lesson 07 · Convergence and Bayesian Inference

**Samuele Tortora · 2344522 · Statistics.Lab**

One standalone, GitHub Pages compatible page in `homeworks/lesson-07/index.html` with the same visual shell as Lesson 06 and two separated homeworks. It uses no third-party JS or server.

## Homework 01 — Modes of Convergence

- Precise definitions of convergence in probability, almost surely, in mean square (L²) and in distribution, with the key implications and non-implications.
- Weak/Strong Laws of Large Numbers, classical IID CLT and the derivation of the square-root-n scale from variance additivity.
- Monte Carlo experiment with seeded Bernoulli and symmetric Rademacher variables. Controls: n, independent replications, p, error tolerance epsilon and seed. Charts: 12 sample mean trajectories and standardized sampling distribution with normal overlay.
- Exact theoretical SE, MSE and Chebyshev bound alongside empirical variance/tail rate. Simulation is illustrative rather than a proof.

## Homework 02 — Conditional Probability and Bayesian Inference

- Conditional probability and binary Bayes theorem, with prior, likelihood, evidence and posterior explicitly distinguished.
- Interactive intrusion-detection example with customizable prevalence, sensitivity and false positive rate, including posterior after an alert, posterior after no alert, likelihood ratio, odds and expected counts per 10,000 sessions.
- Beta–Binomial model for an unknown Bernoulli success probability: adjustable alpha/beta prior and observations x out of n. Prior/posterior density plot, posterior mean, sample proportion and numerically computed 95% equal-tailed credible interval.
- Limitations: dependence, small-sample prior sensitivity, misspecification, base rates, and credible vs confidence interval.

## Deploy

Upload the `homeworks/lesson-07` directory (index.html, style.css, app.js, README.md) and replace the existing root `index.html` and `assets/site.js` with the corresponding files from this archive. The homepage data registry will show Lesson 07 automatically. Do not copy the outer archive wrapper into an existing repository root.
