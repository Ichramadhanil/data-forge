export const officeModules = [
{
 id:'spreadsheet', track:'reporting', level:'Foundation', title:'Excel tables, formulas and reconciliations',
 skills:['Excel tables, lookups and aggregations','PivotTables','Budget workbook controls'],
 lessons:[
 ['Make a table from source rows','Use one header row, one record per row and consistent data types. Format as a table to extend formulas when rows are appended. Source IDs remain text and blank amounts remain blank until reviewed.','Amounts 12, blank and 0 represent an observed cost, missing cost and a true zero. A completeness check counts two recorded amounts.',
 ['A cost column contains 15, blank, 0 and 10. How many numeric entries does COUNT return?',3,'Zero is numeric. A blank is absent.'],
 ['A budget column contains blank, 0, 4 and 6. How many entries are numeric?',3,'COUNT includes the zero and the two positive entries.']],
 ['Look up by key and aggregate','Use XLOOKUP(lookup, keys, values, "Missing", 0) for an exact unique key. Check COUNTIF(keys,key)=1 before relying on it. Use SUMIFS(sum_range, criteria_range, criterion) to add a segment.',
 'If two rows have lane A with cost 8 and 12, SUMIFS for lane A returns 20. If a lookup key occurs twice, XLOOKUP returns a match but the data needs review.',
 ['Two costs in Ops are 20 and 5, plus 10 in IT. What is SUMIFS for Ops?',25,'Add only the two Ops amounts.'],
 ['Spend rows are East 16, West 9, East 24. What is the East total?',40,'16 + 24 = 40.']],
 ['Separate calculation and controls','Keep source, assumptions, model and checks in separate tabs. Use absolute or structured references for constants. Compare independent controls at the same cutoff and grain. In a pivot, sum the amount and count records separately.',
 'A pivot says 290 and the signed-off same-period total is 300. Difference (report − control) is −10 and release waits for reconciliation.',
 ['Report is 510 and independent total is 500. Enter report minus control.',10,'510 − 500 = 10.'],
 ['Report is 895 and independent total is 900. Enter report minus control.',-5,'895 − 900 = −5.']]
 ],
 assessment:[['What should happen if the unit-price lookup key has two matches?', ['Use approximate match','Flag the duplicate and resolve the key grain','Average every price in the workbook'],1,'An exact lookup cannot decide which duplicate is authoritative.',1],['A workbook check comparing two cost totals fails. What should you inspect first?', ['Different periods, filters and row grain','Theme and font size','Chart color palette'],0,'The totals must describe the same population.',2]],
 lab:['Microsoft Excel','Build a departmental spend workbook with a source table, lookup, pivot and control tab.',['Import both CSVs. Create tables and flag IDs with missing or duplicate owners before the lookup.','Add department with XLOOKUP and sum posted cost by department using SUMIFS and a pivot. Compare against the source total.','Append one Ops row with cost 15 and refresh the pivot. Record the expected movement.'],['Original total = 55, Ops = 35 and IT = 20.','Updated total = 70, Ops = 50 and IT = 20.','Zero or blank cost has an explicit interpretation.','The formula and pivot outputs tie to the independent control.'],{'spend.csv':'id,owner,cost\n01,A,25\n02,A,10\n03,B,20','owners.csv':'owner,dept\nA,Ops\nB,IT'}]
},
{
 id:'power-query', track:'reporting', level:'Applied', title:'Multi-source consolidation in Power Query',
 skills:['Power Query M','Append, merge and unpivot','Schema drift and exception tables'],
 lessons:[
 ['Append and declare types','Use Excel Data > Get Data to import the feeds. Rename aliases to canonical headers, then append with Table.Combine. Decide whether missing columns fail validation or become null. Declare numeric/date types with the source locale and preserve IDs as text.',
 'A web feed has [ID, Amount], a store feed [ID, Cost]. Rename Cost to Amount before appending. Without the rename they remain separate columns.',
 ['Feed A has 12 rows and feed B 8, all valid and disjoint. How many rows after append?',20,'Append stacks rows after aligning headers by name.'],
 ['Feed A has 9 rows and feed B 13. No filters or deduplication. How many rows after append?',22,'9 + 13 = 22.']],
 ['Join dimensions safely','Merge using a left join to keep source spend rows. Before expansion, check the match count is at most one per key. Rows with zero matches belong in an exception list. Table.UnpivotOtherColumns converts repeated period columns into rows.',
 'Table.NestedJoin(Spend, {"ID"}, Owners, {"ID"}, "Owner", JoinKind.LeftOuter) adds a table column. If one spend row matches two owners, expanding it will double the spend.',
 ['One spend row matches 3 owner rows. How many rows after expansion?',3,'Expansion emits one row per match.'],
 ['A source row with cost 35 expands to two matches. What is the inflated total for that key?',70,'35 × 2 = 70.']],
 ['Audit a repeatable refresh','Create staging, clean and exceptions queries. Keep source file, scenario and refresh date in the audit view. Require eligible input = loaded + rejected + removed exact repeats. Use a before/after record and cost total to detect partial refresh.',
 '32 staged = 28 loaded + 3 rejected + 1 exact repeat. Exclude the invalid IDs in the reporting output but keep their provenance in the audit.',
 ['86 staged, 4 rejected and 2 repeats. How many loaded?',80,'86 − 4 − 2 = 80.'],
 ['Expected 95 inputs, 5 rejected and 3 repeats. If output is 84 rows, enter the number of unexplained missing rows.',3,'Expected output 87. The difference is 3.']]
 ],
 assessment:[['The source has Jan, Feb and Mar columns and a cost-center key. How should time periods become one field?', ['Unpivot the month columns','Merge by the cost center','Append a blank table'],0,'Unpivot turns month headers into period values.',1],['A feed arrives with a new Amount alias. What control belongs before append?', ['Canonicalize known aliases and validate required columns','Remove amount columns from both feeds','Coerce every field to number'],0,'An explicit schema makes changes detectable.',0]],
 lab:['Excel Power Query','Consolidate two synthetic exports, keep the origin column and quarantine rows without an approved owner.',['Load the CSV files as SourceA, SourceB and Owners queries. Preserve ID as text during import. Read the M starter in the Advanced Editor for a separate combined query.','Add the unique owner lookup. Expand Dept and split unmatched records. Keep source identity for each exception.','Refresh twice and capture both the clean and exception summaries.'],['Four rows staged, three published, one quarantined.','Published total = 65. Missing owner ID 099 has amount 8.','ID 001 is not transformed into 1.','The second refresh produces identical totals.'],{'source-a.csv':'ID,Amount\n001,10\n002,20','source-b.csv':'ID,Cost\n003,35\n099,8','owners.csv':'ID,Dept\n001,Ops\n002,IT\n003,Ops','combine.pq':'let\n    A = Table.AddColumn(SourceA, "Origin", each "A", type text),\n    B = Table.AddColumn(Table.RenameColumns(SourceB, {{"Cost", "Amount"}}), "Origin", each "B", type text),\n    Appended = Table.Combine({A, B}),\n    Typed = Table.TransformColumnTypes(Appended, {{"ID", type text}, {"Amount", type number}}, "en-US")\n    // Next: validate Owners keys, merge and split unmatched rows.\nin\n    Typed\n'}]
},
{
 id:'vba-automation', track:'reporting', level:'Advanced', title:'VBA orchestration and repeatable report release',
 skills:['Excel VBA','Refresh and export control','Power Query automation','Standard-work handoff'],
 lessons:[
 ['Reference the intended workbook','In VBA, start with Option Explicit. Use ThisWorkbook.Worksheets("Checks").Range("B2").Value, so the active sheet cannot redirect the macro. Keep input, control and export paths in named cells.',
 'When a second workbook is open, ActiveWorkbook may point to it. ThisWorkbook is the workbook containing the running VBA code.',
 ['Which reference keeps a macro focused on its own workbook?', ['ThisWorkbook','ActiveSheet','Selection'],0,'Explicit workbook ownership avoids UI-dependent writes.'],
 ['A user clicks another workbook during refresh. Which object remains tied to the macro workbook?', ['ActiveWorkbook','ThisWorkbook','ActiveWindow'],1,'ThisWorkbook resolves to the code host.']],
 ['Refresh, wait and check','For connections that support it, disable background refresh or use the documented completion mechanism. RefreshAll may return before background work is complete. Validate cutoff, row count and signed control only after completion. Export a dated report only after every gate passes.',
 'Source total = 240, workbook total = 239 and tolerance = 0. Gate fails. Record the exception and keep the last approved export.',
 ['Approved 412 and report 410. Enter the absolute gap.',2,'Abs(410 − 412) = 2.'],
 ['Approved 990 and report 980. Enter the absolute gap.',10,'Abs(980 − 990) = 10.']],
 ['Restore and make failures observable','Place error handling before operations. Capture the previous Application settings and restore them on success and error. Log stage, reason and timestamp. A bounded wait avoids a stuck run. Keep a runbook for manual reconciliation.',
 'On Error GoTo Failed directs an error to a handler. Save Err.Description before cleanup. On failure, do not overwrite the last approved export.',
 ['In a failing refresh, which behavior preserves evidence?', ['Publish the partial report','Log the stage and restore settings','Suppress errors and retry forever'],1,'The original failure remains observable.'],
 ['A macro times out waiting for the input. What should be published?', ['A draft under the approved name','The partial refresh','Leave the last approved report in place'],2,'The gate never approved a new result.']]
 ],
 assessment:[['Why is RefreshAll followed immediately by PDF export risky?', ['Background refresh may still be running','PDF layout changes formulas','VBA cannot save files'],0,'Validate completed refresh before export.',1],['A macro changed EnableEvents and then failed. Which value should cleanup restore?', ['Always True','Always False','The value captured before execution'],2,'The caller may have had events disabled already.',2]],
 lab:['Excel desktop with VBA','Create a macro-enabled workbook around the Power Query lab. Provide a controlled refresh procedure and a regression log.',['Record baseline output and add a signed-off total to Checks!B2. Code the workbook references explicitly.','Wait for query completion in the environment. Compare output and control totals. Export only when they match and log success or failure.','Test a control mismatch and an unavailable source, then rerun after restoration.'],['A reconciled 65-unit output exports once to its dated artifact.','A 64-unit control triggers a readable gate failure before export.','Refresh error preserves the old approved artifact and restores settings.','Another user can rerun the workflow using the runbook.'],{'run-log.csv':'timestamp,stage,expected,observed,status,reason\n,refresh,65,,,\n,tie-out,65,,,\n,export,65,,,'}]
},
{
 id:'power-bi', track:'reporting', level:'Senior', title:'Power BI semantic models and DAX',
 skills:['Power BI','DAX measures and filter context','Star schema','KPI cards and dashboard QA'],
 lessons:[
 ['Model at defensible grain','Load a fact table at one row per order or shipment and dimensions for date, lane and category. Use unique dimension keys and one-to-many filters into the fact. Align the date relationship with the analysis date. Test unmatched dimension keys.',
 'Fact[LaneKey] contains A and B. DimLane must contain A and B once each. An A/B slicer should reduce fact rows without duplicating them.',
 ['Three valid fact rows all map to one unique dimension row. How many fact rows remain?',3,'A dimension supplies attributes without multiplying facts.'],
 ['Which is the appropriate date-side grain for an active one-to-many relationship?', ['One date per fact row','One date per date-table row','One row per month label with repeated values'],1,'The dimension key must be unique.']],
 ['Write measures with correct denominators','Measures recalculate in filter context. Freight = SUM(Orders[Freight]). GMV = SUM(Orders[GMV]). Freight Share = DIVIDE([Freight],[GMV]). Count delivered-and-dated orders separately, then define On Time Rate as on-time divided by that count.',
 'Lane A freight 5 / GMV 20, lane B freight 5 / GMV 80. Grand total = 10 / 100 = 10%. It is computed over the full filter context.',
 ['Rows have (freight, GMV) (6,30) and (9,120). Enter the total percentage.',10,'15 / 150 × 100 = 10.'],
 ['Current context contains cost 20 and 30, GMV 100 and 150. Enter total freight share as percent.',20,'50 / 250 × 100 = 20.']],
 ['Test slices and filter overrides','CALCULATE evaluates a measure under modified filter context. For a lane share of overall freight use DIVIDE([Freight], CALCULATE([Freight], REMOVEFILTERS(DimLane))) to remove lane filters while retaining date. Specify how blank denominators are shown.',
 'Within one month lane A has 20 of total freight 80. Its share is 25%. Changing the month changes both numerator and denominator.',
 ['Lane B is 12 and the same-period total is 60. Enter lane share as percent.',20,'12 / 60 × 100 = 20.'],
 ['A is 18, B is 42 under the selected month. Enter A share of all-lane freight as percent.',30,'18 / (18 + 42) × 100 = 30.']]
 ],
 assessment:[['What should DIVIDE return by default when the denominator is zero?', ['An infinite value','A BLANK result','The numerator unchanged'],1,'Default BLANK represents a missing or undefined ratio.',1],['A visual must retain month context and remove lane context for its denominator. Which filter can be removed?', ['All tables','DimDate','DimLane'],2,'Only the intended dimension is cleared.',2]],
 lab:['Power BI Desktop','Build a one-page freight dashboard with a date dimension, lane dimension and eight DAX measures.',['Load the CSV into Orders and ensure the numeric columns have numeric types. Define a unique calendar table and DimLane. Relate calendar date and lane keys one-to-many to Orders.','Add each measure using Model > New measure. Start from the provided three measures then implement Delivered Dated Count, On-Time Count, On-Time Rate, Average Delivery Days and All-Lane Share. Use COUNT(Orders[delivery_days]) for eligible rows and filter On-Time Count to eligible rows with on_time = 1.','Place KPIs and visuals by month, lane and category. Filter lane A and test month and grand totals. Add a slice with no deliveries and verify the blank result.'],['Total freight 45, GMV 300 and freight share 15%.','Two eligible orders, one on time and average delivery 4 days.','Lane A Freight Share = 10%, and its share of all-lane freight is about 22.22%.','A blank denominator displays blank and the deck states the eligibility rule.'],{'orders.csv':'order_id,month_start,lane,category,freight,GMV,on_time,delivery_days\n1,2026-04-01,A,light,10,100,1,3\n2,2026-04-01,B,heavy,30,150,0,5\n3,2026-04-01,B,light,5,50,,','starter-measures.dax':'// Create each measure separately.\nFreight = SUM(Orders[freight])\n\nGMV = SUM(Orders[GMV])\n\nFreight Share = DIVIDE([Freight], [GMV])\n'}]
}
];
