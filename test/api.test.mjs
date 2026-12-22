import test from "node:test"; import assert from "node:assert"; 
import { localStore } from "../src/local-store.mjs"; import { createHandler } from "../src/okr-core.mjs";
const stores = {}; let clock = Date.parse("2026-12-22T04:00Z");
const mk = (n) => createHandler({ store: (stores[n] ||= localStore()), clock: () => clock });
const call = async (h, path, body, user, type = "application/json") => { const r = await h(new Request("https://x.test" + path, body === undefined ? {} : { method: "POST", body: JSON.stringify({ ...body, user }), headers: { "content-type": type } })); return { s: r.status, b: await r.json() }; };
const signin = async (h, user) => user;
const op = (kra, field, value, base, person = "ILMAN") => ({ person, kra, field, value, base });
test("anyone can view; a change needs a valid name", async () => { const h = mk("b"); assert.equal((await call(h, "/api/okr")).s, 200);
  for (const u of [undefined, "", "BOB", "__proto__"]) assert.equal((await call(h, "/api/okr", { action: "edit", ops: [op("budget", "score", 3, null)] }, u)).s, 400); });
test("20 simultaneous saves to different fields all kept", async () => {
  const h = mk("d"), c = await signin(h, "ILMAN"); const { krasOf } = await import("../public/okr-data.mjs"); const ks = krasOf("ILMAN");
  for (let i = 0; i < 20; i += 4) { const rs = await Promise.all(ks.slice(i, i + 4).map((k, j) => call(h, "/api/okr", { action: "edit", ops: [op(k.key, "score", (j % 5) + 1, null)] }, c))); rs.forEach((r) => assert.equal(r.s, 200, JSON.stringify(r.b))); }
  const st = (await call(h, "/api/okr", undefined, c)).b.state; assert.equal(Object.keys(st.people.ILMAN.kras).length, 20); });
test("same field: second writer gets a conflict, not an overwrite", async () => {
  const h = mk("e"), a = await signin(h, "ILMAN"), b = await signin(h, "ROHA"); await call(h, "/api/okr", { action: "edit", ops: [op("budget", "result", "9%", "")] }, a);
  const r = await call(h, "/api/okr", { action: "edit", ops: [op("budget", "result", "7%", "")] }, b); assert.equal(r.b.conflicts[0].theirs, "9%"); assert.equal(r.b.conflicts[0].by, "ILMAN"); assert.equal(r.b.state.people.ILMAN.kras.budget.result, "9%"); });
test("rejects bad input", async () => { const h = mk("f"), c = await signin(h, "ILMAN");
  for (const o of [op("budget", "score", 6, null), op("budget", "score", "3", null), op("nope", "score", 3, null), op("budget", "by", "x", ""), op("budget", "result", "x".repeat(301), ""), op("fertilizer", "score", 3, null, "LIQWAN"), op("budget", "score", 3, null, "__proto__"), null]) assert.equal((await call(h, "/api/okr", { action: "edit", ops: [o] }, c)).s, 422);
  assert.equal((await call(h, "/api/okr", { action: "reset", person: "ILMAN" }, c, "text/plain")).s, 415); });
test("record, reset, restore, delete", async () => { const h = mk("g"), c = await signin(h, "ILMAN");
  await call(h, "/api/okr", { action: "edit", ops: [op("budget", "score", 3, null), op("opexcapex", "score", 4, null)] }, c);
  let r = await call(h, "/api/okr", { action: "record", person: "ILMAN", note: "Q4" }, c); const e = r.b.state.people.ILMAN.log[0]; assert.equal(e.points, 7); assert.equal(e.week, 52); assert.equal(e.max, 100);
  r = await call(h, "/api/okr", { action: "reset", person: "ILMAN" }, c); assert.deepEqual(r.b.state.people.ILMAN.kras, {}); assert.equal(r.b.state.people.ILMAN.log.length, 1);
  r = await call(h, "/api/okr", { action: "restore", key: r.b.key }, c); assert.equal(r.b.state.people.ILMAN.kras.opexcapex.score, 4);
  r = await call(h, "/api/okr", { action: "deleteReport", person: "ILMAN", id: e.id }, c); assert.equal(r.b.state.people.ILMAN.log.length, 0);
  assert.equal((await call(h, "/api/okr?rev=" + r.b.state.rev, undefined, c)).b.same, true); });
test("still saves safely when a read comes back without its version tag", async () => { const base = localStore(); const store = { ...base, getWithMetadata: async (k) => { const g = await base.getWithMetadata(k); return g && { ...g, etag: undefined }; } };
  const h = createHandler({ store, clock: () => clock }), c = await signin(h, "ILMAN"); for (const [k, v] of [["budget", 3], ["opexcapex", 4]]) assert.equal((await call(h, "/api/okr", { action: "edit", ops: [op(k, "score", v, null)] }, c)).s, 200);
  assert.equal(Object.keys((await call(h, "/api/okr", undefined, c)).b.state.people.ILMAN.kras).length, 2); });
test("own unanswered save is not a clash", async () => { const h = mk("i"), a = await signin(h, "ILMAN"), b = await signin(h, "ROHA"); const e = (o, c) => call(h, "/api/okr", { action: "edit", ops: [o] }, c);
  await e(op("budget", "result", "one", ""), a); assert.equal((await e({ ...op("budget", "result", "one two", ""), tried: ["one"] }, a)).b.conflicts.length, 0);
  await e(op("budget", "result", "x", "one two"), b); assert.equal((await e({ ...op("budget", "result", "one two 3", "one"), tried: ["x"] }, a)).b.conflicts.length, 1); });
test("undo reset works after a field is keyed then cleared, and history keeps edits apart", async () => { const h = mk("k"), c = await signin(h, "ILMAN"); const e = (o) => call(h, "/api/okr", { action: "edit", ops: [o] }, c);
  await e(op("budget", "result", "9%", "")); const { b } = await call(h, "/api/okr", { action: "reset", person: "ILMAN" }, c); await e(op("budget", "result", "a", "")); let r = await e(op("budget", "result", "", "a"));
  assert.equal(r.b.state.history.filter((x) => x.type === "edit").length, 2); assert.equal(r.b.state.history[0].type, "edit"); r = await call(h, "/api/okr", { action: "restore", key: b.key }, c); assert.equal(r.b.state.people.ILMAN.kras.budget.result, "9%"); });
test("simultaneous saves all kept when version tags are missing", async () => { const base = localStore(); const h = createHandler({ store: { ...base, getWithMetadata: async (k) => { const g = await base.getWithMetadata(k); return g && { ...g, etag: undefined }; } }, clock: () => clock }); const c = await signin(h, "ILMAN");
  for (let n = 0; n < 15; n++) { const f = await call(h, "/api/okr", undefined, c), was = f.b.state.people.ILMAN.kras; const ks = ["budget", "slaA", "ffb"]; await Promise.all(ks.map((k) => call(h, "/api/okr", { action: "edit", ops: [op(k, "result", "v" + n, was[k]?.result ?? "")] }, c))); const g = (await call(h, "/api/okr", undefined, c)).b.state.people.ILMAN.kras; for (const k of ks) assert.equal(g[k].result, "v" + n); } });
test("a clash after a reset names the person who reset", async () => { const h = mk("m"); const e = (o, u) => call(h, "/api/okr", { action: "edit", ops: [o] }, u); await e(op("budget", "result", "a", ""), "ILMAN"); await call(h, "/api/okr", { action: "reset", person: "ILMAN" }, "ROHA"); assert.equal((await e(op("budget", "result", "ab", "a"), "ILMAN")).b.conflicts[0].by, "ROHA"); });
