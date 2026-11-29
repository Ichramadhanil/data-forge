export const deliveryModules = [
{
 id:'pmo-scope', track:'delivery', level:'Foundation', title:'Project initiation, WBS and RACI',
 skills:['Project initiation','Scope and acceptance criteria','Work breakdown structure','RACI','Ownership and dependencies'],
 lessons:[
 ['Initiate around a measurable outcome','A charter states goal, sponsor, scope boundaries, assumptions, funding, and success criteria. Separate a deliverable from an activity. Define acceptance criteria before scheduling the work.',
 'Outcome: deliver a training event with a maximum cost and signed room readiness. A venue contract and verified attendee list are deliverables. Booking a room is work.',
 ['Which is a measurable acceptance criterion?', ['Run a good conference','Room, equipment and registration list signed off by the event owner','Consider several rooms'],1,'The acceptance evidence has a reviewer and concrete outputs.'],
 ['A sponsor requests an additional session mid-build. What captures the boundary and revised success criteria?', ['A baselined charter/scope change','A chat message alone','A different spreadsheet theme'],0,'Scope changes need a recorded decision and updated criteria.']],
 ['Decompose scope into deliverable packages','Use a WBS to break the full approved deliverable into non-overlapping pieces. Each leaf has a responsible owner, output, acceptance check, and a basis for the estimate. The schedule expresses order and timing separately.',
 'Training event → Venue, Participant operations, Content. A/V testing belongs in one package so costs and status are not counted twice.',
 ['Three packages cost 12, 9 and 4. Enter rolled-up cost.',25,'Sum disjoint packages once.'],
 ['Four non-overlapping packages cost 15, 20, 4 and 6. Enter the WBS rollup.',45,'15 + 20 + 4 + 6 = 45.']],
 ['Give each decision a clear owner','RACI distinguishes Responsible (does the work), Accountable (owns outcome/approval), Consulted (two-way), and Informed (one-way). Assign exactly one Accountable role per outcome in this exercise. Give an escalation path when ownership is unclear.',
 'For room readiness, Facilities is Responsible and Program Lead is Accountable. IT is Consulted, participants are Informed.',
 ['A RACI row has two A roles. How many accountable owners should remain after resolution?',1,'One owner makes the decision responsibility unambiguous.'],
 ['RACI assigns Sponsor A and Ops R. Who approves the outcome?', ['Ops','Sponsor','All informed staff'],1,'Accountable owns the approval.']]
 ],
 assessment:[['What belongs in a WBS leaf?', ['An accepted deliverable with a cost basis','A weekly graph with no owner','An unbounded activity list'],0,'A work package links scope, estimates and acceptance.',1],['Who receives status with no input required?', ['Informed','Responsible','Consulted'],0,'Informed receives one-way updates.',2]],
 lab:['Excel or paper','Create a one-page charter, a costed WBS and a RACI for a two-session workshop.',['Set outcome, exclusions, sponsor and acceptance cutoff.','Break down venue, operations and content. Roll up the budget and flag a late scope request.','Assign RACI for each leaf and match the sign-off evidence to the charter.'],['Rollup of approved scope = 45 against a cap of 50.','An extra 11-unit session breaches the cap by 6 unless approved scope changes.','One accountable role per decision.','Checklist links the final acceptance evidence to an owner.'],{'packages.csv':'package,cost\nVenue,15\nOps,20\nSlides,4\nDry run,6\nOptional session,11'}]
},
{
 id:'pmo-controls', track:'delivery', level:'Advanced', title:'Gantt, critical path, risk and programme controls',
 skills:['Gantt schedule','Critical path and float','Risk register and mitigation','Earned value and stage gates','Cross-platform coordination'],
 lessons:[
 ['Schedule by dependencies','For finish-to-start tasks without resource constraints, earliest start is the maximum predecessor finish. Finish is start + duration. Draw those intervals as the Gantt. Critical path is a longest dependency path at zero total float. A resource bottleneck can change the executable schedule.',
 'A takes 3. B takes 4 after A, C takes 2 after A. D takes 1 after B and C. Finish is max(7,5)+1=8. C can slip by 2 without changing finish.',
 ['A=2; B=3 and C=5 both after A; D=2 after both. Enter earliest finish.',9,'2 + max(3,5) + 2 = 9.'],
 ['A=3, B=4 after A, C=6 after A, D=2 after both. Enter earliest programme finish.',11,'3 + max(4,6) + 2 = 11.']],
 ['Turn risk into owned action','Record cause, uncertain event, effect, likelihood, impact, owner, mitigation, trigger, and contingency. A happened event moves to the issue log. Simple expected exposure is p × impact when estimating monetary risk. Document dependence and confidence when comparing risks.',
 'A 20% likelihood of a 50-unit cost produces expected exposure 10. The cost still arrives in full if the event occurs.',
 ['Risk likelihood is 0.3 and impact is 200. Enter expected exposure.',60,'0.3 × 200 = 60.'],
 ['Likelihood 0.25, impact 320. Enter expected exposure.',80,'0.25 × 320 = 80.']],
 ['Use evidence in stage-gate review','PV is budgeted work planned, EV is budgeted value of completed work, AC is actual spend. SPI=EV/PV, CPI=EV/AC. Agree evidence rules for completion and baseline change control. Forecast remaining work if assumptions changed.',
 'PV 100, EV 80 and AC 100 gives SPI 0.80 and CPI 0.80. The work is behind plan and costs more than its earned value.',
 ['PV 100, EV 90 and AC 75. Enter CPI.',1.2,'90 / 75 = 1.2.'],
 ['PV 160, EV 120 and AC 150. Enter SPI.',0.75,'120 / 160 = 0.75.']]
 ],
 assessment:[['Parts were delivered late yesterday. Where does the confirmed late delivery belong?', ['Risk only','Issue log with owner and recovery action','Closed risk with no follow-up'],1,'The delay is now an issue. Consequences can remain risks.',1],['What is evidence for EV earned on a prototype gate?', ['Actual spend','Completion against agreed acceptance criteria','Hours scheduled only'],1,'Earn value by completing accepted scope.',2]],
 lab:['Excel','Build a logic-linked Gantt, risk register and stage-gate recommendation for a prototype.',['Calculate earliest starts and finishes, then draw a baseline. Mark the critical path and spare time on C.','Simulate a three-unit delay on C and add a contingency and owner.','Report PV 100, EV 80, AC 100 and define the one decision needed from the sponsor.'],['Baseline finish 8 with A–B–D critical and C float 2.','C delayed by 3 moves finish to 9 and changes the critical branch.','SPI = CPI = 0.8; risks have triggers and owners.','Keep both baselines or log the accepted change.'],{'schedule.csv':'task,duration,predecessors\nA,3,\nB,4,A\nC,2,A\nD,1,B+C'}]
},
{
 id:'lean-analysis', track:'delivery', level:'Applied', title:'Process mapping, Pareto and causal diagnosis',
 skills:['Process mapping','Cycle time and waste','Pareto analysis','5 Whys and fishbone diagrams'],
 lessons:[
 ['Map current state from observations','Capture trigger, input, step, role, wait, output and handoff. Separate touch time from waiting. Use a consistent unit and collect timestamps before redesigning. Preserve compliance work even when customers do not directly value it.',
 'Steps take 5, 7 and 3 minutes and queue times are 25 and 10. Lead time = 50 and touch time = 15.',
 ['Touch is 18 and waiting 42. Enter lead time.',60,'18 + 42 = 60.'],
 ['Touch time is 24 and wait is 56. Enter waiting percent of lead time.',70,'56 / 80 × 100 = 70.']],
 ['Make the problem measurable','Rank causes on the chosen impact metric: count, time or cost. Divide cumulative impact by total for the Pareto curve. State unit and period. Frequent defects may differ from expensive defects.',
 'Categories have 20, 6 and 4 minutes of costed delay. Top two = 26 / 30 ≈ 86.67%. Prioritize verified impact.',
 ['Impact amounts are 50, 25, 15, 10. Enter top-two share as percent.',75,'75 / 100 = 75%.'],
 ['Defect categories cost 120, 60 and 20. Enter the top cause percentage.',60,'120 / 200 × 100 = 60.']],
 ['Separate hypotheses from verified causes','Use fishbone branches like Method, Machine, Materials, People, Measurement and Environment to gather hypotheses. The 5 Whys follows an evidence-backed cause chain. Test alternate causes with logs or matched observations and avoid blaming an individual.',
 'A late report may come from file delivery, mapping errors or capacity. A missing-input log distinguishes a late delivery from a late transformation.',
 ['A fishbone lists three candidate causes. What makes one a verified cause?', ['It was listed first','An observed result that discriminates it from alternatives','A senior person votes for it'],1,'Evidence needs to distinguish competing causes.'],
 ['Operators blame training but timestamps show a feed arrived after its cutoff. What is the strongest next check?', ['Assume operator error','Compare upstream file-arrival logs with delayed and on-time runs','Redraw the org chart'],1,'A matched comparison can test the timing hypothesis.']]
 ],
 assessment:[['Defect A occurs 30 times at cost 1 each, B 5 times at cost 10 each. Which leads a cost-based Pareto?', ['A','B','They are equal'],1,'B costs 50 compared with A costing 30.',1],['Which step belongs before automating a process bottleneck?', ['Measure the current-state queues and handoffs','Automate all activities simultaneously','Remove the owner column'],0,'A baseline tests whether the targeted step is the constraint.',0]],
 lab:['Excel + process map','Analyze a weekly report delay and validate the top causal hypothesis.',['Draw a swimlane map of four steps and separate wait from touch time.','Rank categories by delay minutes and add cumulative percentages.','Create a fishbone and a 5 Whys chain. Compare the top hypothesis with an alternate using arrival logs.'],['Touch = 15, waiting = 35 and lead time = 50 minutes.','Missing input is 60% of recorded delay.', 'The first two causes explain 90% of delay.', 'The proposed causal test can disconfirm the top hypothesis.'],{'steps.csv':'step,role,touch_minutes,wait_minutes\nReceive,Sourcing,5,25\nTransform,Analyst,7,10\nReview,Manager,3,0','delays.csv':'reason,minutes\nMissing input,60\nKey mismatch,30\nReview backlog,10'}]
},
{
 id:'lean-a3', track:'delivery', level:'Senior', title:'A3, PDCA and costed countermeasures',
 skills:['Kaizen','A3 and PDCA','Standard work','Prioritization and benefits tracking','Cost-reduction roadmaps'],
 lessons:[
 ['Frame the gap and baseline','An A3 connects background, current condition, target, cause, countermeasure, follow-up and ownership. State numerator/denominator and a baseline period. Include the operational risk and what would refute each cause.',
 'Current median report lead time 70 minutes. Target 45. Baseline uses six comparable refreshes. Gap = 25 minutes.',
 ['Baseline 72 minutes and target 50. Enter reduction required.',22,'72 − 50 = 22.'],
 ['Baseline is 85 and target is 60. Enter the required reduction in minutes.',25,'85 − 60 = 25.']],
 ['Run a bounded PDCA pilot','Plan the hypothesis and target, Do a bounded trial, Check the primary metric and guardrails, Act by standardizing, revising or stopping. Cost a countermeasure using recurring benefit minus recurring costs and one-off implementation over the period.',
 'A pilot saves 18 per week for 10 weeks and costs 70 once. Net benefit 110 before other costs.',
 ['Weekly benefit 12 over 8 weeks and initial cost 40. Enter net benefit.',56,'12 × 8 − 40 = 56.'],
 ['Weekly benefit 15 over 8 weeks, initial cost 20. Enter net benefit.',100,'15 × 8 − 20 = 100.']],
 ['Standardize only after checking the guardrail','Use consistent periods and case mix. Log quality, incident and capacity tradeoffs. Handoff the verified sequence, parameters, checks and exception path, then schedule a follow-up review at an operational milestone.',
 'Cycle time falls 20 minutes, but reconciliation failures rise above the permitted threshold. Revise the changes before making them standard.',
 ['Time improves but data errors double above the guardrail. What is the Act step?', ['Roll out immediately','Revise the pilot and retest the gate','Remove the guardrail'],1,'The agreed quality boundary is still part of success.'],
 ['A pilot passes and is being handed over. Which evidence supports adoption?', ['Only a new procedure title','A runbook, a successful dry run by the new owner and a follow-up check','The sponsor’s verbal approval alone'],1,'The new workflow must be reproducible and monitored.']]
 ],
 assessment:[['Which metric helps catch a bad speed optimization?', ['Reconciliation error rate','Title length','Slide count'],0,'Fewer minutes are useful only if the report stays correct.',2],['Which A3 section supports the proposed mechanism?', ['Verified root cause and observations','The logo','Unrelated annual target'],0,'Cause evidence connects the change to the problem.',0]],
 lab:['A3 on one page','Turn the reporting bottleneck into a pilot with finance, time and quality controls.',['Frame baseline and target. Choose a root-cause test and quantify the pilot hypothesis.','Compare pilot time and error rate to acceptance gates. Calculate benefit and implementation cost.','Decide the Act step, handoff sequence and validation owner.'],['Lead time improves from 70 to 48 but misses target 45.','Error rate moves from 2% to 4% and breaks the 3% guardrail.','Net 110 benefit is conditional and is not booked.','A3 recommends revised pilot and names its quality check.'],{'pilot.csv':'metric,baseline,pilot,threshold\nlead_minutes,70,48,45\nerror_pct,2,4,3\nbenefit_per_week,0,18,\nweeks,0,10,\nfixed_cost,0,70,'}]
},
{
 id:'market-research', track:'delivery', level:'Senior', title:'Market research and a technology roadmap',
 skills:['Issue trees','Stakeholder interviews','Adoption barriers','Solar microgrids and digital twins','Evidence-based five-year roadmap'],
 lessons:[
 ['Turn a decision into research questions','Break a market question into demand, adoption barriers, alternatives and feasibility. Split overlapping branches before interviewing. Define the buyer, user and decision unit. In solar microgrids, distinguish planner, operator and economic buyer.',
 'A digital twin simulates aspects of a microgrid with calibrated inputs and operating scenarios. Research whether planning uncertainty or live operations is the first problem worth solving.',
 ['Which is a non-overlapping first split for prioritizing adoption evidence?', ['Benefits, barriers and alternatives','Benefits, savings and reduced costs','Pilot, interview and buyer'],0,'Benefits and barriers address different decision questions.'],
 ['The first decision is whether a planning tool needs live controls. Which evidence comes first?', ['Recent planning jobs and the decisions they support','A guessed feature list','The hardware vendor color palette'],0,'Validate the job and constraints before building.']],
 ['Interview for behaviors and triangulate','Ask for a recent specific decision, inputs, workarounds, approval and measurable pain. Sample across roles and document recruitment bias. Keep interview prevalence separate from market prevalence. Verify findings with workflow artifacts or other independent evidence.',
 'Five of eight interviewees report a data-access barrier. This is 62.5% within the sample. A legal redline or integration log can corroborate it.',
 ['Six of ten interviews report slow approval. Enter the sample share as percent.',60,'6 / 10 = 60%.'],
 ['Nine of twelve participants reported missing load profiles. Enter sample share as percent.',75,'9 / 12 = 75%.']],
 ['Sequence the five-year roadmap by evidence','Link each horizon to a decision gate and required evidence. Prototype synthetic load modeling, pilot with real workflow data under agreed access, validate forecast error and adoption, then expand. Include alternatives and stop conditions.',
 'Gate 1 checks three recent planning cases; gate 2 requires reproducible energy forecasts with an error target. Expansion depends on data access and willingness to pay.',
 ['A prototype can forecast but data sharing is blocked. What belongs before scale?', ['Evidence of an approved data pathway','More color schemes','A five-year revenue guarantee'],0,'Access is a practical dependency for rollout.'],
 ['The first pilot has no agreed error threshold. What should the roadmap resolve before graduation?', ['A launch slogan','A baseline, acceptance threshold and decision owner','A wider sales territory'],1,'A measurable gate distinguishes pilot learning from launch readiness.']]
 ],
 assessment:[['A convenience sample shows 75% reporting a barrier. Which statement is valid?', ['75% of the entire market','75% of the interview sample','The barrier is irrelevant'],1,'Interview prevalence represents the sampled group.',1],['What belongs in the adoption section of a board memo?', ['Evidence, blockers, mitigation and next decision gate','One generic revenue chart','A final date with no assumptions'],0,'A roadmap makes uncertainties and decisions actionable.',2]],
 lab:['Research plan + roadmap deck','Create a decision brief for a synthetic solar microgrid planning tool and a five-year gated roadmap.',['Code interview observations by role and barrier. Summarize prevalence and uncertainty.','Draft a follow-up interview protocol covering the latest planning job and a requested artifact.','Write three horizons of work, each gated by access, predictive validation or repeatable buyer adoption.'],['Data access appears in 3 of 4 interviews.','Planner, operator and buyer needs remain separate.','Each horizon includes an owner, evidence gate and stop condition.','Use sample evidence and a testable pilot claim in the deck.'],{'interviews.csv':'respondent,role,barrier\nR1,Planner,Data access\nR2,Planner,Data access\nR3,Operator,Workflow integration\nR4,Buyer,Data access'}]
}
];
