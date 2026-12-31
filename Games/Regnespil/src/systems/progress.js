// Fremskridt gemmes kun i browseren på Pi'en (localStorage).
// Version 2: hovedkort med zoner, og 5 destinationer pr. zone.

import { WORLD } from './world.js';

// Stave-land gemmer for sig selv, så de to verdener ikke blander fremskridt.
// Hvilket af de tre gemte spil det er, bestemmer faelles/gemte-spil.js.
const KEY = window.gemteSpil?.noegle || (WORLD === 'stave' ? 'stavespil-v1' : 'regnespil-v2');
export const DESTINATIONS_PER_ZONE = 5;

// Rækkefølgen af zoner på hovedkortet. built = om zonen findes i spillet endnu.
const WORLD_ZONES = {
  regne: [
    { id: 'plus', built: true },
    { id: 'minus', built: true },
    { id: 'blandet', built: true },
    { id: 'storplus', built: true },
  ],
  stave: [
    { id: 'bogstav', built: true }, // find det samme bogstav
    { id: 'forlyd', built: true }, // find første bogstav i ordet
    { id: 'ord', built: true }, // stav hele ordet
  ],
};
export const ZONES = WORLD_ZONES[WORLD];

const emptyZone = () => ({ cleared: Array(DESTINATIONS_PER_ZONE).fill(false), celebrated: false });

const DEFAULT = () => ({
  version: 2,
  zones: Object.fromEntries(ZONES.map((z) => [z.id, emptyZone()])),
});

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT();
    const data = JSON.parse(raw);
    if (data.version !== 2 || !data.zones) return DEFAULT();
    const fresh = DEFAULT();
    for (const z of ZONES) {
      const saved = data.zones[z.id];
      if (saved && Array.isArray(saved.cleared)) {
        fresh.zones[z.id] = { ...emptyZone(), ...saved };
      }
    }
    return fresh;
  } catch (e) {
    console.warn('[Regnespil] Kunne ikke læse fremskridt, starter forfra', e);
    return DEFAULT();
  }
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
  return fresh;
}

export function isZoneDone(progress, zoneId) {
  return progress.zones[zoneId].cleared.every(Boolean);
}

// En zone er åben, når zonen før den er klaret. Den første er altid åben.
export function isZoneUnlocked(progress, zoneId) {
  const i = ZONES.findIndex((z) => z.id === zoneId);
  if (i <= 0) return true;
  return isZoneDone(progress, ZONES[i - 1].id);
}

// Markerer en destination som klaret. Returnerer true, hvis hele zonen dermed blev klaret.
export function clearDestination(progress, zoneId, index) {
  const zone = progress.zones[zoneId];
  const wasDone = zone.cleared.every(Boolean);
  zone.cleared[index] = true;
  saveProgress(progress);
  return !wasDone && zone.cleared.every(Boolean);
}
