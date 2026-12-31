// Lader automatiske spillere gennemføre banerne. Kør: node test/balance.mjs
//   klog:     bygger på de pladser, der dækker mest sti, og blander vaskedyrene
//   tilfældig: bruger alle dråber tilfældigt, og venter ofte med at bruge dem (som et barn, der prøver sig frem)
//   doven:    bygger kun ét vaskedyr
import { Sim } from '../src/sim.js';
import { LEVELS, TOWERS, unlockedAfter } from '../src/data.js';

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const any = (l) => l[Math.floor(rnd() * l.length)];
const coverage = (s, i, r) => s.paths.reduce((n, p) => n + p.points.filter(([x, y]) => Math.hypot(x - s.level.spots[i][0], y - s.level.spots[i][1]) < r).length, 0);

const bots = {
  klog(s) {
    for (let guard = 0; guard < 30; guard++) {
      const free = s.towers.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0);
      const have = s.towers.filter(Boolean).length;
      const up = s.towers.map((t, i) => (t && s.upgradeCost(i) ? i : -1)).filter((i) => i >= 0);
      if (up.length && have >= 3 && have % 2) {
        const i = up.sort((a, b) => s.towers[a].level - s.towers[b].level)[0];
        if (!s.upgrade(i)) return; continue;
      }
      if (!free.length) { if (!up.length || !s.upgrade(up[0])) return; continue; }
      const type = s.unlocked.towers[have % s.unlocked.towers.length];
      const spot = free.sort((a, b) => coverage(s, b, TOWERS[type].range) - coverage(s, a, TOWERS[type].range))[0];
      if (!s.build(spot, type)) return;
    }
  },
  tilfældig(s) {
    for (let guard = 0; guard < 12; guard++) {
      if (rnd() < 0.3) return;
      const i = Math.floor(rnd() * s.towers.length);
      if (s.towers[i]) s.upgrade(i); else s.build(i, any(s.unlocked.towers));
    }
  },
  doven(s) { if (!s.towers.some(Boolean)) s.build(0, 'frog'); },
};

let bad = 0;
for (const [name, bot] of Object.entries(bots)) {
  console.log('\n' + name);
  LEVELS.forEach((lv, li) => {
    const runs = name === 'tilfældig' ? 200 : 1;
    let stars = 0, retries = 0, time = 0, worst = 0, won = 0, maxDrops = 0; const per = lv.waves.map(() => 0);
    for (let r = 0; r < runs; r++) {
      const s = new Sim(li, unlockedAfter(li));
      let t = 0;
      while (!s.done && s.retries < 25) {
        bot(s);
        s.startWave();
        const w = s.wave;
        let next = 5;
        while (s.running) {
          s.step(1 / 30); t += 1 / 30; s.events.length = 0;
          maxDrops = Math.max(maxDrops, s.drops);
          if ((next -= 1 / 30) < 0) { next = name === 'klog' ? 3 : 7; bot(s); if (name === 'klog') s.rain(); }
        }
        if (s.wave === w) per[w]++;
      }
      won += s.done; stars += s.stars || 0; retries += s.retries; worst = Math.max(worst, s.retries); time += t;
    }
    console.log(`  bane ${li + 1}: klaret ${Math.round(100 * won / runs)}%  stjerner ${(stars / runs).toFixed(1)}  omkampe ${(retries / runs).toFixed(2)} (værst ${worst})  tid ${(time / runs / 60).toFixed(1)} min  flest dråber ${maxDrops}  omkampe pr. bølge ${per.map((p) => (p / runs).toFixed(1)).join(' ')}`);
    if (name !== 'doven' && won < runs) bad++;
  });
}
// Pladserne må hverken ligge på stien, oven i hinanden eller for langt væk.
LEVELS.forEach((lv, li) => {
  const s = new Sim(li, unlockedAfter(li));
  lv.spots.forEach(([x, y], i) => {
    const d = Math.min(...s.paths.flatMap((p) => p.points.map(([a, b]) => Math.hypot(a - x, b - y))));
    const o = Math.min(...lv.spots.filter((_, j) => j !== i).map(([a, b]) => Math.hypot(a - x, b - y)));
    if (d < 56 || d > 115 || o < 84 || y > 560 || y < 80) { bad++; console.log(`bane ${li + 1} plads ${i} (${x},${y}): sti ${d.toFixed(0)}, nabo ${o.toFixed(0)}`); }
  });
});
process.exit(bad ? 1 : 0);
