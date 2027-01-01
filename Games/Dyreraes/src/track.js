// Gør en banes punkter til en lukket, blød vej, der kan slås op i efter afstand (i pixels fra startlinjen).
const STEP = 10;
export const turn = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };   // korteste vej fra vinkel a til b

export function makeTrack(pts) {
  const n = pts.length, fine = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pts[(i + k + n) % n]);
    for (let k = 0; k < 40; k++) {
      const t = k / 40, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      fine.push([f(0), f(1)]);
    }
  }
  // Glat alle sving, så ingen er skarpere, end at bilen kan nå rundt
  for (let r = 0; r < 420; r++) for (let j = 0, q = fine.map((p) => [...p]), m = q.length; j < m; j++) for (const z of [0, 1]) fine[j][z] = (q[(j + m - 2) % m][z] + q[j][z] * 2 + q[(j + 2) % m][z]) / 4;
  let length = 0;
  const dist = fine.map((p, i) => { const q = fine[(i + 1) % fine.length], at = length; length += Math.hypot(q[0] - p[0], q[1] - p[1]); return at; });
  const N = Math.round(length / STEP), step = length / N, P = [];
  for (let i = 0, j = 0; i < N; i++) {          // lige langt mellem alle punkter
    while (j < fine.length - 1 && dist[j + 1] <= i * step) j++;
    const p = fine[j], q = fine[(j + 1) % fine.length], t = (i * step - dist[j]) / (((dist[j + 1] ?? length) - dist[j]) || 1);
    P.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  }
  const wrap = (d) => ((d % length) + length) % length;
  // Punktet d pixels henne, skubbet side pixels til højre. a er vejens retning.
  function at(d, side = 0) {
    const u = wrap(d) / step, i = Math.floor(u) % N, t = u - Math.floor(u), p = P[i], q = P[(i + 1) % N], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    return { x: p[0] + (q[0] - p[0]) * t - Math.sin(a) * side, y: p[1] + (q[1] - p[1]) * t + Math.cos(a) * side, a };
  }
  // Hvor på vejen er (x, y)? Der ledes kun tæt på det sidste sted (d0), så man ikke kan springe et stykke over.
  function near(x, y, d0, reach = 16) {
    const i0 = Math.round(wrap(d0) / step);
    let best = 1e12, d = 0, side = 0;
    for (let k = -reach; k <= reach; k++) {
      const i = (i0 + k + N * 2) % N, p = P[i], q = P[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1];
      const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))), ex = x - p[0] - dx * t, ey = y - p[1] - dy * t, e = ex * ex + ey * ey;
      if (e < best) { best = e; d = (i + t) * step; side = Math.sign(dx * ey - dy * ex) * Math.sqrt(e); }
    }
    return { d: wrap(d), side };
  }
  return { points: P, length, step, at, near, wrap };
}
