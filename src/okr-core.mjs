import { randomUUID } from "node:crypto";
import { PEOPLE, krasOf, rollup, weekInfo } from "../public/okr-data.mjs";

const LIMITS = { result: 300, remarks: 1000 };
const HISTORY_MAX = 300;
const STATE_KEY = "state";

const KEYS = Object.fromEntries(PEOPLE.map((p) => [p.id, new Set(p.kras.map(([k]) => k))]));
const isPerson = (id) => typeof id === "string" && Object.hasOwn(KEYS, id);

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

/* ---------- Stored state ---------- */
const blankPerson = () => ({ kras: {}, log: [] });
export function blankState() {
  return { rev: 0, updatedAt: null, people: Object.fromEntries(PEOPLE.map((p) => [p.id, blankPerson()])), history: [] };
}
function normalise(state) {
  const s = state || blankState();
  for (const p of PEOPLE) s.people[p.id] ||= blankPerson();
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
async function load(store) {
  const { data, etag } = await readTagged(store, STATE_KEY);
  return { state: normalise(data), etag };
}

// Read, change, write back only if nobody else saved in between. Otherwise start
// again from their version, so two people saving at once never lose each other's work.
async function update(store, now, change) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const { state, etag } = await load(store);
    const out = await change(state);
    if (!out.changed) return { state, ...out };
    state.rev += 1;
    state.updatedAt = new Date(now).toISOString();
    if (state.history.length > HISTORY_MAX) state.history.length = HISTORY_MAX;
    const res = await store.setJSON(STATE_KEY, state, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (res.modified) return { state, ...out };
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (attempt + 1)));
  }
  throw new Error("busy");
}

/* ---------- Changes ---------- */
const EMPTY = { score: null, result: "", remarks: "" };
const hasContent = (kras) => Object.values(kras).some((v) => v.score != null || v.result || v.remarks);
const current = (state, person, kra) => ({ ...EMPTY, ...(state.people[person].kras[kra] || {}) });

function checkOp(op) {
  if (!op || !isPerson(op.person) || !KEYS[op.person].has(op.kra)) return "Unknown KRA.";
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
// There is no password: anyone with the link can view. Changes carry the name the person chose.
export function createHandler({ store, clock = () => Date.now() }) {
  return async (req) => {
    const now = clock();
    try {
      const url = new URL(req.url);
      if (url.pathname.replace(/\/+$/, "") !== "/api/okr") return json(404, { error: "Not found." });

      if (req.method === "GET") {
        const { state } = await load(store);
        return json(200, url.searchParams.get("rev") === String(state.rev) ? { rev: state.rev, same: true } : { state });
      }

      if (req.method !== "POST") return json(405, { error: "Not allowed." });
      if (!(req.headers.get("content-type") || "").includes("application/json")) return json(415, { error: "Not allowed." });
      const text = await req.text();
      if (text.length > 200_000) return json(413, { error: "Too much data in one save." });
      let body;
      try { body = JSON.parse(text); } catch { body = null; }
      if (!body || typeof body !== "object") return json(400, { error: "Could not read the request." });

      if (!isPerson(body.user)) return json(400, { error: "Choose your name before editing." });
      return await act(body, body.user, now);
    } catch (e) {
      console.error("okr", e);
      return e.message === "busy"
        ? json(503, { error: "Several people are saving at once. Trying again." })
        : json(500, { error: "Something went wrong on the server." });
    }
  };

  async function act(body, user, now) {
    const { action } = body;

    if (action === "edit") {
      if (!Array.isArray(body.ops) || !body.ops.length || body.ops.length > 200) return json(400, { error: "Nothing to save." });
      for (const op of body.ops) {
        const bad = checkOp(op);
        if (bad) return json(422, { error: bad, person: op?.person, kra: op?.kra, field: op?.field });
      }
      const { state, conflicts } = await update(store, now, (s) => applyEdits(s, body.ops, user, now));
      return json(200, { state, conflicts });
    }

    if (action === "restore") {
      if (!/^backup\/[\w-]+$/.test(body.key || "")) return json(400, { error: "Backup not found." });
      const saved = await store.get(body.key, { type: "json" });
      if (!saved || !isPerson(saved.person)) return json(404, { error: "Backup not found." });
      const { state, blocked } = await update(store, now, (s) => {
        if (hasContent(s.people[saved.person].kras)) return { changed: false, blocked: true };
        s.people[saved.person].kras = saved.kras;
        addHistory(s, { type: "restore", person: saved.person, by: user }, now);
        return { changed: true };
      });
      return blocked ? json(409, { error: "New results were keyed in after the reset, so the old ones were not put back." }) : json(200, { state });
    }

    if (!isPerson(body.person)) return json(400, { error: "Unknown person." });
    const pid = body.person;

    if (action === "record") {
      const note = String(body.note || "").trim().slice(0, 120);
      const { state } = await update(store, now, (s) => {
        const kras = krasOf(pid), values = s.people[pid].kras;
        const r = rollup(kras, values);
        s.people[pid].log.unshift({
          id: randomUUID(), at: new Date(now).toISOString(), week: weekInfo(new Date(now)).week, note, by: user,
          pct: r.pct, points: r.points, max: r.max, avg: r.avg, scored: r.scored, total: r.total,
          snapshot: Object.fromEntries(kras.map((k) => { const v = current(s, pid, k.key); return [k.key, { score: v.score, result: v.result, remarks: v.remarks }]; })),
        });
        addHistory(s, { type: "record", person: pid, by: user, to: note }, now);
        return { changed: true };
      });
      return json(200, { state });
    }

    if (action === "deleteReport") {
      const { state } = await update(store, now, (s) => {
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
      const { state } = await update(store, now, async (s) => {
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
