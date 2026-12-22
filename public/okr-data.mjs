// Shared by the page and the server: scoring rules and unit names only.
// KRAs, weights, scoring bands and competencies are in src/, behind the unit passwords.

export const YEAR = 2026;
export const COMPANY = "Johor Plantations Group Berhad";
export const MAX_SCORE = 5;
export const SECTION_A = 70; // KRAs, % of the final score
export const SECTION_B = 30; // competencies, % of the final score
export const LEVELS = ["Below Expectation","Developing","Meets Target","Exceeds","Outstanding"];

export const UNITS = [
  { id: "core-supply", name: "Core Supply" },
  { id: "operational-support", name: "Operational Support" },
  { id: "strategic-projects", name: "Strategic Projects" },
];

export const OBJECTIVES = [
  {"id":1,"code":"O1","name":"Drive exponential and resilient growth","short":"Resilient Growth"},
  {"id":2,"code":"O2","name":"Create long-term value via stakeholder centricity","short":"Stakeholder Value"},
  {"id":3,"code":"O3","name":"Innovate and transform using AI and digital","short":"AI & Digital"},
  {"id":4,"code":"O4","name":"Create sustainable impact to environment and community","short":"Sustainability"},
  {"id":5,"code":"O5","name":"Maximise excellence through high-performance culture","short":"High-Performance"},
];

export function krasOf(unit, personId) {
  const p = unit.people.find((x) => x.id === personId);
  return p ? p.kras.map(([key, weight], i) => ({ no: i + 1, key, weight, ...unit.catalogue[key] })) : [];
}

// Scoring rules, unchanged from the original tracker.
export function health(score) {
  if (score == null) return "na";
  return score >= 3 ? "ontrack" : score === 2 ? "atrisk" : "behind";
}
export function rollup(kras, values) {
  const r = { points: 0, max: 0, scoredMax: 0, total: kras.length, scored: 0, sum: 0, ontrack: 0, atrisk: 0, behind: 0, na: 0, noResult: 0 };
  for (const k of kras) {
    const v = values[k.key] || {};
    const s = v.score ?? null;
    r.max += k.weight;
    r[health(s)]++;
    if (s == null) continue;
    r.points += (s / MAX_SCORE) * k.weight;
    r.scoredMax += k.weight;
    r.scored++;
    r.sum += s;
    if (!(v.result || "").trim()) r.noResult++;
  }
  r.pct = r.max ? (r.points / r.max) * 100 : 0;
  r.pctScored = r.scoredMax ? (r.points / r.scoredMax) * 100 : 0;
  r.avg = r.scored ? r.sum / r.scored : 0;
  r.complete = r.scored === r.total;
  return r;
}

// Section B: ten competencies, each Level 1 to 5. Total / 50 x 30%, as in the appraisal form.
export function rollupB(competencies, values) {
  const levels = competencies.map((c) => values[c.key]?.score ?? null).filter((x) => x != null);
  const sum = levels.reduce((a, b) => a + b, 0), max = competencies.length * MAX_SCORE;
  return { sum, max, scored: levels.length, total: competencies.length, complete: levels.length === competencies.length };
}

const RATINGS = [[81, "Outstanding / Excellent"], [61, "Exceed Requirements"], [41, "Meets Job Requirements"], [21, "Does Not Meet Job Requirements"], [0, "Unacceptable Performance"]];
export const ratingOf = (total) => RATINGS.find(([from]) => total + 1e-9 >= from)[1];

// Final score out of 100: Section A (70) plus Section B (30). Anything unscored counts as zero until filled in.
export function finalScore(kras, competencies, values) {
  const a = rollup(kras, values), b = rollupB(competencies, values);
  const pointsA = a.max ? (a.points / a.max) * SECTION_A : 0, pointsB = b.max ? (b.sum / b.max) * SECTION_B : 0;
  const total = pointsA + pointsB, complete = a.complete && b.complete;
  return { a, b, pointsA, pointsB, total, complete, scored: a.scored + b.scored, items: a.total + b.total, rating: complete ? ratingOf(total) : null };
}

// ISO week in Malaysia Time, held at the first or last week outside the OKR year.
export function weekInfo(date = new Date()) {
  const start = Date.UTC(YEAR, 0, 1), end = Date.UTC(YEAR + 1, 0, 1), day = 864e5;
  const isoWeek = (ms) => {
    const d = new Date(ms); const wd = d.getUTCDay() || 7;
    const thu = new Date(ms + (4 - wd) * day);
    return Math.ceil(((thu - Date.UTC(thu.getUTCFullYear(), 0, 1)) / day + 1) / 7);
  };
  const local = date.getTime() + 8 * 36e5;
  const today = Math.floor(local / day) * day;
  const t = Math.min(Math.max(today, start), end - day);
  const thuYear = new Date(t + (4 - (new Date(t).getUTCDay() || 7)) * day).getUTCFullYear();
  const total = isoWeek(Date.UTC(YEAR, 11, 28));
  const week = thuYear < YEAR ? 1 : thuYear > YEAR ? total : isoWeek(t);
  return { week, total, elapsed: Math.round(((t - start) / day + 1) / ((end - start) / day) * 100) };
}
