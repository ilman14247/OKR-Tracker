// Operational Support. Source: OKR Tracker - Operational Support (OKR_Nazneen.xlsx)
// Runs on the server only, so none of this can be read without the unit password.
// Keep each KRA key the same, because saved scores are filed under it.
export default {
  id: "operational-support", name: "Operational Support",
  division: "Operational Support · Supply Chain Department",
  source: "Operational Support OKR tracker, with the HR scoring bands for the SCD Retreat",
  catalogue: {
    budget: { obj: 1, title: "10% cost optimisation from the total approved department budget (RM0.39 mil, 2026)",
      kpi: "10% cost optimisation from the approved department budget",
      rubric: ["5.9% and below", "6.0–7.9% achieved", "8.0–10.0% achieved", "10.1–11.0% achieved", "11.1% and above"] },
    opexcapex: { obj: 1, title: "10% savings from approved OPEX and CAPEX budget via strategic sourcing and procurement optimisation",
      kpi: "10% savings from OPEX & CAPEX from sourcing",
      rubric: ["Less than 2%", "2.1–4.4% achievement", "4.5–6.0% achievement", "6.1–7.5% achievement", "7.5% and above"] },
    commneg: { obj: 1, title: "Commercial negotiation on services — 2% cost reduction on final scope of work",
      kpi: "2% savings",
      rubric: ["Less than 2%", "2.1–4.4% achievement", "4.5–6.0% achievement", "6.1–7.5% achievement", "7.5% and above"] },
    ispocsedili: { obj: 1, title: "iSPOC Sedili — 100% completion of tendering and award for the JPG Sedili Residences",
      kpi: "Temporary centralised living quarters by Q2 2026; permanent residences by Q3 2026",
      rubric: ["Less than 20% progress", "21–44% achievement", "45–60% achievement", "61–75% achievement", "Exceeded — achieving ≥75%"] },
    ispoc2: { obj: 1, title: "iSPOC 2.0 — 100% completion of project consultant tendering and award by Q4 2026",
      kpi: "100% completion in line with approved project milestones by Q4 2026",
      rubric: ["<15% progress", "16–30% — insights not yet actionable", "31–44% — partial insights, limited application", "45–59% — key insights, clear impact", "≥60% — applied effectively"] },
    vendoreval: { obj: 2, title: "80% of Vendor Performance Evaluation results achieve a score of 70% (Very Good)",
      kpi: "Supplier selection based on TP and RFQ, 100% reviewed; existing vendors selected with rating of 70% and above",
      rubric: ["<16% achieve a score of 70%", "17–35% achieve a score of 70%", "36–48% achieve a score of 70%", "49–60% achieve a score of 70%", "Exceeded — ≥61%"] },
    slaA: { obj: 2, title: "≥95% of tendering & approvals completed within SLA, and average tender cycle time cut by ≥5% vs 2025 — Below RM1 mil",
      kpi: "Less than RM1 mil — below 60 days",
      rubric: ["56% and below", "57–75% achieved", "76–95% achieved", "96–97% achieved", "98% and above"] },
    slaB: { obj: 2, title: "≥95% of tendering & approvals completed within SLA, and average tender cycle time cut by ≥5% vs 2025 — Above RM1 mil",
      kpi: "Above RM1 mil — below 90 days",
      rubric: ["56% and below", "57–75% achieved", "76–95% achieved", "96–97% achieved", "98% and above"] },
    engagement: { obj: 2, title: "Participate in supplier engagement programme for stakeholder networking",
      kpi: "100% attendance at the programme",
      rubric: ["59% and below", "60–79% achieved", "80–100% achieved", "101–110% achieved", "111% and above"] },
    datalake: { obj: 3, title: "Accuracy and integrity of SCD key business metrics integrated into the JCorp Data Lake by Q2 2026",
      kpi: "Key business metrics integrated into JCorp Data Lake by Q2 2026",
      rubric: ["<15% progress", "16–30% — insights not yet actionable", "31–44% — partial insights, limited application", "45–59% — key insights, clear impact", "≥60% — applied effectively"] },
    innovation: { obj: 3, title: "Develop innovative work methods for simplification and standardisation",
      kpi: "Innovative work method / simplification and standardisation",
      rubric: ["<0", "<1", "<2", "<3", "<4"] },
    categorymgmt: { obj: 3, title: "100% completion of Category Management and Spend Control Tower development phase by Q4 2026",
      kpi: "100% of development phase completed by Q4 2026",
      rubric: ["<15% progress", "16–30% — insights not yet actionable", "31–44% — partial insights, limited application", "45–59% — key insights, clear impact", "≥60% — applied effectively"] },
    waste: { obj: 4, title: "Waste diverted from landfill by at least 3% at HQ, JPOC and JPAC Complex",
      kpi: "Participate in minimum 2 programmes",
      rubric: ["Less than 20%", "21–44% achievement", "45–60% achievement", "61–75% achievement", "Exceeded — achieving ≥75%"] },
    community: { obj: 4, title: "16 hours of community service completed by 80% of employees at HQ, JPOC and JPAC Complex (18 hours for full marks)",
      kpi: "16 hours of community service per employee, and be part of the committee for the department CSR programme",
      rubric: ["Below 10 hours", "10–15 hours", "16 hours", "17 hours", "Above 18 hours"] },
    bumiPart: { obj: 4, title: "+2% YoY Bumiputera vendor participation vs 2025 baseline",
      kpi: "+2% participation vs 2025 baseline",
      rubric: ["Less than 0.42%", "0.42–0.88% achievement", "0.89–1.20% achievement", "1.21–1.50% achievement", "Exceeded — ≥1.51%"] },
    bumiSpend: { obj: 4, title: "+2% YoY Bumiputera spend growth vs 2025 baseline",
      kpi: "+2% spend growth vs 2025 baseline",
      rubric: ["Less than 0.42%", "0.42–0.88% achievement", "0.89–1.20% achievement", "1.21–1.50% achievement", "Exceeded — ≥1.51%"] },
    training: { obj: 5, title: "Minimum 24 hours of training on general future-ready skills and competencies by Q4 2026",
      kpi: "24 hours",
      rubric: ["<14 hrs", "14–18 hrs", "19–24 hrs", "25–26 hrs", ">26 hrs"] },
    softskill: { obj: 5, title: "Minimum 16 hours of training specifically on soft skills by Q4 2026",
      kpi: "16 hours",
      rubric: ["<10 hrs", "10–12 hrs", "13–16 hrs", "17–18 hrs", ">18 hrs"] },
    retreat: { obj: 5, title: "At least 80% participation of SCD employees in the SCD Retreat 2026",
      kpi: "80% participation",
      rubric: ["Less than 59% participated", "60%–79% participated", "80%–89% participated", "90%–99% participated", "100% participated"] },
  },
  // kras: [KRA key, weight]. Weights add up to 100 for each person.
  people: [
    { id: "KHALIL", name: "Khalil", fullName: "Khalil", position: "Lead · Operational Support",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 5], ["ispocsedili", 5], ["ispoc2", 5], ["vendoreval", 5], ["slaA", 5], ["slaB", 5], ["engagement", 5], ["datalake", 5], ["innovation", 10], ["categorymgmt", 5], ["waste", 5], ["community", 5], ["bumiPart", 5], ["bumiSpend", 5], ["training", 5], ["softskill", 5], ["retreat", 5]] },
    { id: "NAZNEEN", name: "Nazneen", fullName: "Nazneen", position: "Team Member · Operational Support",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 5], ["ispocsedili", 5], ["ispoc2", 5], ["vendoreval", 5], ["slaA", 5], ["slaB", 5], ["engagement", 5], ["datalake", 5], ["innovation", 10], ["categorymgmt", 5], ["waste", 5], ["community", 5], ["bumiPart", 5], ["bumiSpend", 5], ["training", 5], ["softskill", 5], ["retreat", 5]] },
    { id: "NORAZNI", name: "Norazni", fullName: "Norazni", position: "Team Member · Operational Support",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 5], ["ispocsedili", 5], ["ispoc2", 5], ["vendoreval", 5], ["slaA", 5], ["slaB", 5], ["engagement", 5], ["datalake", 5], ["innovation", 10], ["categorymgmt", 5], ["waste", 5], ["community", 5], ["bumiPart", 5], ["bumiSpend", 5], ["training", 5], ["softskill", 5], ["retreat", 5]] },
    { id: "KAMARUDIN", name: "Kamarudin", fullName: "Kamarudin", position: "Team Member · Operational Support",
      kras: [["budget", 5], ["opexcapex", 5], ["commneg", 5], ["ispocsedili", 5], ["ispoc2", 5], ["vendoreval", 5], ["slaA", 5], ["slaB", 5], ["engagement", 5], ["datalake", 5], ["innovation", 10], ["categorymgmt", 5], ["waste", 5], ["community", 5], ["bumiPart", 5], ["bumiSpend", 5], ["training", 5], ["softskill", 5], ["retreat", 5]] },
  ],
  // Starting scores from the earlier tracker (22 Dec 2026). Used only until the first change is saved.
  seed: {
    "KHALIL": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00.\nThe balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "31.28% cost saving (RM6.44M) for overall Operational Support.",
        "remarks": ""
      },
      "commneg": {
        "score": 5,
        "result": "10.46% cost reduction (RM3.76M) for overall Operational Support.",
        "remarks": ""
      },
      "ispocsedili": {
        "score": 4,
        "result": "CLQ - Awarded\nResidences - Awarded (October 2026)",
        "remarks": ""
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026)\nUtility Mapping - Awarded (May 2026)\nEIA&S - Awarded\nQS - Review Process",
        "remarks": ""
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved Very Good and above, based on the department dashboard.",
        "remarks": ""
      },
      "slaA": {
        "score": 5,
        "result": "110/112 (98.2%) - achieved within 60 days, for overall Operational Support.",
        "remarks": ""
      },
      "slaB": {
        "score": 5,
        "result": "7/7 (100%) - achieved within 90 days, for overall Operational Support.",
        "remarks": ""
      },
      "engagement": {
        "score": 5,
        "result": "Supplier engagement done via site visits, online meetings and physical meetings",
        "remarks": "1. Supplier plant visit & onsite job visit: Zhe Ming Engineering Workshop, Zhe Ming Scrap Yard (Kluang), East Pooja Scrap Yard (Pasir Gudang).\n2. Online meetings with user and vendor: clarification & kick-off.\n3. Physical meetings with user and vendor: 3-MCPD (all bidders), BJ Vel, Intekma, MUDA Consult, SKF Malaysia, vVolve, JLG Metro, Camy Tailor, Maxis, Rentwork, Deloitte."
      },
      "datalake": {
        "score": 5,
        "result": "67% of tenders (88/132) sourced via Ariba, for overall Operational Support.",
        "remarks": ""
      },
      "innovation": {
        "score": 5,
        "result": "6 work methods",
        "remarks": "1. Scrap tender: simplified and standardised the method by locking the pricing for a period of time instead of based on tonnage input. This promotes consistent treatment, clearer decision-making and better procurement governance.\n2. Changed to a standardised Award Approval report template, starting from mid-year 2026.\n3. Using Claude as a digital platform for Award Approval and TSC slides, to expedite the process and standardise across all tenders.\n4. Using Copilot in the Microsoft environment for day-to-day operations (summarise emails, simplify and prioritise work schedule).\n5. Using ARIBA for invitation of RFQ and RFP.\n6. Strengthened procurement monitoring through regular tender progress updates, improving process visibility, coordination, documentation consistency and overall operational efficiency."
      },
      "categorymgmt": {
        "score": 5,
        "result": "UAT & training\nLive - June 2026\nHypercare - December 2026",
        "remarks": ""
      },
      "waste": {
        "score": 5,
        "result": "1. Program Sifar Sisa - March 2026\n2. Kitar Recycle Point - 236.53",
        "remarks": ""
      },
      "community": {
        "score": 5,
        "result": "Completed: 33 hours",
        "remarks": ""
      },
      "bumiPart": {
        "score": 1,
        "result": "76 of 248 (30.65%) in 2026 (department dashboard) compared with 103 of 277 (37.18%) in 2025, a decrease of 6.53 percentage points (-6.53%)",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "RM213.71M of RM479.09M (44.61%) in 2026 (department dashboard) compared with RM94.11M of RM302.89M (31.07%) in 2025, an increase of 13.54 percentage points (+13.54%)",
        "remarks": ""
      },
      "training": {
        "score": 5,
        "result": "Total: 54 hours",
        "remarks": ""
      },
      "softskill": {
        "score": 5,
        "result": "Total: 28 hours",
        "remarks": ""
      },
      "retreat": {
        "score": 5,
        "result": "100% attended SCD Retreat 2026 (Operational Support team, 4/4)",
        "remarks": ""
      }
    },
    "NAZNEEN": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00.\nThe balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "31.62% cost saving (RM1.58M).",
        "remarks": ""
      },
      "commneg": {
        "score": 5,
        "result": "9.21% cost reduction (RM509.02K).",
        "remarks": ""
      },
      "ispocsedili": {
        "score": 4,
        "result": "CLQ - Awarded\nResidences - Awarded (October 2026)",
        "remarks": ""
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026)\nUtility Mapping - Awarded (May 2026)\nEIA&S - Awarded\nQS - Review Process",
        "remarks": ""
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved Very Good and above, based on the department dashboard.",
        "remarks": "All tender review by TP & RFQ/RFP"
      },
      "slaA": {
        "score": 4,
        "result": "39/40 - achieved less than 60 days",
        "remarks": ""
      },
      "slaB": {
        "score": 5,
        "result": "3/3 - achieved less than 90 days",
        "remarks": ""
      },
      "engagement": {
        "score": 5,
        "result": "Supplier engagement done via site visits, online meetings and physical meetings",
        "remarks": "1. Supplier plant visit & onsite job visit: Zhe Ming Engineering Workshop, Zhe Ming Scrap Yard (Kluang), East Pooja Scrap Yard (Pasir Gudang).\n2. Online meetings with user and vendor: clarification & kick-off.\n3. Physical meetings with user and vendor: 3-MCPD (all bidders), BJ Vel, Intekma, MUDA Consult, SKF Malaysia, vVolve, JLG Metro, Camy Tailor, Maxis, Rentwork, Deloitte.\n4. Site visit: Kulim Nursery & Mill."
      },
      "datalake": {
        "score": 5,
        "result": "67% of tenders (88/132) sourced via Ariba, for overall Operational Support.",
        "remarks": ""
      },
      "innovation": {
        "score": 5,
        "result": "6 work methods",
        "remarks": "1. Scrap tender: simplified and standardised the method by locking the pricing for a period of time instead of based on tonnage input. This promotes consistent treatment, clearer decision-making and better procurement governance.\n2. Changed to a standardised Award Approval report template, starting from mid-year 2026.\n3. Using Claude as a digital platform for Award Approval and TSC slides, to expedite the process and standardise across all tenders.\n4. Using Copilot in the Microsoft environment for day-to-day operations (summarise emails, simplify and prioritise work schedule).\n5. Using ARIBA for invitation of RFQ and RFP.\n6. Strengthened procurement monitoring through regular tender progress updates, improving process visibility, coordination, documentation consistency and overall operational efficiency."
      },
      "categorymgmt": {
        "score": 5,
        "result": "UAT & training\nLive - June 2026\nHypercare - December 2026",
        "remarks": ""
      },
      "waste": {
        "score": 5,
        "result": "1. Program Sifar Sisa - March 2026\n2. Kitar Recycle Point - 236.53",
        "remarks": ""
      },
      "community": {
        "score": 5,
        "result": "Completed: 28 hours",
        "remarks": "1. Supply Chain CSR \"Bersihkan Pantai\" (3 hrs)\n2. Rewang Raya (4 hrs)\n3. Ikan Bandaraya (6 hrs)"
      },
      "bumiPart": {
        "score": 1,
        "result": "76 of 248 (30.65%) in 2026 (department dashboard) compared with 103 of 277 (37.18%) in 2025, a decrease of 6.53 percentage points (-6.53%)",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "RM213.71M of RM479.09M (44.61%) in 2026 (department dashboard) compared with RM94.11M of RM302.89M (31.07%) in 2025, an increase of 13.54 percentage points (+13.54%)",
        "remarks": ""
      },
      "training": {
        "score": 5,
        "result": "Total: 36 hours",
        "remarks": "1. SCD Retreat 2026 (8 hrs)\n2. APIS - Building Procurement's agentic (16 hrs)\n3. Category Management & Spend Tower Training (12 hrs)"
      },
      "softskill": {
        "score": 5,
        "result": "Total: 20 hours",
        "remarks": "1. UAT - SCT and CatMan, 20/05/2026 (8 hrs)\n2. JPG Ariba Training sessions, 03 - 04/06/2026 (12 hrs)"
      },
      "retreat": {
        "score": 5,
        "result": "100% attended SCD Retreat 2026 (Operational Support team, 4/4)",
        "remarks": ""
      }
    },
    "NORAZNI": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00.\nThe balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "25.76% cost saving (RM898.68K).",
        "remarks": ""
      },
      "commneg": {
        "score": 5,
        "result": "7.65% cost reduction (RM379.14K).",
        "remarks": ""
      },
      "ispocsedili": {
        "score": 4,
        "result": "CLQ - Awarded\nResidences - Awarded (October 2026)",
        "remarks": ""
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026)\nUtility Mapping - Awarded (May 2026)\nEIA&S - Awarded\nQS - Review Process",
        "remarks": ""
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved Very Good and above, based on the department dashboard.",
        "remarks": ""
      },
      "engagement": {
        "score": 5,
        "result": "Supplier engagement done via site visits, online meetings and physical meetings",
        "remarks": "1. Supplier plant visit & onsite job visit: Zhe Ming Engineering Workshop, Zhe Ming Scrap Yard (Kluang), East Pooja Scrap Yard (Pasir Gudang).\n2. Online meetings with user and vendor: clarification & kick-off.\n3. Physical meetings with user and vendor: 3-MCPD (all bidders), BJ Vel, Intekma, MUDA Consult, SKF Malaysia, vVolve, JLG Metro, Camy Tailor, Maxis, Rentwork, Deloitte."
      },
      "datalake": {
        "score": 5,
        "result": "67% of tenders (88/132) sourced via Ariba, for overall Operational Support.",
        "remarks": ""
      },
      "innovation": {
        "score": 5,
        "result": "6 work methods",
        "remarks": "1. Scrap tender: simplified and standardised the method by locking the pricing for a period of time instead of based on tonnage input. This promotes consistent treatment, clearer decision-making and better procurement governance.\n2. Changed to a standardised Award Approval report template, starting from mid-year 2026.\n3. Using Claude as a digital platform for Award Approval and TSC slides, to expedite the process and standardise across all tenders.\n4. Using Copilot in the Microsoft environment for day-to-day operations (summarise emails, simplify and prioritise work schedule).\n5. Using ARIBA for invitation of RFQ and RFP.\n6. Strengthened procurement monitoring through regular tender progress updates, improving process visibility, coordination, documentation consistency and overall operational efficiency."
      },
      "categorymgmt": {
        "score": 5,
        "result": "UAT & training\nLive - June 2026\nHypercare - December 2026",
        "remarks": ""
      },
      "waste": {
        "score": 5,
        "result": "1. Program Sifar Sisa - March 2026\n2. Kitar Recycle Point - 236.53",
        "remarks": ""
      },
      "community": {
        "score": 5,
        "result": "Completed: 29 hours",
        "remarks": ""
      },
      "bumiPart": {
        "score": 1,
        "result": "76 of 248 (30.65%) in 2026 (department dashboard) compared with 103 of 277 (37.18%) in 2025, a decrease of 6.53 percentage points (-6.53%)",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "RM213.71M of RM479.09M (44.61%) in 2026 (department dashboard) compared with RM94.11M of RM302.89M (31.07%) in 2025, an increase of 13.54 percentage points (+13.54%)",
        "remarks": ""
      },
      "retreat": {
        "score": 5,
        "result": "100% attended SCD Retreat 2026 (Operational Support team, 4/4)",
        "remarks": ""
      }
    },
    "KAMARUDIN": {
      "budget": {
        "score": 5,
        "result": "As at 15.12.2026, the department used RM313,111.83 of the approved budget of RM392,991.00.\nThe balance is RM79,879.17 (20.33%).",
        "remarks": ""
      },
      "opexcapex": {
        "score": 5,
        "result": "37.79% cost saving (RM2.14M).",
        "remarks": ""
      },
      "commneg": {
        "score": 4,
        "result": "6.82% cost reduction (RM585.79K).",
        "remarks": ""
      },
      "ispocsedili": {
        "score": 4,
        "result": "CLQ - Awarded\nResidences - Awarded (October 2026)",
        "remarks": ""
      },
      "ispoc2": {
        "score": 5,
        "result": "Railway - Awarded (02.03.2026)\nUtility Mapping - Awarded (May 2026)\nEIA&S - Awarded\nQS - Review Process",
        "remarks": ""
      },
      "vendoreval": {
        "score": 5,
        "result": "91% of vendors achieved Very Good and above, based on the department dashboard.",
        "remarks": ""
      },
      "engagement": {
        "score": 5,
        "result": "Supplier engagement done via site visits, online meetings and physical meetings",
        "remarks": "1. Supplier plant visit & onsite job visit: Zhe Ming Engineering Workshop, Zhe Ming Scrap Yard (Kluang), East Pooja Scrap Yard (Pasir Gudang).\n2. Online meetings with user and vendor: clarification & kick-off.\n3. Physical meetings with user and vendor: 3-MCPD (all bidders), BJ Vel, Intekma, MUDA Consult, SKF Malaysia, vVolve, JLG Metro, Camy Tailor, Maxis, Rentwork, Deloitte."
      },
      "datalake": {
        "score": 5,
        "result": "67% of tenders (88/132) sourced via Ariba, for overall Operational Support.",
        "remarks": ""
      },
      "innovation": {
        "score": 5,
        "result": "6 work methods",
        "remarks": "1. Scrap tender: simplified and standardised the method by locking the pricing for a period of time instead of based on tonnage input. This promotes consistent treatment, clearer decision-making and better procurement governance.\n2. Changed to a standardised Award Approval report template, starting from mid-year 2026.\n3. Using Claude as a digital platform for Award Approval and TSC slides, to expedite the process and standardise across all tenders.\n4. Using Copilot in the Microsoft environment for day-to-day operations (summarise emails, simplify and prioritise work schedule).\n5. Using ARIBA for invitation of RFQ and RFP.\n6. Strengthened procurement monitoring through regular tender progress updates, improving process visibility, coordination, documentation consistency and overall operational efficiency."
      },
      "categorymgmt": {
        "score": 5,
        "result": "UAT & training\nLive - June 2026\nHypercare - December 2026",
        "remarks": ""
      },
      "waste": {
        "score": 5,
        "result": "1. Program Sifar Sisa - March 2026\n2. Kitar Recycle Point - 236.53",
        "remarks": ""
      },
      "community": {
        "score": 5,
        "result": "Completed: 30 hours",
        "remarks": ""
      },
      "bumiPart": {
        "score": 1,
        "result": "76 of 248 (30.65%) in 2026 (department dashboard) compared with 103 of 277 (37.18%) in 2025, a decrease of 6.53 percentage points (-6.53%)",
        "remarks": ""
      },
      "bumiSpend": {
        "score": 5,
        "result": "RM213.71M of RM479.09M (44.61%) in 2026 (department dashboard) compared with RM94.11M of RM302.89M (31.07%) in 2025, an increase of 13.54 percentage points (+13.54%)",
        "remarks": ""
      },
      "retreat": {
        "score": 5,
        "result": "100% attended SCD Retreat 2026 (Operational Support team, 4/4)",
        "remarks": ""
      }
    }
  },
};
