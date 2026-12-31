// Spiller spillet i en rigtig browser med tastaturet. Kør en server i Games/ (python3 -m http.server 8123), og så: node test/play.cjs [mappe til billeder]
const { chromium } = require('playwright');
const out = process.argv[2], URL_ = 'http://localhost:8123/Mudderdyr/index.html?skala=';
const errs = [];
(async () => {
  const b = await chromium.launch();
  const open = async (q = '', store, z = 0.5) => {
    const c = await b.newContext({ viewport: { width: 960, height: 600 } });
    if (store) await c.addInitScript((s) => { if (!localStorage.getItem('mudderdyr-v1')) localStorage.setItem('mudderdyr-v1', s); }, JSON.stringify(store));
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await p.goto(URL_ + z + q); await p.waitForFunction(() => window.mudderdyr?.scene.getScenes(true).length); await p.waitForTimeout(500);
    return p;
  };
  const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
  const info = (p) => p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'), s = g.sim; return { wave: s.wave, run: s.running, drops: s.drops, sheets: s.sheets, done: s.done, retries: s.retries, menu: !!g.menu, cur: g.nodes.indexOf(g.cur), kind: g.cur.kind, towers: s.towers.filter(Boolean).length }; });
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + m); if (!c) errs.push(m); };

  let jobs = [
    async () => {   // en ny spiller, kun tastatur, bane 1 i rigtig hastighed
      const p = await open('', null, 1); await shot(p, 'kort-ny');
      await p.keyboard.press('Space'); await p.waitForFunction(() => mudderdyr.scene.isActive('Play')); await p.waitForTimeout(1200);
      await p.keyboard.press('Space'); await p.waitForTimeout(250); await shot(p, 'menu');
      const d0 = (await info(p)).drops; ok((await info(p)).menu, 'mellemrum åbner menuen');
      await p.keyboard.press('Space'); await p.waitForTimeout(300);
      ok((await info(p)).towers === 1 && (await info(p)).drops === d0 - 3, 'frøen er købt for 3');
      await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100); await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(400);
      const i = await info(p); ok(i.towers === 2 && i.kind === 'start', 'efter to frøer står markøren på start');
      await shot(p, 'klar'); await p.keyboard.press('Space'); await p.waitForTimeout(9000); await shot(p, 'kamp1');
      ok((await info(p)).run, 'bølgen kører');
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); await shot(p, 'hjem'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      ok(!(await info(p)).menu, 'Esc lukker menuen igen');
    },
    async () => {   // mus: byg, klik på et dyr, fjern igen
      const p = await open('&bane=1');
      await p.mouse.click(370, 235); await p.waitForTimeout(250);
      const c = await p.evaluate(() => { const m = mudderdyr.scene.getScene('Play').menu; return m && [m.cards[0].x, m.cards[0].y]; });
      ok(!!c, 'klik åbner menuen'); await p.mouse.click(...c); await p.waitForTimeout(250);
      ok((await info(p)).towers === 1, 'klik køber'); ok(!(await info(p)).menu, 'klik på kort åbner ikke en ny menu');
      await p.mouse.click(370, 230); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const m = mudderdyr.scene.getScene('Play').menu; return [m.cards[1].x, m.cards[1].y]; });
      await p.mouse.click(...r); await p.waitForTimeout(250); const i = await info(p);
      ok(i.towers === 0 && i.drops === 7, 'fjern giver alt tilbage');
    },
    async () => {   // alle punkter kan nås med piletasterne på alle baner
      for (let l = 1; l <= 6; l++) {
        const p = await open('&bane=' + l);
        const miss = await p.evaluate(() => {
          const g = mudderdyr.scene.getScene('Play'), all = g.active(), miss = [];
          for (const from of all) { const seen = new Set([from]), q = [from];
            while (q.length) { const n = q.pop(); for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.go(n, true); g.arrow(...d); if (!seen.has(g.cur)) { seen.add(g.cur); q.push(g.cur); } } }
            if (seen.size < all.length) miss.push(all.filter((n) => !seen.has(n)).map((n) => n.kind + (n.i ?? ''))); }
          return miss; });
        ok(!miss.length, `bane ${l}: alt kan nås med pilene ${JSON.stringify(miss.slice(0, 3))}`);
        await p.context().close();
      }
    },
    ...[1, 2, 3, 4, 5, 6].map((l) => async () => {   // gennemspil hver bane i ti gange fart
      const p = await open('&bane=' + l, { stars: [3, 3, 3, 3, 3, 0].map((s, i) => (i < l - 1 ? s : 0)), found: ['pig', 'mouse', 'panda', 'fox'] }, l % 5 === 1 ? 1 : 0.5);
      const r = await p.evaluate(async () => {
        const g = mudderdyr.scene.getScene('Play'), s = g.sim, t0 = performance.now(); let n = 0;
        while (!s.done && performance.now() - t0 < 45000) {
          const type = s.unlocked.towers[n % s.unlocked.towers.length], i = s.towers.findIndex((t) => !t);
          if (i >= 0 && n < 7 ? s.build(i, type) : s.upgrade(n % s.towers.length)) n++; else if (n >= 7) n++;
          if (g.busy <= 0) s.startWave();
          if (s.rainReady) s.rain();
          g.drain();
          for (let j = 0; j < 40; j++) { s.step(1 / 30); g.drain(); }
          await new Promise((r) => requestAnimationFrame(r));
          
        }
        return { done: s.done, stars: s.stars, retries: s.retries, images: g.children.length };
      });
      ok(r.done, `bane ${l} spillet igennem ${JSON.stringify(r)}`);
      await p.waitForFunction(() => mudderdyr.scene.getScene('Play').canLeave, null, { timeout: 20000 }); await p.waitForTimeout(200); await shot(p, 'sejr' + l);
      await p.keyboard.press('Space');
      await p.waitForFunction(() => mudderdyr.scene.isActive('Map'), null, { timeout: 8000 }); await p.waitForTimeout(600);
      if (l === 6) await shot(p, 'kort-slut');
      await p.context().close();
    }),
    async () => {   // omkamp: ingen vaskedyr
      const p = await open('&bane=1');
      await p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'), s = g.sim; s.wave = 1; s.startWave(); g.drain(); for (let i = 0; i < 1200 && s.running; i++) { s.step(1 / 30); g.drain(); } });
      await p.waitForTimeout(1300); await shot(p, 'omkamp'); await p.waitForTimeout(1500);
      const i = await info(p); ok(i.retries === 1 && i.sheets === 5 && i.drops === 13 && !i.run, 'omkamp giver rene lagner og 6 dråber');
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(50);
    },
  ];
  const only = process.argv[3]; if (only) jobs = only.split(",").map((i) => jobs[i]);   // fx 8,9 kører kun de to
  const work = async () => { while (jobs.length) { const j = jobs.shift(); await j().catch((e) => errs.push(String(e))); } };
  await Promise.all([work(), work()]);
  await b.close();
  console.log(errs.length ? 'FEJL:\n' + [...new Set(errs)].join('\n') : 'Alt i orden'); process.exit(errs.length ? 1 : 0);
})();
