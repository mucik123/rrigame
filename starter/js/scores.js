// Beleženje rezultatov: shranijo se v brskalnik (localStorage) in ostanejo tudi po zaprtju strani
const STORAGE_KEY = "rrigame-scores";
const MAX_SCORES = 5; // koliko najboljših rezultatov hranimo

// Prebere shranjene rezultate; če jih ni ali so pokvarjeni, začne s praznim seznamom
function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Seznam najboljših rezultatov, od največjega do najmanjšega
export const scores = loadScores();

// Doda rezultat na seznam, ga uredi in shrani
export function saveScore(score) {
  if (score <= 0) return; // ničle ne beležimo

  scores.push(score);
  scores.sort((a, b) => b - a); // največji je na vrhu
  scores.length = Math.min(scores.length, MAX_SCORES); // obdrži samo najboljše

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Če brskalnik ne dovoli shranjevanja, rezultati veljajo samo do osvežitve strani
  }
}
