// Tre gemte spil i hvert spil: kat, kanin og frø. Ingen tekst. Hentes i <head> efter controller.js.
//
//   <script src="../faelles/gemte-spil.js?v=1"></script>
//   <script>gemteSpil.start({ noegle: 'mit-spil-v1', beskriv: (d) => (d.point ? { ikon: 'stjerne', tal: d.point } : null) });</script>
//
//   noegle    hvor spillet gemte før. Det er stadig det første spil (katten), så intet skal flyttes
//   beskriv   får det gemte og giver det, kortet skal vise, eller null, når der ikke er spillet endnu:
//             { ikon, dele: [1, 0.5, 0] }  en række, hvor hver er helt eller delvist fyldt
//             { ikon, tal: 7 }             et billede og et tal.  Begge kan have bil: '#4a9ae8'
//   arv       det, et nyt spil tager med fra det gamle, fx ['mute']
//   pause     kaldes med true, når billederne vises, og false, når de lukkes
//   hjoerne   'top' (standard) eller 'bund': hvor knappen med dyret sidder til venstre
//
// Spillet læser og skriver selv, men under gemteSpil.noegle. Den skifter kun, når siden hentes igen.
// Billederne åbnes med knappen eller med Escape (knap 2), når spillet ikke selv bruger den.
// Det senest slettede spil ligger under '<noegle>#smidt', så en voksen kan hente det tilbage.
(function () {
  const home = new URL('../../index.html', document.currentScript.src).href;
  const HOLD = 2000;          // ms skraldespanden skal holdes nede
  const DYR = ['kat', 'kanin', 'frø'];
  let cfg, valgt = 0, lag = null, knap = null, fokus = '', holder = null, sti = null;

  const laes = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const plads = (n) => (n ? `${cfg.noegle}#${n + 1}` : cfg.noegle);
  const data = (n) => { try { return JSON.parse(laes(plads(n))); } catch { return null; } };
  const kort = (n) => { try { const d = data(n); return d && cfg.beskriv(d); } catch { return null; } };

  window.gemteSpil = {
    klar: false, aaben: false, noegle: '',
    start(c) {
      cfg = { arv: [], hjoerne: 'top', pause() {}, ...c };
      try { localStorage.setItem('gemte-spil', '1'); this.klar = true; } catch { /* ingen lagring: ingen billeder */ }
      const v = +laes(cfg.noegle + '#valgt'); valgt = v === 1 || v === 2 ? v : 0;
      this.noegle = plads(valgt);
      // Det spil, hun er i gang med, slettes først her. Ellers kunne spillet nå at gemme det igen.
      if (this.klar && laes(cfg.noegle + '#slet') !== null) {
        const n = +laes(cfg.noegle + '#slet'); localStorage.removeItem(cfg.noegle + '#slet');
        if (n === valgt) toem(n, data(n));
      }
      if (!this.klar) return;
      if (document.body) lavKnap(); else addEventListener('DOMContentLoaded', lavKnap);
    },
    medFinger() { window.controller.finger = true; if (knap) knap.style.pointerEvents = ''; },
    vis(on) { this.skjult = !on; if (knap) knap.hidden = !on; },     // knappen kan gemmes væk midt i en bane
    aabn, luk,
  };

  // ---------- Gem, skift og slet ----------
  function toem(n, fra) {
    const raa = laes(plads(n));
    try {
      if (raa !== null && kort(n)) localStorage.setItem(cfg.noegle + '#smidt', raa);
      localStorage.removeItem(plads(n));
      const med = Object.fromEntries(cfg.arv.filter((k) => fra?.[k]).map((k) => [k, fra[k]]));
      if (Object.keys(med).length) localStorage.setItem(plads(n), JSON.stringify(med));
    } catch { /* fuldt lager: det gamle bliver liggende */ }
  }
  function vaelg(n) {
    if (n === valgt) return luk();
    if (!kort(n)) toem(n, data(valgt));
    try { localStorage.setItem(cfg.noegle + '#valgt', n); } catch { return luk(); }
    location.reload();
  }
  function slet(n) {
    if (n !== valgt) { toem(n, null); fokus = 'k' + n; return tegn(); }
    try { localStorage.setItem(cfg.noegle + '#slet', n); } catch { return; }
    location.reload();
  }

  // ---------- Tegninger ----------
  const S = 'stroke="#4a3428" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const ansigt = '<g fill="#4a3428"><ellipse cx="38" cy="56" rx="4.5" ry="6"/><ellipse cx="62" cy="56" rx="4.5" ry="6"/></g>'
    + '<g fill="#ff8f8f" opacity=".6"><circle cx="27" cy="67" r="5"/><circle cx="73" cy="67" r="5"/></g>';
  const mund = `<path d="M43 69Q50 76 57 69" fill="none" ${S} style="stroke-width:3.5"/>`;
  const HOVED = {
    kat: `<g fill="#f7a13d" ${S}><path d="M20 48L17 14L43 28Z"/><path d="M80 48L83 14L57 28Z"/><ellipse cx="50" cy="58" rx="36" ry="31"/></g><path d="M50 29V39M40 31L42 39M60 31L58 39" fill="none" stroke="#c86f14" stroke-width="4" stroke-linecap="round"/>${ansigt}<path d="M46 64H54L50 68Z" fill="#4a3428"/>${mund}`,
    kanin: `<g fill="#c9a2ee" ${S}><ellipse cx="35" cy="24" rx="9" ry="22" transform="rotate(-8 35 24)"/><ellipse cx="65" cy="24" rx="9" ry="22" transform="rotate(8 65 24)"/><ellipse cx="50" cy="62" rx="33" ry="29"/></g><g fill="#ffd3ea"><ellipse cx="35" cy="24" rx="4" ry="14" transform="rotate(-8 35 24)"/><ellipse cx="65" cy="24" rx="4" ry="14" transform="rotate(8 65 24)"/></g>${ansigt}<path d="M46 64H54L50 68Z" fill="#e0568f"/>${mund}`,
    frø: `<g fill="#6cc24a" ${S}><circle cx="30" cy="32" r="14"/><circle cx="70" cy="32" r="14"/><ellipse cx="50" cy="60" rx="38" ry="28"/></g><g fill="#fff"><circle cx="30" cy="31" r="9"/><circle cx="70" cy="31" r="9"/></g><g fill="#4a3428"><circle cx="31" cy="32" r="5"/><circle cx="69" cy="32" r="5"/></g><g fill="#ff8f8f" opacity=".6"><circle cx="24" cy="62" r="5"/><circle cx="76" cy="62" r="5"/></g><path d="M34 64Q50 78 66 64" fill="none" ${S}/>`,
  };
  const FARVE = { kat: '#ffe2b8', kanin: '#ecdcfb', frø: '#d3f0c4' };
  const IKON = {
    stjerne: ['M20 3L25 14L37 15.500L28 23.500L31 36L20 29.500L9 36L12 23.500L3 15.500L15 14Z', '#ffd23e'],
    hjerte: ['M20 35C4 24 3 16 4 12C6 4 16 4 20 12C24 4 34 4 36 12C37 16 36 24 20 35Z', '#ff5f74'],
    flag: ['M9 37V4L35 12L12 21V37Z', '#f0604a'],
    pyramide: ['M20 5L37 34H3Z', '#ffc33a'],
    pote: ['M20 18C28 18 33 26 31 32C29 37 24 34 20 34C16 34 11 37 9 32C7 26 12 18 20 18ZM8 12a4 5 0 1 0 .1 0ZM16 4a4 5.500 0 1 0 .1 0ZM25 4a4 5.500 0 1 0 .1 0ZM33 12a4 5 0 1 0 .1 0Z', '#3f8fe0'],
  };
  let nr = 0;
  function ikon(navn, del = 1) {
    const [d, f] = IKON[navn], id = 'gs' + nr++, y = 38 - Math.max(0, Math.min(1, del)) * 36;
    return `<svg viewBox="0 0 40 40"><clipPath id="${id}"><rect x="0" y="${y}" width="40" height="40"/></clipPath><path d="${d}" fill="#e6dccb"/>`
      + `<path d="${d}" fill="${f}" clip-path="url(#${id})"/><path d="${d}" fill="none" stroke="#4a3428" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }
  const bil = (f) => `<svg viewBox="0 0 80 40"><g ${S} style="stroke-width:3"><path d="M4 30V21Q4 17 10 16L20 14L28 5H52L62 15Q76 16 76 23V30Z" fill="${f}"/><path d="M27 15L32 9H39V15ZM44 15V9H50L56 15Z" fill="#d9f2ff"/><circle cx="21" cy="31" r="7" fill="#5b5148"/><circle cx="60" cy="31" r="7" fill="#5b5148"/></g></svg>`;
  const dyr = (n) => `<svg viewBox="0 0 100 100">${HOVED[DYR[n]]}</svg>`;
  const PLUS = '<svg class="gs-plus" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#4caf50" stroke="#fff" stroke-width="3"/><path d="M20 10V30M10 20H30" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';
  const SPAND = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fffaf0" stroke="#d8cfc0" stroke-width="7"/><circle class="gs-ring" cx="50" cy="50" r="44" fill="none" stroke="#e5484d" stroke-width="8" stroke-dasharray="277" stroke-dashoffset="277" transform="rotate(-90 50 50)"/>'
    + `<g ${S} style="stroke-width:3.5"><path d="M31 38H69L65 74H35Z" fill="#a9b4bd"/><path d="M27 32H73M43 32V26H57V32" fill="none"/><path d="M43 46L44 66M57 46L56 66" fill="none"/></g></svg>`;
  const HUS = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fffaf0" stroke="#d8cfc0" stroke-width="7"/><path d="M50 22L78 47H70V74H30V47H22Z" fill="#e8744f"/><rect x="43" y="54" width="14" height="20" rx="2" fill="#fffaf0"/></svg>';

  const STIL = `
    #gs-knap, #gs-lag { --u: min(1vw, 1.7vh); user-select: none; -webkit-user-select: none; }
    #gs-knap { position: fixed; left: calc(1.2 * var(--u)); width: calc(7 * var(--u)); height: calc(7 * var(--u)); padding: calc(.7 * var(--u)); box-sizing: border-box;
      z-index: 2147483000; border-radius: 50%; border: calc(.4 * var(--u)) solid #fffaf0; box-shadow: 0 2px 6px rgba(40,25,10,.45); touch-action: none; }
    #gs-knap[hidden] { display: none; }
    #gs-lag { position: fixed; inset: 0; z-index: 2147483001; background: rgba(50,30,15,.62); display: flex; align-items: center; justify-content: center; gap: calc(3.5 * var(--u)); touch-action: none; }
    #gs-lag svg, #gs-knap svg { display: block; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .gs-plads { display: flex; flex-direction: column; align-items: center; gap: calc(2.5 * var(--u)); }
    .gs-kort { position: relative; box-sizing: border-box; width: calc(24 * var(--u)); height: calc(33 * var(--u)); padding: calc(2 * var(--u)); border-radius: calc(3.5 * var(--u));
      border: calc(.8 * var(--u)) solid #fffaf0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; box-shadow: 0 8px 0 rgba(40,25,10,.4); }
    .gs-dyr { width: calc(18 * var(--u)); height: calc(18 * var(--u)); }
    .gs-tom .gs-dyr { filter: grayscale(1); opacity: .35; }
    .gs-tom { background: #efe8dc !important; }
    #gs-lag .gs-plus { width: calc(9 * var(--u)); height: calc(9 * var(--u)); }
    .gs-stand { height: calc(9 * var(--u)); display: flex; align-items: center; justify-content: center; gap: calc(.5 * var(--u)); font: 800 calc(6 * var(--u))/1 "Arial Rounded MT Bold","Nunito","DejaVu Sans",Arial,sans-serif; color: #4a3428; }
    .gs-stand .gs-i { flex: none; } .gs-stand .gs-b { flex: none; width: calc(9 * var(--u)); height: calc(4.5 * var(--u)); }
    .gs-rund { width: calc(10 * var(--u)); height: calc(10 * var(--u)); border-radius: 50%; }
    #gs-lag .gs-hjem { position: absolute; left: calc(1 * var(--u)); top: calc(1 * var(--u)); width: calc(8.5 * var(--u)); height: calc(8.5 * var(--u)); }
    .gs-ingen { visibility: hidden; }
    .gs-fokus { outline: calc(.9 * var(--u)) solid #ff9a1f; transform: scale(1.05); }
    .gs-her .gs-dyr { animation: gs-hop 1.1s ease-in-out infinite alternate; }
    .gs-ryst { animation: gs-ryst .16s linear infinite; }
    @keyframes gs-hop { to { transform: translateY(-6%); } }
    @keyframes gs-ryst { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }`;

  // ---------- Knappen og billederne ----------
  // Styres spillet med fingrene, trykkes der direkte på billederne ligesom med en mus.
  const direkte = () => !!window.controller?.direct && !window.controller.finger;
  function lavKnap() {
    const st = document.createElement('style'); st.textContent = STIL; document.head.append(st);
    knap = document.createElement('div'); knap.id = 'gs-knap'; knap.innerHTML = dyr(valgt); knap.hidden = !!window.gemteSpil.skjult;
    knap.style.background = FARVE[DYR[valgt]]; knap.style[cfg.hjoerne === 'bund' ? 'bottom' : 'top'] = 'calc(1.2 * var(--u))';
    // Styrer joysticket direkte, flytter det også en usynlig mus. Den må ikke kunne ramme knappen.
    if (direkte()) knap.style.pointerEvents = 'none';
    knap.addEventListener('click', aabn);
    document.body.append(knap);
  }
  function tegn() {
    lag.innerHTML = `<div class="gs-rund gs-hjem" data-id="hjem">${HUS}</div>` + DYR.map((d, n) => {
      const k = kort(n), her = n === valgt;
      const i = (del, str) => `<div class="gs-i" style="width:calc(${str} * var(--u));height:calc(${str} * var(--u))">${ikon(k.ikon, del)}</div>`;
      const stand = !k ? (her ? '' : PLUS) : (k.bil ? `<div class="gs-b">${bil(k.bil)}</div>` : '')
        + (k.dele ? k.dele.map((x) => i(x, Math.min(6, 17.5 / k.dele.length))).join('') : i(1, 6) + `<span>${+k.tal || 0}</span>`);
      return `<div class="gs-plads"><div class="gs-kort ${her ? 'gs-her' : k ? '' : 'gs-tom'}" data-id="k${n}" style="background:${FARVE[d]}"><div class="gs-dyr">${dyr(n)}</div><div class="gs-stand">${stand}</div></div>`
        + `<div class="gs-rund ${k ? '' : 'gs-ingen'}" data-id="s${n}">${SPAND}</div></div>`;
    }).join('');
    peg(fokus);
  }
  const del = (id) => lag.querySelector(`[data-id="${id}"]`);
  const findes = (id) => { const e = del(id); return e && !e.classList.contains('gs-ingen'); };
  function peg(id) { fokus = id; for (const e of lag.querySelectorAll('[data-id]')) e.classList.toggle('gs-fokus', e.dataset.id === id); }
  function aabn() {
    if (lag || !window.gemteSpil.klar) return;
    window.gemteSpil.aaben = true;
    lag = document.createElement('div'); lag.id = 'gs-lag'; fokus = 'k' + valgt; document.body.append(lag); tegn();
    try { cfg.pause(true); } catch (e) { console.warn('[gemte spil]', e); }
    sti = { x: 0, y: 0, laast: true };
    if (direkte()) requestAnimationFrame(joystick);
    // Intet må nå ned til spillet bagved
    for (const t of ['pointermove', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'mousemove', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel']) lag.addEventListener(t, (e) => { e.stopPropagation(); if (!direkte()) mus(t, e); });
  }
  function luk() {
    if (!lag) return;
    slip(); lag.remove(); lag = null; window.gemteSpil.aaben = false;
    try { cfg.pause(false); } catch (e) { console.warn('[gemte spil]', e); }
  }
  function mus(t, e) {
    const id = e.target.closest?.('[data-id]')?.dataset.id;
    if (t === 'pointermove') { if (id && id !== fokus) { slip(); peg(id); } else if (!id) slip(); }
    if (t === 'pointerdown' && e.button === 0 && id) { peg(id); if (id[0] === 's') hold(id); }
    if (t === 'pointerup') slip();
    if (t === 'click' && id && id[0] !== 's') tryk(id);
  }
  function tryk(id) { if (id === 'hjem') location.href = home; else if (id[0] === 'k') vaelg(+id[1]); }
  // Skraldespanden skal holdes nede, til ringen er fyldt. Imens ryster kortet, så hun kan se, hvad der er ved at ske.
  function hold(id) {
    slip();
    const n = +id[1], e = del('k' + n), ring = del(id).querySelector('.gs-ring');
    e.classList.add('gs-ryst');
    const a = ring.animate([{ strokeDashoffset: 277 }, { strokeDashoffset: 0 }], { duration: HOLD });
    holder = { e, a, tid: setTimeout(() => { holder = null; slet(n); }, HOLD) };
  }
  function slip() { if (!holder) return; clearTimeout(holder.tid); holder.a.cancel(); holder.e.classList.remove('gs-ryst'); holder = null; }
  addEventListener('blur', slip);

  // ---------- Taster og joystick ----------
  function flyt(dx, dy) {
    slip();
    const n = +fokus[1];
    let id = fokus;
    if (fokus === 'hjem') { if (dx > 0 || dy > 0) id = 'k0'; } else if (dx) {
      if (fokus[0] === 'k') id = 'k' + Math.max(0, Math.min(2, n + dx));
      else for (let m = n + dx; m >= 0 && m < 3; m += dx) if (findes('s' + m)) { id = 's' + m; break; }
    } else if (dy > 0) id = 's' + n; else id = fokus[0] === 's' ? 'k' + n : 'hjem';
    if (findes(id)) peg(id);
  }
  function joystick() {
    if (!lag) return;
    const s = window.controller.read(), x = Math.abs(s.x) > 0.5 ? Math.sign(s.x) : 0, y = Math.abs(s.y) > 0.5 ? Math.sign(s.y) : 0;
    if (!x && !y) sti.laast = false; else if (!sti.laast) { sti.laast = true; if (Math.abs(s.x) > Math.abs(s.y)) flyt(x, 0); else flyt(0, y); }
    requestAnimationFrame(joystick);
  }
  let nede = false;
  addEventListener('keydown', (e) => {
    if (!lag || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.repeat) return;
    const pil = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (pil) flyt(...pil); else if (e.key === 'Escape') luk();
    else if (e.key === ' ' || e.key === 'Enter') { nede = true; if (fokus[0] === 's') hold(fokus); }
  }, true);
  addEventListener('keyup', (e) => {
    if (!nede || (e.key !== ' ' && e.key !== 'Enter')) return;
    nede = false; e.preventDefault(); e.stopImmediatePropagation(); slip();
    if (lag && fokus[0] !== 's') tryk(fokus);
  }, true);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat || lag || !window.gemteSpil.klar) return;
    setTimeout(() => { if (!e.defaultPrevented) aabn(); });      // først når spillet selv har haft chancen
  });
})();
