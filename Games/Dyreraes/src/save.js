import { TRACKS, HELP } from './data.js';
// Fremskridt gemmes kun i browseren. Hvilket af de tre gemte spil det er, bestemmer faelles/gemte-spil.js.
const KEY = window.gemteSpil?.noegle || 'dyreraes-v1';
// cups: bedste placering på hver bane, 1-3 er pokaler, 0 er ingen endnu. help: se HELP i data.js
let data = { coins: 0, car: { motor: 0, daek: 0, turbo: 0 }, color: 0, cups: [], runs: 0, help: HELP.start, steered: false, mute: false, low: false };
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* ingen lagring: spil videre uden */ }
while (data.cups.length < TRACKS.length) data.cups.push(0);
export const save = data;
export function store() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* samme */ } }
export const isOpen = (i) => !i || data.cups[i - 1] > 0;       // en pokal åbner den næste bane
