// OKR 2026 catalogue. Source: Core Supply Rev3 - 2026.xlsx (via the original OKR Tracker),
// with the last KRA replaced by the SCD Retreat 2026 KR.
// Single source of truth: used by both the page and the server. To change a KRA,
// weight or scoring band, edit it here once and publish again.
// Keep each KRA key (e.g. "slaA") the same, because saved scores are filed under it.

export const YEAR = 2026;
export const COMPANY = "Johor Plantations Group Berhad";
export const DIVISION = "Core Supply · Supply Chain Department";
export const MAX_SCORE = 5;
export const LEVELS = ["Below Expectation","Developing","Meets Target","Exceeds","Outstanding"];

export const OBJECTIVES = [
  {"id":1,"code":"O1","name":"Drive exponential and resilient growth","short":"Resilient Growth"},
  {"id":2,"code":"O2","name":"Create long-term value via stakeholder centricity","short":"Stakeholder Value"},
  {"id":3,"code":"O3","name":"Innovate and transform using AI and digital","short":"AI & Digital"},
  {"id":4,"code":"O4","name":"Create sustainable impact to environment and community","short":"Sustainability"},
  {"id":5,"code":"O5","name":"Maximise excellence through high-performance culture","short":"High-Performance"},
];

export const CATALOGUE = {
  budget: {
    obj: 1,
    title: "10% cost optimisation from approved department budget (RM0.39M, 2026)",
    kpi: "10% cost savings from the approved department budget",
    tactic: "Close monitoring of budget utilisation — particularly training, travelling, hotel & refreshment.",
    rubric: ["5.9% and below","6.0–7.9% achieved","8.0–10.0% achieved","10.1–11.0% achieved","11.1% and above"],
  },
  opexcapex: {
    obj: 1,
    title: "10% savings from approved OPEX & CAPEX via strategic sourcing",
    kpi: "10% savings from OPEX & CAPEX through sourcing",
    tactic: "Negotiate better prices/terms with approved vendors; benchmark quotes vs market rates; strategic sourcing to leverage competitive bids.",
    rubric: ["Less than 2%","2.1–4.4% achievement","4.5–6.0% achievement","6.1–7.5% achievement","7.5% and above"],
  },
  ispocsedili: {
    obj: 1,
    title: "iSPOC Sedili — 100% tendering & award, JPG Sedili Residences (CLQ Q2, Residences Q3 2026)",
    kpi: "100% completion per project timeline",
    tactic: "Comprehensive project management of resource, scheduling & milestones; regular audits & performance reviews; cost-management framework with corrective actions.",
    rubric: ["Less than 20% progress","21–44% achievement","45–60% achievement","61–75% achievement","Exceeded — achieving ≥75%"],
  },
  ispoc2: {
    obj: 1,
    title: "iSPOC 2.0 — 100% consultant tendering & award by Q4 2026",
    kpi: "100% completion in line with milestones by Q4 2026",
    tactic: "Consultant identification & selection; procurement & vendor-management strategy; align supply-chain processes with iSPOC 2.0 milestones.",
    rubric: ["<15% progress","16–30% progress","31–44% progress","45–59% progress","≥60% — applied effectively"],
  },
  commneg: {
    obj: 1,
    title: "3% cost reduction via commercial negotiation",
    kpi: "3% reduction from initial submission",
    tactic: "Commercial negotiation referencing historical data; strategic initiatives to maximise cost reduction (e.g. auction).",
    rubric: ["59% and below","60–79% achieved","80–100% achieved","101–110% achieved","111% and above"],
  },
  fertilizer: {
    obj: 1,
    title: "10% saving from OPEX for fertilizer category (2027 budget)",
    kpi: "10% savings on fertilizer OPEX",
    tactic: "Market intelligence; timely execution of the tendering process.",
    rubric: ["Less than 20%","21–44% achievement","45–60% achievement","61–75% achievement","Exceeded — achieving ≥75%"],
  },
  vendoreval: {
    obj: 2,
    title: "80% of Vendor Performance Evaluations score ≥70% (Very Good)",
    kpi: "80% of vendors achieve a score of ≥70%",
    tactic: "Clearly define & communicate performance expectations; provide regular feedback to help vendors maintain or improve scores.",
    rubric: ["<16% achieve 70%","17–35% achieve 70%","36–48% achieve 70%","49–60% achieve 70%","Exceeded — ≥61%"],
  },
  slaA: {
    obj: 2,
    title: "≥95% tendering & approvals within SLA — Below RM1M (< 45 days)",
    kpi: "Procurement value < RM1 Mil — within 45 days",
    tactic: "Publish supply-chain timeline dashboard; escalation protocol for SLA delays; mandatory completeness checklist; post-tender review for overruns.",
    rubric: ["56% and below","57–75% achieved","76–95% achieved","96–97% achieved","98% and above"],
  },
  slaB: {
    obj: 2,
    title: "≥95% tendering & approvals within SLA — RM1–5M (< 60 days)",
    kpi: "Procurement value RM1–5 Mil — within 60 days",
    tactic: "Publish supply-chain timeline dashboard; escalation protocol for SLA delays; mandatory completeness checklist; post-tender review for overruns.",
    rubric: ["56% and below","57–75% achieved","76–95% achieved","96–97% achieved","98% and above"],
  },
  slaC: {
    obj: 2,
    title: "≥95% tendering & approvals within SLA — Above RM5M (< 90 days)",
    kpi: "Procurement value > RM5 Mil — within 90 days",
    tactic: "Publish supply-chain timeline dashboard; escalation protocol for SLA delays; mandatory completeness checklist; post-tender review for overruns.",
    rubric: ["56% and below","57–75% achieved","76–95% achieved","96–97% achieved","98% and above"],
  },
  ffb: {
    obj: 2,
    title: "100% completion of FFB Transport tendering in 2026",
    kpi: "100% completion of the tendering process",
    tactic: "Timely execution of the tendering process; constant engagement with plantation operations for requirement finalisation.",
    rubric: ["59% and below","60–79% achieved","80–100% achieved","101–110% achieved","111% and above"],
  },
  datalake: {
    obj: 3,
    title: "SCD key business metrics integrated into JCorp Data Lake by Q2 2026",
    kpi: "Utilise Ariba (Sourcing Module) to enhance data integrity by category",
    tactic: "Integrate critical systems (key business metrics) into JCorp DataLake by Q2 2026.",
    rubric: ["19% and below","20–29%","30–39%","40–49%","50% and above"],
  },
  categorymgmt: {
    obj: 3,
    title: "100% Category Management & Spend Control Tower development by Q4 2026",
    kpi: "100% of development phase complete by Q4 2026",
    tactic: "Enhance visibility & control — Category Management framework and a Spend Control Tower.",
    rubric: ["<15% progress","16–30% progress","31–44% progress","45–59% progress","≥60% — applied effectively"],
  },
  waste: {
    obj: 4,
    title: "Waste diverted from landfill by ≥3% at HQ, JPOC & JPAC Complex",
    kpi: "Participate in sustainability programmes (e.g. Program Sifar Sisa)",
    tactic: "Participate in programmes held by Sustainability such as Program Sifar Sisa.",
    rubric: ["No participation","—","1 participation","2 participations","3 participations"],
  },
  community: {
    obj: 4,
    title: "16 hrs community service by 80% of employees (HQ, JPOC, JPAC); 18 hrs for full marks",
    kpi: "16 hours of community service achieved per employee",
    tactic: "Participate in community-service programmes — internal (Sustainability Dept, Human Capital, KSRT) and external.",
    rubric: ["Below 10 hours","10–15 hours","16 hours","17 hours","Above 18 hours"],
  },
  bumiPart: {
    obj: 4,
    title: "+2% YoY Bumiputera vendor participation vs 2025 baseline",
    kpi: "+2% participation vs 2025 baseline",
    tactic: "Onboard Bumiputera vendors in ≥1 new high-impact category; set & track category-level targets; technical briefing & compliance workshops; annual risk assessment.",
    rubric: ["Less than 0.42%","0.42–0.88% achievement","0.89–1.20% achievement","1.21–1.50% achievement","Exceeded — ≥1.51%"],
  },
  bumiSpend: {
    obj: 4,
    title: "+2% YoY Bumiputera spend growth vs 2025 baseline",
    kpi: "+2% spend growth vs 2025 baseline",
    tactic: "Onboard Bumiputera vendors in ≥1 new high-impact category; set & track category-level spend targets; technical briefing & compliance workshops; annual risk assessment.",
    rubric: ["Less than 0.42%","0.42–0.88% achievement","0.89–1.20% achievement","1.21–1.50% achievement","Exceeded — ≥1.51%"],
  },
  training: {
    obj: 5,
    title: "Min 24 hrs general future-ready training per employee by Q4 2026",
    kpi: "24 hours of general future-ready training completed",
    tactic: "Complete ≥24 hrs of training identified by Division & Human Capital (conferences, training, webinars).",
    rubric: ["<14 hrs","14–18 hrs","19–24 hrs","25–26 hrs",">26 hrs"],
  },
  digital: {
    obj: 5,
    title: "Min 16 hrs digital upskilling per employee by Q4 2026",
    kpi: "16 hours of specialised digital upskilling completed",
    tactic: "Complete ≥16 hrs of specialised digital upskilling (data analytics, generative AI).",
    rubric: ["<10 hrs","10–12 hrs","13–16 hrs","17–18 hrs",">18 hrs"],
  },
  // Replaces the Employee Satisfaction Survey KRA. HR advised there is no survey in 2026.
  retreat: {
    obj: 5,
    title: "Ensure at least 80% participation of SCD employees in the SCD Retreat 2026",
    kpi: "At least 80% of SCD employees participate in the SCD Retreat 2026",
    tactic: "",
    rubric: ["Less than 59% participated","60%–79% participated","80%–89% participated","90%–99% participated","100% participated"],
  },
};

// [KRA key, weight]. Weights add up to 100 for each person.
export const PEOPLE = [
  {
    id: "ILMAN", name: "Ilman", initials: "IL", position: "Lead · Core Supply",
    kras: [["budget",5],["opexcapex",5],["ispocsedili",5],["ispoc2",5],["commneg",5],["fertilizer",5],["vendoreval",5],["slaA",5],["slaB",5],["slaC",5],["ffb",5],["datalake",5],["categorymgmt",5],["waste",5],["community",5],["bumiPart",5],["bumiSpend",5],["training",5],["digital",5],["retreat",5]],
  },
  {
    id: "LIQWAN", name: "Liqwan", initials: "LQ", position: "Executive · Core Supply",
    kras: [["budget",5],["opexcapex",5],["ispocsedili",5],["ispoc2",5],["commneg",5],["vendoreval",5],["slaA",10],["slaB",5],["slaC",5],["ffb",5],["datalake",5],["categorymgmt",5],["waste",5],["community",5],["bumiPart",5],["bumiSpend",5],["training",5],["digital",5],["retreat",5]],
  },
  {
    id: "ROHA", name: "Roha", initials: "RH", position: "Executive · Core Supply",
    kras: [["budget",5],["opexcapex",5],["ispocsedili",5],["ispoc2",5],["commneg",5],["fertilizer",5],["vendoreval",5],["slaA",10],["slaB",5],["slaC",5],["datalake",5],["categorymgmt",5],["waste",5],["community",5],["bumiPart",5],["bumiSpend",5],["training",5],["digital",5],["retreat",5]],
  },
];

export function krasOf(personId) {
  const p = PEOPLE.find((x) => x.id === personId);
  return p ? p.kras.map(([key, weight], i) => ({ no: i + 1, key, weight, ...CATALOGUE[key] })) : [];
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
