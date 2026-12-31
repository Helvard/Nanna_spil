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
      for (const l of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'endless']) {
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
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((l) => async () => {   // gennemspil hver bane i ti gange fart
      const p = await open('&bane=' + l, { stars: Array.from({ length: 12 }, (_, i) => (i < l - 1 ? 3 : 0)), been: l > 6, found: ['pig', 'mouse', 'panda', 'fox'] }, l % 5 === 1 ? 1 : 0.5);
      const r = await p.evaluate(async () => {
        const g = mudderdyr.scene.getScene('Play'), s = g.sim, t0 = performance.now(); let n = 0;
        while (!s.done && performance.now() - t0 < 45000) {
          const type = s.unlocked.towers[n % s.unlocked.towers.length], i = s.towers.findIndex((t) => !t);
          if (i >= 0 && n < 9 ? s.build(i, type) : s.upgrade(n % s.towers.length, s.upgrades(n % s.towers.length).length > 1 ? Math.floor(n / s.towers.length) % 2 : 0)) n++; else if (n >= 9) n++;
          if (g.busy <= 0) s.startWave();
          if (s.rainReady) s.rain(); else if (s.windReady) s.wind();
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
      const m = await p.evaluate(() => { const g = mudderdyr.scene.getScene('Map'); return { world: g.world, gate: !!g.cur.gate, i: g.cur.i, stars: mudderdyr && JSON.parse(localStorage.getItem('mudderdyr-v1')).stars.length }; });
      ok(m.stars === 12 && (l === 6 ? m.world === 0 && m.gate : l === 12 ? m.world === 1 && m.i === 'endless' : m.world === (l > 6 ? 1 : 0) && m.i === l), `kortet efter bane ${l} ${JSON.stringify(m)}`);
      if (l === 6) {
        await p.waitForFunction(() => !mudderdyr.scene.getScene('Map').leaving); await shot(p, 'port');
        await p.keyboard.press('Space'); await p.waitForFunction(() => mudderdyr.scene.getScene('Map').world === 1, null, { timeout: 8000 }); await p.waitForTimeout(600); await shot(p, 'verden2');
        ok(await p.evaluate(() => mudderdyr.scene.getScene('Map').cur.i) === 6, 'porten fører til verden 2, og bane 7 er klar');
        await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Space'); await p.waitForFunction(() => mudderdyr.scene.getScene('Map').world === 0, null, { timeout: 8000 }); ok(true, 'og hun kan gå tilbage igen');
      }
      if (l === 12) await shot(p, 'kort-slut');
      await p.context().close();
    }),
    async () => {   // omkamp: ingen vaskedyr
      const p = await open('&bane=1');
      await p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'), s = g.sim; s.wave = 1; s.startWave(); g.drain(); for (let i = 0; i < 1200 && s.running; i++) { s.step(1 / 30); g.drain(); } });
      await p.waitForTimeout(1300); await shot(p, 'omkamp'); await p.waitForTimeout(1500);
      const i = await info(p); ok(i.retries === 1 && i.sheets === 5 && i.drops === 13 && !i.run, 'omkamp giver rene lagner og 6 dråber');
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(50);
    },
    async () => {   // et gammelt gemt spil med seks klarede baner: porten åbner
      const p = await open('', { stars: [3, 3, 2, 3, 1, 1], found: ['pig'], mute: false, low: false });
      const m = await p.evaluate(() => { const g = mudderdyr.scene.getScene('Map'); return [g.world, !!g.cur.gate, g.nodes.filter((n) => n.on).length]; });
      ok(m[0] === 0 && m[1] && m[2] === 7, 'gammelt spil: markøren står ved den nye port ' + m);
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok(await p.evaluate(() => document.querySelector('.gs-stand span')?.textContent) === '13', 'de gemte spil viser 13 stjerner');
    },
    async () => {   // alle vaskedyr og begge retninger, set i kamp
      const p = await open('&bane=12', { stars: Array(12).fill(3), found: ['pig'], been: true, world: 1 }, 1);
      await p.mouse.click(300, 263); await p.waitForTimeout(250); await shot(p, 'menu7');
      const over = await p.evaluate(() => mudderdyr.scene.getScene('Play').menu.cards.map((c) => [c.x - c.w / 2, c.x + c.w / 2])); ok(over.length === 7 && over[0][0] > 0 && over[6][1] < 960, 'syv kort kan være der'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
      for (const f of [0, 1]) {
        await p.evaluate((f) => { const g = mudderdyr.scene.getScene('Play'), s = g.sim; s.drops = 900; s.towers.forEach((t, i) => t && s.remove(i)); g.drain(); s.unlocked.towers.forEach((t, i) => { s.build(i * 2 % 14 + (i > 6 ? 1 : 0), t); s.upgrade(i * 2 % 14); if (i) s.upgrade(i * 2 % 14, f); }); g.drain(); if (!s.running) { s.wave = 5 + f; s.startWave(); } }, f);
        if (!f) { await p.mouse.click(520, 253); await p.waitForTimeout(250); await shot(p, 'menu-valg'); await p.keyboard.press('Escape'); }
        await p.waitForTimeout(9000); await shot(p, 'kamp-verden2-' + f);
      }
      await p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'); g.sim.windCharge = 8; g.go(g.nodes.find((n) => n.kind === 'wind')); g.ok(); }); await p.waitForTimeout(250); await shot(p, 'vind');
      ok(await p.evaluate(() => mudderdyr.scene.getScene('Play').sim.windCharge) < 8, 'vinden blæser');
    },
    async () => {   // banen uden slutning
      const p = await open('&bane=endless', { stars: Array(12).fill(3), found: ['pig', 'zebra', 'mole'], been: true, world: 1 });
      await p.evaluate(async () => { const g = mudderdyr.scene.getScene('Play'), s = g.sim; for (let i = 0; i < 4; i++) s.build(i, 'frog'); while (!s.done) { s.startWave(); for (let j = 0; j < 60; j++) { s.step(1 / 30); g.drain(); } await new Promise((r) => requestAnimationFrame(r)); } });
      await p.waitForFunction(() => mudderdyr.scene.getScene('Play').canLeave, null, { timeout: 20000 }); await shot(p, 'endless-slut'); await p.keyboard.press('Space');
      await p.waitForFunction(() => mudderdyr.scene.isActive('Map'), null, { timeout: 8000 }); await p.waitForTimeout(400); await shot(p, 'endless-kort');
      ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mudderdyr-v1')).best) > 0, 'rekorden huskes');
    },
    async () => {   // hånden snapper, og et klik tæt på tæller
      const p = await open('', { stars: [3, 0, 0, 0, 0, 0], found: ['pig'] });
      const hand = async () => { await p.waitForTimeout(160); return p.evaluate(() => { const r = document.getElementById('controller-haand')?.getBoundingClientRect(); return r ? [Math.round(r.x + 28), Math.round(r.y + 6)] : null; }); };
      const is = async (x, y, m) => { const h = await hand(); ok(h && Math.abs(h[0] - x) < 2 && Math.abs(h[1] - y) < 2, `${m} ${h}`); };
      await p.mouse.move(500, 420); await is(500, 420, 'langt fra alt følger hånden musen');
      await p.mouse.move(300, 230); await is(262, 189, 'på kortet snapper den til bane 2');
      await p.mouse.move(90, 90); await is(45, 55, 'og til de gemte spil');
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150); ok(await p.evaluate(() => gemteSpil.aaben), 'klik tæt på åbner dem');
      await p.mouse.move(500, 300); await p.waitForTimeout(100); ok(await hand() === null, 'dér er det den almindelige hånd'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      await p.mouse.move(150, 330); await p.mouse.down(); await p.mouse.up();
      await p.waitForFunction(() => mudderdyr.scene.isActive('Play')); await p.waitForTimeout(500);
      await p.mouse.move(405, 270); await is(370, 247, 'i banen snapper den til pladsen'); ok((await info(p)).cur === 2, 'og pladsen er valgt'); await shot(p, 'snap');
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(250); ok((await info(p)).menu, 'klik ved siden af åbner menuen');
      const c = await p.evaluate(() => { const m = mudderdyr.scene.getScene('Play').menu; return [m.cards[0].x, m.cards[0].y]; });
      await p.mouse.move(c[0] - 20, c[1] - 100); await is(c[0], c[1] + 70, 'over kortet peger hånden på det'); await shot(p, 'snap-kort');
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(250); ok((await info(p)).towers === 1, 'og klikket køber');
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(250); const n = await info(p); ok(n.towers === 1, 'et klik mere køber ikke igen');
      if (n.menu) { await p.keyboard.press('Escape'); await p.waitForTimeout(100); }
      await p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'); g.sim.startWave(); g.sim.queue.length = 1; for (let i = 0; i < 60; i++) g.sim.step(1 / 30); g.drain(); });
      const a = await p.evaluate(() => { const x = mudderdyr.scene.getScene('Play').sim.animals[0]; return [x.x, x.y, x.hp]; });
      await p.mouse.move(a[0], a[1] - 20); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(60);
      ok(await p.evaluate(() => mudderdyr.scene.getScene('Play').sim.animals[0].hp) < a[2], 'klik på et dyr plasker stadig');
    },
  ];
  const only = process.argv[3]; if (only) jobs = only.split(",").map((i) => jobs[i]);   // fx 8,9 kører kun de to
  const work = async () => { while (jobs.length) { const j = jobs.shift(); await j().catch((e) => errs.push(String(e))); } };
  await Promise.all([work(), work()]);
  await b.close();
  console.log(errs.length ? 'FEJL:\n' + [...new Set(errs)].join('\n') : 'Alt i orden'); process.exit(errs.length ? 1 : 0);
})();
