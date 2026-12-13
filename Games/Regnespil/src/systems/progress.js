// Fremskridt gemmes kun i browseren (localStorage).
// Version 2: pr. zone hvilke destinationer der er klaret, og om zonen er gennemført.
import { ZONES, DESTINATIONS_PER_ZONE } from '../data/zones.js';

const KEY = 'regnespil-v2';
const OLD_KEY = 'regnespil-v1';

const freshZone = () => ({
  solved: new Array(DESTINATIONS_PER_ZONE).fill(false),
  complete: false,
});

const DEFAULT = () => ({
  version: 2,
  zones: Object.fromEntries(ZONES.map((z) => [z.id, freshZone()])),
  // Zoner hvis "stammerne ruller væk"-animation er vist på hovedkortet.
  revealed: ['plus'],
  lastDoor: null,
});

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fromOldVersion();
    const data = JSON.parse(raw);
    if (data.version !== 2 || !data.zones) return DEFAULT();
    const merged = DEFAULT();
    for (const z of ZONES) {
      const saved = data.zones[z.id];
      if (saved) {
        merged.zones[z.id] = {
          ...freshZone(),
          ...saved,
          solved: freshZone().solved.map((_, i) => !!(saved.solved && saved.solved[i])),
        };
      }
    }
    merged.revealed = Array.isArray(data.revealed) ? data.revealed : merged.revealed;
    merged.lastDoor = data.lastDoor || null;
    return merged;
  } catch (e) {
    console.warn('[Regnespil] Kunne ikke læse fremskridt, starter forfra', e);
    return DEFAULT();
  }
}

// Har hun allerede gjort grisen mæt i den gamle version, tæller Plus-land som klaret.
function fromOldVersion() {
  const fresh = DEFAULT();
  try {
    const old = JSON.parse(window.localStorage.getItem(OLD_KEY) || 'null');
    if (old && old.pig && old.pig.mastered) fresh.zones.plus.complete = true;
  } catch (e) {
    // ignorer
  }
  return fresh;
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch (e) {
    console.warn('[Regnespil] Kunne ikke gemme fremskridt', e);
  }
}

export function resetProgress() {
  const fresh = DEFAULT();
  saveProgress(fresh);
  try { window.localStorage.removeItem(OLD_KEY); } catch (e) { /* ignorer */ }
  return fresh;
}

// En zone er åben, når den er den første, eller zonen før er gennemført.
export function isUnlocked(progress, index) {
  if (index <= 0) return true;
  const prev = ZONES[index - 1];
  return !!progress.zones[prev.id].complete;
}

export function solvedCount(progress, zoneId) {
  return progress.zones[zoneId].solved.filter(Boolean).length;
}
