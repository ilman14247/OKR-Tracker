import { YEAR, COMPANY, LEVELS, OBJECTIVES, UNITS, SECTION_A, SECTION_B, krasOf as krasIn, health, rollup, finalScore, weekInfo } from "./okr-data.mjs";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// The signed-in unit: its people, KRAs and competencies. Comes from the server after the password.
let unit = null, PEOPLE = [], COMPS = [];
const krasOf = (id) => krasIn(unit, id);
const canEdit = () => !!ui.user && !ui.management;
const nameOf = (id) => PEOPLE.find((p) => p.id === id)?.name || "Someone";
const STATUS = { ontrack: "On track", atrisk: "At risk", behind: "Behind", na: "Not scored" };
const FIELD = { score: "score", result: "result", remarks: "remarks" };
const LIMIT = { result: 500, remarks: 3000 };
const TZ = "Asia/Kuala_Lumpur";
const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const num = (n) => (Math.round(n * 10) / 10).toLocaleString("en-GB", { maximumFractionDigits: 1 });
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const icon = (d, w = 16) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  down: "M3 6 Q6.8 10.4 8 10.4 Q9.2 10.4 13 6",
  close: "M4 4 Q8.4 7.6 12 12 M12 4 Q7.6 7.6 4 12",
  next: "M2.5 8 Q6.2 7.4 12.6 8 M8.7 4.6 Q11.3 6.3 13 8 Q11.3 9.7 8.7 11.4",
};

/* ---------- App state ---------- */
const ui = {
  user: null, state: null, screen: "boot", person: null, management: false, group: null, busy: false, open: new Set(), obj: null, status: null,
  report: null, menu: false, moreChanges: false, error: "",
};
const pending = new Map(); // edits not yet saved: "person|kra|field" -> { base, value }
const conflicts = new Map(); // same key -> { theirs, mine, by }
let sync = "saved", inFlight = null, saveTimer = 0, retryIn = 3000, pollTimer = 0, lastActive = Date.now(), toastTimer = 0;
const PENDING_KEY = "okr-tracker-unsaved";

const K = (p, k, f) => `${p}|${k}|${f}`;
const serverVal = (p, k, f) => ui.state?.people[p].kras[k]?.[f] ?? (f === "score" ? null : "");
const val = (p, k, f) => (pending.has(K(p, k, f)) ? pending.get(K(p, k, f)).value : serverVal(p, k, f));
const finalOf = (p, v = valuesOf(p)) => finalScore(krasOf(p), COMPS, v);
const valuesOf = (p) => Object.fromEntries([...krasOf(p), ...COMPS].map((k) => [k.key, { score: val(p, k.key, "score"), result: val(p, k.key, "result"), remarks: val(p, k.key, "remarks") }]));

function rememberPending() {
  try {
    if ((pending.size || conflicts.size) && ui.user) localStorage.setItem(`${PENDING_KEY}:${ui.user}`, JSON.stringify({ user: ui.user, items: [...pending], clashes: [...conflicts] }));
    else if (ui.user) localStorage.removeItem(`${PENDING_KEY}:${ui.user}`);
  } catch { /* storage blocked: edits still save normally */ }
}
function recallPending() {
  try {
    // Edits left unsaved by the version before unit passwords.
    const older = JSON.parse(localStorage.getItem(PENDING_KEY));
    if (older && older.user === ui.user) { for (const [k, v] of older.items || []) if (!pending.has(k)) pending.set(k, v); for (const [k, c] of older.clashes || []) if (!conflicts.has(k)) { conflicts.set(k, c); ui.person = c.person; ui.open.add(c.person + c.kra); } localStorage.removeItem(PENDING_KEY); }
    const s = JSON.parse(localStorage.getItem(`${PENDING_KEY}:${ui.user}`));
    if (!ui.user || s?.user !== ui.user) return;
    for (const [k, v] of s.items) if (!pending.has(k)) pending.set(k, v);
    for (const [k, c] of s.clashes || []) if (!conflicts.has(k)) { conflicts.set(k, c); ui.person = c.person; ui.open.add(c.person + c.kra); }
  } catch { /* nothing to recall */ }
}

/* ---------- Server ---------- */
async function api(path, body, opts = {}) {
  let res;
  try {
    res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), ...opts } : opts);
  } catch {
    throw Object.assign(new Error("No connection. Check your internet and try again."), { offline: true });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "The server did not respond properly. Try again."), { status: res.status, data });
  return data;
}
function signedOut(e) {
  if (e.status !== 401 && e.status !== 403) return false; // 403: management has since signed in here
  if (ui.screen === "login") return true; // a second answer must not clear the edits kept by the first
  ui.error = ui.screen === "main" ? "Your sign-in has ended, or another unit was opened in this browser. Sign in again to continue." : "";
  ui.group = ui.management ? "management" : unit?.id || ui.group;
  ui.screen = "login"; ui.report = null; ui.state = null; ui.menu = false;
  rememberPending(); pending.clear(); conflicts.clear(); clearTimeout(saveTimer); sync = "saved";
  render(); return true;
}
function take(data) {
  if (data.unit && unit && data.unit !== unit.id) return false;
  if (data.state && (!ui.state || data.state.rev >= ui.state.rev)) { ui.state = data.state; return true; }
  return false;
}
async function poll() {
  clearTimeout(pollTimer);
  if (ui.screen === "main" && !document.hidden && !inFlight) {
    try {
      const data = await api(`/api/okr?unit=${unit.id}&rev=${ui.state.rev}`);
      if (ui.state && data.state && data.state.rev > ui.state.rev && take(data)) render();
      if (sync === "offline") { setSync(pending.size ? "saving" : "saved"); if (pending.size) flush(); }
    } catch (e) { if (!signedOut(e)) setSync("offline"); }
  }
  // Check often while someone is working, slow down when the page is idle.
  pollTimer = setTimeout(poll, Date.now() - lastActive < 5 * 60e3 ? 5000 : 60000);
}

function edit(p, k, f, value, wait) {
  const key = K(p, k, f), was = pending.get(key), base = was ? was.base : serverVal(p, k, f);
  if (value === base && !was?.sent) pending.delete(key);
  else pending.set(key, { ...was, base, value });
  rememberPending();
  clearTimeout(saveTimer);
  setSync(pending.size ? "saving" : "saved");
  if (pending.size) saveTimer = setTimeout(flush, wait);
}
async function flush() {
  clearTimeout(saveTimer);
  if (inFlight) return inFlight;
  if (!pending.size || ui.screen !== "main") return;
  const sent = [...pending].map(([key, v]) => {
    const [person, kra, field] = key.split("|"), tried = v.tried || [];
    v.sent = true; v.tried = [...tried.filter((x) => x !== v.value), v.value].slice(-10);
    return { key, person, kra, field, base: v.base, value: v.value, tried };
  });
  rememberPending();
  setSync("saving");
  inFlight = (async () => {
    try {
      const data = await api("/api/okr", { action: "edit", unit: unit.id, user: ui.user, ops: sent.map(({ key, ...op }) => op) });
      retryIn = 3000;
      const clash = new Map((data.conflicts || []).map((c) => [K(c.person, c.kra, c.field), c]));
      for (const s of sent) {
        const now = pending.get(s.key);
        if (clash.has(s.key)) { conflicts.set(s.key, { ...clash.get(s.key), mine: now.value }); ui.open.add(s.person + s.kra); pending.delete(s.key); }
        else if (now.value === s.value) pending.delete(s.key);
        else pending.set(s.key, { base: s.value, value: now.value });
      }
      take(data);
      rememberPending();
      if (clash.size) { const c = [...clash.values()][0]; toast(`${nameOf(c.by)} changed the same ${FIELD[c.field]} on ${nameOf(c.person)}'s OKR.`, { label: "Choose", run: showClash }); }
      setSync(pending.size ? "saving" : "saved");
      render();
      if (pending.size) saveTimer = setTimeout(flush, 400);
    } catch (e) {
      if (signedOut(e)) return;
      if (e.status === 422) {
        const bad = K(e.data.person, e.data.kra, e.data.field);
        pending.delete(bad); rememberPending(); toast(`Not saved. ${e.message}`); render();
        if (pending.size) saveTimer = setTimeout(flush, 100); else setSync("saved");
        return;
      }
      setSync("offline");
      saveTimer = setTimeout(flush, retryIn);
      retryIn = Math.min(retryIn * 2, 30000);
    }
  })();
  await inFlight.finally(() => { inFlight = null; });
}
async function saveAll() { while (ui.screen === "main" && (inFlight || (pending.size && sync !== "offline"))) await flush(); return ui.screen === "main" && !pending.size; }
function showClash() {
  const c = [...conflicts.values()][0]; if (!c) return;
  ui.person = c.person; ui.obj = ui.status = null; ui.open.add(c.person + c.kra); ui.report = null; render();
  document.querySelector(".clash")?.scrollIntoView({ block: "center" });
}
// True only when every edit is saved and no clash is waiting for a decision.
async function settled() {
  const saved = await saveAll();
  if (saved && conflicts.size) {
    showClash();
    toast("First choose which version to keep."); return false;
  }
  if (!saved && ui.screen === "main") toast("Your last changes have not saved yet. Try again once you are back online.");
  return saved;
}
async function act(body, done) {
  if (!(await settled())) { return null; }
  try { const data = await api("/api/okr", { ...body, unit: unit.id, user: ui.user }); take(data); render(); done?.(data); return data; }
  catch (e) { if (!signedOut(e)) toast(e.message); return null; }
}

/* ---------- Feedback ---------- */
const SYNC = { live: "Live", clash: "Choose which version to keep", saved: "All changes saved", saving: "Saving…", offline: "Offline. Will save when back" };
const shownSync = () => (sync !== "saved" ? sync : conflicts.size ? "clash" : canEdit() ? "saved" : "live");
function setSync(s) { sync = s; const el = $("#sync"), n = shownSync(); if (el) { el.dataset.s = n; $("span", el).textContent = SYNC[n]; } }
function toast(msg, action) {
  const t = $("#toast");
  t.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${action ? `<button data-toast>${esc(action.label)}</button>` : ""}</div>`;
  if (action) $("[data-toast]", t).onclick = () => { t.innerHTML = ""; action.run(); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.innerHTML = ""), action ? 12000 : 4500);
}
function ask({ title, body, ok, danger }) {
  const d = $("#dialog");
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p>${esc(body)}</p><div class="row"><button class="btn ghost" value="no" autofocus>Cancel</button><button class="btn ${danger ? "danger" : "primary"}" value="yes">${esc(ok)}</button></div></form>`;
  d.returnValue = "no"; d.showModal();
  return new Promise((r) => d.addEventListener("close", () => r(d.returnValue === "yes"), { once: true }));
}

/* ---------- Views ---------- */
const scoreBadge = (s, cls = "") => `<b class="score s${s ?? 0} ${cls}">${s ?? "–"}</b>`;
const statusTag = (s) => `<span class="tag ${health(s)}">${STATUS[health(s)]}</span>`;

const savedName = () => { try { const n = localStorage.getItem("okr-tracker-name"); return PEOPLE.some((p) => p.id === n) ? n : null; } catch { return null; } };
const savedGroup = () => { try { return localStorage.getItem("okr-tracker-unit"); } catch { return null; } };
const LOGO = `<span class="logo"><img src="assets/jpg-logo.png" alt="Johor Plantations Group" width="92" height="52"></span>`;
function loginView() {
  const last = ui.group || savedGroup();
  return `<main class="gate"><form class="gate-card" id="login" novalidate>${LOGO}
    <h1>OKR ${YEAR} Tracker</h1><p class="lead">Supply Chain Department</p>
    <fieldset><legend>Choose your unit</legend><div class="who">${[...UNITS, { id: "management", name: "Management (view only)" }].map((u) => `<label><input type="radio" name="group" value="${u.id}" ${u.id === last ? "checked" : ""}><span>${esc(u.name)}</span></label>`).join("")}</div></fieldset>
    <label class="lbl" for="pw">Password</label>
    <div class="pw"><input id="pw" name="password" type="password" autocomplete="current-password" aria-describedby="login-err"><button type="button" data-a="peek" aria-pressed="false">Show</button></div>
    <p class="err" id="login-err" role="alert">${esc(ui.error)}</p>
    <button class="btn primary wide">Sign in</button>
    <p class="fine">Confidential. For internal performance review only.</p></form></main>`;
}
const errorView = () => `<main class="gate"><div class="gate-card"><h1>Could not open the tracker</h1><p class="lead">${esc(ui.error)}</p><button class="btn primary wide" data-a="reload">Try again</button></div></main>`;

function mainView() {
  const pid = ui.person, person = PEOPLE.find((p) => p.id === pid), kras = krasOf(pid), v = valuesOf(pid), f = finalOf(pid, v), w = weekInfo();
  return `<header class="top"><div class="wrap top-in">
      <span class="logo sm"><img src="assets/jpg-logo.png" alt="Johor Plantations Group" width="67" height="38"></span>
      <div class="brand"><h1>OKR ${YEAR} Tracker</h1><p>${esc(unit.name)}<span class="wk"><span class="dot"> · </span>Week ${w.week} of ${w.total}</span></p></div>
      <div class="me"><div id="sync" data-s="${shownSync()}" role="status"><i></i><span>${SYNC[shownSync()]}</span></div>
        <div class="menu"><button class="who-btn" data-a="menu" data-fid="menu" aria-expanded="${ui.menu}">${ui.management ? "Management" : ui.user ? esc(nameOf(ui.user)) : "View only"}${icon(I.down, 14)}</button>
        ${ui.menu ? `<div class="pop">${ui.management ? "" : `<p class="cap">I am</p>${[...PEOPLE.map((p) => [p.id, p.name]), ["", "View only"]].map(([id, n]) => `<button data-a="iam" data-id="${id}" data-fid="iam-${id}" aria-pressed="${(ui.user || "") === id}">${esc(n)}</button>`).join("")}<hr>`}<button data-a="backup" data-fid="backup">Download backup<small>${esc(unit.name)}, one data file</small></button><button data-a="logout" data-fid="logout">Sign out</button></div>` : ""}</div></div>
    </div>
    ${ui.management ? `<div class="wrap units" role="group" aria-label="Choose a unit">${UNITS.map((u) => `<button data-a="unit" data-id="${u.id}" data-fid="u-${u.id}" aria-pressed="${u.id === unit.id}">${esc(u.name)}</button>`).join("")}</div>` : ""}
    <nav class="wrap tabs" aria-label="Choose an OKR">${PEOPLE.map((p) => { const x = finalOf(p.id); return `<button data-a="person" data-id="${p.id}" data-fid="p-${p.id}" ${p.id === pid ? 'aria-current="page"' : ""}><span class="nm">${esc(p.name)}</span><span class="sub">${x.scored} of ${x.items} scored</span><span class="mini"><i style="width:${(x.scored / x.items) * 100}%"></i></span></button>`; }).join("")}</nav></header>
  <main class="wrap sheet">
    <section class="head"><div><h2>${esc(person.fullName)}</h2><p>${esc(person.position)}</p></div>
      <div class="acts">${canEdit() ? `<button class="btn ghost" data-a="reset" data-fid="reset">Reset</button>` : ""}<button class="btn primary" data-a="report" data-fid="report">Generate report</button></div></section>
    ${overview(kras, v, f)}${sectionHead("A", "Key Result Areas", SECTION_A, `${num(f.a.points)} of ${f.a.max} KRA points`, f.pointsA)}${objectives(kras, v)}${kraList(pid, kras, v)}${sectionHead("B", "Competencies", SECTION_B, `${f.b.sum} of ${f.b.max} level points`, f.pointsB)}${compList(pid, v)}${reportLog(pid)}${changes(pid)}
    <footer>${COMPANY} · ${esc(unit.division)} · Section A: ${esc(unit.source)} · Section B: performance appraisal form</footer></main>`;
}

function overview(kras, v, f) {
  const r = f.a, left = [r.na && plural(r.na, "KRA"), f.b.total - f.b.scored && `${f.b.total - f.b.scored} competenc${f.b.total - f.b.scored === 1 ? "y" : "ies"}`].filter(Boolean).join(" and ");
  const say = !f.scored ? canEdit() ? "Nothing scored yet. Open a KRA or competency below to start." : "Nothing scored yet."
    : !f.complete ? `Partial result. ${left} still to score, counted as zero until then. The rating appears once everything is scored.`
    : r.behind + r.atrisk ? `Fully scored. ${plural(r.behind + r.atrisk, "KRA")} below target.` : "Fully scored. Every KRA meets target or better.";
  const seg = ["ontrack", "atrisk", "behind", "na"];
  const dist = LEVELS.map((_, i) => kras.filter((k) => v[k.key].score === i + 1).length), most = Math.max(...dist, 1);
  return `<section class="over" aria-label="Overall result">
    <div class="hero"><p class="cap">Final score</p><p class="big">${f.total.toFixed(2)}<small> / 100</small></p>
      <div class="track duo" aria-hidden="true"><i style="width:${f.pointsA}%"></i><i class="b" style="width:${f.pointsB}%"></i></div>${f.rating ? `<p class="rating">${f.rating}</p>` : ""}<p class="say">${say}</p></div>
    <div class="facts">
      <div class="fact"><p class="cap"><i class="key"></i>A: KRAs</p><p class="mid">${f.pointsA.toFixed(2)}<small> / ${SECTION_A}</small></p><p class="hint">${r.scored} of ${r.total} scored${r.scored ? `<br>average ${r.avg.toFixed(1)} of 5` : ""}</p></div>
      <div class="fact"><p class="cap"><i class="key b"></i>B: Competencies</p><p class="mid">${f.pointsB.toFixed(2)}<small> / ${SECTION_B}</small></p><p class="hint">${f.b.scored} of ${f.b.total} rated${f.b.scored ? `<br>average ${(f.b.sum / f.b.scored).toFixed(1)} of 5` : ""}</p></div>
      <div class="fact dist"><p class="cap">KRA scores given</p><div class="bars" role="img" aria-label="${dist.map((n, i) => `Score ${i + 1}: ${n}`).join(", ")}">${dist.map((n, i) => `<span><em>${n || ""}</em><i class="s${i + 1}" style="height:${n ? 6 + (n / most) * 56 : 2}px"></i>${i + 1}</span>`).join("")}</div></div>
    </div>
    <div class="stat-bar"><div class="segs" aria-hidden="true">${seg.map((s) => (r[s] ? `<i class="${s}" style="flex:${r[s]}"></i>` : "")).join("")}</div>
      <div class="chips" role="group" aria-label="Filter KRAs by status">${seg.map((s) => `<button class="chip ${s}" data-a="status" data-id="${s}" data-fid="st-${s}" aria-pressed="${ui.status === s}"><i></i>${STATUS[s]} <b>${r[s]}</b></button>`).join("")}${r.noResult ? `<button class="chip noresult" data-a="status" data-id="noresult" data-fid="st-nr" aria-pressed="${ui.status === "noresult"}"><i></i>Scored, no result <b>${r.noResult}</b></button>` : ""}</div></div>
  </section>`;
}

const sectionHead = (letter, title, pct, sub, points) => `<section class="part-head" id="section-${letter.toLowerCase()}"><span class="letter">${letter}</span><div><h3>${title}</h3><p>Section ${letter}, ${pct}% of the final score</p></div><p class="ph-r"><b>${points.toFixed(2)}</b> / ${pct}<span>${sub}</span></p></section>`;

function objectives(kras, v) {
  return `<section class="tight"><div class="sec"><h3>By objective</h3><p>Select one to filter the list</p></div><div class="objs">${OBJECTIVES.map((o) => {
    const rows = kras.filter((k) => k.obj === o.id), r = rollup(rows, v);
    const flags = [r.behind && `${r.behind} behind`, r.atrisk && `<span class="risk">${r.atrisk} at risk</span>`].filter(Boolean).join(", ");
    return `<button class="obj" data-a="obj" data-id="${o.id}" data-fid="o-${o.id}" aria-pressed="${ui.obj === o.id}"><span class="oc">${o.code}</span><span class="on">${esc(o.short)}</span><span class="op">${num(r.points)}<small> / ${r.max} pts</small></span><span class="track"><i style="width:${r.pct}%"></i></span><span class="of">${r.scored} of ${r.total} scored${flags ? `<em>${flags}</em>` : ""}</span></button>`;
  }).join("")}</div></section>`;
}

function kraList(pid, kras, v) {
  const show = kras.filter((k) => (!ui.obj || k.obj === ui.obj) && (!ui.status || (ui.status === "noresult" ? v[k.key].score != null && !v[k.key].result.trim() : health(v[k.key].score) === ui.status)) || conflictFor(pid, k.key));
  const filtered = ui.obj || ui.status, allOpen = show.length && show.every((k) => ui.open.has(pid + k.key));
  return `<section id="kras"><div class="sec"><h3>All KRAs</h3><p>${filtered ? `${show.length} of ${kras.length} shown` : `${kras.length} KRAs`}</p><div class="sec-r">${filtered ? `<button class="link" data-a="clear" data-fid="clear">Clear filter</button>` : ""}<button class="link" data-a="all" data-fid="all">${allOpen ? "Close all" : "Open all"}</button></div></div>
    ${show.length ? "" : `<p class="none">No KRAs match this filter.</p>`}
    ${OBJECTIVES.map((o) => { const rows = show.filter((k) => k.obj === o.id); return rows.length ? `<div class="grp"><h4><span class="oc">${o.code}</span>${esc(o.name)}</h4>${rows.map((k) => kraRow(pid, k, v[k.key])).join("")}</div>` : ""; }).join("")}</section>`;
}
function compList(pid, v) {
  const allOpen = COMPS.every((c) => ui.open.has(pid + c.key));
  return `<section id="comps" class="tight"><div class="sec"><h3>All competencies</h3><p>${canEdit() ? "Choose the level that best describes you" : "Levels chosen by the appraisee"}</p><div class="sec-r"><button class="link" data-a="all" data-fid="allb">${allOpen ? "Close all" : "Open all"}</button></div></div>
    <div class="grp plain">${COMPS.map((c, i) => compRow(pid, c, i, v[c.key].score)).join("")}</div></section>`;
}
function compRow(pid, c, i, score) {
  const id = pid + c.key, open = ui.open.has(id), meta = ui.state.people[pid].kras[c.key];
  return `<article class="kra comp ${open ? "open" : ""}" id="kra-${id}"><h5><button data-a="toggle" data-id="${id}" data-fid="t-${id}" aria-expanded="${open}"><span class="no">${String(i + 1).padStart(2, "0")}</span><span class="tt"><span class="t">${esc(c.title)}</span></span><span class="tag ${score ? "lvl" : "na"}">${score ? `Level ${score}, ${c.levels[score - 1].name}` : "Not rated"}</span>${scoreBadge(score, score ? "lv-b" : "")}${icon(I.down)}</button></h5>
  ${open ? `<div class="body">${viewingNote(id)}<p class="target def">${esc(c.definition)}</p>
    <div class="f"><p class="lbl" id="l-${id}">Level</p><div class="levels" role="group" aria-labelledby="l-${id}">${c.levels.map((l, n) => `<button data-a="score" data-kra="${c.key}" data-v="${n + 1}" data-fid="s-${id}-${n + 1}" ${canEdit() ? "" : "disabled"} aria-pressed="${score === n + 1}"><b>${n + 1}</b><span class="ln">${l.name}</span><span class="lp-t">${l.points.map((x) => `<span>${esc(x)}</span>`).join("")}</span></button>`).join("")}</div>${clash(pid, c.key, "score")}</div>
    ${rowFoot(id, c.key, meta)}</div>` : ""}</article>`;
}
const viewingNote = (id) => canEdit() || ui.management ? "" : `<div class="viewing"><p>You are viewing only. To edit, choose your name.</p><div class="row">${PEOPLE.map((p) => `<button class="btn ghost" data-a="iam" data-id="${p.id}" data-fid="v-${id}-${p.id}">${esc(p.name)}</button>`).join("")}</div></div>`;
const rowFoot = (id, key, meta) => `<div class="body-foot"><p>${meta?.at ? `Last changed by ${esc(nameOf(meta.by))}, ${fmtDate(meta.at)}, ${fmtTime(meta.at)}` : meta ? "Brought in from the earlier tracker" : "Not edited yet"}</p><button class="link" data-a="next" data-kra="${key}" data-fid="n-${id}">Next ${icon(I.next, 14)}</button></div>`;
const conflictFor = (p, k) => Object.keys(FIELD).some((f) => conflicts.has(K(p, k, f)));

function kraRow(pid, k, v) {
  const id = pid + k.key, open = ui.open.has(id), meta = ui.state.people[pid].kras[k.key];
  const line = v.result.trim() ? esc(v.result) : v.score != null ? `<em class="warn">No result keyed in</em>` : `<em>No result yet</em>`;
  return `<article class="kra ${open ? "open" : ""}" id="kra-${id}"><h5><button data-a="toggle" data-id="${id}" data-fid="t-${id}" aria-expanded="${open}"><span class="no">${String(k.no).padStart(2, "0")}</span><span class="tt"><span class="t">${esc(k.title)}</span><span class="res">${line}</span></span>${statusTag(v.score)}${scoreBadge(v.score)}${icon(I.down)}</button></h5>
  ${open ? `<div class="body">
    ${viewingNote(id)}<p class="target"><b>Target</b>${esc(k.kpi)}<span>Weight ${k.weight}</span></p>
    <div class="f"><p class="lbl" id="l-${id}">Score</p><div class="rub" role="group" aria-labelledby="l-${id}">${k.rubric.map((b, i) => `<button class="s${i + 1}" data-a="score" data-kra="${k.key}" data-v="${i + 1}" data-fid="s-${id}-${i + 1}" ${canEdit() ? "" : "disabled"} aria-pressed="${v.score === i + 1}"><b>${i + 1}</b><span class="band">${esc(b)}</span><span class="lv">${LEVELS[i]}</span></button>`).join("")}</div>${clash(pid, k.key, "score")}</div>
    <div class="two"><div class="f"><label class="lbl" for="r-${id}">Result</label><textarea rows="2" id="r-${id}" data-fid="r-${id}" data-kra="${k.key}" data-f="result" ${canEdit() ? "" : "readonly"} maxlength="${LIMIT.result}" placeholder="Actual achievement, for example 8.4% saved">${esc(boxText(pid, k.key, "result"))}</textarea>${clash(pid, k.key, "result")}</div>
    <div class="f"><label class="lbl" for="m-${id}">Remarks and evidence</label><textarea rows="2" id="m-${id}" data-fid="m-${id}" data-kra="${k.key}" data-f="remarks" ${canEdit() ? "" : "readonly"} maxlength="${LIMIT.remarks}" placeholder="Where the number comes from, or what is holding it back">${esc(boxText(pid, k.key, "remarks"))}</textarea>${clash(pid, k.key, "remarks")}</div></div>
    ${rowFoot(id, k.key, meta)}</div>` : ""}</article>`;
}
// While a clash is open, the box keeps the person's own text until they choose.
const boxText = (p, k, f) => (conflicts.has(K(p, k, f)) ? conflicts.get(K(p, k, f)).mine : val(p, k, f));
function clash(p, k, f) {
  const c = conflicts.get(K(p, k, f)); if (!c) return "";
  const s = (x) => (x === null || x === "" ? "empty" : `“${esc(x)}”`);
  return `<div class="clash" role="alert"><p><b>${esc(nameOf(c.by))} changed this ${FIELD[f]} while you were editing.</b> Theirs is ${s(serverVal(p, k, f))}. ${f === "score" ? `Yours was ${s(c.mine)}.` : "Yours is still in the box and is not saved yet."}</p><div class="row"><button class="btn ghost" data-a="theirs" data-key="${K(p, k, f)}" data-fid="ct-${p}${k}${f}">Keep theirs</button><button class="btn primary" data-a="mine" data-key="${K(p, k, f)}" data-fid="cm-${p}${k}${f}">Use mine</button></div></div>`;
}

function reportLog(pid) {
  const log = ui.state.people[pid].log;
  return `<section id="log"><div class="sec"><h3>Report log</h3><p>${log.length ? plural(log.length, "report") + " recorded" : ""}</p></div>${log.length ? `${spark(log)}<ul class="log">${log.map((e) => `<li><div><b>${fmtDate(e.at)}</b><small>${fmtTime(e.at)}, week ${e.week}, by ${esc(nameOf(e.by))}</small></div><div class="lp">${e.final ? `<b>${e.final.total.toFixed(2)} / 100</b><small>${e.final.scored} of ${e.final.items} scored</small>` : `<b>${num(e.points)} / ${e.max}</b><small>KRAs only</small>`}</div><p>${esc(e.note)}</p><div class="row"><button class="btn ghost" data-a="view" data-id="${e.id}" data-fid="v-${e.id}">View</button>${canEdit() ? `<button class="btn ghost icon" data-a="delrep" data-id="${e.id}" data-fid="d-${e.id}" aria-label="Delete report of ${fmtDate(e.at)}">${icon(I.close)}</button>` : ""}</div></li>`).join("")}</ul>`
    : `<p class="none">No reports recorded yet. Generate a report and record it to keep a dated copy of the scores.</p>`}</section>`;
}
function spark(entries) {
  // Earlier reports held KRAs only, so they are not compared with final scores.
  const two = (n) => n.toFixed(2);
  const log = entries.filter((e) => e.final).map((e) => ({ at: e.at, pct: e.final.total }));
  if (log.length < 2) return "";
  const d = [...log].reverse(), x = (i) => 12 + (i * 576) / (d.length - 1), lo = Math.min(...d.map((e) => e.pct)) - 5, hi = Math.max(...d.map((e) => e.pct)) + 5, y = (p) => 62 - ((p - lo) / (hi - lo)) * 48, diff = log[0].pct - log[1].pct;
  return `<div class="spark"><div><p class="cap">Score trend</p><svg viewBox="0 0 600 74" preserveAspectRatio="none" role="img" aria-label="Scores: ${d.map((e) => two(e.pct)).join(", ")}"><path d="${d.map((e, i) => `${i ? "L" : "M"}${x(i)} ${y(e.pct)}`).join("")}" fill="none" stroke="#007D5B" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><p class="ends"><span>${two(d[0].pct)}%, ${fmtDate(d[0].at)}</span><span>${two(log[0].pct)}%, ${fmtDate(log[0].at)}</span></p></div><p class="delta"><b>${diff > 0 ? "+" : ""}${two(diff)}</b> points since the last report</p></div>`;
}

function changes(pid) {
  const all = ui.state.history.filter((h) => h.person === pid), list = all.slice(0, ui.moreChanges ? 100 : 5);
  if (!all.length) return "";
  const cut = (s) => (String(s).length > 90 ? String(s).slice(0, 90) + "…" : s);
  const q = (x) => (x === null || x === "" ? "empty" : esc(cut(x)));
  const compName = Object.fromEntries(COMPS.map((c) => [c.key, c.title]));
  const nos = Object.fromEntries(krasOf(pid).map((k) => [k.key, k.no]));
  const text = (h) => h.type === "edit" ? `changed the ${compName[h.kra] ? "level" : FIELD[h.field]} for ${compName[h.kra] ? esc(compName[h.kra]) : nos[h.kra] ? `KRA ${String(nos[h.kra]).padStart(2, "0")}` : "a KRA that has since been replaced"} <span>${q(h.from)} → ${q(h.to)}</span>`
    : { reset: "reset all scores, results and remarks", restore: "put back the results from before the reset", record: "recorded a report", deleteReport: `deleted a report${h.from ? ` from ${fmtDate(h.from)}` : ""}` }[h.type];
  const canRestore = (h) => canEdit() && h.type === "reset" && !Object.values(ui.state.people[pid].kras).some((x) => x.score != null || x.result || x.remarks) && all.find((x) => x.type === "reset") === h;
  return `<section><div class="sec"><h3>Recent changes</h3><p>Who changed what</p></div><ul class="chg">${list.map((h) => `<li><time>${fmtDate(h.at)}, ${fmtTime(h.at)}</time><p><b>${esc(nameOf(h.by))}</b> ${text(h)}</p>${canRestore(h) ? `<button class="link" data-a="restore" data-id="${h.key}" data-fid="rs">Undo reset</button>` : ""}</li>`).join("")}</ul>${all.length > 5 ? `<button class="link" data-a="more" data-fid="more">${ui.moreChanges ? "Show fewer" : `Show more (${Math.min(all.length, 100) - 5})`}</button>` : ""}</section>`;
}

function reportView() {
  const { person: pid, entry } = ui.report, p = PEOPLE.find((x) => x.id === pid);
  // A recorded report keeps the KRAs, weights and competencies as they were on that day.
  const kras = entry?.kras || krasOf(pid), comps = entry?.comps || COMPS;
  const v = entry ? entry.snapshot : valuesOf(pid), f = finalScore(kras, comps, v), r = f.a, hasB = !entry || !!entry.final, at = entry ? entry.at : new Date(), w = weekInfo(new Date(at));
  const g = (k) => ({ score: null, result: "", remarks: "", ...(v[k.key] || {}) });
  return `<div class="rep" role="dialog" aria-modal="true" aria-label="Report"><div class="rep-bar"><p><b>${entry ? "Recorded report" : "Report preview"}</b></p>
    ${entry || !canEdit() ? "" : `<label class="vh" for="note">Note</label><input id="note" data-fid="note" maxlength="120" placeholder="Note, for example Year-end review" value="${esc(ui.report.note || "")}">`}
    <div class="row">${entry || !canEdit() ? "" : `<button class="btn ghost" data-a="record" data-fid="record" ${ui.report.busy ? "disabled" : ""}>Record to log</button>`}<button class="btn primary" data-a="print" data-fid="print">Save as PDF</button><button class="btn ghost icon" data-a="close" data-fid="close" aria-label="Close report">${icon(I.close)}</button></div></div>
  <article class="page"><header><img src="assets/jpg-logo.png" alt="JPG" width="85" height="48"><div><b>${COMPANY}</b><span>${esc(unit.division)}</span></div><div class="r"><b>OKR ${YEAR} Individual Performance Report</b><span>${fmtDate(at)}, ${fmtTime(at)} · Week ${w.week} of ${w.total}</span></div></header>
    <dl><div><dt>Appraisee</dt><dd>${esc(p.fullName)}</dd></div><div><dt>Position</dt><dd>${esc(p.position)}</dd></div><div><dt>Period</dt><dd>FY ${YEAR}</dd></div><div id="rep-note" ${entry?.note || ui.report.note ? "" : "hidden"}><dt>Note</dt><dd>${esc(entry?.note || ui.report.note)}</dd></div></dl>
    ${!hasB ? `<p class="part"><b>Recorded before Section B was added.</b> This copy covers KRAs only.</p>` : f.complete ? "" : `<p class="part"><b>Partial result.</b> ${r.scored} of ${r.total} KRAs scored and ${f.b.scored} of ${f.b.total} competencies rated. The rest count as zero.</p>`}
    ${hasB ? `<div class="rk four"><div class="m"><b>${f.total.toFixed(2)}<small> / 100</small></b><span>Final score</span></div><div><b>${f.pointsA.toFixed(2)}<small> / ${SECTION_A}</small></b><span>Section A, KRAs</span></div><div><b>${f.pointsB.toFixed(2)}<small> / ${SECTION_B}</small></b><span>Section B, Competencies</span></div><div><b class="rt">${f.rating || "Not final yet"}</b><span>Overall rating</span></div></div>` : ""}
    <h3 class="sect">Section A: Key Result Areas (${SECTION_A}%)</h3>
    <div class="rk"><div class="m"><b>${num(r.points)}<small> / ${r.max}</small></b><span>KRA points</span></div><div><b>${r.scored ? r.avg.toFixed(2) : "–"}</b><span>Average / 5</span></div><div><b>${r.ontrack}</b><span>On track</span></div><div><b>${r.atrisk}</b><span>At risk</span></div><div><b>${r.behind}</b><span>Behind</span></div><div><b>${r.na}</b><span>Not scored</span></div></div>
    <h3>Summary by objective</h3><table><thead><tr><th>Objective<th class="c">KRAs<th class="c">Average<th class="c">Points<th class="c">%</tr></thead><tbody>${OBJECTIVES.map((o) => { const x = rollup(kras.filter((k) => k.obj === o.id), v); return x.total ? `<tr><td><b>${o.code}</b> ${esc(o.name)}<td class="c">${x.total}<td class="c">${x.scored ? x.avg.toFixed(1) : "–"}<td class="c">${num(x.points)} / ${x.max}<td class="c">${num(x.pct)}%</tr>` : ""; }).join("")}<tr class="tot"><td>Total<td class="c">${r.total}<td class="c">${r.scored ? r.avg.toFixed(1) : "–"}<td class="c">${num(r.points)} / ${r.max}<td class="c">${num(r.pct)}%</tr></tbody></table>
    <h3>KRA results</h3>${OBJECTIVES.map((o) => { const rows = kras.filter((k) => k.obj === o.id); return rows.length ? `<table class="det"><caption>${o.code} ${esc(o.name)}</caption><thead><tr><th>#<th>KRA and target<th>Result<th class="c">Wt<th class="c">Score<th>Status<th>Remarks</tr></thead><tbody>${rows.map((k) => { const x = g(k); return `<tr><td>${String(k.no).padStart(2, "0")}<td><b>${esc(k.title)}</b><br>${esc(k.kpi)}<td><span class="pl">${esc(x.result) || "–"}</span><td class="c">${k.weight}<td class="c">${scoreBadge(x.score)}<td>${STATUS[health(x.score)]}<td><span class="pl">${esc(x.remarks) || "–"}</span></tr>`; }).join("")}</tbody></table>` : ""; }).join("")}
    ${hasB ? `<h3 class="sect">Section B: Competencies (${SECTION_B}%)</h3><table class="comp-t"><thead><tr><th>#<th>Competency<th class="c">Level<th>Description</tr></thead><tbody>${comps.map((c, i) => { const n = g(c).score; return `<tr><td>${String(i + 1).padStart(2, "0")}<td><b>${esc(c.title)}</b><td class="c">${scoreBadge(n)}<td>${n ? `${c.levels[n - 1].name}` : "Not rated"}</tr>`; }).join("")}<tr class="tot"><td><td>Total<td class="c">${f.b.sum} / ${f.b.max}<td>${f.b.sum} / ${f.b.max} × ${SECTION_B}% = ${f.pointsB.toFixed(2)}</tr></tbody></table>` : ""}
    <div class="sign"><div>Prepared by: ${esc(p.fullName)}</div><div>Reviewed and approved</div></div><footer>Confidential. For internal performance review.</footer></article></div>`;
}

/* ---------- Drawing ---------- */
let composing = false, pressing = false, drawLater = false;
const drawIfWaiting = () => { if (drawLater && !composing && !pressing) { drawLater = false; render(); } };
function render() {
  // Never redraw in the middle of a tap or while a word is being composed.
  if (composing || pressing) { drawLater = true; return; }
  const a = document.activeElement, fid = a?.dataset?.fid, sel = fid && "selectionStart" in a ? [a.selectionStart, a.selectionEnd] : null;
  const app = $("#app"), y = scrollY;
  app.innerHTML = { boot: () => app.innerHTML, login: loginView, error: errorView, main: mainView }[ui.screen]();
  const repY = $(".rep")?.scrollTop || 0;
  $("#report").innerHTML = ui.report && ui.screen === "main" ? reportView() : "";
  if ($(".rep")) $(".rep").scrollTop = repY;
  app.inert = !!ui.report; document.body.classList.toggle("reporting", !!ui.report);
  document.querySelectorAll("textarea").forEach(grow);
  $(".tabs [aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (ui.screen === "main") scrollTo(0, y);
  if (fid) { const el = document.querySelector(`[data-fid="${CSS.escape(fid)}"]`); el?.focus({ preventScroll: true }); if (sel && el?.setSelectionRange) el.setSelectionRange(...sel); }
}
const grow = (t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
const focusFid = (f) => document.querySelector(`[data-fid="${CSS.escape(f)}"]`)?.focus();

/* ---------- Actions ---------- */
const toggleIn = (set, x) => (set.has(x) ? set.delete(x) : set.add(x));
const actions = {
  async iam(b) {
    const fromMenu = !!b.closest(".pop");
    ui.menu = false; render();
    if ((b.dataset.id || null) === ui.user) return;
    if (ui.user && !(await settled())) return;
    ui.user = b.dataset.id || null;
    // From the menu, go to your own OKR, so nobody scores a colleague by mistake.
    if (fromMenu && ui.user && ui.person !== ui.user) { ui.obj = ui.status = null; actions.person({ dataset: { id: ui.user } }); }
    try { localStorage.setItem("okr-tracker-name", ui.user || ""); } catch { /* optional */ }
    recallPending(); rememberPending(); setSync(pending.size ? "saving" : "saved"); render(); if (pending.size) flush();
    toast(ui.user ? `You are editing as ${nameOf(ui.user)}.` : "You are now viewing only.");
  },
  menu() { ui.menu = !ui.menu; },
  person(b) { ui.person = b.dataset.id; ui.obj = ui.status = null; ui.moreChanges = false; history.replaceState(null, "", "#" + ui.person.toLowerCase()); },
  status(b) { ui.status = ui.status === b.dataset.id ? null : b.dataset.id; },
  obj(b) { const id = Number(b.dataset.id); ui.obj = ui.obj === id ? null : id; },
  clear() { ui.obj = ui.status = null; setTimeout(() => focusFid("all")); },
  all(b) { const ids = [...b.closest("section").querySelectorAll('[data-a="toggle"]')].map((x) => x.dataset.id), close = ids.every((i) => ui.open.has(i)); ids.forEach((i) => (close ? ui.open.delete(i) : ui.open.add(i))); },
  toggle(b) { toggleIn(ui.open, b.dataset.id); },
  score(b) { const n = Number(b.dataset.v), k = b.dataset.kra; conflicts.delete(K(ui.person, k, "score")); edit(ui.person, k, "score", val(ui.person, k, "score") === n ? null : n, 150); },
  next(b) {
    const list = [...document.querySelectorAll('[data-a="toggle"]')].map((x) => x.dataset.id), i = list.indexOf(ui.person + b.dataset.kra), to = list[i + 1];
    ui.open.delete(list[i]);
    if (to) { ui.open.add(to); setTimeout(() => { focusFid("t-" + to); $("#kra-" + to)?.scrollIntoView({ block: "center" }); }); }
    else { toast("That was the last one in the list."); setTimeout(() => focusFid("t-" + list[i])); }
  },
  more() { ui.moreChanges = !ui.moreChanges; },
  theirs(b) { conflicts.delete(b.dataset.key); rememberPending(); },
  mine(b) { const c = conflicts.get(b.dataset.key), [p, k, f] = b.dataset.key.split("|"); conflicts.delete(b.dataset.key); edit(p, k, f, c.mine, 0); },
  report() { ui.report = { person: ui.person, note: "" }; setTimeout(() => focusFid("close")); },
  view(b) { ui.report = { person: ui.person, entry: ui.state.people[ui.person].log.find((e) => e.id === b.dataset.id), back: b.dataset.fid }; setTimeout(() => focusFid("close")); },
  close() { const back = ui.report?.back || "report"; ui.report = null; setTimeout(() => focusFid(back)); },
  print() { const t = document.title; document.title = `OKR ${YEAR} ${nameOf(ui.report.person)} ${new Date().toISOString().slice(0, 10)}`; print(); document.title = t; },
  async record() {
    ui.report.busy = true; render();
    const done = await act({ action: "record", person: ui.report.person, note: ui.report.note });
    if (!ui.report) return;
    if (done) { ui.report = { person: ui.report.person, entry: done.state.people[ui.report.person].log[0] }; toast("Report recorded to the log."); } else ui.report.busy = false;
    render(); focusFid("print");
  },
  async delrep(b) { if (await ask({ title: "Delete this report?", body: "The dated copy will be removed for everyone and cannot be brought back. Current scores are not affected.", ok: "Delete report", danger: true })) act({ action: "deleteReport", person: ui.person, id: b.dataset.id }, () => toast("Report deleted.")); },
  async reset() {
    const p = ui.person;
    if (!Object.keys(valuesOf(p)).some((k) => { const v = valuesOf(p)[k]; return v.score != null || v.result || v.remarks; })) return toast("There is nothing to reset yet.");
    if (await ask({ title: `Reset ${nameOf(p)}'s OKR?`, body: "This clears both sections: every KRA score, result and remark, and every competency level, for everyone in the unit. Recorded reports are kept. You can undo it from Recent changes until new results are keyed in.", ok: "Reset OKR", danger: true }))
      act({ action: "reset", person: p }, (d) => toast(`${nameOf(p)}'s OKR has been reset.`, { label: "Undo", run: () => actions.restore({ dataset: { id: d.key } }) }));
  },
  restore(b) { act({ action: "restore", key: b.dataset.id }, () => toast("The earlier results are back.")); },
  async backup() {
    ui.menu = false; render();
    if (!(await settled())) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ format: "okr-live", unit: unit.id, year: YEAR, exportedAt: new Date().toISOString(), data: ui.state }, null, 2)], { type: "application/json" }));
    a.download = `OKR${YEAR}_${unit.name.replace(/ /g, "-")}_Backup_${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async logout() {
    ui.menu = false; render();
    if (!ui.management && !(await settled())) return;
    try { await api("/api/logout", {}); } catch (e) { return toast(e.message); }
    ui.group = ui.management ? "management" : unit.id;
    try { localStorage.removeItem("okr-tracker-name"); } catch { /* optional */ }
    ui.state = null; ui.user = null; ui.management = false; ui.report = null; ui.open.clear(); ui.error = ""; ui.screen = "login";
    history.replaceState(null, "", location.pathname); render();
  },
  async unit(b) { if (b.dataset.id !== unit.id) { ui.obj = ui.status = null; ui.open.clear(); ui.moreChanges = false; await start(b.dataset.id); } },
  peek(b) { const i = $("#pw"), on = i.type === "password"; i.type = on ? "text" : "password"; b.textContent = on ? "Hide" : "Show"; b.setAttribute("aria-pressed", on); },
  reload() { start(); },
};
const QUIET = new Set(["logout", "unit", "peek", "iam", "print", "delrep", "reset", "restore", "backup", "record", "reload"]); // these redraw by themselves

function active() { const idle = Date.now() - lastActive > 5 * 60e3; lastActive = Date.now(); if (idle) poll(); }
document.addEventListener("pointermove", active, { passive: true });
document.addEventListener("pointerdown", () => { pressing = true; });
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => setTimeout(() => { pressing = false; drawIfWaiting(); }, 60));
addEventListener("blur", () => { pressing = false; drawIfWaiting(); });
document.addEventListener("click", (e) => {
  active(); pressing = false; setTimeout(drawIfWaiting);
  const b = e.target.closest("[data-a]");
  if (ui.menu && !e.target.closest(".menu")) { ui.menu = false; if (!b) return render(); }
  if (!b) return;
  actions[b.dataset.a](b);
  if (!QUIET.has(b.dataset.a)) render();
});
document.addEventListener("input", (e) => {
  lastActive = Date.now();
  const t = e.target;
  if (t.id === "note") { ui.report.note = t.value; const n = $("#rep-note"); n.hidden = !t.value.trim(); $("dd", n).textContent = t.value; return; }
  if (!t.dataset.f || !canEdit()) return;
  grow(t);
  const c = conflicts.get(K(ui.person, t.dataset.kra, t.dataset.f));
  if (c) { c.mine = t.value; rememberPending(); return; }
  edit(ui.person, t.dataset.kra, t.dataset.f, t.value, 900);
});
document.addEventListener("focusout", (e) => { if (e.target.dataset?.f && pending.size) { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 50); } });
document.addEventListener("compositionstart", () => (composing = true));
document.addEventListener("compositionend", () => { composing = false; setTimeout(drawIfWaiting); });
const isPress = (e) => (e.key === " " || e.key === "Enter") && e.target.closest?.("button");
document.addEventListener("keyup", (e) => { if (isPress(e)) setTimeout(() => { pressing = false; drawIfWaiting(); }, 60); });
document.addEventListener("keydown", (e) => {
  if (isPress(e)) pressing = true;
  lastActive = Date.now();
  if (e.key === "Escape" && !$("#dialog").open) { if (ui.report) { actions.close(); render(); } else if (ui.menu) { ui.menu = false; render(); focusFid("menu"); } }
  if (e.key === "Tab" && ui.report) { const f = [...document.querySelectorAll(".rep-bar button:not(:disabled), .rep-bar input")], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
});
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "login") return;
  e.preventDefault();
  const f = new FormData(e.target), btn = $(".btn.primary", e.target), err = $("#login-err");
  if (!f.get("group")) return void (err.textContent = "Choose your unit.");
  if (!f.get("password")) { err.textContent = "Key in the password."; return $("#pw").focus(); }
  btn.disabled = true; btn.textContent = "Signing in…"; err.textContent = "";
  try {
    await api("/api/login", { group: f.get("group"), password: f.get("password") });
    try { localStorage.setItem("okr-tracker-unit", f.get("group")); } catch { /* optional */ }
    ui.error = ""; await start();
  } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = "Sign in"; $("#pw").select(); }
});
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); else { lastActive = Date.now(); poll(); } });
addEventListener("online", () => { retryIn = 3000; pending.size ? flush() : poll(); });
addEventListener("beforeunload", (e) => { if (pending.size || conflicts.size) { flush(); e.preventDefault(); } });

async function start(unitId = "") {
  try {
    const data = await api(`/api/okr${unitId ? `?unit=${unitId}` : ""}`);
    unit = data.config; PEOPLE = unit.people; COMPS = unit.competencies;
    ui.management = data.management; ui.state = data.state;
    ui.user = ui.management ? null : savedName();
    const fromHash = PEOPLE.find((p) => "#" + p.id.toLowerCase() === location.hash);
    if (!PEOPLE.some((p) => p.id === ui.person)) ui.person = fromHash?.id || ui.user || PEOPLE[0].id;
    recallPending(); rememberPending(); ui.screen = "main"; setSync(pending.size ? "saving" : "saved"); render();
    if (pending.size) flush();
  } catch (e) { if (!signedOut(e)) { ui.screen = "error"; ui.error = e.message; render(); } }
  clearTimeout(pollTimer); pollTimer = setTimeout(poll, 5000);
}
start();
