export const analysisModules = [
{
 id: 'data-quality', track: 'analytics', level: 'Foundation', title: 'Load and audit a dataset',
 skills: ['Python', 'pandas', 'SQLite ingestion', 'Nulls, duplicates and timestamps'],
 core: ['b01','c02','c04','c11','c12'],
 lessons: [
 ['Define the row and the key', 'Write down what one row means before loading. Normalize a text identifier with trim, but preserve leading zeros. A repeated key can be an exact retry or a conflicting revision. Deduplicate exact retries and investigate conflicting values.', 'Rows (001, 400), (001, 400), (01, 400) represent 2 unique IDs and 1 retry. Converting IDs to int would collapse 001 and 01.',
  ['A feed contains "007", "007 " and "07". How many IDs after trimming whitespace only?', 2, 'Trim first. Preserve both spellings of the ID.'],
  ['IDs "0002", "002" and "002 " are loaded as text then trimmed. How many unique IDs?', 2, '0002 and 002 are different text keys.']],
 ['Quarantine, then reconcile', 'Read CSV identifiers with dtype={"order_id": "string"}. Convert event_time using pd.to_datetime with errors="coerce", utc=True. Treat NaT, invalid keys and conflicting revisions as exceptions. Check received = accepted + exact retries + quarantined rows, with mutually exclusive outcomes.', '100 received = 91 accepted + 4 exact retries + 5 quarantined. An invalid timestamp is not assigned to the current hour.',
  ['There are 50 inputs, 3 retries and 4 quarantined rows. How many accepted rows?', 43, 'Subtract disjoint exceptions from intake.'],
  ['A batch has 81 incoming records, 5 exact retries and 7 rejected records. How many would a successful reconciliation load?', 69, '81 − 5 − 7 = 69.']],
 ['Load idempotently', 'Declare a SQLite primary key and use a transaction around writes. Upsert using an explicit policy, for example latest trusted source version, and only replace a row when the incoming revision is higher. Compare load totals and null counts before publishing.', 'Existing A at revision 3 has freight 90. A replay at revision 2 with freight 60 leaves 90. A new revision 4 with freight 105 replaces it.',
  ['Existing revision 5 stores 120. Revision 4 with 140 is replayed. What amount remains?', 120, 'The replay is stale.'],
  ['Existing revision 9 stores 300. Incoming revision 10 stores 315, then revision 8 stores 280. What amount remains?', 315, 'Apply the newer version and ignore the stale replay.']]
 ],
 assessment: [
  ['A timestamp value cannot be parsed. What should the pipeline do?', ['Use the load time', 'Quarantine the row and record the reason', 'Set it to the month start'], 1, 'Load time would silently fabricate event time.', 1],
  ['Two inputs have the same key and revision but different amounts. Choose the reliable action.', ['Take whichever arrives first', 'Sum the two amounts', 'Flag a conflict and withhold that key until resolved'], 2, 'An equal version with conflicting details violates the input contract.', 2]
 ],
 lab: ['Python + SQLite', 'Build a rerunnable shipment loader that keeps IDs as text, parses UTC event times, and reconciles input rows to usable rows and exceptions.',
  ['Read the CSV with order_id as a string. Trim identifiers, parse timestamps, and split invalid rows first.', 'Collapse exact repeats and document how newer revisions replace older ones. Use a SQLite table keyed by order_id and commit the loads in a transaction.', 'Run the same input a second time, then inject an older revision. Record the row count, amount and exception reasons.'],
  ['Three distinct source IDs after trimming: 001, 01 and 002.', 'One invalid timestamp, one exact retry and one superseded revision. The two current valid rows have freight 62 and 75.', 'A second load retains two rows and a freight total of 137.', 'A replay of 001 revision 1 does not replace revision 2.'],
  {'shipments.csv':'order_id,revision,event_time,freight\n001,1,2026-03-01T00:00:00Z,60\n001,2,2026-03-01T00:00:00Z,62\n001 ,2,2026-03-01T00:00:00Z,62\n01,1,2026-03-02T00:00:00Z,75\n002,1,bad-timestamp,50'}
 ]
},
{
 id:'freight-sql', track:'analytics', level:'Applied', title:'Cost-to-serve analytics in SQL',
 skills:['SQL joins, CTEs and window functions','NTILE deciles','GMV and freight KPIs','Freight lanes and split shipments','Seller and lane median benchmarks','Low-price/light-category analysis'],
 core:['c05','c06','c07','c08','c09','c10','c13'],
 lessons:[
 ['Choose the denominator', 'An order can contain multiple items and shipments. Calculate item GMV and shipment freight separately at order grain before joining. Use all eligible orders once for order metrics. Freight share is sum(freight) / sum(GMV). Use an explicit delivered-and-dated denominator for on-time rate and report exclusions.',
  'Order A has item GMV 60 + 40 and two shipments costing 10 + 5. Order B has item GMV 200 and freight 30. Freight share is 45 / 300 = 15%.',
  ['Totals are 42 freight and 350 GMV. Enter freight share as a percent.',12,'42 / 350 × 100 = 12.'],
  ['Across two orders, there is 200 and 300 of GMV and 14 and 26 of freight. Enter freight share as a percent.',8,'Use the ratio of totals: 40 / 500 = 8%.']],
 ['Compare like for like', 'Define the lane from seller origin to buyer destination. Compare interstate and intrastate freight on the same unit. Count distinct shipment IDs per order for a split flag. Use NTILE(10) OVER (ORDER BY item_price, item_id) for deterministic price buckets, then stratify by weight band. Small samples produce fewer than ten populated buckets.',
  'Mean interstate freight is 18 and intrastate is 12 on the same order basis. The premium is (18 / 12 − 1) = 50%. Comparing lanes with different weights may confound the result.',
  ['Comparable single orders cost 10 on average and split orders cost 24. Enter the split multiplier.',2.4,'24 / 10 = 2.4.'],
  ['Comparable interstate orders cost 27 on average and local orders cost 18. Enter the premium as a percent.',50,'(27 / 18 − 1) × 100 = 50.']],
 ['Measure actionable excess', 'Benchmark within seller × lane. Assign row number and partition count in a CTE, select one or two middle rows, average them, and join to those keys. Sum MAX(0, observed − benchmark). Exclude thin groups with a stated sample floor and show how much spend is covered.',
  'For same-seller same-lane shipment costs [8, 12, 20, 24], median is (12 + 20) / 2 = 16. Above-benchmark excess is 4 + 8 = 12. It is an opportunity estimate.',
  ['For [8, 10, 14, 18], enter the median.',12,'Average the middle pair, 10 and 14.'],
  ['For [10, 14, 16, 28], enter total excess above the same-group median.',14,'Median 15. Excess is 1 + 13 = 14.']]
 ],
 assessment:[
  ['The join of three item rows and two shipment rows produces six rows for one order. What fixes freight and GMV?', ['Average the six rows','Pre-aggregate each fact at order grain before joining','Keep the first row per order'],1,'Each source contributes its own totals exactly once.',0],
  ['Which ordering makes tied price deciles reproducible?', ['ORDER BY item_price, item_id with unique item_id','ORDER BY item_price with no tie break','ORDER BY lane only'],0,'The unique key creates a total ordering.',1]
 ],
 lab:['SQLite + Python','Use the synthetic shipment extract to write a cost-to-serve audit with an order CTE, a seller-lane median CTE, and an action memo.',
 ['Load both CSVs with one key per item and shipment. Group each fact by order_id before joining.', 'Compare states and split orders. Add a price decile with stable tie breaks and identify thin buckets.', 'On shipment-grain records, use ROW_NUMBER and COUNT over seller and lane. Average the middle ranks and report group excess.'],
 ['Order A has GMV 100, freight 15 and two shipments.', 'Overall GMV 300 and freight 45 reconcile to a 15% freight share.', 'S1 and lane X→Y has freight [5,10,30], median 10 and excess 20.', 'The memo states the weight/price comparison limits and shows coverage.'],
 {'items.csv':'item_id,order_id,gmv,weight_kg\n1,A,60,4\n2,A,40,1\n3,B,200,8','shipments.csv':'shipment_id,order_id,seller,origin,destination,freight,promised,delivered\n1,A,S1,X,Y,10,2026-04-03,2026-04-03\n2,A,S1,X,Y,5,2026-04-05,2026-04-06\n3,B,S1,X,Y,30,2026-04-04,2026-04-04'}]
},
{
 id:'kpi-report', track:'analytics', level:'Senior', title:'Management reporting and KPI governance',
 skills:['Management reporting','KPI definitions','Dashboard and PowerPoint storytelling','Requirements and decision memos','Standard work and reporting reconciliation'],
 core:['c14','c24'],
 lessons:[
 ['Collect decision requirements', 'For each audience, agree the decision, owner, reporting cutoff, source, metric grain, exclusions, and action threshold. Separate input availability from business performance. Capture exceptions before declaring a KPI green.',
  'Purchasing wants a freight mitigation priority. The metric owner agrees to paid orders by booking month. An incomplete feed produces a data status, not a green KPI.',
  ['A feed missed cutoff. Which status is defensible?', ['Green','Data incomplete with as-of time','Zero spend'],1,'A missed feed does not support a performance judgment.'],
  ['A report must reconcile to posted freight. Which field anchors its period?', ['The refresh time','Posting date agreed with finance','Latest file name'],1,'The period follows the agreed finance grain and cutoff.']],
 ['Build a decision-ready readout', 'Use one headline per slide. Put the metric, comparison baseline and units in the first visual. Show magnitude, driver, recommendation and owner. Express ratio changes in percentage points when subtracting percentages.',
  'Freight share rises from 14% to 16%. The move is +2 points. A driver view shows which lanes contributed, followed by a pilot decision.',
  ['On-time delivery moves from 94% to 91%. What is the signed change in percentage points?',-3,'91 − 94 = −3.'],
  ['Budget attainment improves from 72% to 79%. Enter the signed change in percentage points.',7,'79 − 72 = 7.']],
 ['Publish with a control gate', 'A runbook specifies input naming, cutoff, refresh steps, tie-outs, exception handling, owner and rollback. Verify row control totals and money against the independent data owner. Review overrides and record any metric version change.',
  'Signed-off freight is 122,000 but the refreshed KPI shows 118,000. Halt publication and isolate the 4,000 shortfall by month and lane.',
  ['Independent source reports 815 and report shows 803. Enter the absolute unreconciled amount.',12,'815 − 803 = 12.'],
  ['The report is 2,240 and the approved source is 2,310. Enter the absolute gap.',70,'A gap of 70 needs triage before release.']]
 ],
 assessment:[
  ['The deck needs a concrete decision for one expensive lane. Which headline works?', ['Freight analysis','Pilot shipment consolidation on Lane X and measure freight per order','Explore several ideas eventually'],1,'This connects the finding to a bounded decision.',1],
  ['A recurring report refresh is moving to another owner. What makes the handoff testable?', ['A runbook with inputs, tie-outs and a dry run','The owner’s previous slide deck alone','A screen recording without controls'],0,'The new owner can reproduce and verify the report.',2]
 ],
 lab:['PowerPoint + spreadsheet','Create a three-slide operations review and a one-page report production runbook.',
  ['In the CSV, compute freight / GMV by period and lane in Excel. Compare current status with the approved cutoff.', 'In PowerPoint use Insert > Chart (clustered bar) for baseline and current freight by lane. Enter the verified values, label units and write a one-line recommendation rather than a generic chart title. Use an explicit data snapshot for this deck.', 'Add an action slide with owner and threshold. Export a PDF, inspect its charts and slide order, and document the control totals and missing-feed response in the handoff.'],
 ['Freight share moves from 15% to 18% overall.', 'Lane A accounts for 30 of the 30 incremental freight units.', 'Dashboard and deck totals tie to the CSV and use consistent grain and units.', 'The owner, pilot success criterion, checkpoint and missing-feed response are written down.'],
 {'review.csv':'period,lane,freight,gmv\nBaseline,A,100,500\nBaseline,B,50,500\nCurrent,A,130,500\nCurrent,B,50,500'}]
}
];
