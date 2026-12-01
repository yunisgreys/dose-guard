# Design system
Medication teal for normal, amber for warnings, coral for critical; flat 1px borders, no gradients. Responsive dashboard with controls alongside telemetry and triage, tabular monospace metrics, persistent theme. Canvases read current CSS tokens each frame.

## Dependency graph
```
index.html → app.ts → engines/models.ts
                  → risk-worker.ts → engines/models.ts
style.css → browser theme
Node tests → compiled engines/models.js
```

## Wireframe
```
DOSE-GUARD   Lab | Scenarios | Codex | Verification | Theme
Heading and simulation-only banner
Metric cards
Controls    Caregiver triage
            Canvas telemetry / queue / risk
Validation table on request
```
Contrast and 60 FPS target require manual browser measurement.
