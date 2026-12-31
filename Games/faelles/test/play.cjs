// Prøver controlleren i alle spil med et efterlignet joystick og rigtige museknapper.
// Kør en server i roden (python3 -m http.server 8124), og så: node Games/faelles/test/play.cjs [mappe til billeder]
const { chromium } = require('playwright');
// Tilføj forside, haand, koerespil, ipad, regnespil, mudderdyr, racerspil eller resten for kun at køre en del.
const PARTS = ['forside', 'haand', 'koerespil', 'ipad', 'regnespil', 'mudderdyr', 'racerspil', 'resten'], args = process.argv.slice(2);
const only = args.filter((a) => PARTS.includes(a)), run = (n) => !only.length || only.includes(n);
const out = args.find((a) => !PARTS.includes(a)), ROOT = 'http://localhost:8124/';
const errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + m); if (!c) errs.push(m); };
(async () => {
  const b = await chromium.launch();
  const open = async (path, store = {}) => {
    const c = await b.newContext({ viewport: { width: 1024, height: 600 } });
    await c.addInitScript((s) => {
      if (!localStorage.getItem('controller-set')) { localStorage.setItem('controller-set', '1'); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }
      window.__ax = [0, 0];
      navigator.getGamepads = () => [{ connected: true, id: 'Pico', mapping: '', axes: window.__ax, buttons: [] }];
    }, store);
    // Racerspil henter Phaser fra nettet; brug den lokale kopi, så prøven også virker uden
    await c.route('**/cdn.jsdelivr.net/**/phaser.min.js', (r) => r.fulfill({ path: __dirname + '/../../Koerespil/vendor/phaser.min.js' }));
    const p = await c.newPage();
    p.on('pageerror', (e) => { errs.push(path + ': ' + e.message); console.log('FEJL ' + path, e.message); });
    await p.goto(ROOT + path); await p.mouse.move(500, 300); await p.waitForTimeout(400);
    p.stick = (x, y) => p.evaluate((a) => { window.__ax = a; }, [x, y]);
    p.right = async (ms = 60) => { await p.mouse.down({ button: 'right' }); await p.waitForTimeout(ms); await p.mouse.up({ button: 'right' }); };
    p.shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
    p.house = () => p.evaluate(() => !!document.getElementById('controller-hus'));
    // Hvilken markør ser hun lige nu? 'tegnet' er den, vi selv tegner ved kanten
    p.hand = () => p.evaluate(() => {
      if (document.getElementById('controller-haand')) return 'tegnet';
      const c = getComputedStyle(document.querySelector('#spil') || document.querySelector('canvas') || document.body).cursor;
      return c === 'none' ? 'væk' : !c.includes('data:image/svg') ? c : c.includes('scale(1)') ? 'stor' : 'trykket';
    });
    p.tegnet = () => p.evaluate(() => { const r = document.getElementById('controller-haand')?.getBoundingClientRect(); return r ? [r.x + 28, r.y + 6] : [NaN, NaN]; });
    p.valg = () => p.evaluate(() => !!document.getElementById('gs-lag'));       // de tre gemte spil
    p.fun = () => p.evaluate(() => document.querySelectorAll('.controller-sjov').length);
    return p;
  };
  const isHome = (p) => new URL(p.url()).pathname === '/index.html';

  if (run('forside')) {
    const p = await open('alle-spil.html');
    await p.mouse.move(500, 595); await p.stick(0, 1); await p.waitForTimeout(600);
    const y1 = await p.evaluate(() => scrollY); ok(y1 > 100, `siden med alle spil ruller, når markøren er nederst (${Math.round(y1)})`);
    await p.mouse.move(500, 300); await p.waitForTimeout(100); const y2 = await p.evaluate(() => scrollY); await p.waitForTimeout(300);
    ok(y2 === await p.evaluate(() => scrollY), 'og står stille, når markøren er midt på');
    await p.keyboard.press('h'); await p.waitForTimeout(80); ok(await p.fun() > 0, 'H giver konfetti');
    await p.context().close();
    const f = await open('index.html'); await f.waitForFunction(() => window.verden?.st.mode === 'gaa');
    ok(await f.hand() === 'stor', 'forsiden: musen er en stor hånd');
    await f.right(1400); ok(isHome(f) && !(await f.house()), 'knap 2 gør intet på forsiden');
    await f.stick(1, 0); await f.waitForTimeout(300); ok(await f.hand() === 'væk', 'forsiden: hånden er væk, når joysticket styrer');
    await f.stick(0, 0); await f.mouse.move(500, 597); await f.mouse.down(); ok(await f.hand() === 'væk', 'forsiden: også ved kanten og ved klik'); await f.mouse.up();
    await f.context().close();
  }

  if (run('haand')) {
    const p = await open('Games/Kalaha/index.html'); await p.waitForFunction(() => window.kalaha);
    ok(await p.hand() === 'stor', 'hånden er stor midt på siden');
    await p.mouse.down({ button: 'right' }); ok(await p.hand() === 'stor', 'knap 2 trykker den ikke sammen'); await p.mouse.up({ button: 'right' });
    await p.mouse.move(500, 120); await p.mouse.down(); ok(await p.hand() === 'trykket', 'hånden trykker sig sammen ved klik');
    await p.mouse.up(); await p.waitForTimeout(250); ok(await p.hand() === 'stor', 'og folder sig ud igen');
    for (const [x, y] of [[1020, 300], [500, 597], [2, 300], [500, 1], [1022, 598]]) { await p.mouse.move(x, y); const t = await p.tegnet(); ok(await p.hand() === 'tegnet' && Math.abs(t[0] - x) < 1 && Math.abs(t[1] - y) < 1, `ved kanten (${x}, ${y}) tegnes hånden, og spidsen passer`); }
    await p.mouse.move(500, 300); ok(await p.hand() === 'stor', 'væk fra kanten er det browserens hånd igen');
    await p.context().close();
  }

  if (run('koerespil')) {
    const p = await open('Games/Koerespil/index.html');
    await p.waitForFunction(() => window.koerespil?.scene.getScene('Town')?.phase === 'offer', null, { timeout: 20000 });
    const s = () => p.evaluate(() => { const t = koerespil.scene.getScene('Town'); return { phase: t.phase, v: t.car.speed, h: t.car.heading, x: t.car.x, honk: window.__honk || 0 }; });
    await p.waitForTimeout(500); await p.shot('koerespil-opgave');
    await p.right(); await p.waitForTimeout(100); ok(await p.valg(), 'Kørespil: kort tryk på knap 2 viser de gemte spil'); await p.right(); ok(!(await p.valg()), '... og et til lukker dem');
    ok((await s()).phase === 'offer', 'Kørespil: knap 2 tager ikke opgaven');
    await p.mouse.down(); await p.waitForTimeout(60); await p.mouse.up(); ok((await s()).phase === 'pickup', 'Kørespil: knap 1 tager opgaven'); ok(await p.hand() === 'væk', 'Kørespil: ingen markør');
    await p.waitForTimeout(300); await p.shot('koerespil-joystick');
    await p.stick(0.4, 0); await p.waitForTimeout(1200); const slow = (await s()).v;
    await p.stick(1, 0); await p.waitForTimeout(1000); const fast = (await s()).v; ok(slow > 20 && slow < fast - 20, `Kørespil: lidt frem ${Math.round(slow)}, helt frem ${Math.round(fast)}`);
    // Bilen kører, hvor hun peger, og svinger selv rundt
    const off = (h, to) => Math.abs(Math.atan2(Math.sin(h - to), Math.cos(h - to)));
    await p.stick(-1, 0); await p.waitForTimeout(150); const h1 = (await s()).h; await p.waitForTimeout(1500); const back = await s();
    ok(off(h1, Math.PI) > 0.5 && off(back.h, Math.PI) < 0.1 && back.v > 20, `Kørespil: peger hun den anden vej, vender bilen blødt (${h1.toFixed(2)} / ${back.h.toFixed(2)})`);
    await p.stick(0, 0); await p.waitForTimeout(1200); ok((await s()).v === 0, 'Kørespil: slip, og bilen holder');
    await p.keyboard.down('ArrowUp'); await p.waitForTimeout(900); await p.keyboard.up('ArrowUp'); ok(off((await s()).h, -Math.PI / 2) < 0.1, 'Kørespil: pil op kører opad');
    ok(await p.evaluate(() => !document.getElementById('ks-horn')), 'Kørespil: ingen knapper på skærmen på en computer');
    await p.evaluate(() => { const t = koerespil.scene.getScene('Town'), f = t.car.honk; t.car.honk = function () { window.__honk = (window.__honk || 0) + 1; return f.call(this); }; });
    await p.keyboard.press('h'); await p.waitForTimeout(250); ok((await s()).honk === 1 && !(await p.fun()), 'Kørespil: H dytter');
    await p.mouse.down({ button: 'right' }); await p.waitForTimeout(800); await p.shot('hus-hold'); await p.mouse.up({ button: 'right' }); await p.waitForTimeout(700); ok(!isHome(p) && !(await p.house()), 'slippes knap 2 for tidligt, bliver hun i spillet');
    await p.mouse.down({ button: 'right' }); await p.waitForURL(ROOT + 'index.html'); await p.waitForTimeout(1500); await p.mouse.up({ button: 'right' }); ok(isHome(p), 'holdes knap 2, kommer hun til forsiden');
    await p.context().close();
  }

  if (run('ipad')) {
    // Finger-styringen i Kørespil. En iPad siger ofte, at den er en Mac, men den har en touchskærm.
    const device = async (platform, touch, w, h, store = {}) => {
      const c = await b.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, hasTouch: touch, deviceScaleFactor: 2 });
      await c.addInitScript(([pl, n, st]) => {
        Object.defineProperty(navigator, 'platform', { get: () => pl }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => n });
        for (const k in st) localStorage.setItem(k, JSON.stringify(st[k]));
      }, [platform, touch ? 5 : 0, store]);
      const p = await c.newPage(); p.on('pageerror', (e) => { errs.push('ipad: ' + e.message); console.log('FEJL ipad', e.message); });
      await p.goto(ROOT + 'Games/Koerespil/index.html?skala=1'); await p.waitForFunction(() => koerespil?.scene.getScene('Town')?.phase === 'offer', null, { timeout: 20000 }); await p.waitForTimeout(500);
      return p;
    };
    const horn = (p) => p.evaluate(() => !!document.getElementById('ks-horn'));
    const mac = await device('MacIntel', false, 1440, 900); ok(!(await horn(mac)), 'iPad-styring: ikke på en Mac'); await mac.context().close();
    const phone = await device('MacIntel', true, 844, 390); ok(!(await horn(phone)), '... og ikke på en telefon, der siger, den er en Mac'); await phone.context().close();

    const p = await device('MacIntel', true, 1080, 810); ok(await horn(p), '... men på en iPad');
    const cdp = await p.context().newCDPSession(p), touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 1]) => ({ x, y, id })) });
    const s = () => p.evaluate(() => { const t = koerespil.scene.getScene('Town'); return { phase: t.phase, v: t.car.speed, h: t.car.heading, x: t.car.x, y: t.car.y, honk: window.__honk || 0, joy: !document.getElementById('ks-base').hidden }; });
    const shot = (n) => out && p.screenshot({ path: `${out}/${n}.png` });
    await p.evaluate(() => { const t = koerespil.scene.getScene('Town'), f = t.honk; t.honk = function () { window.__honk = (window.__honk || 0) + 1; return f.call(this); }; });
    await shot('ipad-opgave');
    await touch('touchStart', [300, 760]); await touch('touchEnd'); await p.waitForTimeout(150); ok((await s()).phase === 'offer', 'iPad: et tryk et andet sted tager ikke opgaven');
    await touch('touchStart', [940, 180]); await touch('touchEnd'); await p.waitForTimeout(150); let q = await s(); ok(q.phase === 'pickup' && !q.joy, 'iPad: tryk på opgaven tager den');
    await p.waitForTimeout(300); await shot('ipad-traek');
    const x0 = q.x; await touch('touchStart', [250, 760]); await touch('touchMove', [330, 760]); await p.waitForTimeout(900); q = await s(); ok(q.joy && q.x > x0 + 15 && q.v > 30, 'iPad: træk mod højre kører mod højre, også fra striben under spillet');
    await touch('touchStart', [330, 760], [1010, 745, 2]); await p.waitForTimeout(150); q = await s(); ok(q.honk === 1 && q.v > 30, 'iPad: hun kan dytte, mens hun kører'); await shot('ipad-koer');
    await touch('touchEnd'); await touch('touchStart', [250, 760]); await touch('touchMove', [330, 760]); await p.waitForTimeout(200); for (let y = 740; y >= 560; y -= 20) await touch('touchMove', [330, y]); await p.waitForTimeout(700); q = await s(); ok(Math.abs(q.h + Math.PI / 2) < 0.6, `iPad: joysticket følger fingeren rundt (${q.h.toFixed(2)})`);
    await touch('touchEnd'); await p.waitForTimeout(1000); q = await s(); ok(q.v === 0 && !q.joy, 'iPad: slip, og bilen holder');
    await touch('touchStart', [250, 600]); await touch('touchMove', [330, 600]); await p.waitForTimeout(200); await p.evaluate(() => dispatchEvent(new Event('blur'))); await p.waitForTimeout(1000); ok((await s()).v === 0, 'iPad: skifter hun app, holder bilen'); await touch('touchEnd');
        await p.context().close();
    // Garagen: hun har råd til hjulene og trykker på skærmen
    const g = await device('MacIntel', true, 1080, 810, { 'koerespil-v1': { hearts: 4, taskIndex: 0, wheels: false } });
    await g.locator('#gs-knap').tap(); await g.waitForTimeout(300); ok(await g.evaluate(() => gemteSpil.aaben && koerespil.scene.getScene('Town').phase === 'offer'), 'iPad: knappen med dyret viser de gemte spil og tager ikke opgaven');
if (out) await g.screenshot({ path: `${out}/ipad-gemte.png` });
    await g.locator('[data-id=k0]').tap(); await g.waitForTimeout(300); ok(await g.evaluate(() => !gemteSpil.aaben && koerespil.scene.getScene('Town').phase === 'offer'), 'iPad: tryk på hendes eget spil går tilbage til det');
    await g.evaluate(() => { const t = koerespil.scene.getScene('Town'), q = t.stopPoint('garage'); t.car.body.reset(q.x, q.y); }); await g.waitForTimeout(900); if (out) await g.screenshot({ path: `${out}/ipad-garage.png` });
    const gc = await g.context().newCDPSession(g); await gc.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 540, y: 550 }] }); await gc.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await g.waitForTimeout(300);
    ok(await g.evaluate(() => { const t = koerespil.scene.getScene('Town'); return t.save.wheels && t.phase === 'offer'; }), 'iPad: et tryk på garagens skærm køber hjulene, ikke opgaven'); await g.context().close();
  }

  if (run('regnespil')) {
    const p = await open('Games/Regnespil/index.html');
    await p.waitForFunction(() => window.regnespil?.scene.isActive('Overworld'), null, { timeout: 20000 }); await p.waitForTimeout(700);
    const s = () => p.evaluate(() => { const a = regnespil.scene.isActive('Zone') ? 'Zone' : 'Overworld', q = regnespil.scene.getScene(a).player; return { a, x: q.x, y: q.y, hop: !!q.hopSprite, alpha: q.alpha }; });
    await p.shot('regnespil-kort');
    const a = await s(); await p.stick(1, 0); await p.waitForTimeout(500); await p.stick(0.4, 0); const m = await s(); await p.waitForTimeout(500); const c = await s();
    ok(m.x - a.x > 20 && c.x - m.x > 3 && c.x - m.x < (m.x - a.x) * 0.6, `Regnespil: går blødt (${Math.round(m.x - a.x)} / ${Math.round(c.x - m.x)})`);
    await p.stick(0, 0); await p.keyboard.press('h'); await p.waitForTimeout(150); ok((await s()).hop && !(await p.fun()), 'Regnespil: H hopper'); await p.shot('regnespil-hop');
    await p.waitForTimeout(600); ok(!(await s()).hop && (await s()).alpha === 1, 'Regnespil: og lander igen');
    await p.evaluate(() => { const o = regnespil.scene.getScene('Overworld'), d = o.doors[0]; o.player.body.reset(d.x, d.y + 10); }); await p.waitForTimeout(150); await p.shot('regnespil-knap');
    await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => regnespil.scene.isActive('Zone')); await p.waitForTimeout(900); ok(await p.hand() === 'væk', 'Regnespil: knap 1 går ind, og ingen markør'); await p.shot('regnespil-zone');
    await p.right(); await p.waitForFunction(() => regnespil.scene.isActive('Overworld') && !regnespil.scene.isActive('Zone'), null, { timeout: 5000 }); ok(!(await p.house()), 'Regnespil: knap 2 går tilbage til kortet');
    await p.waitForTimeout(800); await p.evaluate(() => { const o = regnespil.scene.getScene('Overworld'), d = o.doors[0]; o.player.body.reset(d.x, d.y + 14); });
    await p.stick(0, -1); await p.waitForFunction(() => regnespil.scene.isActive('Zone'), null, { timeout: 5000 }); ok(true, 'Regnespil: joystick op går ind ad døren');
    await p.context().close();
  }

  if (run('mudderdyr')) {
    const p = await open('Games/Mudderdyr/index.html?skala=1');
    await p.waitForFunction(() => window.mudderdyr?.scene.isActive('Map'), null, { timeout: 20000 }); await p.waitForTimeout(400); await p.shot('mudderdyr-kort');
    const at = (x, y) => p.evaluate(([x, y]) => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.x + x * r.width / 960, r.y + y * r.height / 600]; }, [x, y]);
    await p.right(); await p.waitForTimeout(100); ok(await p.valg(), 'Mudderdyr: knap 2 på kortet viser de gemte spil'); await p.right();
    await p.mouse.move(...await at(112, 290)); await p.mouse.down(); await p.mouse.up();
    await p.waitForFunction(() => mudderdyr.scene.isActive('Play')); await p.waitForTimeout(700); await p.shot('mudderdyr-hjaelp');
    const s = () => p.evaluate(() => { const g = mudderdyr.scene.getScene('Play'); return { menu: !!g.menu, towers: g.sim.towers.filter(Boolean).length, drops: g.sim.drops, arrows: g.arrows.visible, spot: [g.nodes[0].x, g.nodes[0].y] }; });
    const q = await s(); await p.mouse.move(...await at(...q.spot)); await p.waitForTimeout(100); ok(await p.hand() === 'tegnet', 'Mudderdyr: hånden er snappet til pladsen'); ok(q.arrows && !(await s()).arrows, 'Mudderdyr: joystick-hjælpen forsvinder, når markøren flyttes');
    await p.right(); await p.waitForTimeout(150); let i = await s(); ok(i.menu && i.towers === 0, 'Mudderdyr: knap 2 spørger, om hun vil hjem'); await p.shot('mudderdyr-hjem');
    await p.right(); await p.waitForTimeout(150); ok(!(await s()).menu, 'Mudderdyr: knap 2 igen lukker');
    await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150); ok((await s()).menu, 'Mudderdyr: knap 1 åbner menuen');
    await p.right(); await p.waitForTimeout(150); i = await s(); ok(!i.menu && i.towers === 0 && i.drops === q.drops, 'Mudderdyr: knap 2 lukker uden at købe');
    await p.keyboard.press('h'); await p.waitForTimeout(80); i = await s(); ok(i.drops === q.drops && !(await p.fun()), 'Mudderdyr: H ændrer intet i reglerne');
    await p.context().close();
  }

  if (run('racerspil')) {
    const p = await open('Games/Racerspil/index.html'); await p.waitForFunction(() => window.racerspil?.scene.isActive('MenuScene'), null, { timeout: 20000 });
    const at = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.x + 900 / 2560 * r.width, r.y + 1530 / 1920 * r.height]; });
    await p.mouse.move(...at); await p.mouse.down(); await p.mouse.up();
    await p.waitForFunction(() => racerspil.scene.getScene('RaceScene').raceStarted && racerspil.scene.isActive('RaceScene'), null, { timeout: 25000 });
    const s = () => p.evaluate(() => { const c = racerspil.scene.getScene('RaceScene').cars[0]; return { v: c.speed, steer: c.steer, throttle: c.throttle }; });
    await p.stick(0, -1); await p.waitForTimeout(1500); const c = await s(); ok(c.v > 50, `Racerspil: joystick frem giver gas (${Math.round(c.v)})`);
    await p.stick(0.4, -1); await p.waitForTimeout(400); const d = await s(); ok(d.steer > 0.2 && d.steer < 0.5, `Racerspil: styrer blødt (${d.steer.toFixed(2)})`);
    ok(await p.hand() === 'væk' && await p.evaluate(() => getComputedStyle(document.body).cursor) === 'none', 'Racerspil: markøren er skjult under løbet, også ved siden af banen');
    await p.right(); await p.waitForFunction(() => racerspil.scene.isActive('MenuScene'), null, { timeout: 5000 }); ok(await p.hand() === 'stor', 'Racerspil: knap 2 går til menuen, og hånden er tilbage');
    await p.context().close();
  }

  // Resten er almindelige musespil: hent dem, og prøv knap 2 og H
  if (run('resten')) for (const f of ['Games/Bogstaver/stav.html', 'Games/Farvelæg/farvelæg.html', 'Games/Kortspil/krig.html', 'Games/Kortspil/mini10000.html', 'Games/Kalaha/index.html',
    'Games/Vendespil/vendespil_ipad.html', 'Games/Racerspil/index.html', 'Games/Bogstaver/Bogstavjagt/index.html']) {
    const p = await open(f); await p.waitForTimeout(600); const m = await p.hand();
    await p.right(); await p.waitForTimeout(80); const h = await p.house() || await p.valg(); if (await p.valg()) await p.right();
    await p.keyboard.press('h'); await p.waitForTimeout(80); const g = await p.fun();
    await p.mouse.down({ button: 'right' }); await p.waitForURL(ROOT + 'index.html', { timeout: 5000 }).catch(() => {}); await p.mouse.up({ button: 'right' });
    ok(m === 'stor' && h && g > 0 && isHome(p), `${f}: markør ${m}, hus eller gemte spil ${h}, konfetti ${g}, hjem ${isHome(p)}`);
    await p.context().close();
  }
  await b.close();
  console.log(errs.length ? `\n${errs.length} fejl` : '\nAlt ok'); process.exit(errs.length ? 1 : 0);
})();
