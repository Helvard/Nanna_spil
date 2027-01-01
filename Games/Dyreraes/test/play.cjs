// Spiller spillet igennem i en rigtig browser. python3 -m http.server 8123 i roden, og så:
// node Games/Dyreraes/test/play.cjs [mappe til billeder] [dele: loeb garage baner input gemte ipad fart]
const { chromium } = require('playwright');
const DELE = ['loeb', 'garage', 'baner', 'input', 'gemte', 'ipad', 'fart'], args = process.argv.slice(2), kun = args.filter((a) => DELE.includes(a)), out = args.find((a) => !DELE.includes(a));
const URL0 = 'http://localhost:8123/Games/Dyreraes/index.html', errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + m); if (!c) errs.push(m); };
const PAD = () => { window.stik = [0, 0]; navigator.getGamepads = () => [{ connected: true, axes: window.stik, buttons: [] }]; };
// En robot, der styrer med joysticket, og som kan spole løbet frem
const BOT = () => { window.robot = setInterval(() => { const r = window.dyreraes?.scene.getScene('Race')?.race; if (!r || !r.going) return; const p = r.player, q = r.track.at(p.d + 130), a = Math.atan2(q.y - p.y, q.x - p.x); window.stik = [Math.cos(a), Math.sin(a)]; }, 30); };
const SPOL = (til) => { const s = window.dyreraes.scene.getScene('Race'), r = s.race, p = r.player; let n = 0; while (!r.over && p.total < til * r.track.length && n++ < 20000) { const q = r.track.at(p.d + 130), a = Math.atan2(q.y - p.y, q.x - p.x); r.step(1 / 60, { x: Math.cos(a), y: Math.sin(a) }); r.events = r.events.filter((e) => e.type === 'over'); } };
(async () => {
  const b = await chromium.launch();
  const open = async ({ size = [960, 600], q = '?skala=1', save = null, pad = true, opt = {} } = {}) => {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, ...opt }), p = await c.newPage(); p.setDefaultTimeout(30000);
    if (pad) await c.addInitScript(PAD);
    if (save) await c.addInitScript((s) => { if (!localStorage.getItem('dyreraes-v1')) localStorage.setItem('dyreraes-v1', JSON.stringify(s)); }, save);
    p.on('pageerror', (e) => { errs.push(e.message); console.log('SIDEFEJL', e.message, e.stack); });
    p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) { errs.push(r.url()); console.log('FEJL', r.status(), r.url()); } });
    p.scene = (n) => p.waitForFunction((k) => window.dyreraes?.scene.isActive(k) && !dyreraes.scene.getScene(k).leaving && dyreraes.scene.getScene(k).t > 0.5, n);
    p.get = (f) => p.evaluate(f); p.shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
    p.data = () => p.evaluate(() => JSON.parse(localStorage.getItem('dyreraes-v1')));
    await p.goto(URL0 + q); return p;
  };
  const race = (f) => `(() => { const s = dyreraes.scene.getScene('Race'); return ${f}; })()`;
  const T = {
    async loeb() {
      const p = await open(); await p.scene('Map'); await p.shot('1-kort');
      await p.keyboard.press(' '); await p.scene('Race'); await p.evaluate(BOT); await p.waitForTimeout(700); await p.shot('2-start');
      await p.waitForFunction(race("s.state === 'race'")); await p.waitForTimeout(3000); await p.shot('3-koerer');
      ok(await p.evaluate(race('s.race.player.total > 100')), 'bilen kører med joysticket');
      await p.keyboard.press(' '); await p.waitForTimeout(400); await p.shot('4-turbo'); ok(await p.evaluate(race('s.race.player.boost > 0 && s.race.player.turbo === 0')), 'knappen giver turbo');
      await p.evaluate(SPOL, 2.9); await p.waitForFunction(race("s.state === 'podium'")); await p.waitForTimeout(1900); await p.shot('5-skammel');
      await p.waitForFunction(race('s.ready')); await p.shot('6-skammel-klar');
      const d = await p.data(), r = await p.evaluate(race('s.rank')); ok(d.coins === [5, 3, 2, 1][r] && d.runs === 1, `plads ${r + 1} giver ${d.coins} mønter`);
      await p.keyboard.press(' '); await p.scene(d.coins >= 3 ? 'Garage' : 'Map'); await p.shot('7-efter'); ok(true, 'hun kommer videre fra skamlen');
      await p.context().close();
    },
    async garage() {
      const p = await open({ save: { coins: 40, cups: [1, 2, 3, 0], runs: 4, steered: true } }); await p.scene('Map'); await p.shot('g1-kort');
      await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); ok(await p.get(() => !!dyreraes.scene.getScene('Map').sel.garage), 'pil ned fører til garagen');
      await p.keyboard.press(' '); await p.scene('Garage'); await p.shot('g2-garage');
      for (const n of ['motor', 'daek', 'turbo']) { for (let i = 0; i < (n === 'turbo' ? 1 : 3); i++) { await p.keyboard.press(' '); await p.waitForTimeout(120); } await p.waitForTimeout(150); await p.keyboard.press('ArrowRight'); }
      let d = await p.data(); ok(d.car.motor === 3 && d.car.daek === 3 && d.car.turbo === 1 && d.coins === 40 - 16 - 16 - 3, 'opgraderinger koster 3, 5 og 8: ' + JSON.stringify(d.car) + ' ' + d.coins);
      await p.keyboard.press(' '); d = await p.data(); ok(d.color === 1 && d.coins === 3, 'ny farve koster 2'); await p.waitForTimeout(700); await p.shot('g3-fuld');
      await p.keyboard.press(' '); await p.waitForTimeout(100); await p.keyboard.press(' '); d = await p.data(); ok(d.coins === 1 && d.color === 2, 'uden mønter nok sker der ikke noget');
      await p.keyboard.press('ArrowRight'); await p.keyboard.press(' '); await p.scene('Map'); ok(true, 'pilen kører tilbage til kortet');
      await p.context().close();
    },
    async baner() {
      await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(async (i) => {
        const p = await open({ q: `?skala=1&bane=${i}`, save: { coins: 0, car: { motor: 2, daek: 2, turbo: 2 }, cups: Array(8).fill(1), runs: 9, steered: true, color: 1 } });
        await p.scene('Race'); await p.evaluate(BOT); await p.waitForFunction(race("s.state === 'race'")); await p.evaluate(SPOL, 0.3 + i * 0.05); await p.waitForTimeout(2500); await p.shot('bane' + i);
        ok(await p.evaluate(race('s.race.player.total > 0.3 * s.race.track.length')), 'bane ' + i + ' kan køres');
        if (out) { const u = await p.evaluate(() => dyreraes.textures.get('bane').getSourceImage().toDataURL('image/png')); require('fs').writeFileSync(`${out}/helbane${i}.png`, Buffer.from(u.split(',')[1], 'base64')); }
        await p.context().close();
      }));
    },
    async input() {
      const p = await open({ pad: false, save: { runs: 1, cups: [1], coins: 0 } }); await p.scene('Map');
      await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); ok(await p.get(() => dyreraes.scene.getScene('Map').sel.i === 1), 'en låst bane kan ikke vælges');
      await p.mouse.click(400, 300); await p.scene('Race'); ok(await p.evaluate(race('s.i === 1')), 'knap 1 (venstreklik) vælger');
      await p.waitForFunction(race("s.state === 'race'")); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(3500); ok(await p.evaluate(race('s.helper.visible')), 'kører hun den forkerte vej, viser en pil den rigtige'); await p.shot('i1-forkert');
      await p.keyboard.up('ArrowRight'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(3500); ok(await p.evaluate(race('!s.helper.visible && s.race.player.back < 5')), 'piletasterne vender bilen igen'); await p.keyboard.up('ArrowLeft');
      await p.mouse.click(300, 300, { button: 'right' }); await p.scene('Map'); ok(true, 'knap 2 går tilbage til kortet');
      await p.mouse.click(300, 300, { button: 'right' }); await p.waitForSelector('#gs-lag'); ok(true, 'knap 2 på kortet viser de gemte spil'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await p.keyboard.press('h'); await p.keyboard.press('m'); ok((await p.data()).mute, 'M slår lyden fra'); await p.context().close();
    },
    async gemte() {
      const p = await open({ save: { runs: 5, cups: [1, 1], coins: 7, color: 3, mute: true } }); await p.scene('Map'); await p.keyboard.press('Escape'); await p.waitForSelector('#gs-lag'); await p.shot('s1-gemte');
      await p.keyboard.press('ArrowRight'); await Promise.all([p.waitForNavigation(), p.keyboard.press(' ')]); await p.scene('Map');
      ok(await p.get(() => dyreraes.scene.getScene('Map').items.filter((q) => q.open).length === 2), 'kaninens spil begynder forfra'); ok((await p.data()).coins === 7, 'kattens spil er urørt'); await p.context().close();
    },
    async ipad() {
      const p = await open({ pad: false, size: [1180, 820], q: '', opt: { hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15' } }); await p.scene('Map'); await p.shot('p1-kort');
      const at = (x, y) => p.evaluate(([x, y]) => { const r = dyreraes.canvas.getBoundingClientRect(); return [r.left + (x / 960) * r.width, r.top + (y / 600) * r.height]; }, [x, y]);
      await p.touchscreen.tap(...await at(136, 160)); await p.scene('Race'); ok(true, 'et tryk på banen starter løbet'); await p.waitForFunction(race("s.state === 'race'"));
      const cdp = await p.context().newCDPSession(p), t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      await t('touchStart', [{ x: 400, y: 600, id: 1 }]); await t('touchMove', [{ x: 300, y: 600, id: 1 }]); await p.waitForTimeout(1800); await p.shot('p2-koerer'); ok(await p.evaluate(race('s.race.player.total > -150')), 'fingeren styrer bilen');
      const h = await p.locator('#ks-horn').boundingBox(); await t('touchStart', [{ x: 300, y: 600, id: 1 }, { x: h.x + h.width / 2, y: h.y + h.height / 2, id: 2 }]); await p.waitForTimeout(200); ok(await p.evaluate(race('s.race.player.boost > 0')), 'raketknappen giver turbo'); await t('touchEnd', []);
      await p.context().close();
    },
    async fart() {                                // uden grafikkort, så tallet er kun til at sammenligne med de andre spil
      const p = await open({ q: '?skala=1&bane=6' }); await p.scene('Race'); await p.evaluate(BOT); await p.waitForFunction(race("s.state === 'race'"));
      const c = await p.context().newCDPSession(p); await c.send('Performance.enable'); const m = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((q) => [q.name, q.value]));
      const a = await m(), f0 = await p.get(() => dyreraes.loop.frame); await p.waitForTimeout(5000); const z = await m(), f = (await p.get(() => dyreraes.loop.frame)) - f0;
      const ms = ((z.ScriptDuration - a.ScriptDuration) * 1000) / f; console.log(`     ${(f / 5).toFixed(0)} billeder i sekundet, ${ms.toFixed(2)} ms kode pr. billede`); ok(ms < 4, 'koden er let nok'); await p.context().close();
    },
  };
  for (const n of kun.length ? kun : DELE) { console.log('--- ' + n); try { await T[n](); } catch (e) { errs.push(n + ': ' + e.message); console.log('FEJL', n, e.message); } }
  await b.close(); console.log(errs.length ? `\n${errs.length} fejl` : '\nAlt i orden'); process.exit(errs.length ? 1 : 0);
})();
