// Gør en liste af punkter til en blød kurve, der kan slås op i efter afstand (i pixels).
export function makePath(pts) {
  const out = [];
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      const f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  const dist = [0];
  for (let i = 1; i < out.length; i++) dist.push(dist[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const length = dist[dist.length - 1];
  return {
    points: out, length,
    at(d) {
      if (d <= 0) return { x: out[0][0], y: out[0][1] };
      if (d >= length) return { x: out[out.length - 1][0], y: out[out.length - 1][1] };
      let lo = 0, hi = dist.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (dist[m] <= d) lo = m; else hi = m; }
      const t = (d - dist[lo]) / (dist[hi] - dist[lo] || 1);
      return { x: out[lo][0] + (out[hi][0] - out[lo][0]) * t, y: out[lo][1] + (out[hi][1] - out[lo][1]) * t };
    },
  };
}
