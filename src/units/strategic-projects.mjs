// Strategic Projects. Source: OKR 2026 Strategic Projects, 22 Dec 2026 (OKR 2026 - Strategic Projects May 26.xlsx)
// Runs on the server only, so none of this can be read without the unit password.
// Keep each KRA key the same, because saved scores are filed under it.
export default {
  id: "strategic-projects", name: "Strategic Projects",
  division: "Strategic Projects · Supply Chain Department",
  source: "Strategic Projects OKR dashboard, with the SCD Retreat 2026 KR",
  catalogue: {
    budget: { obj: 1, title: "10% cost optimisation from the total approved department budget (RM0.39M, 2026)",
      kpi: "10% cost savings from budget utilisation",
      rubric: ["5.9% and below", "6.0–7.9% achieved", "8.0–10.0% achieved", "10.1–11.0% achieved", "11.1% and above"] },
    opexcapex: { obj: 1, title: "10% savings from approved OPEX & CAPEX budget via strategic sourcing & procurement optimisation",
      kpi: "10% cost savings from estimated cost / approved budget",
      rubric: ["Less than 2.0% cost savings", "2.01–4.49% cost savings", "4.50–5.99% cost savings", "6.00–7.50% cost savings", "More than 7.50% cost savings"] },
    commneg: { obj: 1, title: "1% savings from commercial negotiation",
      kpi: "1% cost avoidance from commercial negotiation",
      rubric: ["Less than 0.2% cost avoidance", "0.20–0.44% cost avoidance", "0.45–0.60% cost avoidance", "0.61–0.75% cost avoidance", "More than 0.75% cost avoidance"] },
    ispocCLQ: { obj: 1, title: "iSPOC Sedili — 100% tendering & award, Centralised Living Quarters (CLQ) by Q2 2026",
      kpi: "100% completion of tendering & award for CLQ",
      rubric: ["Below 50%", "Below 70% of key results achieved", "100% of key results achieved", "101–110% of key results achieved", "111% and above"] },
    ispocResidences: { obj: 1, title: "iSPOC Sedili — 100% tendering & award, JPG Sedili Residences Complex by Q3 2026",
      kpi: "100% completion of tendering & award for Sedili Residences",
      rubric: ["Below 50%", "Below 70% of key results achieved", "100% of key results achieved", "101–110% of key results achieved", "111% and above"] },
    ispoc2: { obj: 1, title: "iSPOC 2.0 — 100% consultant tendering & award in line with milestones by Q4 2026",
      kpi: "100% completion of tendering & award by Q4 2026",
      rubric: ["Below 15%", "16–30% of key results achieved", "31–44% of key results achieved", "45–59% of key results achieved", "60% and above"] },
    vendoreval: { obj: 2, title: "80% of Vendor Performance Evaluations score ≥70% (Very Good)",
      kpi: "Vendor evaluation score above 70%",
      rubric: ["Below 14.7%", "14.7–31.4% of key results achieved", "31.5–41% of key results achieved", "42–69% of key results achieved", "70% and above"] },
    sla: { obj: 2, title: "≥95% of tendering & procurement approvals completed within approved Supply Chain timeline (SLA)",
      kpi: "70% within timeline; LA/PO issued within 7 working days",
      rubric: ["Below 42%", "42–69% of key results achieved", "70% of key results achieved", "71–77% of key results achieved", "77% and above"] },
    cycletime: { obj: 2, title: "Reduce average tender cycle time by at least 5% versus 2025 baseline",
      kpi: "≥5% reduction vs 2025 baseline",
      rubric: ["2.9% and below", "3–3.9% of key results achieved", "4–5% of key results achieved", "5.01–5.50% of key results achieved", "5.55% and above"] },
    estimation: { obj: 2, title: "Establishment of Estimation & Guideline Rates",
      kpi: "100% complete the Budget Guideline by Q4 2026",
      rubric: ["Below 15%", "16–30% of key results achieved", "31–44% of key results achieved", "45–59% of key results achieved", "60% and above"] },
    engdoc: { obj: 2, title: "Establishment of Standard Engineering Tender Document (Hybrid Condition of Contract & Forms)",
      kpi: "100% publish the Standard Engineering Tender Template",
      rubric: ["Below 15%", "16–30% of key results achieved", "31–44% of key results achieved", "45–59% of key results achieved", "60% and above"] },
    datalake: { obj: 3, title: "Accuracy & integrity of SCD key business metrics integrated into JCorp Data Lake by Q2 2026",
      kpi: "Integrate key business metrics into JCorp Data Lake by Q2 2026",
      rubric: ["Below 15%", "16–30% of key results achieved", "31–44% of key results achieved", "45–59% of key results achieved", "60% and above"] },
    categorymgmt: { obj: 3, title: "100% Category Management & Spend Control Tower development phase by Q4 2026",
      kpi: "100% of development phase complete by Q4 2026",
      rubric: ["Below 15%", "16–30% of key results achieved", "31–44% of key results achieved", "45–59% of key results achieved", "60% and above"] },
    waste: { obj: 4, title: "Waste diverted from landfill by ≥3% at HQ, JPOC & JPAC Complex",
      kpi: "Participate in Program Sifar Sisa",
      rubric: ["Less than 20%", "21–44% achievement", "45–60% achievement", "61–75% achievement", "Exceeded — achieving ≥75%"] },
    community: { obj: 4, title: "16 hrs community service by 80% of employees (HQ, JPOC, JPAC); 18 hrs for full marks",
      kpi: "Minimum 16 hours of community service",
      rubric: ["Below 10 hours", "10–15 hours", "16 hours", "17–18 hours", "Above 18 hours"] },
    bumiPart: { obj: 4, title: "+2% YoY Bumiputera vendor participation vs 2025 baseline",
      kpi: "+2% participation vs 2025 baseline",
      rubric: ["0.5% and below", "0.51–2.00% of key results achieved", "2.01% of key results achieved", "5.01–5.50% of key results achieved", "5.55% and above"] },
    bumiSpend: { obj: 4, title: "+2% YoY Bumiputera spend growth vs 2025 baseline",
      kpi: "+2% spend growth vs 2025 baseline",
      rubric: ["0.5% and below", "0.51–2.00% of key results achieved", "2.01% of key results achieved", "5.01–5.50% of key results achieved", "5.55% and above"] },
    training: { obj: 5, title: "Minimum 24 hrs general future-ready training per employee by Q4 2026",
      kpi: "24 hours of general future-ready training completed",
      rubric: ["<14 hrs", "14–18 hrs", "19–24 hrs", "25–26 hrs", ">26 hrs"] },
    digital: { obj: 5, title: "Minimum 16 hrs specialised digital upskilling per employee by Q4 2026",
      kpi: "16 hours of specialised digital upskilling completed",
      rubric: ["<10 hrs", "10–12 hrs", "13–16 hrs", "17–18 hrs", ">18 hrs"] },
    retreat: { obj: 5, title: "Ensure at least 80% participation of SCD employees in the SCD Retreat 2026",
      kpi: "At least 80% of SCD employees participate in the SCD Retreat 2026",
      rubric: ["Less than 59% participated", "60%–79% participated", "80%–89% participated", "90%–99% participated", "100% participated"] },
  },
  // kras: [KRA key, weight]. Weights add up to 100 for each person.
  people: [
    { id: "FAIZAH", name: "Faizah", fullName: "Noor Faizah Mohammed Rusly", position: "Deputy Manager · Strategic Projects",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 3], ["ispocCLQ", 5], ["ispocResidences", 5], ["ispoc2", 5], ["vendoreval", 3], ["sla", 20], ["cycletime", 5], ["estimation", 5], ["engdoc", 5], ["datalake", 2], ["categorymgmt", 3], ["waste", 5], ["community", 5], ["bumiPart", 2], ["bumiSpend", 2], ["training", 5], ["digital", 5], ["retreat", 5]] },
    { id: "FARIS", name: "Faris", fullName: "Mohd Faris Badrulhisam", position: "Executive · Strategic Projects",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 3], ["ispocCLQ", 5], ["ispoc2", 5], ["vendoreval", 3], ["sla", 30], ["cycletime", 5], ["estimation", 2], ["engdoc", 3], ["datalake", 2], ["categorymgmt", 3], ["waste", 5], ["community", 5], ["bumiPart", 2], ["bumiSpend", 2], ["training", 5], ["digital", 5], ["retreat", 5]] },
    { id: "FAZLIN", name: "Fazlin", fullName: "Nur Fazlin Tajudin", position: "Executive · Strategic Projects",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 3], ["ispoc2", 5], ["vendoreval", 3], ["sla", 35], ["cycletime", 5], ["estimation", 5], ["datalake", 2], ["categorymgmt", 3], ["waste", 5], ["community", 5], ["bumiPart", 2], ["bumiSpend", 2], ["training", 5], ["digital", 5], ["retreat", 5]] },
  ],
  // Starting scores from the earlier tracker (22 Dec 2026). Used only until the first change is saved.
  seed: {
    "FAIZAH": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00. The balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "12.58% (RM10.18M), Strategic Projects",
        "remarks": "Cost saving vs approved budget. Source: SCD Overview Dashboard 2026 (Strategic Projects), last updated 22.12.2026. Total award value RM57.17M"
      },
      "commneg": {
        "score": 5,
        "result": "4.38% (RM2.62M), Strategic Projects",
        "remarks": "Cost avoidance vs initial submission. Source: SCD Overview Dashboard 2026 (Strategic Projects), last updated 22.12.2026"
      },
      "ispocCLQ": {
        "score": 5,
        "result": "116% achieved",
        "remarks": "TSC on 8/6/26, 22 days ahead of timeline"
      },
      "ispocResidences": {
        "score": 2,
        "result": "94.1% timeline achievement, 4 of 4 consultants awarded",
        "remarks": "Architect (54/2026) awarded 20.08.26, within Q3. QS, M&E and C&S awarded 16.10.26, 16 days after the Q3 deadline. Planned 188 days (SRF complete 26.03.26 to 30.09.26)."
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026), Utility Mapping - Awarded (May 2026), EIA&S - Awarded, QS - Review Process",
        "remarks": "3/4 were awarded in Q4 (75%)"
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved VPE score above 70% (Very Good)",
        "remarks": ""
      },
      "sla": {
        "score": 5,
        "result": "91% tender efficiency, Strategic Projects",
        "remarks": "41 tenders within cycle time (91%). Source: SCD Value Management Dashboard 2026, last updated 22.12.2026"
      },
      "cycletime": {
        "score": 4,
        "result": "76% efficiency (average 66 days)",
        "remarks": ""
      },
      "estimation": {
        "score": 2,
        "result": "Still drafting",
        "remarks": ""
      },
      "engdoc": {
        "score": 4,
        "result": "Average 55%",
        "remarks": "1. COC: draft based on IEM, adding information from PAM, JKR and FIDIC  2. Tender template: in progress"
      },
      "datalake": {
        "score": 1,
        "result": "",
        "remarks": "To confirm with HR/JCorp"
      },
      "categorymgmt": {
        "score": 5,
        "result": "Overall project progress 99%",
        "remarks": "Go-live on 26 Jun 2026"
      },
      "waste": {
        "score": 2,
        "result": "",
        "remarks": "SCD initiative with waste management dustbins"
      },
      "community": {
        "score": 5,
        "result": "33 hours",
        "remarks": "Includes: 1. Supply Chain CSR “Bersihkan Pantai” at Pantai Tg Balau (3 hrs)  2. 1MRFF Mangrove Tree Planting @ Pulau Tanjung Surat (5 hrs)"
      },
      "bumiPart": {
        "score": 5,
        "result": "+3.7% Bumiputera vendor participation vs 2025 baseline",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "+7.3% Bumiputera spend growth vs 2025 baseline",
        "remarks": ""
      },
      "training": {
        "score": 5,
        "result": "33 hours",
        "remarks": "15–17/4/26 SCD Retreat (8h) · 18–20/5/26 UAT SCT & CatMan (24h) · 18/6/26 The Insight Table Podcast Series 4 (1h)"
      },
      "digital": {
        "score": 5,
        "result": "35 hours",
        "remarks": "Includes Claude (16 hours)"
      }
    },
    "FARIS": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00. The balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 4,
        "result": "6.96% (RM1,397,776), 16 tenders awarded",
        "remarks": "Approved budget RM20,090,749 vs award value RM18,692,973 (Tender Masterfile 2026). 278/2026 awarded RM180,042 above budget"
      },
      "commneg": {
        "score": 5,
        "result": "5.38% (RM1,062,230), 16 tenders awarded",
        "remarks": "Initial submission RM19,755,203 vs award value RM18,692,973. Awards above initial submission: 07/2026, 163/2026, 183/2026, 271/2026"
      },
      "ispocCLQ": {
        "score": 5,
        "result": "116% achieved",
        "remarks": "TSC on 8/6/26, 22 days ahead of timeline"
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026), Utility Mapping - Awarded (May 2026), EIA&S - Awarded, QS - Review Process",
        "remarks": "3/4 were awarded in Q4 (75%)"
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved VPE score above 70% (Very Good)",
        "remarks": ""
      },
      "sla": {
        "score": 5,
        "result": "93.8%, 15 of 16 tenders within SCD timeline",
        "remarks": "59/2026 exceeded timeline (71 days). Based on Tender Masterfile 2026 efficiency status"
      },
      "cycletime": {
        "score": 1,
        "result": "1.8%",
        "remarks": ""
      },
      "estimation": {
        "score": 2,
        "result": "Still drafting",
        "remarks": ""
      },
      "engdoc": {
        "score": 4,
        "result": "Still drafting 55%",
        "remarks": "1. COC: draft based on IEM, adding information from PAM, JKR and FIDIC (70%)  2. Tender template: in progress (40%)"
      },
      "datalake": {
        "score": 1,
        "result": "",
        "remarks": "To confirm with HR/JCorp"
      },
      "categorymgmt": {
        "score": 5,
        "result": "Overall project progress 99%",
        "remarks": "Go-live on 26 Jun 2026"
      },
      "waste": {
        "score": 2,
        "result": "",
        "remarks": "SCD initiative with waste management dustbins"
      },
      "community": {
        "score": 2,
        "result": "10 hours",
        "remarks": "Bersihkan Pantai, Pantai Tg Balau (3h) · River of Hope Ikan Bandaraya Hunt, Sg Skudai (4h) · Assist in SP SCD Planning (3h)"
      },
      "bumiPart": {
        "score": 5,
        "result": "+3.7% Bumiputera vendor participation vs 2025 baseline",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "+7.3% Bumiputera spend growth vs 2025 baseline",
        "remarks": ""
      },
      "training": {
        "score": 5,
        "result": "32 hours",
        "remarks": "15–17/4/26 SCD Retreat (8h) · 18–20/5/26 UAT SCT & CatMan (24h)"
      }
    },
    "FAZLIN": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00. The balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "7.99% (RM809,567), 17 tenders awarded",
        "remarks": "Approved budget RM10,134,358 vs award value RM9,324,791 (Tender Masterfile 2026). Excludes 123/2026 (revenue tender)"
      },
      "commneg": {
        "score": 5,
        "result": "1.77% (RM168,220), 17 tenders awarded",
        "remarks": "Initial submission RM9,493,011 vs award value RM9,324,791. 95/2026 awarded RM279,484 above initial submission"
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026), Utility Mapping - Awarded (May 2026), EIA&S - Awarded, QS - Review Process",
        "remarks": "3/4 were awarded in Q4 (75%)"
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved VPE score above 70% (Very Good)",
        "remarks": ""
      },
      "sla": {
        "score": 5,
        "result": "94.1%, 16 of 17 tenders within SCD timeline",
        "remarks": "14/2026 exceeded timeline (70 days). 208, 231, 249 and 276/2026 assessed on lead time (masterfile efficiency blank)"
      },
      "cycletime": {
        "score": 1,
        "result": "-14.77%",
        "remarks": ""
      },
      "estimation": {
        "score": 2,
        "result": "Still drafting",
        "remarks": ""
      },
      "datalake": {
        "score": 1,
        "result": "",
        "remarks": "To confirm with HR/JCorp"
      },
      "categorymgmt": {
        "score": 5,
        "result": "Overall project progress 99%",
        "remarks": "Go-live on 26 Jun 2026"
      },
      "waste": {
        "score": 2,
        "result": "",
        "remarks": "SCD initiative with waste management dustbins"
      },
      "community": {
        "score": 1,
        "result": "9 hours",
        "remarks": "River of Hope Ikan Bandaraya Hunt, Sg Skudai (4h)"
      },
      "bumiPart": {
        "score": 5,
        "result": "+3.7% Bumiputera vendor participation vs 2025 baseline",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "+7.3% Bumiputera spend growth vs 2025 baseline",
        "remarks": ""
      },
      "training": {
        "score": 5,
        "result": "31 hours",
        "remarks": "JPG Ariba Training sessions · The Insight Table Podcast Series 4: Live Streaming · UAT SCT and CatMan"
      }
    }
  },
};
