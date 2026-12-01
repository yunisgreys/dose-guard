export function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return (s + .5) / 4294967296; }; }
export function normal(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
export function intensity(h, b, a, s, w = 1) { return b * (1 + a * Math.exp(-((h - 7) ** 2) / (2 * w * w)) + 2 * Math.exp(-((h - 21) ** 2) / 2) + s * Math.exp(-((h - 8) ** 2) / .32)); }
export function queue(lambda, mu, c, K) { if (lambda < 0 || mu <= 0 || c < 1 || K < c || K > 1000 || !Number.isInteger(c) || !Number.isInteger(K))
    throw Error('Invalid queue'); const logs = [0]; for (let n = 1; n <= K; n++)
    logs.push(lambda === 0 ? -Infinity : logs[n - 1] + Math.log(lambda / (Math.min(n, c) * mu))); const m = Math.max(...logs), w = logs.map(v => Math.exp(v - m)), s = w.reduce((a, b) => a + b, 0), p = w.map(v => v / s), drop = p[K], L = p.reduce((a, b, i) => a + b * i, 0), eff = lambda * (1 - drop); return { rho: lambda / (c * mu), drop, L, eff, W: eff ? L / eff : 0, p }; }
export function inverse(a) { const n = a.length, b = a.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => +(i === j))]); for (let i = 0; i < n; i++) {
    let k = i;
    for (let j = i + 1; j < n; j++)
        if (Math.abs(b[j][i]) > Math.abs(b[k][i]))
            k = j;
    [b[i], b[k]] = [b[k], b[i]];
    const d = b[i][i];
    if (Math.abs(d) < 1e-12)
        throw Error('Singular');
    b[i] = b[i].map(x => x / d);
    for (let j = 0; j < n; j++)
        if (j !== i) {
            const f = b[j][i];
            b[j] = b[j].map((x, l) => x - f * b[i][l]);
        }
} return b.map(r => r.slice(n)); }
export function markov(a, q) { const P = [[1 - a, a, 0, 0, 0], [.15, .85 - a, a, 0, 0], [0, 0, 1 - q - .08, q, .08], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]], N = inverse(P.slice(0, 3).map((r, i) => r.slice(0, 3).map((v, j) => +(i === j) - v))), B = N.map(r => [r[2] * q, r[2] * .08]), t = N.map(r => r.reduce((s, v) => s + v, 0)); return { P, N, B, t }; }
export function zscore(x, h) { const mean = h.reduce((s, v) => s + v, 0) / h.length, sd = Math.sqrt(h.reduce((s, v) => s + (v - mean) ** 2, 0) / h.length); return { mean, sd, z: sd ? Math.abs(x - mean) / sd : x === mean ? 0 : Infinity }; }
export function entropy(a, l, r) { return { H: l * Math.log2(a), S: a ** l, seconds: a ** l / (2 * r) }; }
export function game(c, g = 100, f = 300) { return { attack: c / (g + f), audit: g / (g + f) }; }
export const availability = (m, t) => m / (m + t);
export function reliability(w, l, t) { return .99995 ** 3 * (1 - (1 - availability(w, t)) * (1 - availability(l, t))); }
function gamma(k, r) { const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); while (true) {
    const x = normal(r), v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(r()) < .5 * x * x + d - d * v + d * Math.log(v))
        return d * v;
} }
export function fair(seed, f, s, mit, cost, n = 10000) { const r = rng(seed), loss = new Float64Array(n); let sum = 0; for (let i = 0; i < n; i++) {
    const a = gamma(3, r), b = gamma(3, r);
    loss[i] = f * (.5 + a / (a + b)) * s * Math.exp(.35 * normal(r) - .35 ** 2 / 2);
    sum += loss[i];
} loss.sort(); const ale = sum / n, after = ale * (1 - mit); return { ale, after, var95: loss[Math.ceil(.95 * n) - 1], median: loss[Math.floor(n / 2)], rosi: (ale - after - cost) / cost, loss }; }
export function arrivals(seed, l, n = 100000) { const r = rng(seed); let s = 0, s2 = 0; for (let i = 0; i < n; i++) {
    const x = -Math.log(r()) / l;
    s += x;
    s2 += x * x;
} return { mean: s / n, variance: s2 / n - (s / n) ** 2 }; }
export function fidelity(t, w) { const r = rng(123); let tp = 0, fp = 0; for (let i = 0; i < 3000; i++) {
    const h = Array.from({ length: w }, () => normal(r));
    if (zscore(normal(r), h).z >= t)
        fp++;
    if (zscore(3.5, h).z >= t)
        tp++;
} return { tpr: tp / 3000, far: fp / 3000 }; }
export function verify(l = 80, mu = 25, c = 6, K = 400, t = 3.5, w = 30, a = .2, q = .7, f = 3, s = 500000, cost = 150000) { const x = arrivals(42, l), v = queue(l, mu, c, K), m = markov(a, q), j = fair(42, f, s, .65, cost), k = fair(71, f, s, .65, cost), z = fidelity(t, w), e = entropy(10, 6, 1), rel = reliability(1000, 2000, 2); const rows = []; const add = (target, standard, n, passed) => rows.push({ target, standard, measured: n.toPrecision(7), passed }); const mean = Math.abs(x.mean * l - 1), variance = Math.abs(x.variance * l * l - 1); add('Arrival mean', 'error ≤ 0.02', mean, mean <= .02); add('Arrival variance', 'error ≤ 0.02', variance, variance <= .02); const residual = Math.abs(v.L - v.eff * v.W); add('Little’s Law', 'residual < 0.00001', residual, residual < 1e-5); add('Queue loss', 'probability < 0.00001', v.drop, v.drop < 1e-5); const err = Math.max(...m.P.map(r => Math.abs(r.reduce((s, v) => s + v, 0) - 1)), ...m.B.map(r => Math.abs(r[0] + r[1] - 1))); add('Markov conservation', 'error < 0.00001', err, err < 1e-5 && m.N.every(r => r.every(v => v >= 0))); const diff = Math.abs(j.ale - k.ale) / ((j.ale + k.ale) / 2); add('FAIR convergence', 'difference ≤ 0.015', diff, diff <= .015 && j.var95 >= j.median); add('Anomaly TPR', '≥ 0.99', z.tpr, z.tpr >= .99); add('Anomaly FAR', '≤ 0.001', z.far, z.far <= .001); add('PIN entropy', '19.9315686 bits', e.H, e.S === 1e6); add('Nash indifference', 'residual < 0.00001', Math.abs(100 - game(40).audit * 400), Math.abs(100 - game(40).audit * 400) < 1e-5); add('Availability', '≥ 0.9995', rel, rel >= .9995); return rows; }
