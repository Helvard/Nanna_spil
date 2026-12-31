// Nannas controller i alle spil. Hentes i <head>, før spillet selv, så den ser knapperne først.
//
//   Knap 1 (venstreklik)     ja / gør det
//   Knap 2 (højreklik)       tilbage: spillet får tasten Escape. Holdes den nede, kommer hun til forsiden
//   Joystick-klik (tasten H) noget sjovt
//   Joystick                 flytter musen, og `controller.stick` giver udslaget til spil, der styres direkte
//
// Et spil, der selv bruger Escape eller H, kalder e.preventDefault(). Ellers vises et lille hus / lidt konfetti.
//
//   <script src="../faelles/controller.js?v=3"></script>          almindelige spil med mus
//   <script ... data-direkte></script>                            styres med joysticket: venstreklik bliver
//                                                                 til mellemrum, og musemarkøren skjules
//
// Musemarkøren er en stor hånd i alle musespil. Et spil skjuler den med `cursor: none !important` i sin CSS
// eller med cursor: none direkte på sit canvas (som Phasers setDefaultCursor('none') gør).
//
// Et spil kan lade hånden snappe til knapper: controller.snap = (x, y) => ({ x, y }) eller null, når intet er tæt på.
// Punkterne er i vinduets pixels. Spillet skal selv sørge for, at et klik tæt på også rammer knappen.
// controller.snapNow() kaldes, når knapperne har flyttet sig.
(function () {
  const me = document.currentScript;
  const direct = me.hasAttribute('data-direkte');
  const home = new URL('../../index.html', me.src).href;
  const page = (u) => decodeURI(new URL(u).pathname).replace(/index\.html$/, '');
  const atHome = page(home) === page(location.href);
  const DEAD = 0.12;
  const HOLD = 1100;          // ms knap 2 skal holdes for at komme til forsiden
  const SHORT = 350;          // ms: kortere end det er et almindeligt "tilbage"
  const KEY = 'controller-set';

  function pad() {
    try {
      for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length >= 2) return p;
    } catch { /* siden må ikke bruge gamepad: musen virker stadig */ }
    return null;
  }
  const bend = (v) => (Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD));

  let known = false;
  try { known = !!localStorage.getItem(KEY); } catch { /* ingen lagring */ }

  window.controller = {
    // Joystickets udslag lige nu: x og y fra -1 til 1 (y er negativ opad).
    // Spillet får 0, mens de gemte spil vises. De læser selv joysticket med read().
    get stick() { return window.gemteSpil?.aaben ? { x: 0, y: 0 } : this.read(); },
    read() {
      const p = pad();
      return p ? { x: bend(p.axes[0]), y: bend(p.axes[1]) } : { x: 0, y: 0 };
    },
    direct,
    finger: false,        // sættes af et spil, der styres med fingrene (Kørespil på iPad): så er et tryk ikke mellemrum
    snap: null, snapNow() {},
    // Har computeren nogensinde haft controlleren i? Så vises joystick og knap i stedet for taster.
    get known() { return known; },
  };

  // ---------- Taster, spillene kender ----------
  function key(type, k, code) {
    const e = new KeyboardEvent(type, { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true });
    // Phaser kigger på det gamle keyCode, som ikke kan sættes direkte.
    Object.defineProperty(e, 'keyCode', { get: () => code });
    Object.defineProperty(e, 'which', { get: () => code });
    return !(document.activeElement || document.body || document).dispatchEvent(e);   // true = et spil brugte den
  }

  // ---------- Knap 1 i spil uden mus ----------
  if (direct) {
    let down = false;
    addEventListener('mousedown', (e) => { if (e.button === 0 && !window.controller.finger) { down = true; key('keydown', ' ', 32); } }, true);
    addEventListener('mouseup', (e) => { if (e.button === 0 && down) { down = false; key('keyup', ' ', 32); } }, true);
    const st = document.createElement('style');
    st.textContent = 'html, body, canvas { cursor: none !important; }';
    document.head.append(st);
  }

  // ---------- Den store hånd ----------
  // En almindelig markør er for lille til, at hun kan finde den. Pegefingerens spids er der, hvor der klikkes.
  // Browseren viser kun så stor en markør, når hele billedet er inde på siden. Ellers bliver den til en lille
  // hånd igen. Tæt på kanten tegner vi den derfor selv.
  const HAND = { w: 69, h: 76, x: 28, y: 6 };
  if (!direct) {
    const draw = (scale) => {
      const parts = '<rect x="19" y="8" width="13" height="40" rx="6.5"/><rect x="30" y="25" width="12" height="24" rx="6"/>'
        + '<rect x="40" y="29" width="11" height="22" rx="5.5"/><rect x="8" y="33" width="12" height="27" rx="6" transform="rotate(-32 14 46)"/>'
        + '<rect x="18" y="36" width="33" height="29" rx="10"/>';
      const line = (c, w) => `<g fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round">${parts}</g>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${HAND.w}" height="${HAND.h}" viewBox="0 0 ${HAND.w} ${HAND.h}">`
        + `<g transform="translate(${HAND.x} ${HAND.y}) scale(${scale}) translate(-25 -5)">`
        + line('#3a2038', 14) + line('#fff', 10) + line('#f0389a', 0)
        + '<path d="M31.5 31V44M41 35V45" fill="none" stroke="#a81467" stroke-width="2.5" stroke-linecap="round"/></g></svg>';
    };
    const url = (scale) => `url("data:image/svg+xml,${encodeURIComponent(draw(scale))}")`;
    const open = url(1), closed = url(0.82), spot = `${HAND.x} ${HAND.y}, pointer !important`, root = document.documentElement;
    const st = document.createElement('style');               // :where, så et spils egen regel altid vinder
    st.textContent = `:where(*:not([style*="cursor: none"])) { cursor: ${open} ${spot}; }
      :where(.haand-tryk *:not([style*="cursor: none"])) { cursor: ${closed} ${spot}; }
      :root:has(canvas[style*="cursor: none"]) * { cursor: none !important; }
      .haand-kant * { cursor: none !important; }
      #controller-haand { position: fixed; left: 0; top: 0; width: ${HAND.w}px; height: ${HAND.h}px; z-index: 2147483647; pointer-events: none; background: ${open}; }
      .haand-tryk #controller-haand { background: ${closed}; }`;
    document.head.append(st);

    let own = null, letGo = 0, last = null, held = '', glide = 0;
    const hide = () => { root.classList.remove('haand-kant'); own?.remove(); own = null; last = null; };
    const place = (x, y) => {
      if (!own) { own = document.createElement('div'); own.id = 'controller-haand'; document.body.append(own); }
      own.style.transform = `translate(${x}px, ${y}px)`;
    };
    const snapped = (e) => {
      const q = window.controller.snap(e.clientX, e.clientY), key = q ? q.x + ',' + q.y : '', now = performance.now();
      if (key !== held) { held = key; glide = now + 90; }         // et kort glid hen til knappen eller væk fra den
      root.classList.add('haand-kant');
      place((q ? q.x : e.clientX) - HAND.x, (q ? q.y : e.clientY) - HAND.y);
      own.style.transition = now < glide ? 'transform .09s ease-out' : 'none';
    };
    window.controller.snapNow = () => { if (last && own && window.controller.snap && !window.gemteSpil?.aaben) snapped(last); };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return hide();
      if (window.controller.snap && !window.gemteSpil?.aaben) { last = { clientX: e.clientX, clientY: e.clientY }; return snapped(e); }
      if (own) own.style.transition = 'none';
      const x = e.clientX - HAND.x, y = e.clientY - HAND.y;
      if (x > 1 && y > 1 && x + HAND.w < root.clientWidth - 1 && y + HAND.h < innerHeight - 1) return hide();
      root.classList.remove('haand-kant');                        // vil spillet selv vise en markør her?
      if (getComputedStyle(e.target).cursor === 'none') return hide();
      root.classList.add('haand-kant');
      place(x, y);
    };
    addEventListener('pointermove', move, true);
    root.addEventListener('pointerleave', hide);
    addEventListener('blur', hide);
    // Hånden trykker sig sammen, når hun klikker, og mindst så længe, at hun kan nå at se det.
    // Nogle spil stopper mousedown, så her bruges pointerdown.
    addEventListener('pointerdown', (e) => { if (e.button === 0 && e.pointerType === 'mouse') { clearTimeout(letGo); root.classList.add('haand-tryk'); } }, true);
    const up = () => { clearTimeout(letGo); letGo = setTimeout(() => root.classList.remove('haand-tryk'), 120); };
    for (const t of ['pointerup', 'pointercancel', 'dragend']) addEventListener(t, up, true);
    addEventListener('blur', up);
  }

  // ---------- Knap 2: tilbage ----------
  // Højreklik når aldrig frem til spillet, for ellers ville det tælle som et almindeligt klik.
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'auxclick']) {
    addEventListener(t, (e) => {
      if (e.button !== 2) return;
      if (!t.startsWith('pointer')) e.preventDefault();   // ellers sender browseren slet ikke mousedown
      e.stopImmediatePropagation();
      if (t === 'mousedown') pressBack(e);
      if (t === 'mouseup') releaseBack(e);
    }, true);
  }
  addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  addEventListener('blur', () => { downAt = 0; hideHouse(); });

  let downAt = 0, timers = [], house = null;
  function pressBack(e) {
    downAt = e.timeStamp;       // musens eget tidspunkt, så det passer, selv når spillet hakker
    if (atHome) return;
    clearTimers();
    timers.push(setTimeout(() => showHouse(true), SHORT));
    timers.push(setTimeout(() => { location.href = home; }, HOLD));
  }
  function releaseBack(e) {
    if (!downAt) return;
    const short = e.timeStamp - downAt < SHORT;
    downAt = 0;
    hideHouse();
    if (!short) return;                                   // hun fortrød: bliv i spillet
    const used = key('keydown', 'Escape', 27);
    key('keyup', 'Escape', 27);
    // Spil med gemte spil viser dem i stedet (gemte-spil.js). Der er huset også
    if (!used && !atHome && !window.gemteSpil?.klar) { showHouse(false); timers.push(setTimeout(hideHouse, 900)); }
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function hideHouse() { clearTimers(); if (house) { house.remove(); house = null; } }
  // Et hus med en ring om. Ringen fyldes, mens knappen holdes, så hun kan se, at hun er på vej hjem.
  function showHouse(fill) {
    if (house) house.remove();
    house = document.createElement('div');
    house.id = 'controller-hus';
    house.style.cssText = 'position:fixed;left:50%;top:50%;width:180px;height:180px;margin:-90px 0 0 -90px;z-index:2147483647;pointer-events:none;';
    house.innerHTML = '<svg viewBox="0 0 100 100" width="180" height="180">'
      + '<circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#d8cfc0" stroke-width="7"/>'
      + '<circle class="ring" cx="50" cy="50" r="46" fill="none" stroke="#3f9a4e" stroke-width="7" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="289" transform="rotate(-90 50 50)"/>'
      + '<path d="M50 22 L78 47 H70 V74 H30 V47 H22 Z" fill="#e8744f"/><rect x="43" y="54" width="14" height="20" rx="2" fill="#fffaf0"/></svg>';
    document.body.append(house);
    const opt = { fill: 'forwards' };
    if (fill) house.querySelector('.ring').animate([{ strokeDashoffset: 289 }, { strokeDashoffset: 0 }], { duration: HOLD - SHORT, ...opt });
    else house.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }], { duration: 300, iterations: 3 });
  }

  // ---------- Joystick-klik: noget sjovt ----------
  let mx = innerWidth / 2, my = innerHeight / 2, ac = null;
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; }, true);
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyH' && e.key !== 'h') return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
    setTimeout(() => { if (!e.defaultPrevented) party(); });   // først når spillet selv har haft chancen
  }, true);
  const TOYS = ['⭐', '🌸', '🎈', '🦋', '💛', '🫧'];
  function party() {
    const x = direct ? innerWidth / 2 : mx, y = direct ? innerHeight / 2 : my;
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'controller-sjov';
      s.textContent = TOYS[Math.floor(Math.random() * TOYS.length)];
      s.style.cssText = `position:fixed;left:${x - 16}px;top:${y - 16}px;font-size:32px;line-height:1;z-index:2147483646;pointer-events:none;`;
      document.body.append(s);
      const a = (i / 8) * 6.28 + Math.random() * 0.5, r = 70 + Math.random() * 60;
      s.animate([{ transform: 'scale(.3)' }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r - 30}px) scale(1.2)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${Math.cos(a) * r * 1.2}px, ${Math.sin(a) * r + 30}px) scale(.8)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => s.remove();
    }
    try {
      ac = ac || new AudioContext();
      ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'triangle';
      o.frequency.setValueAtTime(320, t);
      o.frequency.exponentialRampToValueAtTime(980, t + 0.18);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.26);
    } catch { /* ingen lyd: konfettien er nok */ }
  }

  // ---------- Rul siden ----------
  // Controlleren har intet hjul. Skubbes joysticket videre, når markøren er ved kanten, ruller siden.
  const EDGE = 50;
  let last = 0;
  function tick(t) {
    const dt = Math.min(t - last, 50) / 1000;
    last = t;
    const p = pad();
    if (p && !known) { known = true; try { localStorage.setItem(KEY, '1'); } catch { /* samme */ } }
    if (direct) { setTimeout(() => requestAnimationFrame(tick), 500); return; }   // her er intet at rulle
    const y = p ? bend(p.axes[1]) : 0;
    if (y) scroller(y)?.scrollBy({ top: y * 700 * dt, behavior: 'instant' });
    requestAnimationFrame(tick);
  }
  // Den liste under markøren (eller hele siden), der kan rulle videre den vej.
  function scroller(y) {
    const can = (el) => (y > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0);
    for (let el = document.elementFromPoint(mx, my); el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      const r = el.getBoundingClientRect();
      if (can(el) && (y > 0 ? my > Math.min(r.bottom, innerHeight) - EDGE : my < Math.max(r.top, 0) + EDGE)) return el;
    }
    const doc = document.scrollingElement;
    return can(doc) && (y > 0 ? my > innerHeight - EDGE : my < EDGE) ? doc : null;
  }
  requestAnimationFrame(tick);
})();
