# Domain specification
Source: DOSE-GUARD Project Proposal, chapters 2–7, 1 December 2026.

## Contracts
- Arrival λ and service μ in packets/second. Clock in hours; Gaussian morning 07:00, bedtime 21:00, reconnect 08:00. Baseline 20, morning amplitude 3× baseline, storm amplitude 2× baseline. These numeric presets are engineering assumptions.
- Queue c=4, K=200 total system capacity (including in-service packets); recommended c=6, K=400; μ=25. Stable log-weight normalization; L includes service, W is total system time. Aggregate loss target <0.001%.
- Markov state order Normal, Probed, Compromised, Quarantined, Bricked. Last two absorbing. Transition parameters are assumptions, not calibrated incident data. Invert I−Q using pivoted elimination.
- FAIR: 10,000 trials, frequency Beta(3,3) scaled to [0.5f,1.5f] (symmetric Beta-PERT proxy), mean severity s, lognormal σ=.35, expected annual loss TEF×LM, mitigation fraction .9×isolation in UI. All monetary values PHP and hypothetical, not legal fine estimates.
- Anomaly: prior W observations, population variance, threshold 3.5; constant history handled explicitly. Test compares simulated normal and fixed 3.5σ samples.
- Uniform entropy H=L log₂ alphabet; expected compromise time S/(2r) approximation. No real credential collection or guessing.
- Game: attacker gains G=100 when unobserved, loses F=300 if audited; defender loses G on unaudited attack, gains F when audited attack and pays C whenever auditing. Thus audit probability G/(G+F), attack probability C/(G+F). Units are hypothetical utility. The proposal p*/q* naming is clarified here.
- Availability: Wi-Fi and LTE independent parallel paths; three series components each assumed availability .99995; MTBF/MTTR in hours. Target ≥99.95%.

## Acceptance
Use mathematical report and tests. Failed targets remain visible. The actual operational and deployment gates remain pending team review.
