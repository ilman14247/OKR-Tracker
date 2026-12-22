import { createHash, createHmac, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { UNITS, krasOf, finalScore, weekInfo } from "../public/okr-data.mjs";
import { COMPETENCIES } from "./competencies.mjs";
import coreSupply from "./units/core-supply.mjs";
import operationalSupport from "./units/operational-support.mjs";
import strategicProjects from "./units/strategic-projects.mjs";

const ALL = Object.fromEntries([coreSupply, operationalSupport, strategicProjects].map((u) => [u.id, u]));
const MANAGEMENT = "management";
const LIMITS = { result: 500, remarks: 3000 };
const HISTORY_MAX = 300;
const stateKey = (unit) => `units/${unit.id}`;
const OLD_CORE_KEY = "state"; // where the first live version, without passwords, kept Core Supply

const COOKIE = "okr_session";
const SESSION_DAYS = 14;
const MIN_PASSWORD = 10;
const MAX_FAILS = 10; // wrong passwords per address, per unit ...
const FAIL_WINDOW = 15 * 60e3; // ... in 15 minutes

const COMP_KEYS = new Set(COMPETENCIES.map((c) => c.key));
const isPerson = (unit, id) => typeof id === "string" && unit.people.some((p) => p.id === id);
const hasKra = (unit, person, key) => unit.people.find((p) => p.id === person).kras.some(([k]) => k === key);

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

/* ---------- Session ---------- */
// Each unit's sessions are signed with that unit's own password, so changing one password
// signs out only that unit.
const keys = new Map();
function signingKey(group, password) {
  const id = `${group}|${password}`;
  if (!keys.has(id)) keys.set(id, scryptSync(password, `okr-tracker-session-v2|${group}`, 32));
  return keys.get(id);
}
const sign = (body, key) => createHmac("sha256", key).update(body).digest("base64url");
const digest = (s) => createHash("sha256").update(s).digest();
const usable = (pw) => typeof pw === "string" && pw.length >= MIN_PASSWORD;

function readSession(req, passwords, now) {
  const raw = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  const [body, mac] = raw ? raw.slice(COOKIE.length + 1).split(".") : [];
  if (!body || !mac) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString());
    if (s.g !== MANAGEMENT && !Object.hasOwn(ALL, s.g)) return null;
    if (!usable(passwords[s.g]) || !timingSafeEqual(digest(mac), digest(sign(body, signingKey(s.g, passwords[s.g]))))) return null;
    return s.exp > now ? s.g : null;
  } catch {
    return null;
  }
}
function cookie(req, value, maxAge) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

/* ---------- Stored state ---------- */
const blankPerson = () => ({ kras: {}, log: [] });
function normalise(unit, data) {
  const s = data || { rev: 0, updatedAt: null, people: {}, history: [] };
  // Before the first save, a unit starts from the scores in its earlier tracker.
  for (const p of unit.people) s.people[p.id] ||= data ? blankPerson() : { kras: structuredClone(unit.seed?.[p.id] || {}), log: [] };
  return s;
}
async function readTagged(store, key) {
  const got = await store.getWithMetadata(key, { type: "json" });
  if (!got) return { data: null, etag: null };
  if (got.etag) return got;
  // The version tag can be missing from a read. Take it from the listing FIRST, then read
  // again: if someone saves in between, the tag is the older one and our write is refused.
  const { blobs } = await store.list({ prefix: key });
  const etag = blobs.find((b) => b.key === key)?.etag;
  if (!etag) throw new Error("No version tag for the saved data");
  return { data: await store.get(key, { type: "json" }), etag };
}
async function load(store, unit) {
  let { data, etag } = await readTagged(store, stateKey(unit));
  if (!data && store.old && unit.id === "core-supply") {
    // Copy the scores from the first live version once. After that its store is never read again,
    // so an old link to that version cannot change anything here.
    const before = await store.old.get(OLD_CORE_KEY, { type: "json" });
    if (before) {
      await store.setJSON(stateKey(unit), before, { onlyIfNew: true });
      ({ data, etag } = await readTagged(store, stateKey(unit)));
    }
  }
  return { state: normalise(unit, data), etag };
}

// Read, change, write back only if nobody else saved in between. Otherwise start
// again from their version, so two people saving at once never lose each other's work.
async function update(store, unit, now, change) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const { state, etag } = await load(store, unit);
    const out = await change(state);
    if (!out.changed) return { state, ...out };
    state.rev += 1;
    state.updatedAt = new Date(now).toISOString();
    if (state.history.length > HISTORY_MAX) {
      // Trim the oldest, but keep each person's latest reset so it can still be undone.
      const seen = new Set();
      state.history = state.history.filter((h, i) => { const latest = h.type === "reset" && !seen.has(h.person); if (latest) seen.add(h.person); return latest || i < HISTORY_MAX; });
    }
    const res = await store.setJSON(stateKey(unit), state, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (res.modified) return { state, ...out };
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (attempt + 1)));
  }
  throw new Error("busy");
}

/* ---------- Changes ---------- */
const EMPTY = { score: null, result: "", remarks: "" };
const hasContent = (kras) => Object.values(kras).some((v) => v.score != null || v.result || v.remarks);
const current = (state, person, kra) => ({ ...EMPTY, ...(state.people[person].kras[kra] || {}) });

function checkOp(unit, op) {
  if (!op || !isPerson(unit, op.person)) return "Unknown KRA.";
  const competency = COMP_KEYS.has(op.kra);
  if (!competency && !hasKra(unit, op.person, op.kra)) return "Unknown KRA.";
  if (competency && op.field !== "score") return "Unknown field.";
  if (op.tried !== undefined && (!Array.isArray(op.tried) || op.tried.length > 10)) return "Could not read this change.";
  if (op.field === "score") {
    return [op.value, op.base].every((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 5))
      ? null : "A score must be 1 to 5, or empty.";
  }
  if (!Object.hasOwn(LIMITS, op.field)) return "Unknown field.";
  if (typeof op.value !== "string" || typeof op.base !== "string") return "This field must be text.";
  return op.value.length > LIMITS[op.field] ? `Keep this under ${LIMITS[op.field]} characters.` : null;
}

function addHistory(state, entry, now) {
  const last = state.history.find((h) => h.person === entry.person && (h.type === "reset" || h.type === "restore" || (h.kra === entry.kra && h.field === entry.field)));
  // Several saves while someone types one sentence count as a single change.
  if (entry.type === "edit" && entry.field !== "score" && last?.type === "edit" && last === state.history.find((h) => h.person === entry.person) &&
      last.by === entry.by && now - Date.parse(last.at) < 10 * 60e3) {
    last.to = entry.to;
    last.at = new Date(now).toISOString();
    return;
  }
  state.history.unshift({ id: randomUUID(), at: new Date(now).toISOString(), ...entry });
}

function applyEdits(state, ops, user, now) {
  const conflicts = [];
  let changed = false;
  for (const op of ops) {
    const cur = current(state, op.person, op.kra);
    const have = cur[op.field];
    if (have === op.value) continue;
    const lastBy = state.history.find((h) => h.person === op.person && (h.type === "reset" || h.type === "restore" || (h.kra === op.kra && h.field === op.field)))?.by || cur.by || null;
    // "tried" holds values this person already sent but never got an answer for, so they do not clash with themselves.
    const ownEarlierSave = lastBy === user && (op.tried || []).includes(have);
    if (have !== op.base && !ownEarlierSave) {
      conflicts.push({ person: op.person, kra: op.kra, field: op.field, theirs: have, mine: op.value, by: lastBy });
      continue;
    }
    state.people[op.person].kras[op.kra] = { ...cur, [op.field]: op.value, by: user, at: new Date(now).toISOString() };
    addHistory(state, { type: "edit", person: op.person, kra: op.kra, field: op.field, from: have, to: op.value, by: user }, now);
    changed = true;
  }
  return { changed, conflicts };
}

/* ---------- Handler ---------- */
// passwords: { "core-supply": "...", "operational-support": "...", "strategic-projects": "...", management: "..." }
export function createHandler({ store: main, oldStore = null, passwords = {}, clock = () => Date.now() }) {
  const store = { old: oldStore };
  for (const m of ["get", "getWithMetadata", "setJSON", "delete", "list"]) store[m] = (...a) => main[m](...a);
  return async (req, context = {}) => {
    const now = clock();
    try {
      const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "");
      const group = readSession(req, passwords, now);

      if (req.method === "GET" && path === "/api/okr") {
        if (!group) return json(401, { error: "signin" });
        const asked = url.searchParams.get("unit");
        // A unit session only opens its own unit. Asking for another means a different unit has since signed in here.
        if (group !== MANAGEMENT && asked && asked !== group) return json(401, { error: "signin" });
        const id = group === MANAGEMENT ? asked || UNITS[0].id : group;
        if (!Object.hasOwn(ALL, id)) return json(404, { error: "Unknown unit." });
        const unit = ALL[id], { state } = await load(store, unit);
        const rev = url.searchParams.get("rev");
        if (rev === String(state.rev)) return json(200, { unit: id, rev: state.rev, same: true });
        if (rev !== null) return json(200, { unit: id, state });
        const { seed, ...config } = unit;
        return json(200, { unit: id, management: group === MANAGEMENT, config: { ...config, competencies: COMPETENCIES }, state });
      }

      if (req.method !== "POST") return json(405, { error: "Not allowed." });
      if (!(req.headers.get("content-type") || "").includes("application/json")) return json(415, { error: "Not allowed." });
      const text = await req.text();
      if (text.length > 200_000) return json(413, { error: "Too much data in one save." });
      let body;
      try { body = JSON.parse(text); } catch { body = null; }
      if (!body || typeof body !== "object") return json(400, { error: "Could not read the request." });

      if (path === "/api/login") return await login(req, context, body, now);
      if (path === "/api/logout") return json(200, { ok: true }, { "set-cookie": cookie(req, "", 0) });
      if (path !== "/api/okr") return json(404, { error: "Not found." });

      if (!group || (body.unit && body.unit !== group && group !== MANAGEMENT)) return json(401, { error: "signin" });
      if (group === MANAGEMENT) return json(403, { error: "The management view cannot change scores." });
      const unit = ALL[group];
      if (!isPerson(unit, body.user)) return json(400, { error: "Choose your name before editing." });
      return await act(unit, body, body.user, now);
    } catch (e) {
      console.error("okr", e);
      return e.message === "busy"
        ? json(503, { error: "Several people are saving at once. Trying again." })
        : json(500, { error: "Something went wrong on the server." });
    }
  };

  async function login(req, context, body, now) {
    const group = body.group;
    if (group !== MANAGEMENT && !(typeof group === "string" && Object.hasOwn(ALL, group))) return json(400, { error: "Choose your unit." });
    const password = passwords[group];
    if (!usable(password)) return json(503, { error: "This password has not been set up in Netlify yet." });
    const slot = "signin-fails/" + createHash("sha256").update(`${group}|${context.ip || "unknown"}`).digest("hex").slice(0, 24);
    // Count the attempt before checking it, so many guesses sent at once cannot slip past the limit.
    let counted = false;
    for (let i = 0; i < 6 && !counted; i++) {
      const { data, etag } = await readTagged(store, slot);
      const fails = (data || []).filter((t) => now - t < FAIL_WINDOW);
      if (fails.length >= MAX_FAILS) break;
      counted = (await store.setJSON(slot, [...fails, now], etag ? { onlyIfMatch: etag } : { onlyIfNew: true })).modified;
    }
    if (!counted) return json(429, { error: "Too many wrong passwords. Try again in 15 minutes." });
    if (typeof body.password !== "string" || !timingSafeEqual(digest(body.password), digest(password))) {
      return json(401, { error: "That password is not right for this unit. Check it and try again." });
    }
    await store.delete(slot);
    const claim = Buffer.from(JSON.stringify({ g: group, exp: now + SESSION_DAYS * 864e5 })).toString("base64url");
    return json(200, { ok: true }, { "set-cookie": cookie(req, `${claim}.${sign(claim, signingKey(group, password))}`, SESSION_DAYS * 86400) });
  }

  async function act(unit, body, user, now) {
    const { action } = body;

    if (action === "edit") {
      if (!Array.isArray(body.ops) || !body.ops.length || body.ops.length > 200) return json(400, { error: "Nothing to save." });
      for (const op of body.ops) {
        const bad = checkOp(unit, op);
        if (bad) return json(422, { error: bad, person: op?.person, kra: op?.kra, field: op?.field });
      }
      const { state, conflicts } = await update(store, unit, now, (s) => applyEdits(s, body.ops, user, now));
      return json(200, { state, conflicts });
    }

    if (action === "restore") {
      if (!/^backup\/[\w-]+$/.test(body.key || "")) return json(400, { error: "Backup not found." });
      const saved = await store.get(body.key, { type: "json" });
      if (!saved || !isPerson(unit, saved.person)) return json(404, { error: "Backup not found." });
      const { state, blocked } = await update(store, unit, now, (s) => {
        if (hasContent(s.people[saved.person].kras)) return { changed: false, blocked: true };
        s.people[saved.person].kras = saved.kras;
        addHistory(s, { type: "restore", person: saved.person, by: user }, now);
        return { changed: true };
      });
      return blocked ? json(409, { error: "New results were keyed in after the reset, so the old ones were not put back." }) : json(200, { state });
    }

    if (!isPerson(unit, body.person)) return json(400, { error: "Unknown person." });
    const pid = body.person;

    if (action === "record") {
      const note = String(body.note || "").trim().slice(0, 120);
      const { state } = await update(store, unit, now, (s) => {
        const kras = krasOf(unit, pid), f = finalScore(kras, COMPETENCIES, s.people[pid].kras), r = f.a;
        s.people[pid].log.unshift({
          id: randomUUID(), at: new Date(now).toISOString(), week: weekInfo(new Date(now)).week, note, by: user,
          pct: r.pct, points: r.points, max: r.max, avg: r.avg, scored: r.scored, total: r.total,
          final: { total: f.total, pointsA: f.pointsA, pointsB: f.pointsB, sumB: f.b.sum, scored: f.scored, items: f.items, rating: f.rating },
          kras: kras.map(({ no, key, weight, obj, title, kpi }) => ({ no, key, weight, obj, title, kpi })),
          comps: COMPETENCIES.map((c) => ({ key: c.key, title: c.title, levels: c.levels.map((l) => ({ name: l.name })) })),
          snapshot: Object.fromEntries([...kras, ...COMPETENCIES].map((k) => { const v = current(s, pid, k.key); return [k.key, { score: v.score, result: v.result, remarks: v.remarks }]; })),
        });
        addHistory(s, { type: "record", person: pid, by: user, to: note }, now);
        return { changed: true };
      });
      return json(200, { state });
    }

    if (action === "deleteReport") {
      const { state } = await update(store, unit, now, (s) => {
        const log = s.people[pid].log, i = log.findIndex((e) => e.id === body.id);
        if (i < 0) return { changed: false };
        const [gone] = log.splice(i, 1);
        addHistory(s, { type: "deleteReport", person: pid, by: user, from: gone.at }, now);
        return { changed: true };
      });
      return json(200, { state });
    }

    if (action === "reset") {
      const key = `backup/${randomUUID()}`;
      const { state } = await update(store, unit, now, async (s) => {
        if (!hasContent(s.people[pid].kras)) return { changed: false };
        await store.setJSON(key, { person: pid, kras: s.people[pid].kras, by: user, at: new Date(now).toISOString() });
        s.people[pid].kras = {};
        addHistory(s, { type: "reset", person: pid, by: user, key }, now);
        return { changed: true };
      });
      return json(200, { state, key });
    }

    return json(400, { error: "Unknown action." });
  }
}
