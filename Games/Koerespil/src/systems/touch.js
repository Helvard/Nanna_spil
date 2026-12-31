// Styring med fingrene, kun på iPad. Sæt en finger hvor som helst og træk: der kommer et joystick, og bilen
// kører den vej. Joystick og horn er almindelige sideelementer, så de også virker i de grønne striber om spillet.

// En iPad siger ofte, at den er en Mac. En rigtig Mac har ingen touchskærm, og en iPhone er mindre.
export const isIPad = /iPad/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) >= 700);

// Fingerens udslag lige nu, ligesom controller.stick: x og y fra -1 til 1.
export const touchStick = { x: 0, y: 0 };

const CSS = `
  html, body { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  #ks-base, #ks-knob { position: fixed; left: 0; top: 0; border-radius: 50%; pointer-events: none; z-index: 5; }
  #ks-base { background: rgba(255,255,255,.4); border: 5px solid rgba(255,255,255,.9); box-shadow: 0 0 0 3px rgba(74,52,40,.35); }
  #ks-knob { background: #ff9f1c; border: 5px solid #fff; box-shadow: 0 0 0 3px rgba(74,52,40,.45); }
  #ks-base[hidden], #ks-knob[hidden] { display: none; }
  #ks-horn { position: fixed; right: 2vmin; bottom: 2vmin; width: 15vmin; height: 15vmin; padding: 2.4vmin; border-radius: 50%;
    background: #ffd84d; border: 5px solid #fff; box-shadow: 0 0 0 3px rgba(74,52,40,.45); z-index: 5; }
  #ks-horn.trykket { transform: scale(.88); }
  #ks-horn svg { display: block; width: 100%; height: 100%; pointer-events: none; }`;

const HORN = `<svg viewBox="0 0 100 100" fill="none" stroke="#4a3428" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="19" cy="52" r="14" fill="#f0604a"/><path d="M33 45 L62 28 V76 L33 59Z" fill="#fff"/>
  <path d="M75 36 L89 26 M78 52 H94 M75 68 L89 78"/></svg>`;

// tap(x, y) får et tryk i spillets egne pixels (sidens koordinater) og svarer true, hvis det ramte noget.
export function startTouch({ tap, honk }) {
  if (!isIPad) return;
  window.gemteSpil?.medFinger();   // så knappen med dyret også kan trykkes på
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  const add = (id) => { const d = document.createElement('div'); d.id = id; document.body.append(d); return d; };
  const base = add('ks-base');
  const knob = add('ks-knob');
  const horn = add('ks-horn');
  horn.innerHTML = HORN;
  base.hidden = knob.hidden = true;

  let finger = null;   // den finger, der styrer
  let bx = 0;
  let by = 0;
  let R = 70;
  const put = (el, x, y, r) => {
    el.style.width = el.style.height = `${2 * r}px`;
    el.style.transform = `translate(${x - r}px, ${y - r}px)`;
  };
  const release = () => {
    finger = null;
    touchStick.x = touchStick.y = 0;
    base.hidden = knob.hidden = true;
    horn.classList.remove('trykket');
  };
  const move = (x, y) => {
    let dx = x - bx;
    let dy = y - by;
    const d = Math.hypot(dx, dy);
    // Kommer fingeren uden for ringen, følger ringen med. Så er det let at skifte retning.
    if (d > R) {
      dx *= R / d;
      dy *= R / d;
      bx = x - dx;
      by = y - dy;
    }
    touchStick.x = dx / R;
    touchStick.y = dy / R;
    put(base, bx, by, R);
    put(knob, x, y, R * 0.45);
  };
  // De gemte spil (knappen med dyret og billederne) klarer selv deres tryk.
  const theirs = (e) => window.gemteSpil?.aaben || e.target.closest?.('#gs-knap, #gs-lag');

  const opt = { passive: false, capture: true };
  addEventListener('touchstart', (e) => {
    if (theirs(e)) { release(); return; }
    e.preventDefault();   // ellers laver browseren også et museklik, der bliver til mellemrum
    for (const t of e.changedTouches) {
      if (t.target.closest?.('#ks-horn')) {
        horn.classList.add('trykket');
        honk();
      } else if (!tap(t.clientX, t.clientY) && finger === null) {
        finger = t.identifier;
        R = Math.min(innerWidth, innerHeight) * 0.09;
        bx = t.clientX;
        by = t.clientY;
        base.hidden = knob.hidden = false;
        move(bx, by);
      }
    }
  }, opt);
  addEventListener('touchmove', (e) => {
    if (theirs(e)) return;
    e.preventDefault();
    for (const t of e.changedTouches) if (t.identifier === finger) move(t.clientX, t.clientY);
  }, opt);
  for (const type of ['touchend', 'touchcancel']) {
    addEventListener(type, (e) => {
      const down = [...e.touches];
      if (!down.some((t) => t.target.closest?.('#ks-horn'))) horn.classList.remove('trykket');
      if (!down.some((t) => t.identifier === finger)) release();
    }, opt);
  }
  // Skifter hun app, kommer der måske aldrig besked om, at fingeren er løftet.
  addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
}
