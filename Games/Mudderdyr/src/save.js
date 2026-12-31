import { LEVELS } from './data.js';
// Fremskridt gemmes kun i browseren. Hvilket af de tre gemte spil det er, bestemmer faelles/gemte-spil.js.
const KEY = window.gemteSpil?.noegle || 'mudderdyr-v1';
const fresh = () => ({ stars: [], found: [], world: 0, been: false, best: 0, mute: false, low: false });
let data = fresh();
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* ingen lagring: spil videre uden */ }
while (data.stars.length < LEVELS.length) data.stars.push(0);   // gamle spil har færre baner
export const save = data;
export function store() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* samme */ } }
export const cleared = () => { const i = data.stars.findIndex((s) => !s); return i < 0 ? data.stars.length : i; };

