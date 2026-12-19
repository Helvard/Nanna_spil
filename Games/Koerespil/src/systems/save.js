// Fremskridt gemmes kun lokalt i browseren.

const KEY = 'koerespil-v1';

export function loadSave() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { hearts: data.hearts || 0, taskIndex: data.taskIndex || 0, wheels: !!data.wheels, trailer: !!data.trailer };
  } catch {
    return { hearts: 0, taskIndex: 0, wheels: false, trailer: false };
  }
}

export function saveGame(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Privat tilstand o.l.: spillet virker stadig, det huskes bare ikke.
  }
}
