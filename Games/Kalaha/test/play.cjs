// Spiller Kalaha i en rigtig browser: mus, taster, controller og fejlene fra den gamle udgave.
// python3 -m http.server 8123 i roden, og så: node Games/Kalaha/test/play.cjs [mappe til billeder]
const { chromium } = require('playwright');
// Tilføj navnene på dele (mus taster controller slut heltSpil skaerme fart) for kun at køre dem.
const DELE = ['mus', 'taster', 'controller', 'slut', 'heltSpil', 'skaerme', 'fart'], args = process.argv.slice(2), kun = args.filter((a) => DELE.includes(a));
const out = args.find((a) => !DELE.includes(a)), URL0 = 'http://localhost:8123/Games/Kalaha/index.html', errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + m); if (!c) errs.push(m); };
(async () => {
  const b = await chromium.launch();
  const open = async (size = [1024, 600], opt = {}, saved = {}, q = '') => {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, ...opt }), p = await c.newPage(); p.setDefaultTimeout(12000);
    await c.addInitScript((s) => { if (!localStorage.getItem('kalaha-v2')) localStorage.setItem('kalaha-v2', JSON.stringify(s)); }, saved);
    p.on('pageerror', (e) => { errs.push(e.message); console.log('FEJL', e.stack); });
    await p.goto(URL0 + q); await p.waitForFunction(() => window.kalaha); await p.waitForTimeout(150);
    p.st = () => p.evaluate(() => JSON.parse(JSON.stringify(kalaha.st)));
    p.where = (id) => p.evaluate((i) => { const c = kalaha.choices().find((x) => x.id === i), v = kalaha.view; return c && [c.x * v.css + v.ox, c.y * v.css + v.oy]; }, id);
    p.hit = async (id, dy = 0) => { const [x, y] = await p.where(id); await p.mouse.move(x, y + dy); await p.mouse.click(x, y + dy); await p.waitForTimeout(60); };
    p.ready = () => p.waitForFunction(() => kalaha.st.screen === 'spil' && !kalaha.st.busy, null, { timeout: 80000 });
    p.board = (o) => p.evaluate((x) => { const bd = Array(14).fill(0); for (const k in x) bd[k] = x[k]; const s = kalaha.stones; s.length = 0; bd.forEach((n, i) => { for (let k = 0; k < n; k++) s.push({ spot: i, gem: 1, x: 600, y: 300 }); }); kalaha.st.board = bd; }, o);
    p.shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
    p.same = () => p.evaluate(() => kalaha.st.board.every((n, i) => n === kalaha.stones.filter((s) => s.spot === i && !s.held).length));
    return p;
  };
  const begin = async (p, two) => { await p.hit(two ? 'to' : 'alene'); await p.waitForTimeout(350); await p.hit('kat'); if (two) await p.hit('frø'); await p.ready(); await p.waitForTimeout(400); };

  const mus = async () => {
    const p = await open([1280, 720]); await p.mouse.move(...await p.where('alene')); await p.waitForTimeout(150); await p.shot('1-hvem');
    await p.hit('alene'); await p.waitForTimeout(350); await p.shot('2-figur'); await p.hit('kat'); await p.ready(); await p.waitForTimeout(400);
    const [x, y] = await p.where('hul1'); await p.mouse.move(x + 50, y + 90); await p.waitForTimeout(200);
    ok((await p.st()).focus === 'hul1', 'et hul kan vælges, selv om pilen er lidt ved siden af'); await p.shot('3-spil');
    await p.mouse.click(x + 50, y + 90); await p.waitForTimeout(1000); await p.shot('4-traek');
    ok((await p.st()).busy, 'trækket er i gang'); const t = Date.now(); await p.mouse.click(600, 330);
    await p.waitForFunction(() => kalaha.st.turn === 1 || !kalaha.st.busy, null, { timeout: 20000 }); ok(Date.now() - t < 6000, 'klik under et træk spoler frem');
    await p.ready(); ok(await p.same(), 'tallene passer med stenene på brættet efter begge træk');
    await p.board({ 2: 4, 4: 1, 9: 3 }); await p.hit('hul0'); ok(!(await p.st()).busy, 'et tomt hul siger nej og flytter intet');
    await p.context().close();
  };
  const taster = async () => {
    const p = await open(); for (const k of ['ArrowRight', 'Enter']) await p.keyboard.press(k);
    ok((await p.st()).screen === 'figur' && (await p.st()).two, 'taster: vælg to spillere');
    await p.waitForTimeout(350); await p.keyboard.press('Escape'); ok((await p.st()).screen === 'hvem', 'Escape går et skridt tilbage'); await p.waitForTimeout(350);
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(350); await p.keyboard.press('Enter'); await p.waitForTimeout(80); await p.hit('kat'); const w = await p.st(); ok(w.screen === 'figur' && w.who[0] === 'kat' && !w.who[1], 'samme figur kan ikke vælges to gange');
    await p.hit('frø'); await p.ready(); await p.waitForTimeout(400);
    for (const k of ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) await p.keyboard.press(k); const f = (await p.st()).focus; ok(f === 'hul0', 'piletaster flytter mellem hullerne (' + f + ')');
    await p.board({ 0: 1, 3: 2, 9: 2 }); await p.keyboard.press(' '); await p.waitForFunction(() => kalaha.st.turn === 1 && !kalaha.st.busy); await p.waitForTimeout(400);
    ok(/hul(7|8|9|10|11|12)$/.test((await p.st()).focus), 'spiller 2 vælger i den øverste række');
    await p.context().close();
  };
  const controller = async () => {
    const p = await open(); await begin(p);
    const right = async () => { await p.mouse.down({ button: 'right' }); await p.waitForTimeout(60); await p.mouse.up({ button: 'right' }); await p.waitForTimeout(80); };
    const house = () => p.evaluate(() => !!document.getElementById('controller-hus'));
    await p.keyboard.press('h'); await p.waitForTimeout(150); ok(await p.evaluate(() => !document.querySelector('.controller-sjov')), 'H får figurerne til at hoppe i stedet for almindelig konfetti'); await p.waitForTimeout(700);
    const [x, y] = await p.where('hul0'); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(400);
    await right(); ok((await p.st()).menu && !(await house()), 'knap 2 åbner pausen'); await p.waitForTimeout(100); await p.shot('5-pause');
    const n = () => p.evaluate(() => kalaha.st.board.join()); const a = await n(); await p.waitForTimeout(700); ok(a === await n(), 'trækket venter, mens der er pause');
    await right(); ok(!(await p.st()).menu, 'knap 2 igen lukker pausen'); await p.ready(); ok(await p.same(), 'og trækket gør sig færdigt');
    await right(); await p.hit('igen'); ok((await p.st()).screen === 'hvem', 'forfra-knappen'); await right(); ok(await p.evaluate(() => !!document.getElementById('gs-lag')), 'på første billede viser knap 2 de gemte spil'); await right();
    await p.mouse.down({ button: 'right' }); await p.waitForURL('**/index.html', { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(1300); await p.mouse.up({ button: 'right' }).catch(() => {}); ok(new URL(p.url()).pathname === '/index.html', 'holdt nede går til forsiden');
    await p.context().close();
  };
  const slut = async () => {
    const p = await open([1280, 720], {}, { level: 1, streak: 1 }); await begin(p);
    await p.board({ 6: 40, 13: 26, 5: 1, 1: 2, 9: 3 }); await p.hit('hul5'); await p.waitForTimeout(1300); await p.shot('6-ekstra'); await p.ready();
    ok((await p.st()).turn === 0, 'sidste sten i egen skål giver en tur til'); await p.waitForTimeout(400);
    // Computeren lander i egen skål og har tom side bagefter: her gik det gamle spil i stå
    await p.board({ 6: 40, 13: 26, 0: 1, 3: 4, 12: 1 }); await p.hit('hul0'); await p.waitForFunction(() => kalaha.st.screen === 'slut', null, { timeout: 15000 });
    const s = await p.st(); ok(s.board[6] === 45 && s.board[13] === 27, `gammel fejl: spillet slutter i stedet for at gå i stå (${s.board[6]}-${s.board[13]})`);
    await p.waitForTimeout(900); await p.shot('7-slut'); ok(await p.evaluate(() => kalaha.save.level) === 2, 'to sejre i træk gør modstanderen dygtigere');
    await p.hit('igen'); ok((await p.st()).screen === 'hvem', 'spil igen'); await p.context().close();
  };
  const heltSpil = async () => {       // et helt spil mod niveau 5 med hurtig tid
    const p = await open([1024, 600], {}, { level: 5 }, '?fart=10'); await begin(p); let n = 0;
    for (;; n++) { const s = await p.st(); if (s.screen === 'slut' || n > 80) break; const i = [5, 4, 3, 2, 1, 0].find((k) => s.board[k]); await p.hit('hul' + i);
      const [x, y] = [510, 330]; await p.mouse.move(x, y); for (;;) { const q = await p.st(); if (q.screen === 'slut' || !q.busy) break; await p.mouse.click(x, y); await p.waitForTimeout(100); } await p.waitForTimeout(370); }
    const s = await p.st(); ok(s.screen === 'slut' && s.board[6] + s.board[13] === 72, `et helt spil på ${n} træk ender rigtigt (${s.board[6]}-${s.board[13]})`); await p.context().close();
  };
  const skaerme = async () => {
    for (const [w, h] of [[1920, 1080], [1024, 768], [844, 390], [390, 844]]) { const p = await open([w, h], w < 900 ? { hasTouch: true, isMobile: true } : {});
      if (w < 900) { const t = async (id) => { await p.touchscreen.tap(...await p.where(id)); await p.waitForTimeout(400); }; await t('alene'); await t('falk'); await p.ready(); await p.waitForTimeout(400); await t('hul2'); ok((await p.st()).busy, `tryk med finger virker (${w}x${h})`); } else await begin(p);
      const inside = await p.evaluate(() => kalaha.choices().every((c) => { const v = kalaha.view, x = c.x * v.css + v.ox, y = c.y * v.css + v.oy; return x > 0 && y > 0 && x < innerWidth && y < innerHeight; })); ok(inside && await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), `alt er på skærmen uden at rulle (${w}x${h})`); await p.shot(`skaerm-${w}`); await p.context().close(); }
  };
  const fart = async () => {           // 6 gange langsommere processor, omtrent som en Raspberry Pi 3B
    const p = await open([1280, 720]); await begin(p); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await p.hit('hul3'); await p.waitForTimeout(500);
    const f = await p.evaluate(() => new Promise((go) => { const l = []; let a = performance.now(); const t = (x) => { l.push(x - a); a = x; if (l.length < 60) requestAnimationFrame(t); else go(l.slice(2).sort((q, w) => q - w)[29]); }; requestAnimationFrame(t); }));
    ok(f < 50, `billeder under et træk med 6x langsommere processor: ${Math.round(1000 / f)} i sekundet`); await p.context().close();
  };
  const koer = (n) => !kun.length || kun.includes(n);
  await Promise.all(Object.entries({ mus, taster, controller, slut, heltSpil, skaerme }).filter(([n]) => koer(n)).map(([, f]) => f().catch((e) => { errs.push(e.message); console.log('FEJL', e.stack); })));
  if (koer('fart')) await fart();
  await b.close(); console.log(errs.length ? `\n${errs.length} fejl` : '\nAlt ok'); process.exit(errs.length ? 1 : 0);
})();
