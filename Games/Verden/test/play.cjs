// Går rundt i Nannas verden i en rigtig browser: taster, mus, joystick, vejen ind i spillene og hjem igen.
// python3 -m http.server 8123 i roden, og så: node Games/Verden/test/play.cjs [mappe til billeder] [dele: veje taster mus joystick skaerme fart]
const { chromium } = require('playwright');
const DELE = ['veje', 'taster', 'mus', 'joystick', 'skaerme', 'fart'], args = process.argv.slice(2), kun = args.filter((a) => DELE.includes(a));
const out = args.find((a) => !DELE.includes(a)), URL0 = 'http://localhost:8123/index.html', errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + m); if (!c) errs.push(m); };
const SPIL = { regne: '/Games/Regnespil/index.html', raes: '/Games/Dyreraes/index.html', stave: '/Games/Regnespil/index.html?verden=stave', mudder: '/Games/Mudderdyr/index.html', koere: '/Games/Koerespil/index.html', vende: '/Games/Vendespil/vendespil_ipad.html', kalaha: '/Games/Kalaha/index.html' };
(async () => {
  const b = await chromium.launch();
  const open = async (size = [1024, 600], opt = {}, init) => {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, ...opt }), p = await c.newPage(); p.setDefaultTimeout(15000);
    if (init) await c.addInitScript(init);
    p.on('pageerror', (e) => { if (p.url().startsWith(URL0)) errs.push(e.message); console.log('SIDEFEJL', p.url(), e.message); });
    p.on('response', (r) => { if (r.status() >= 400 && p.url().startsWith(URL0)) { errs.push(r.url()); console.log('FEJL', r.status(), r.url()); } });
    p.klar = () => p.waitForFunction(() => window.verden?.st.mode === 'gaa');
    p.nu = () => p.evaluate(() => ({ x: verden.nanna.x, y: verden.nanna.y, aktiv: verden.st.aktiv?.id, mode: verden.st.mode }));
    p.saet = (x, y) => p.evaluate(([a, b]) => { verden.nanna.x = a; verden.nanna.y = b; }, [x, y]);
    p.sk = (x, y) => p.evaluate(([a, b]) => [a * verden.view.css + verden.view.ox, b * verden.view.css + verden.view.oy], [x, y]);
    p.shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
    p.ude = async (id) => { await p.waitForURL((u) => u.pathname + u.search === SPIL[id]); return true; };
    await p.goto(URL0); await p.klar(); return p;
  };
  const T = {
    async veje() {
      const p = await open();
      const r = await p.evaluate(async () => {
        const m = await import(new URL('Games/Verden/src/verden.js', location.href).href), fejl = [];
        const steder = [...m.STEDER, { id: 'hjem', ...m.START }];
        for (const s of steder) if (!m.fri(s.x, s.y)) fejl.push(s.id + ' er spærret');
        for (const a of steder) for (const z of steder) {        // gå vejen for alvor, i små skridt
          const v = { x: a.x, y: a.y }, rute = m.vej(a, z); let n = 0;
          for (const q of rute) while (Math.hypot(q.x - v.x, q.y - v.y) > 3 && n++ < 4000) { const d = Math.hypot(q.x - v.x, q.y - v.y); if (!m.skridt(v, (q.x - v.x) / d * 2.5, (q.y - v.y) / d * 2.5)) break; }
          if (Math.hypot(v.x - z.x, v.y - z.y) > 10) fejl.push(a.id + ' > ' + z.id);
        }
        // hun må aldrig kunne lukkes inde: fra 3000 tilfældige frie steder skal der være en vej hjem
        let inde = 0; for (let i = 0; i < 3000; i++) { const q = { x: Math.random() * 960, y: Math.random() * 540 }; if (!m.fri(q.x, q.y)) continue; const e = m.vej(q, m.START).at(-1); if (!e || Math.hypot(e.x - m.START.x, e.y - m.START.y) > 10) { inde++; fejl.push('inde ' + Math.round(q.x) + ',' + Math.round(q.y)); } }
        return fejl;
      });
      ok(!r.length, 'der er vej mellem alle steder ' + r.slice(0, 6).join(' | ')); await p.context().close();
    },
    async taster() {
      const p = await open(); await p.shot('1-start');
      await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(700); const m = await p.nu(); ok(m.x < 420, 'venstre pil får hende til at gå'); await p.shot('2-gaar');
      await p.waitForFunction(() => verden.st.aktiv?.id === 'regne'); await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(300); await p.shot('3-ved-slottet');
      await p.keyboard.press(' '); await p.waitForTimeout(500); await p.shot('4-ind'); ok(await p.ude('regne'), 'mellemrum åbner Regneland');
      await p.goto(URL0); await p.klar(); ok((await p.nu()).aktiv === 'regne', 'hun står ved slottet, når hun kommer tilbage');
      await p.keyboard.press('Enter'); await p.ude('regne'); await p.goBack(); await p.klar(); ok((await p.nu()).mode === 'gaa', 'browserens tilbage-knap virker også');
      await p.saet(120, 452); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(500); await p.keyboard.up('ArrowUp'); ok(await p.evaluate(() => verden.nanna.mudder > 0), 'hun bliver mudret i mudderhullet'); await p.shot('5-mudder');
      await p.saet(480, 250); await p.keyboard.press('h'); await p.waitForTimeout(200); ok(await p.evaluate(() => verden.venner.every((v) => v.hop > 0) && !document.querySelector('.controller-sjov')), 'H får alle til at hoppe'); await p.shot('6-fest');
      await p.saet(480, 440); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(700); await p.keyboard.up('ArrowUp'); await p.shot('7-bag-traeet');
      await p.context().close();
    },
    async mus() {
      const p = await open([1280, 720]);
      for (const id of Object.keys(SPIL)) {
        const [x, y] = await p.evaluate((i) => { const t = verden.TING.find((q) => q.id === i).box; return [(t[0] + t[2] / 2), t[1] + t[3] / 2]; }, id);
        await p.mouse.click(...await p.sk(x, y)); ok(await p.ude(id), 'klik på huset går hen og åbner ' + id); await p.goto(URL0); await p.klar(); ok((await p.nu()).aktiv === id, '  og hun står der bagefter');
      }
      await p.mouse.move(...await p.sk(500, 260)); await p.mouse.move(...await p.sk(480, 255)); await p.waitForTimeout(4500); const n = await p.nu(); ok(Math.hypot(n.x - 480, n.y - 255) < 12 && n.mode === 'gaa', 'hun følger efter pilen uden klik');
      await p.mouse.move(...await p.sk(606, 380)); await p.waitForFunction(() => verden.st.aktiv?.id === 'vende'); ok((await p.nu()).mode === 'gaa', 'pilen alene åbner ikke et spil'); await p.mouse.down(); await p.mouse.up(); ok(await p.ude('vende'), 'et klik i ringen åbner');
      await p.goto(URL0); await p.klar(); const f = await p.nu(); await p.waitForTimeout(500); const e = await p.nu(); ok(f.x === e.x, 'musen, der ligger stille, flytter hende ikke');
      await p.context().close();
    },
    async joystick() {
      const p = await open([1024, 600], {}, () => { window.stik = [0, 0]; navigator.getGamepads = () => [{ connected: true, axes: window.stik, buttons: [] }]; });
      await p.waitForTimeout(1300); await p.shot('8-joystick-hjaelp');
      await p.evaluate(() => { stik = [1, 0]; }); await p.mouse.move(100, 100); await p.mouse.move(20, 500);     // Pico'en flytter også musen
      await p.waitForFunction(() => verden.st.aktiv?.id === 'stave'); await p.evaluate(() => { stik = [0, 0]; }); await p.waitForTimeout(300); const a = await p.nu(); await p.waitForTimeout(300); ok(a.x === (await p.nu()).x && a.aktiv === 'stave', 'joysticket styrer hende, og musen blander sig ikke'); await p.shot('9-knap');
      await p.mouse.down({ button: 'right' }); await p.mouse.up({ button: 'right' }); await p.waitForTimeout(200); ok((await p.nu()).mode === 'gaa' && await p.evaluate(() => !document.getElementById('controller-hus')), 'knap 2 gør intet på forsiden');
      await p.mouse.down(); await p.mouse.up(); ok(await p.ude('stave'), 'knap 1 åbner Staveland');
      await p.waitForTimeout(800); await p.mouse.down({ button: 'right' }); await p.waitForURL('**/index.html', { timeout: 4000 }); await p.klar(); await p.mouse.up({ button: 'right' }); ok(p.url() === URL0 && (await p.nu()).aktiv === 'stave', 'knap 2 holdt nede går hjem til verdenen'); await p.context().close();
    },
    async skaerme() {
      for (const s of [[1024, 600], [1920, 1080], [1024, 768], [1366, 768], [800, 480]]) { const p = await open(s); await p.waitForTimeout(200); await p.shot('skaerm-' + s.join('x')); ok(await p.evaluate(() => verden.view.w >= 960 && verden.view.h >= 540), s.join('x') + ': hele verdenen kan ses'); await p.context().close(); }
      const p = await open([1024, 768], { hasTouch: true }); await p.touchscreen.tap(...await p.sk(826, 380)); ok(await p.ude('kalaha'), 'et tryk med fingeren virker'); await p.context().close();
    },
    async fart() {
      const p = await open(); await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
      await p.keyboard.down('ArrowLeft'); const n = await p.evaluate(() => new Promise((r) => { let i = 0; const t = performance.now(), f = () => { i++; performance.now() - t < 3000 ? requestAnimationFrame(f) : r(i / 3); }; f(); }));
      ok(n > 25, `6 gange langsommere computer: ${Math.round(n)} billeder i sekundet`); await p.context().close();
    },
  };
  for (const d of kun.length ? kun : DELE) { try { await T[d](); } catch (e) { errs.push(d); console.log('FEJL', d, e.message.split('\n')[0]); } }
  console.log(errs.length ? `\n${errs.length} fejl` : '\nAlt i orden'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
