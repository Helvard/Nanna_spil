// Skærmen: spillet regner altid i 640 x 352 (byen vises dobbelt så stor), og K siger, hvor mange
// rigtige pixels der er pr. skærm-enhed. Raspberry Pi'en får færre pixels end en stor skærm.
export const VIEW_W = 640;
export const VIEW_H = 352;
export const TOWN_ZOOM = 2;

const arg = Number(new URLSearchParams(location.search).get('skala')); // ?skala=1 tvinger en bestemt skarphed (til test)
const small = /arm|aarch64/i.test(navigator.platform || '') || (navigator.deviceMemory && navigator.deviceMemory <= 1);
const wanted = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H) * (devicePixelRatio || 1);
export const K = arg || (small ? 1.5 : Phaser.Math.Clamp(Math.ceil(wanted * 2) / 2, 1.5, 3));
// Tegningernes pixels pr. px i byen, så de passer præcis til skærmen.
export const DENSITY = K * TOWN_ZOOM;

let k = K;
// `corner`: (0,0) ligger i skærmens øverste venstre hjørne (til det, der sidder fast på skærmen).
export function setupCamera(scene, zoom, corner) {
  const cam = scene.cameras.main;
  if (corner) cam.setOrigin(0, 0);
  const fit = () => cam.setSize(VIEW_W * k, VIEW_H * k).setZoom(k * zoom);
  fit();
  scene.scale.on('resize', fit);
  return cam;
}

// Hakker spillet, tegnes det med færre pixels. Den tager et trin ad gangen og aldrig op igen.
export function watchSpeed(scene) {
  if (arg) return;
  let frames = 0, start = 0;
  scene.events.on('update', (time, delta) => {
    // En lang pause (fanen var skjult, eller noget blev hentet) tæller ikke som hakken.
    if (delta > 400 || document.hidden || time < 3000) { frames = 0; start = time; return; }
    frames += 1;
    if (time - start < 4000) return;
    const fps = (frames * 1000) / (time - start);
    frames = 0; start = time;
    if (fps < 40 && k > 1) {
      k = Math.max(1, k - 0.25);
      scene.scale.setGameSize(VIEW_W * k, VIEW_H * k);
    }
  });
}
