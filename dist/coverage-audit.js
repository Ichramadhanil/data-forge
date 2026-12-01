const groups=[
 ['Data and reporting',[
  ['Python and pandas ingestion','all','data-quality','Typed parsing, replay, exception receipts and a live loading script.'],
  ['SQLite load and data-quality controls','all','data-quality','Primary keys, leading zeros, revisions, null/invalid timestamps and exact retries.'],
  ['SQL joins, CTEs and window functions','all','freight-sql','Separate item and shipment grains, windowed benchmarks and order-level tie-outs.'],
  ['NTILE, weight bands and price deciles','all','freight-sql','Deterministic ties, thin buckets and comparison coverage.'],
  ['Interstate freight, split shipments and cost-to-serve','all','freight-sql','On a new item-and-shipment case, size lane spend and split orders.'],
  ['Seller × lane medians and opportunity sizing','all','freight-capstone','Compare known coverage, excess, pilot cost and realization risk.'],
  ['Excel tables, lookups, PivotTables and control totals','all','spreadsheet','Submit formula workbook and reconciled PivotTable with missing-key handling.'],
  ['Power Query M and multi-source consolidation','all','power-query','Canonical schema, append, merge, duplicates, quarantine and refresh parity.'],
  ['VBA and reporting automation','all','vba-automation','Runnable refresh-and-release controller with failure, cutoff and restoration logs.'],
  ['Power BI and eight DAX measures','all','power-bi','Build the semantic model and tie out freight share, on-time eligibility and filtered denominators.'],
  ['PowerPoint, requirements and weekly review reporting','all','kpi-report','Create a management deck and traceable reporting runbook with approval gates.'],
  ['Probability and statistical reasoning','all','c15','Assess weighted summaries, expected results and composition effects using runnable analysis.'],
  ['Experiments, uncertainty and guardrails','all','c16','Interpret uncertainty and make an experiment decision under a guardrail.'],
 ]],
 ['Cost planning and finance',[
  ['Budgets, forecast and actual variance','all','budgets','Driver-based forecast, signed variances and commentary with owners.'],
  ['Financial ratios and income vs. cash','all','budgets','Gross margin, liquidity and cash receipts on different bases.'],
  ['Concept estimates, part estimates and BOM rollups','all','should-cost','Reprice a subassembly with a yield change, lot allocation and independent reconciliation.'],
  ['Material, process, overhead and supplier margin','all','should-cost','Compare unit cost bases and write reviewable inputs and calculations.'],
  ['Design specifications, lead time and target-cost attainment','all','target-cost','Rank qualified VE/VA proposals and link savings to design or production readiness.'],
  ['Costed variance, cost drivers and non-value-adding work','all','target-cost','Build an additive rate/usage bridge and a costed countermeasure.'],
  ['Supplier negotiation, spend and comparable quotes','all','target-cost','Reconcile quote basis and document supplier evidence and validation criteria.'],
  ['Projected cash flows, NPV, IRR and payback','all','feasibility','Build a sensitivity workbook and investment committee recommendation.'],
  ['openpyxl and live Excel formulas tied to Python','all','workbook-code','Run generator, recalculate Excel and confirm line-level yen rounding and parity.'],
  ['26-part BOM tracker and sourcing recommendation','all','cost-capstone','Validate 26 part costs and compare two target-close options with lead-time constraints.'],
 ]],
 ['Program delivery, improvement and research',[
  ['Project initiation, WBS, charter and event budget','all','pmo-scope','Build scope and acceptance evidence and assess an unapproved change.'],
  ['RACI, owners and cross-functional decision rights','all','pmo-scope','Resolve accountability and map operational handoffs.'],
  ['Gantt dependencies, critical path and risk register','all','pmo-controls','Calculate float and nominate a response under schedule and exposure changes.'],
  ['Program gates across platforms and stakeholder reporting','all','program-capstone','Present a quantified recovery with cost, dates, acceptance and risk owners.'],
  ['Process maps, queues and waste','all','lean-analysis','Map touch vs wait and quantify waste on verifiable source evidence.'],
  ['Pareto, fishbone and 5 Whys','all','lean-analysis','Rank by cost/time versus frequency and test a competing causal hypothesis.'],
  ['Kaizen, A3/PDCA and standard work','all','lean-a3','Make a rollout decision against speed, error and realized savings gates.'],
  ['Issue trees, stakeholder interviews and adoption barriers','all','market-research','Code observed interviews by roles and design a confirming study.'],
  ['Solar microgrids, digital twins and five-year roadmap','all','market-research','Compare adoption and forecast-quality gates across rollout horizons.'],
 ]],
 ['Software, AI and services',[
  ['Git, GitHub and pytest','all','git-tests','Show test-first change, staged diff, boundary tests, and reproducible clean run.'],
  ['GitHub Actions and AI-assisted verification','all','ci-agents','Submit scoped agent instruction and a red/green clean CI run.'],
  ['Local llama.cpp and English/Japanese text-to-SQL','all','llm-sql','Run a local model on two languages, preserve holdout examples and report correctness/latency.'],
  ['SQLGlot, one read-only SQLite query, and held-out evaluation','all','llm-sql','Separate query admission, semantic results, test fixtures and runtime controls.'],
  ['REST API monitor with rate limits and fallback','da','feeds','Simulate paginated polling at watchlist scale and validate freshness and coverage.'],
  ['Telegram payloads, persistent alerts and restart deduplication','da','feeds','Mock sending and compare event and delivery evidence across restart.'],
  ['Linux, systemd and operational health','da','systemd','Run a user service, inspect restart and log evidence, and reproduce stale health.'],
 ]],
 ['Electrical and embedded engineering',[
  ['FEED and load schedules','all','load-schedule','Calculate demand at duty/standby and reconcile current in a simulated load schedule.'],
  ['Single-line diagrams and cable screening','all','sld-cables','Submit tagged SLD and independently verify both simulated screening gates.'],
  ['ESP32, serial parser, six-channel display and alarms','all','esp32','Run fragmented serial inputs, stateful hysteresis and staleness in a simulator.'],
  ['Mechanical frame and fit-up review','all','frame-design','Demonstrate clearance, serviceability and load-path checks from a drawing.'],
 ]],
];

export const auditRows=groups.flatMap(([area,rows])=>rows.map(([skill,roles,id,evidence])=>({area,skill,roles,id,evidence})));

export const interviewReferences=[
 ['Hiring guidance','Microsoft Careers · Technical interviewing','https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing.html','Clarify ambiguities, explain design choices, and test code with boundaries and failure cases.'],
 ['Role benchmark','Microsoft Learn · PL-300 skills and preparation','https://learn.microsoft.com/en-us/credentials/exams/pl-300/','Prepare, model, visualize and validate data. The CV-aligned tests focus on Power Query, DAX and reports.'],
 ['Role benchmark','AFP · FPAC test specifications','https://www.afponline.org/docs/librariesprovider6/default-document-library/fpac-test-specifications.pdf','Tie model building to validation, variance, projections, sensitivity and business recommendations.'],
 ['Role benchmark','PMI · PMP examination content outline','https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf','Use scenario-based questions and integrate schedule, risk and delivery decisions.'],
 ['Role benchmark','Tesla · Manufacturing CapEx sourcing role','https://www.tesla.com/careers/search/job/281957','Use quote normalization, should-cost, benchmarking and cross-functional quality, cost and timing constraints. This is a job description.'],
 ['Role benchmark','Lean Enterprise Institute · Standardized work','https://www.lean.org/lexicon-terms/standardized-work/','Tie improvement evidence to observable process steps, handoffs and repeatability.'],
 ['Engineering practice','Google SRE · Monitoring distributed systems','https://sre.google/sre-book/monitoring-distributed-systems/','Quantify latency and errors during recovery and keep service health separate from data freshness.'],
 ['Technical documentation','Espressif · Arduino ESP32 serial API','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/serial.html','Ground serial framing tasks in the actual interface and test valid, partial and malformed input.'],
 ['Official video','Microsoft Learn on YouTube · PL-300 data modeling','https://www.youtube.com/watch?v=y7veZ03abeI','Review the official overview of semantic models and DAX before building a measured slice.'],
 ['Community report','Reddit · Amazon BIE candidate experience','https://www.reddit.com/r/interviews/comments/1lkhh3w/my_experience_interviewing_for_an_l5_bie_role_at/','One candidate account highlights SQL screening and live problem-solving. Interview loops vary.'],
 ['Community report','Reddit · FP&A forecasting case discussion','https://www.reddit.com/r/FPandA/comments/1amywy4/where_can_i_learn_to_forecast_for_my_upcoming_case/','An anecdotal example of Excel forecasting and explaining variances.'],
 ['Learning evidence','IES What Works Clearinghouse · Organizing instruction and study','https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published','Interleave examples with solving, use delayed active retrieval and ask explanatory questions.'],
];

export function auditView(esc){
 return `<div class="page-head"><div><div class="eyebrow">Curriculum audit</div><h1>CV coverage and interview benchmarks</h1><p>${auditRows.length} technical competency groups mapped from the Data Analyst, FP&A / Cost Analyst and PMO / Program Coordinator CVs to lessons and assessment evidence.</p></div><a class="btn primary" href="#arena">Train in the Interview Arena →</a></div>
  <p class="notice">Every skill on the four CVs also has an Interview Arena page with a knowledge test, explain-aloud interview questions and a live technical test, plus mock interview loops built on realistic business issues.</p>
  <section class="panel forge-lesson"><h2>How topics pass</h2><p>Pass the knowledge exam (at least five of six cases) and the technical exam. Coding submissions run in the browser. Native-tool submissions must pass four of five outputs including the critical check, verify a changed scenario, and include reproducible artifact evidence for self or peer review.</p><p>Follow each row from teaching to practice and assessment. These work samples reflect the tasks described in the three CVs and use public interview and assessment references.</p><div class="actions"><a class="btn primary" href="#skills">Open skill map</a><a class="btn secondary" href="#practice">Practice library</a><a class="btn secondary" href="#guide">Study guide</a></div></section>
  ${groups.map(([area,rows],index)=>`<details class="panel atlas-audit-group" ${index===0?'open':''}><summary><span>${esc(area)}</span><small>${rows.length} competencies</small></summary>
    <div class="audit-competencies">${rows.map(([skill,roles,id,evidence])=>{const coding=/^c\d{2}$/.test(id);const target=coding?'#chapter/'+id:'#skill/'+id;return `<article class="audit-competency"><div><h3>${esc(skill)}</h3><span>${roles==='all'?'All three CVs':'Data Analyst CV'}</span></div><p>${esc(evidence)}</p><div class="audit-links"><a href="${target}/${coding?'material':'learn'}">Lessons</a><a href="${target}/${coding?'labs':'lab'}">Practice</a><a href="${target}/exam">Both exams</a></div></article>`;}).join('')}</div></details>`).join('')}
  <section class="panel forge-lesson interview-spaced"><h2>Research and calibration</h2><p>Hiring guidance and official role or assessment specifications anchor the criteria. Candidate reports provide examples of formats. Scope and difficulty vary by role and company.</p>
    <div class="forge-unit-list">${interviewReferences.map(([type,title,url,use])=>`<article class="forge-source-note"><span>${esc(type)}</span><p>${esc(use)}</p><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></article>`).join('')}</div></section>`;
}
