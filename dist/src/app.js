import { intensity, queue, markov, zscore, entropy, game, reliability, verify, rng, normal, fidelity } from './engines/models.js';
const by = (id) => document.getElementById(id);
const app = by('app');
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
const p = { base: 20, surge: 3, storm: 2, width: 1, mu: 25, c: 4, K: 200, threshold: 3.5, window: 30, infection: .2, isolation: .1, alphabet: 10, length: 4, rate: 10, frequency: 3, severity: 500000, cost: 150000, audit: 40, wifi: 1000, lte: 2000, repair: 2, hour: 7 };
let tab = 'lab', tick = 0;
let risk;
let riskKey = '';
let metrics = [];
let status;
let charts = [];
let history = Array.from({ length: 120 }, (_, i) => 12 + Math.sin(i) * .8);
const r = rng(81);
let signed = false;
let priority = false;
let before = '';
const worker = new Worker(new URL('./risk-worker.js', import.meta.url), { type: 'module' });
worker.onmessage = (e) => { if (e.data.key === riskKey) {
    risk = e.data.result;
    update();
} };
function requestRisk() { const key = [p.frequency, p.severity, p.isolation, p.cost].join(','); if (key !== riskKey) {
    riskKey = key;
    risk = undefined;
    worker.postMessage({ key, args: [42, p.frequency, p.severity, p.isolation * .9, p.cost] });
} }
function panel(title, parent) { const d = el('article', '', 'panel'); d.append(el('h3', title)); parent.append(d); return d; }
function metric(title, parent) { const d = panel(title, parent), v = el('div', '—', 'metric'); d.append(v); metrics.push(v); }
function control(parent, key, label, min, max, step) { const l = el('label', label), o = el('output', String(p[key])), i = document.createElement('input'); i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(p[key]); i.setAttribute('aria-label', label); l.append(o, i); i.oninput = () => { p[key] = Math.max(min, Math.min(max, Number(i.value))); o.textContent = String(p[key]); update(); }; parent.append(l); }
function canvas(parent, title, draw) { const d = panel(title, parent), c = document.createElement('canvas'); c.setAttribute('aria-label', title); d.append(c); charts.push({ c, draw }); }
function color(n) { return getComputedStyle(document.body).getPropertyValue('--' + n).trim(); }
function line(ctx, w, h, values, max) { ctx.strokeStyle = color('line'); for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, h * i / 4);
    ctx.lineTo(w, h * i / 4);
    ctx.stroke();
} ctx.strokeStyle = color('teal'); ctx.beginPath(); values.forEach((v, i) => { const x = i * w / (values.length - 1), y = h - 8 - v / Math.max(max, .000001) * (h - 16); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
const lambda = () => intensity(p.hour, p.base, p.surge, p.storm, p.width);
const qnow = () => queue(lambda(), p.mu, p.c, p.K);
const money = (n) => '₱' + Math.round(n).toLocaleString('en-PH');
function lab() {
    const g = el('div', '', 'grid');
    app.append(g);
    ['Adherence · simulated', 'Arrival rate · packets/s', 'Gateway utilization', 'Packet loss', 'Mean time · ms', 'Annual risk · PHP', 'Alert availability', 'VaR 95% · PHP'].forEach(t => metric(t, g));
    const layout = el('div', '', 'layout'), controls = panel('Simulation controls', layout), right = el('div');
    layout.append(right);
    app.append(layout);
    const configs = [['hour', 'Hour of day', 0, 23, .1], ['base', 'Baseline packets/s', 1, 80, 1], ['surge', 'Morning surge amplitude', 0, 5, .1], ['width', 'Morning surge width (h)', .2, 2, .1], ['storm', 'Sync storm multiplier', 0, 5, .1], ['mu', 'Service rate per worker', 1, 60, 1], ['c', 'Gateway workers', 1, 12, 1], ['K', 'Total capacity K', 12, 500, 1], ['threshold', 'Anomaly threshold σ', 2, 5, .1], ['window', 'Detection window', 5, 60, 1], ['infection', 'Infection probability', .01, .8, .01], ['isolation', 'Isolation strength', .01, .9, .01], ['alphabet', 'Credential alphabet size', 10, 94, 1], ['length', 'PIN length', 4, 16, 1], ['rate', 'Guesses/s', 1, 1000, 1], ['frequency', 'Annual threat frequency', 1, 10, .1], ['severity', 'Loss severity PHP', 100000, 2000000, 10000], ['cost', 'Control cost PHP', 10000, 1000000, 10000], ['audit', 'Audit cost', 1, 399, 1], ['wifi', 'Wi-Fi MTBF hours', 100, 5000, 100], ['lte', 'LTE MTBF hours', 100, 5000, 100], ['repair', 'Repair hours', .1, 24, .1]];
    configs.forEach(x => control(controls, ...x));
    status = panel('Caregiver triage / simulated alerts', right);
    const visuals = el('div', '', 'grid');
    right.append(visuals);
    canvas(visuals, '24-hour arrival intensity', (ctx, w, h) => line(ctx, w, h, Array.from({ length: 96 }, (_, i) => intensity(i / 4, p.base, p.surge, p.storm, p.width)), p.base * (1 + p.surge + p.storm + 2)));
    canvas(visuals, 'Weekly pill compartment ring', (ctx, w, h) => { for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 55, i * 2 * Math.PI / 7 + .05, (i + 1) * 2 * Math.PI / 7 - .05);
        ctx.lineWidth = 24;
        ctx.strokeStyle = color((i + Math.floor(tick / 5)) % 7 === 0 ? 'red' : i === 4 ? 'amber' : 'teal');
        ctx.stroke();
    } ctx.lineWidth = 1; ctx.fillStyle = color('text'); ctx.textAlign = 'center'; ctx.fillText('7 days', w / 2, h / 2); });
    canvas(visuals, 'Inhaler actuation trace', (ctx, w, h) => line(ctx, w, h, Array.from({ length: 100 }, (_, i) => (i + tick) % 17 === 0 ? 1 : .05), 1.2));
    canvas(visuals, 'Insulin dose timeline / Z-score', (ctx, w, h) => { line(ctx, w, h, history.slice(-60), 22); const z = zscore(history.at(-1), history.slice(-p.window - 1, -1)); ctx.fillStyle = color(z.z >= p.threshold ? 'red' : 'text'); ctx.fillText('Z = ' + z.z.toFixed(2), 8, 15); });
    canvas(visuals, '500-device constellation / four tiers', (ctx, w, h) => { const m = markov(p.infection, p.isolation); for (let i = 0; i < 500; i++) {
        const tier = Math.floor(i / 125), j = i % 125;
        ctx.fillStyle = color((i * 17 + tick) % 100 < 100 * m.B[0][1] ? 'red' : (i * 13 + tick) % 100 < 100 * p.isolation ? 'teal' : 'muted');
        ctx.fillRect(8 + tier * w / 4 + (j % 10) * (w / 4 - 12) / 10, 8 + Math.floor(j / 10) * (h - 12) / 13, 3, 3);
    } });
    canvas(visuals, 'Gateway occupancy distribution', (ctx, w, h) => { const q = qnow(); line(ctx, w, h, q.p, Math.max(...q.p) * 1.1); });
    canvas(visuals, 'Annual loss distribution / 10,000 trials', (ctx, w, h) => { if (!risk)
        return; const bins = Array(24).fill(0), max = risk.loss.at(-1); risk.loss.forEach(v => bins[Math.min(23, Math.floor(v / max * 24))]++); ctx.fillStyle = color('teal'); bins.forEach((v, i) => ctx.fillRect(i * w / 24, h - v / Math.max(...bins) * (h - 15), w / 24 - 2, v / Math.max(...bins) * (h - 15))); ctx.fillStyle = color('amber'); ctx.fillRect(risk.var95 / max * w, 0, 2, h); });
    canvas(visuals, 'Loss exceedance curve', (ctx, w, h) => { if (!risk)
        return; const a = risk.loss, max = a.at(-1); ctx.strokeStyle = color('teal'); ctx.beginPath(); for (let i = 0; i < a.length; i += 50) {
        const x = a[i] / max * w, y = 8 + i / a.length * (h - 16);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    } ctx.stroke(); ctx.fillStyle = color('amber'); ctx.fillRect(risk.var95 / max * w, 0, 2, h); });
    update();
}
function summary() { const q = qnow(), m = markov(p.infection, p.isolation), e = entropy(p.alphabet, p.length, p.rate), g = game(p.audit); return `λ ${lambda().toFixed(2)} packets/s | ρ ${q.rho.toFixed(3)} | Loss ${(q.drop * 100).toExponential(3)}% | L ${q.L.toFixed(2)} | W ${q.W.toFixed(3)} s | Quarantine ${(m.B[0][0] * 100).toFixed(1)}% | Absorption ${m.t[0].toFixed(1)} steps | H ${e.H.toFixed(2)} bits | Keyspace ${e.S.toExponential(2)} | Guess time ${e.seconds.toExponential(2)} s | Audit ${(g.audit * 100).toFixed(1)}% | Attack ${(g.attack * 100).toFixed(1)}% | ALE ${risk ? money(risk.after) : 'pending'} | ROSI ${risk ? (risk.rosi * 100).toFixed(1) + '%' : 'pending'}`; }
function update() { requestRisk(); const q = qnow(), rel = reliability(p.wifi, p.lte, p.repair); if (tab === 'lab' && metrics.length) {
    const vals = ['94.4% (preset)', lambda().toFixed(2), (q.rho * 100).toFixed(1) + '%', (q.drop * 100).toExponential(3) + '%', (q.W * 1000).toFixed(1), risk ? money(risk.ale) : 'Computing…', (rel * 100).toFixed(4) + '%', risk ? money(risk.var95) : 'Computing…'];
    metrics.forEach((v, i) => v.textContent = vals[i]);
    status.replaceChildren(el('h3', 'Caregiver triage / synthetic alerts'), el('p', 'DG-021 · Missed dose → caregiver alert • DG-387 · Dose deviation → clinic review', 'warning'), el('p', summary()));
} if (tab === 'scenarios') {
    const z = fidelity(p.threshold, p.window);
    status.replaceChildren(el('h3', 'Before decision'), el('p', before || summary()), el('h3', 'After decision'), el('p', summary()), el('p', `TPR ${(z.tpr * 100).toFixed(1)}% | FAR ${(z.far * 100).toFixed(2)}% | Signed payload concept ${signed ? 'on' : 'off'} | Priority lane proxy ${priority ? 'on' : 'off'}`));
} }
function scenarios() { const data = [['01 / The 7:00 AM Dose Window Rush', 'A morning surge and reconnect storm overload the gateway.', [['Raise workers to 6', () => { p.c = 6; }], ['Enlarge capacity to 400', () => { p.K = 400; }], ['Priority lane proxy (6 workers)', () => { priority = true; p.c = 6; }], ['No action', () => { p.c = 4; p.K = 200; priority = false; }]]], ['02 / The Forged Dose Taken Log', 'Altered insulin telemetry challenges statistical detection.', [['Threshold 3.0σ', () => { p.threshold = 3; }], ['Threshold 4.0σ', () => { p.threshold = 4; }], ['Require signatures (concept)', () => { signed = true; }], ['Lower audit cost', () => { p.audit = 20; }]]], ['03 / Ransomware Through a Compromised Home Hub', 'Simulate defensive isolation across device tiers.', [['Flat network', () => { p.isolation = .1; }], ['Zero Trust', () => { p.isolation = .8; }], ['Patch wave', () => { p.infection = .05; }], ['Isolate tier', () => { p.isolation = .9; }]]], ['04 / Caregiver Portal Brute Force', 'Compare theoretical credential strength.', [['Six digit PIN', () => { p.length = 6; }], ['Alphanumeric', () => { p.alphabet = 62; p.length = 12; }], ['Rate limiting', () => { p.rate = 1; }]]]]; const grid = el('div', '', 'grid'); app.append(grid); status = panel('Current modeled outcome', app); for (const [title, story, choices] of data) {
    const d = panel(title, grid);
    d.classList.add('scenario');
    d.append(el('p', story));
    for (const [label, fn] of choices) {
        const b = el('button', label);
        b.onclick = () => { before = summary(); fn(); update(); };
        d.append(b);
    }
} update(); }
function codex() { const items = [['Stochastic arrivals', 'λ(t) = λ_base + Σ Aᵢ exp(−(t−tᵢ)²/(2σᵢ²))', 'Packets per second. Exponential waiting times under constant intensity; Gaussian pulses vary the rate.'], ['Finite queue', 'pₙ = pₙ₋₁ λ / (min(n,c) μ); L = λ_eff W', 'Normalize weights to one. K includes in-service packets. λ_eff = λ(1−p_K).'], ['Absorbing Markov chain', 'N = (I − Q)⁻¹; B = NR; t = N·1', 'Normal, probed, compromised, quarantined, bricked. Last two are absorbing.'], ['FAIR', 'ALE = mean annual loss; ROSI = (ALE_base − ALE_after − cost)/cost', 'Beta-PERT frequency proxy and lognormal loss severity; PHP; 10,000 seeded trials.'], ['Anomaly detector', 'Z = |x − μ| / σ', 'Use previous W observations only. A point exactly 3.5 population σ is not guaranteed to be detected.'], ['Entropy', 'H = L log₂ A; S = Aᴸ; T = S/(2r)', 'Uniform independent characters assumed; expected guesses, not a real cracking tool.'], ['Game theory', 'P(attack) = C/(G+F); P(audit) = G/(G+F)', 'Payoff convention: audit costs C, successful attack gains G, caught attack penalty F.'], ['Availability', 'A = MTBF/(MTBF+MTTR); A_parallel = 1−(1−A₁)(1−A₂)', 'Assume independent component failures and steady-state availability.'], ['Privacy crosswalk', 'RA 10173 §13 / §20; NPC breach notification', 'Synthetic records only; proposed production controls include pseudonymization, encryption and incident response. No claim of legal compliance.']]; for (const [t, f, d] of items) {
    const a = panel(t, app);
    a.append(el('p', f, 'formula'), el('p', d));
} }
function render() { app.replaceChildren(); charts = []; metrics = []; by('heading').textContent = tab === 'lab' ? 'Adherence command center' : tab === 'scenarios' ? 'Incident scenarios' : 'Mathematical codex'; document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab)); if (tab === 'lab')
    lab();
else if (tab === 'scenarios')
    scenarios();
else
    codex(); }
function validation() { const d = by('validation'); d.hidden = false; d.replaceChildren(el('h2', 'Verification & validation')); const table = document.createElement('table'); for (const row of [['Target', 'Standard', 'Measured', 'Result'], ...verify(lambda(), p.mu, p.c, p.K, p.threshold, p.window, p.infection, p.isolation, p.frequency, p.severity, p.cost).map(x => [x.target, x.standard, x.measured, x.passed ? 'PASS' : 'FAIL'])]) {
    const tr = document.createElement('tr');
    row.forEach(v => tr.append(el('td', v, v === 'PASS' ? 'pass' : v === 'FAIL' ? 'fail' : '')));
    table.append(tr);
} d.append(table); d.scrollIntoView({ behavior: 'smooth' }); }
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
by('verify').onclick = validation;
by('theme').onclick = () => { document.body.classList.toggle('light'); try {
    localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
}
catch { } };
try {
    document.body.classList.toggle('light', localStorage.getItem('theme') === 'light');
}
catch { }
;
render();
setInterval(() => { tick++; history.push(12 + normal(r) * .8 + (tick % 17 === 0 ? 5 : 0)); history = history.slice(-120); }, 1000);
function frame() { charts.forEach(({ c, draw }) => { const w = c.clientWidth, h = c.clientHeight; if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
} const ctx = c.getContext('2d'); if (ctx) {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
} }); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
