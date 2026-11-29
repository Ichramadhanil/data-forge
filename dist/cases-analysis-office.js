export const analysisOfficeCases = {
'data-quality': {
 brief:'Recover a daily freight snapshot after a schema change. Use pandas to ingest the supplied spreadsheet export and SQLite to publish one current row per ID. Treat IDs as text, trim whitespace, validate event time, choose the highest valid revision, and audit retries and rejects. Replay the input and show unchanged output.',
 files:{'events.csv':'id,revision,ts,freight\n004,1,2026-06-01T09:00:00Z,24\n004,2,2026-06-01T09:00:00Z,28\n004 ,2,2026-06-01T09:00:00Z,28\n04,1,2026-06-01T12:00:00+02:00,31\n009,1,broken,50\n010,1,2026-06-01T11:00:00Z,19\n010,2,broken,70'},
 checks:[
 ['published','Current published rows',3,'004, 04 and 010 stay distinct.'],
 ['amount','Published freight total',78,'28 + 31 + 19 = 78.'],
 ['retry','Exact normalized retries',1,'There is one extra 004 v2.'],
 ['reject','Unparseable timestamps',2,'009 v1 and 010 v2 are rejected.'],
 ['keep_version','Published version of 010',1,'A newer invalid row cannot replace the valid row.']],
 evidence:['Runnable pandas ingestion and replay commands with a SQLite primary key or equivalent uniqueness check.','Row-level audit identifies exact retry, accepted revisions, superseded revision and two rejects.','A second run and an out-of-order replay produce the same 3 rows and freight totals.','Explain why 004 and 04 both survive and how invalid newer revisions are isolated.'],
 interview:['Two distinct strings end up equal after loading. The pipeline used integer IDs, then converted them back to text. Which repair restores traceability?',['Cast the joined result to text and keep current keys','Reload raw source with text types, then reconcile collisions and rerun','Deduplicate the integer keys on latest timestamp'],1,'Leading zeros were lost during the first coercion. Start from source and report affected keys.',0]
},
'freight-sql': {
 brief:'A commerce team suspects split shipments on interstate routes drive freight spend. Use Python/SQLite to load both files, write repeatable SQL with CTEs and windows, and reconcile each conclusion at its proper grain. Use the actual shipment ID for splitting and group medians by seller and lane. Exclude no rows from this complete fixture.',
 files:{'items.csv':'item,order_id,gmv,kg\n1,A,110,0.5\n2,A,90,2\n3,B,300,3\n4,C,100,0.2\n5,D,200,1','shipments.csv':'ship,order_id,seller,origin,dest,freight,on_time\n1,A,S1,X,Y,12,1\n2,A,S1,X,Y,18,0\n3,B,S1,X,Y,30,1\n4,C,S1,X,X,9,1\n5,D,S2,X,X,11,1'},
 checks:[
 ['gmv','Total item GMV',800,'Sum item rows before joining.'],
 ['freight','Total freight',80,'Each shipment appears once in the freight total.'],
 ['split_orders','Orders with at least two distinct shipments',1,'Only A splits.'],
 ['interstate_share','Interstate freight as percent of total',75,'60 / 80 = 75%.'],
 ['excess','S1 X→Y freight above that group’s shipment median',12,'Costs 12, 18, 30 give median 18 and excess 12.']],
 evidence:['Submit SQL for item/order and shipment/order CTEs, and demonstrate totals resist the item-shipment join fanout.','Use deterministic NTILE for a reproducible item-bucket view and note the thin-sample limitation.','Show seller × lane median SQL with row counts and split comparison at order grain.','Name the comparison unit and denominator for each KPI and draw an action with a coverage limit.'],
 interview:['Two lanes have different package weight distributions. What is the most defensible comparison of freight premiums?',['Pool all shipments and call the largest mean difference causal','Match or stratify within comparable weights and report coverage','Average each lane’s freight share of GMV without checking package mix'],1,'A comparable unit and weight basis reduces confounding. Coverage exposes what was excluded.',1]
},
'kpi-report': {
 brief:'Deliver a PowerPoint decision pack and release runbook for a freight review. East is currently missing an owner approval. Compare like periods and identify the main driver, signed spend and ratio movement. Hold external distribution until the missing approval is resolved; prepare a draft with an explicit exception.',
 files:{'metrics.csv':'period,lane,gmv,freight\nPrior,East,600,72\nPrior,West,400,48\nCurrent,East,500,85\nCurrent,West,500,55','release.csv':'source,control_total,refresh_complete,owner_approved\nFreight,140,true,false'},
 checks:[
 ['prior_pct','Prior freight share as percent',12,'120 / 1,000 = 12%.'],
 ['current_pct','Current freight share as percent',14,'140 / 1,000 = 14%.'],
 ['east_change','East absolute freight increase',13,'85 − 72 = 13.'],
 ['west_change','West absolute freight increase',7,'55 − 48 = 7.'],
 ['release','Release decision (hold or publish)','hold','The owner has not signed off.']],
 evidence:['Three-slide deck covers audience decision, baseline and current values, lane driver and a bounded pilot.', 'Chart numbers reconcile to the source at total and lane grain.', 'Runbook lists cutoff, expected totals, refresh stage, sign-off, rollback and new owner handoff.', 'Show the draft/release boundary and the unresolved sign-off; explain the next responsible action.'],
 interview:['The deck is on schedule and all totals tie, but its cutoff does not match the signed definition. What should the owner communicate?',['Publish with a tiny note because totals tie','Hold the affected KPI, record the definitions and rerun on the agreed cutoff','Replace the label with the intended cutoff without rerunning'],1,'Definition mismatch survives a numerical tie-out.',2]
},
'spreadsheet': {
 brief:'Reconstruct an Excel spend workbook. Keep keys as text, validate the owner lookup, quarantine missing owners, and reconcile a formula-based summary to a PivotTable. Amounts with an explicit zero count as numeric, blanks do not. Sum numeric amounts for approved keys only.',
 files:{'spend.csv':'id,owner,amount\n001,A,40\n01,A,0\n002,B,70\n003,C,15\n004,B,\n005,A,25','owners.csv':'owner,dept\nA,Ops\nB,IT'},
 checks:[
 ['loaded','Rows retained with approved owner keys',5,'All rows except 003 have a match.'],
 ['numeric','Retained numeric amounts',4,'One blank is excluded and zero is included.'],
 ['ops','Ops cost',65,'40 + 0 + 25 = 65.'],
 ['it','IT cost',70,'Its numeric value is 70.'],
 ['control','Published numeric total',135,'65 + 70 = 135.']],
 evidence:['Source, owner lookup, model and control worksheets are separate.', 'Show exact-match lookup with an explicit unknown-owner flag and preserve 001 vs 01.', 'A formula summary and refreshed PivotTable tie across rows, costs and exclusions.', 'Append a valid new row and demonstrate that both summaries update without range repair.'],
 interview:['A PivotTable ties to the total but its distinct IDs show 001 and 01 as one key. Which check failed?',['Disjoint domain/category definitions','Import typing and record-grain validation','The formula’s rounding convention'],1,'Text IDs must retain the source representation before pivoting.',0]
},
'power-query': {
 brief:'Build a refreshable multi-source Power Query model. Use canonical ID, Amount and Origin columns. Do not infer ID as a number. Use the supplied owner table, treating zero or multiple matches as exceptions. Include a separate exception query and show repeat-refresh equality.',
 files:{'east.csv':'ID,Amount\n001,30\n002,20\n099,10','west.csv':'ID,Cost\n003,40\n01,12','owners.csv':'ID,Team\n001,E\n002,E\n003,W\n003,E\n01,W'},
 checks:[
 ['staged','Staged rows before merge',5,'Three East plus two West.'],
 ['unmatched','Missing-owner rows',1,'099 has no approved owner.'],
 ['ambiguous','Rows with multiple candidate owners',1,'003 has two matches.'],
 ['published','Rows after the uniqueness and presence gates',3,'001, 002, 01 survive.'],
 ['amount','Published amount control total',62,'30 + 20 + 12 = 62.']],
 evidence:['Power Query M retains origin and canonical aliases and has explicit types.', 'Join match counts are assessed before expansion and exceptions can be independently refreshed.', 'Published output and quarantine totals reconcile by origin and refresh twice identically.', 'Demonstrate a schema change and how the error or alias handling surfaces it.'],
 interview:['After a merge, row count increases while distinct fact IDs stay the same. Which diagnostic is most direct?',['Compare join match count per fact before expand','Change data type on the amount column','Check append column order only'],0,'A duplicate dimension-side key fans out facts even while distinct IDs are unchanged.',1]
},
'vba-automation': {
 brief:'Create a macro-enabled Excel release controller with a Power Query refresh gate, final reconciliation and recoverable run log. Use the supplied five trial runs as inputs via a test table or mocks. A release requires refresh completion, both amounts within the one-unit tolerance, and a signed cutoff. Compare the workbook references and saved state after errors.',
 files:{'runs.csv':'run,refresh_complete,signed_cutoff,approved,observed\nA,true,true,300,301\nB,false,true,300,300\nC,true,false,300,300\nD,true,true,300,298\nE,true,true,300,300'},
 checks:[
 ['approved_runs','Eligible export runs',2,'A and E satisfy every gate.'],
 ['incomplete','Refresh completion failures',1,'B alone is incomplete.'],
 ['cutoff','Unsigned cutoff failures',1,'C is unsigned.'],
 ['control','Money reconciliation failures',1,'D differs by two.'],
 ['disposition_D','Run D disposition (hold or publish)','hold','The difference exceeds tolerance.']],
 evidence:['Attach VBA module or macro workbook and a run log. The code uses explicit ThisWorkbook references.', 'Demonstrate refresh-completion and money gates, including the exact tolerance boundary.', 'Demonstrate a failure after toggling settings and restoration of the prior Application settings.', 'The last approved artifact remains intact on failure; include repeatable recovery steps.'],
 interview:['RefreshAll returns; both total cells match the prior week. How do you know the new run is safe to export?',['Matched totals prove a new refresh','Check completion and expected run cutoff/source before the amount tie-out','Increase the sleep duration and assume completion'],1,'An old matched cache can be internally consistent.',1]
},
'power-bi': {
 brief:'Build a new Power BI report on the supplied freight fact. Create unique lane and date dimensions. Add all eight taught measures. Exercise both date and lane slicers, and check that removing lane context keeps the month filter in the share measure.',
 files:{'orders.csv':'id,month_start,lane,category,freight,GMV,on_time,delivery_days\n1,2026-05-01,A,Light,12,80,1,2\n2,2026-05-01,B,Heavy,24,120,0,6\n3,2026-05-01,B,Light,4,0,,\n4,2026-06-01,A,Light,50,100,1,3'},
 checks:[
 ['freight_may','May freight',40,'12 + 24 + 4 = 40.'],
 ['gmv_may','May GMV',200,'80 + 120 + 0 = 200.'],
 ['may_ontime','May on-time percentage among eligible deliveries',50,'One of two dated deliveries is on time.'],
 ['avg_days','Average May delivery days',4,'(2 + 6) / 2 = 4.'],
 ['a_share','May Lane A share of all-lane freight as percent',30,'12 / 40 = 30%; June stays filtered out.']],
 evidence:['Record a one-to-many star-model diagram or export and provide eight named DAX measures.', 'Verify May totals and lane slices against independent calculations, with blank eligibility and non-additive ratio handling.', 'Demonstrate that changing month recomputes the denominator and removing lane preserves month.', 'The report has monthly, lane and category views with useful units.'],
 interview:['A date-filtered matrix shows a grand total unlike the simple average of lane ratios. When is the total right?',['When freight / GMV is re-evaluated in the overall date-filtered context','Only when every lane receives equal weight','When CALCULATE removes all context including the date'],0,'A ratio of aggregate measures re-evaluates at each context.',1]
},
'freight-capstone': {
 brief:'Recommend one pilot. Load item and shipment rows separately and reconcile your group-level output to the supplied controls. Benchmark each shipment against the historical median for its seller and lane. Sum positive excess across matched shipments only. Reconcile SQL and a BI view. Adoption is 35%, implementation costs 8, and on-time service cannot decline.',
 files:{
  'items.csv':'item_id,order_id,group_id,gmv\n1,N1,North,100\n2,N1,North,150\n3,N2,North,250\n4,E1,East,180\n5,E2,East,170\n6,R1,Remote,150',
  'shipments.csv':'shipment_id,order_id,group_id,seller,lane,freight,on_time\n1,N1,North,S1,North-1,5,1\n2,N1,North,S1,North-1,15,0\n3,N2,North,S1,North-1,50,1\n4,E1,East,S2,East-1,10,1\n5,E2,East,S2,East-1,30,0\n6,R1,Remote,S3,Remote-1,40,1',
  'historical-freight.csv':'seller,lane,freight\nS1,North-1,15\nS1,North-1,20\nS1,North-1,25\nS2,East-1,14\nS2,East-1,20\nS2,East-1,26',
  'group-controls.csv':'group_id,gmv,freight,covered,above_benchmark\nNorth,500,70,70,30\nEast,350,40,40,10\nRemote,150,40,0,',
 },
 checks:[
 ['gmv','Overall GMV',1000,'500 + 350 + 150.'],
 ['share','Freight share as percent',15,'150 / 1,000 = 15%.'],
 ['coverage','Spend within comparable benchmark groups, percent to 1 decimal',73.3,'110 / 150 ≈ 73.3%.'],
 ['excess','Eligible above-benchmark opportunity',40,'30 + 10, uncovered spend is excluded.'],
 ['net','Net pilot potential',6,'40 × 0.35 − 8 = 6.']],
 evidence:['Reproducible Python or SQL load from independent order/item and shipment inputs.', 'Reconcile totals and a slice to Power BI with explicit coverage, stable grain and excluded groups.', 'Demonstrate one fixture mutation that either creates fanout or changes eligibility and show the corrected result.', 'Separate estimated opportunity from realized savings and explain the service-level stop condition.'],
 interview:['A lane has high excess but only 3% of its shipments meet matching criteria. What goes in the recommendation?',['Apply that estimate unchanged to the full lane','Report weak coverage, bound the estimate and design a validation pilot','Remove coverage because the remaining matched results tie'],1,'Reliable extrapolation requires support for the broader population.',1]
}
};
