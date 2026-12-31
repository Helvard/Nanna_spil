// Fremskridt gemmes kun lokalt i browseren.

// Hvilket af de tre gemte spil det er, bestemmer faelles/gemte-spil.js.
const KEY = window.gemteSpil?.noegle || 'koerespil-v1';

export function loadSave() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { hearts: data.hearts || 0, taskIndex: data.taskIndex || 0, wheels: !!data.wheels, trailer: !!data.trailer, lights: !!data.lights, deco: data.deco || 0, color: data.color || 'blue' };
  } catch {
    return { hearts: 0, taskIndex: 0, wheels: false, trailer: false, lights: false, deco: 0, color: 'blue' };
  }
}

export function saveGame(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Privat tilstand o.l.: spillet virker stadig, det huskes bare ikke.
  }
}
