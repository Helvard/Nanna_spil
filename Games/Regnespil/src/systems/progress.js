// Fremskridt gemmes kun i browseren på Pi'en (localStorage).
const KEY = 'regnespil-v1';

export const MASTERY_STARS = 5;     // rigtige uden hjælp på niveau 3, før porten åbner
export const LEVEL_UP_STREAK = 2;   // rigtige i første forsøg i træk for at gå et niveau op

const DEFAULT = () => ({
  version: 1,
  pig: { level: 1, streak: 0, stars: 0, mastered: false },
});

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT();
    const data = JSON.parse(raw);
    if (data.version !== 1 || !data.pig) return DEFAULT();
    return { ...DEFAULT(), ...data, pig: { ...DEFAULT().pig, ...data.pig } };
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

// Opdaterer en aktivitets fremskridt efter et rigtigt svar.
// firstTry = rigtigt i første forsøg, uden at hjælpen blev slået til.
// Returnerer hvad der skete, så scenen kan fejre det.
export function registerCorrect(act, firstTry) {
  const result = { levelUp: false, star: false, mastered: false };
  if (!firstTry) {
    act.streak = 0;
    return result;
  }
  if (act.level < 3) {
    act.streak += 1;
    if (act.streak >= LEVEL_UP_STREAK) {
      act.level += 1;
      act.streak = 0;
      result.levelUp = true;
    }
    return result;
  }
  if (act.stars < MASTERY_STARS) {
    act.stars += 1;
    result.star = true;
    if (act.stars >= MASTERY_STARS && !act.mastered) {
      act.mastered = true;
      result.mastered = true;
    }
  }
  return result;
}
