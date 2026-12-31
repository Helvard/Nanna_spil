import { legal } from './rules.js';
import { FACES } from './art.js';
// level: hvor dygtig modstanderen er (1-5). streak: sejre i træk, eller nederlag i træk som minus
// spil: det bræt, hun er i gang med (gemt ved hver turs begyndelse), eller null
const KEY = window.gemteSpil?.noegle || 'kalaha-v2';
export const save = { mute: false, level: 1, streak: 0, spil: null };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start forfra */ }
if (!(save.level >= 1 && save.level <= 5)) save.level = 1;
const s = save.spil;
if (s && !(Array.isArray(s.board) && s.board.length === 14 && s.board.every((n) => Number.isInteger(n) && n >= 0) && s.board.reduce((a, b) => a + b) === 72
  && s.who?.length === 2 && s.who[0] !== s.who[1] && s.who.every((w) => FACES.includes(w)) && (s.turn === 0 || s.turn === 1) && legal(s.board, s.turn).length)) save.spil = null;
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ingen lagring */ } }
