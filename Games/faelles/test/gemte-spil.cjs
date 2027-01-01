// Prøver de tre gemte spil i alle syv spil med mus, taster og et efterlignet joystick.
// Kør en server i roden (python3 -m http.server 8124), og så: node Games/faelles/test/gemte-spil.cjs [mappe til billeder]
// Tilføj regne, stave, koere, raes, mudder, kalaha eller vende for kun at køre en del.
const { chromium } = require('playwright');
const zone = (n) => ({ cleared: [0, 1, 2, 3, 4].map((i) => i < n), celebrated: false });
const SPIL = {
  regne: { url: 'Regnespil/index.html', k: 'regnespil-v2', direkte: true, gem: { version: 2, zones: { plus: zone(5), minus: zone(2), blandet: zone(0), storplus: zone(0) } },
    klar: () => window.regnespil?.scene.isActive('Overworld'), se: () => regnespil.scene.getScene('Overworld').progress.zones.plus.cleared.filter(Boolean).length, ny: 0, gl: 5 },
  stave: { url: 'Regnespil/index.html?verden=stave', k: 'stavespil-v1', direkte: true, gem: { version: 2, zones: { bogstav: zone(5), forlyd: zone(3), ord: zone(0) } },
    klar: () => window.regnespil?.scene.isActive('Overworld'), se: () => regnespil.scene.getScene('Overworld').progress.zones.bogstav.cleared.filter(Boolean).length, ny: 0, gl: 5 },
  koere: { url: 'Koerespil/index.html', k: 'koerespil-v1', direkte: true, gem: { hearts: 7, taskIndex: 9, wheels: true, trailer: true, lights: false, deco: 1, color: 'red' },
    klar: () => window.koerespil?.scene.getScene('Town')?.phase === 'offer' || koerespil.scene.getScene('Town')?.phase === 'garage', se: () => koerespil.scene.getScene('Town').save.hearts, ny: 0, gl: 7 },
  raes: { url: 'Dyreraes/index.html?skala=1', k: 'dyreraes-v1', direkte: true, gem: { runs: 4, cups: [1, 2, 0, 0, 0, 0, 0, 0], coins: 7, color: 1, mute: true },
    klar: () => window.dyreraes?.scene.isActive('Map') && dyreraes.scene.getScene('Map').t > 0.4, se: () => dyreraes.scene.getScene('Map').items.filter((q) => q.open && !q.garage).length, ny: 1, gl: 3 },
  mudder: { url: 'Mudderdyr/index.html?skala=1', k: 'mudderdyr-v1', gem: { stars: [3, 2, 1, 0, 0, 0], found: ['pig', 'mouse'], mute: true, low: false },
    klar: () => window.mudderdyr?.scene.isActive('Map'), se: () => mudderdyr.scene.getScene('Map').open, ny: 0, gl: 3 },
  kalaha: { url: 'Kalaha/index.html', k: 'kalaha-v2', gem: { mute: true, level: 3, streak: 1 }, klar: () => !!window.kalaha, se: () => kalaha.save.level, ny: 1, gl: 3 },
  vende: { url: 'Vendespil/vendespil_ipad.html', k: 'vendespil-v1', gem: { numPairs: 5, gameMode: 'two', spil: { kort: [0, 1, 2, 3, 4, 4, 3, 2, 1, 0], fundet: [[1, 1], [3, 2]], spiller: 2, flyt: 4, tid: 60000 } },
    klar: () => document.readyState === 'complete', se: () => matchedPairs, ny: 0, gl: 2 },
};
const args = process.argv.slice(2), kun = args.filter((a) => SPIL[a]), out = args.find((a) => !SPIL[a]), errs = [];
(async () => {
  const b = await chromium.launch();
  const proev = async (navn) => {
    const s = SPIL[navn], ok = (c, m) => { console.log((c ? 'ok   ' : 'FEJL ') + navn + ': ' + m); if (!c) errs.push(navn + ': ' + m); };
    const raa = JSON.stringify(s.gem);
    const open = async (gem) => {
      const c = await b.newContext({ viewport: { width: 1024, height: 600 } }), p = await c.newPage(); p.setDefaultTimeout(20000);
      await c.addInitScript(([k, v]) => {
        if (!localStorage.getItem('sat')) { localStorage.setItem('sat', '1'); localStorage.setItem('controller-set', '1'); if (v) localStorage.setItem(k, v); }
        window.__ax = [0, 0]; navigator.getGamepads = () => [{ connected: true, axes: window.__ax, buttons: [] }];
      }, [s.k, gem]);
      p.on('pageerror', (e) => { ok(false, e.message); });
      p.klar = async () => { await p.waitForFunction(s.klar); await p.waitForTimeout(500); };
      p.stick = async (x, y) => { for (const a of [[x, y], [0, 0]]) { await p.evaluate((v) => { window.__ax = v; }, a); await p.waitForTimeout(120); } };
      // Vent ikke på svar mellem ned og op: hakker siden, bliver et kort tryk ellers til et langt
      p.right = async () => { const ned = p.mouse.down({ button: 'right' }); await p.waitForTimeout(60); await Promise.all([ned, p.mouse.up({ button: 'right' })]); await p.waitForTimeout(200); };
      p.aaben = () => p.evaluate(() => gemteSpil.aaben && !!document.getElementById('gs-lag'));
      p.fokus = () => p.evaluate(() => document.querySelector('.gs-fokus')?.dataset.id);
      p.ls = (k) => p.evaluate((x) => localStorage.getItem(x), k);
      p.shot = (n) => out && p.screenshot({ path: `${out}/${navn}-${n}.png` });
      // Vælg et kort, som hun ville: med joystick og knap 1 i de direkte spil, ellers med hånden
      p.til = async (id) => {
        if (!s.direkte) { const r = await p.locator(`[data-id="${id}"]`).boundingBox(); return p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); }
        for (let i = 0; i < 9 && await p.fokus() !== id; i++) {
          const f = await p.fokus();
          if (f[0] === 's' && f !== id) await p.stick(0, -1); else if (f[0] === 'k' && f[1] !== id[1]) await p.stick(f[1] < id[1] ? 1 : -1, 0); else await p.stick(0, 1);
        }
      };
      p.tryk = async (id, ms = 40) => { await p.til(id); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
      p.ny = async (gør) => { await Promise.all([p.waitForEvent('load'), gør()]); await p.klar(); };
      await p.goto('http://localhost:8124/Games/' + s.url); await p.mouse.move(500, 330); await p.klar();
      return p;
    };
    const p = await open(raa);
    ok(await p.evaluate(s.se) === s.gl, 'det, hun havde gemt, er der stadig');
    ok(await p.ls('valgt') === null && await p.evaluate(() => gemteSpil.noegle) === s.k, 'og det er det første spil');
    await p.shot('1-knap');
    await p.right(); ok(await p.aaben() && await p.fokus() === 'k0', 'knap 2 viser de tre spil'); await p.shot('2-valg');
    ok(!(await p.evaluate(() => !!document.getElementById('controller-hus'))), 'og ikke huset samtidig');
    await p.right(); ok(!(await p.aaben()), 'knap 2 igen lukker'); 
    if (!s.direkte) { await p.click('#gs-knap'); ok(await p.aaben(), 'knappen med dyret viser dem også'); await p.keyboard.press('Escape'); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(100); const foer = await p.ls(s.k);
    await p.tryk('k0'); await p.waitForTimeout(100); ok(!(await p.aaben()) && await p.ls(s.k) === foer, 'vælger hun det, hun er i, fortsætter hun bare');
    // nyt spil på plads 2
    await p.right(); await p.ny(() => p.tryk('k1'));
    ok(await p.evaluate(s.se) === s.ny, 'et tomt billede er et nyt spil'); ok(await p.ls(s.k) === foer, 'det gamle er uændret');
    if (s.gem.mute) ok(await p.ls(s.k + '#2') && JSON.parse(await p.ls(s.k + '#2')).mute === true, 'lyden er stadig slået fra');
    await p.reload(); await p.klar(); ok(await p.evaluate(s.se) === s.ny && await p.evaluate(() => gemteSpil.noegle.endsWith('#2')), 'næste gang kommer hun ind i det seneste spil');
    await p.right(); await p.shot('3-nyt'); ok(await p.evaluate(() => document.querySelector('[data-id=s2]').classList.contains('gs-ingen')), 'et tomt billede har ingen skraldespand');
    await p.ny(() => p.tryk('k0')); ok(await p.evaluate(s.se) === s.gl, 'og tilbage igen til det gamle');
    // slet
    await p.right(); await p.tryk('s0', 900); await p.waitForTimeout(1500); ok(await p.aaben() && await p.ls(s.k) === foer, 'et kort tryk på skraldespanden sletter ikke');
    await p.til('s0'); await p.mouse.down(); await p.waitForTimeout(1200); await p.shot('4-slet');
    await p.waitForEvent('load'); await p.mouse.up(); await p.klar();
    ok(await p.evaluate(s.se) === s.ny, 'holdes den nede, starter spillet forfra'); ok(await p.ls(s.k + '#smidt') === foer, 'og en voksen kan hente det slettede');
    await p.context().close();

    // intet må nå spillet bagved
    const q = await open(raa);
    if (navn === 'koere') {
      await q.right(); await q.evaluate(() => { window.__ax = [0, -1]; }); await q.waitForTimeout(500); await q.evaluate(() => { window.__ax = [0, 0]; });
      ok(await q.evaluate(() => koerespil.scene.getScene('Town').car.speed) === 0, 'bilen holder stille imens'); await q.stick(0, 1); await q.right(); await q.waitForTimeout(200);
      await q.evaluate(() => { window.__ax = [0, -1]; }); await q.waitForTimeout(700); ok(await q.evaluate(() => koerespil.scene.getScene('Town').car.speed) > 20, 'og kører igen bagefter');
    }
    if (navn === 'regne') {
      await q.evaluate(() => { const o = regnespil.scene.getScene('Overworld'), d = o.doors[0]; o.player.body.reset(d.x, d.y + 10); }); await q.waitForTimeout(150);
      await q.right(); await q.tryk('k0'); await q.waitForTimeout(700); ok(await q.evaluate(() => regnespil.scene.isActive('Overworld')), 'knap 1 på kortet går ikke ind ad døren');
      await q.mouse.down(); await q.mouse.up(); await q.waitForFunction(() => regnespil.scene.isActive('Zone')); await q.waitForTimeout(700); ok(await q.evaluate(() => document.getElementById('gs-knap').hidden), 'knappen er væk inde i et land');
      await q.right(); await q.waitForFunction(() => regnespil.scene.isActive('Overworld')); await q.waitForTimeout(400); ok(!(await q.aaben()) && await q.evaluate(() => !document.getElementById('gs-knap').hidden), 'knap 2 går stadig ud på kortet');
    }
    if (navn === 'kalaha') {
      const hit = async (id) => { const [x, y] = await q.evaluate((i) => { const c = kalaha.choices().find((k) => k.id === i), v = kalaha.view; return [c.x * v.css + v.ox, c.y * v.css + v.oy]; }, id); await q.mouse.click(x, y); await q.waitForTimeout(400); };
      await hit('to'); await hit('kat'); await hit('frø'); await q.waitForFunction(() => !kalaha.st.busy); await q.waitForTimeout(400); await hit('hul1');
      await q.waitForFunction(() => !kalaha.st.busy, null, { timeout: 60000 });
      const st = () => q.evaluate(() => JSON.stringify([kalaha.st.board, kalaha.st.turn, kalaha.st.who, kalaha.st.two])), a = await st();
      await q.reload(); await q.klar(); await q.waitForFunction(() => kalaha.st.screen === 'spil' && !kalaha.st.busy); ok(await st() === a, 'brættet er, som hun forlod det');
      ok(await q.evaluate(() => kalaha.st.board.every((n, i) => n === kalaha.stones.filter((x) => x.spot === i).length)), 'og stenene passer med tallene'); await q.shot('5-videre');
      await q.right(); ok(await q.evaluate(() => kalaha.st.menu) && !(await q.aaben()), 'knap 2 er stadig pause under spillet'); await hit('igen'); await q.reload(); await q.klar(); ok(await q.evaluate(() => kalaha.st.screen) === 'hvem', 'forfra-knappen glemmer brættet');
    }
    if (navn === 'vende') {
      ok(await q.evaluate(() => scores.player1 === 1 && scores.player2 === 1 && currentPlayer === 2 && document.querySelectorAll('.card.matched').length === 4 && document.querySelectorAll('.collected-card').length === 2), 'fundne par, point og tur er, som hun forlod dem'); await q.shot('5-videre');
      const vend = async (i) => { for (const n of await q.evaluate((x) => cards.map((c, k) => [c.image, k]).filter((c) => c[0] === CARD_IMAGES[x]).map((c) => c[1]), i)) await q.evaluate((k) => flipCard(k), n); await q.waitForTimeout(800); };
      await vend(0); await q.reload(); await q.klar(); ok(await q.evaluate(() => matchedPairs === 3 && scores.player2 === 2), 'et nyt par bliver gemt');
      await q.setViewportSize({ width: 800, height: 600 }); await q.waitForTimeout(300); ok(await q.evaluate(() => document.querySelectorAll('.card.matched').length) === 6, 'vinduet kan skifte størrelse, uden at brættet blandes');
      await vend(2); await vend(4); await q.waitForTimeout(700); await q.reload(); await q.klar(); ok(await q.evaluate(() => getComputedStyle(startScreen).display !== 'none' && numPairs === 8 && document.getElementById('numPairs').value === '5'), 'et færdigt spil begynder forfra med samme valg');
    }
    await q.context().close();
    if (navn === 'mudder') {
      const r = await open(null); ok(await r.evaluate(s.se) === 0, 'virker også helt uden noget gemt'); await r.right();
      await r.keyboard.press('ArrowRight'); await r.keyboard.press('ArrowRight'); ok(await r.fokus() === 'k2', 'piletaster virker'); await r.ny(() => r.keyboard.press('Enter')); ok(await r.evaluate(() => gemteSpil.noegle.endsWith('#3')), 'og Enter vælger');
      await r.mouse.click(...await r.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(); return [c.x + 112 / 960 * c.width, c.y + 290 / 600 * c.height]; })); await r.waitForFunction(() => mudderdyr.scene.isActive('Play')); ok(await r.evaluate(() => document.getElementById('gs-knap').hidden), 'knappen er væk inde i en bane');
      await r.context().close();
    }
  };
  const res = await Promise.allSettled((kun.length ? kun : Object.keys(SPIL)).map(proev));
  res.forEach((r) => { if (r.status === 'rejected') { errs.push(r.reason.message); console.log('FEJL', r.reason.message); } });
  await b.close(); console.log(errs.length ? `\n${errs.length} fejl` : '\nAlt ok'); process.exit(errs.length ? 1 : 0);
})();
