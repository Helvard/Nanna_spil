// level: hvor dygtig modstanderen er (1-5). streak: sejre i træk, eller nederlag i træk som minus
const KEY = 'kalaha-v2';
export const save = { mute: false, level: 1, streak: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start forfra */ }
if (!(save.level >= 1 && save.level <= 5)) save.level = 1;
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ingen lagring */ } }
