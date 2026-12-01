# DOSE-GUARD

University of Makati · CCIS · CINS · QMODSIM · AY 2026–2027

Educational browser simulation of telemetry and defensive controls for 200 pill dispensers, 150 inhalers and 150 insulin pens. No real patients, devices or clinical recommendations.

## Run locally

Install Node.js 22 and open this folder in VS Code. Run:

```sh
npm install
npm test
npm run verify
npm run build
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. Do not double-click index.html: modules and the Web Worker require HTTP. A compiled dist folder is included in the ZIP.

## Deployment

Create a public GitHub repository named `dose-guard`. Push this folder (not its outer ZIP). In Settings → Pages select GitHub Actions. The included workflow builds and deploys the app. Update this README with the real URL once the deployment succeeds. Live URL: **pending deployment**.

## Team roster (replace with actual names)

Project Lead; Systems Architect; Security & Compliance Engineer; Full-Stack Developer; QA & Simulation Analyst.

## Curriculum mapping

| QMODSIM modules | Models |
|---|---|
| 1, 3 | Exponential arrivals and Gaussian NHPP intensity |
| 2, 10 | Entropy and keyspace |
| 4 | Seeded FAIR Monte Carlo |
| 5 | Absorbing Markov chains |
| 6 | M/M/c/K queue |
| 7 | Mixed strategy game |
| 11 | Z-score |
| 12 | Series-parallel availability |

All engines are in `src/engines/models.ts`, separate from browser UI `src/app.ts`. FAIR executes in `src/risk-worker.ts`. Lab, Scenarios and Codex share parameters. Verification is available from the navigation bar.

## Evidence

- [Specification](SPEC.md)
- [Design system](DESIGN_SYSTEM.md)
- [Security and skill audit](SECURITY_AUDIT.md)
- [AI usage](AI_USAGE.md)
- [Mathematical verification](MATHEMATICAL_VERIFICATION.md)
- [Unit test output](TEST_RESULTS.txt)

## Scope deviations

This is a dependency-light prototype using strict TypeScript and native DOM/Canvas, not React 19/Vite/Tailwind/Chart.js/Vitest, because the package registry was unavailable during creation. Node test runner replaces Vitest. The visual device stream, adherence and triage are illustrative; the model does not implement a clinical backend, FHIR relay, real signing, priority queue, actual authentication or real isolation. Signature fork is conceptual; priority fork uses additional workers as a proxy. No external skill audit or browser performance certification has been performed. See audit and mathematical results for unresolved acceptance targets.
