// Interview Arena — Excel, Power Query, VBA, Power BI, PowerPoint and openpyxl.
// Desktop-tool tests: download the files, build the artifact in the real tool, enter the results.

const salesCsv = `order_id,date,region,product,units,unit_price
1001,2026-01-04,West,P1,10,25
1002,2026-01-09,East,P2,4,80
1003,2026-01-15,West,P3,6,40
1004,2026-01-22,North,P1,8,25
1005,2026-02-02,West,P2,5,80
1006,2026-02-08,East,P4,3,120
1007,2026-02-14,West,P1,12,25
1008,2026-02-20,North,P3,7,40
1009,2026-03-01,East,P1,9,25
1010,2026-03-07,West,P5,2,150
1011,2026-03-15,North,P2,6,80
1012,2026-03-21,East,P3,10,40
`;
const costsCsv = `product,std_cost
P1,15
P2,50
P3,22
P4,70
`;
const months = ['2025-01','2025-02','2025-03','2025-04','2025-05','2025-06','2025-07','2025-08','2025-09','2025-10','2025-11','2025-12','2026-01','2026-02','2026-03'];
const daxCsv = 'date,category,amount\n' + months.flatMap((m,i)=>[`${m}-01,A,${100+5*i}`,`${m}-01,B,${60+3*i}`]).join('\n') + '\n';

export const biSkills = [
{
  id:'excel-modeling', domain:'bi', title:'Excel modelling: lookups, SUMIFS and PivotTables', cv:'Excel', roles:['da','fpa','pmo'],
  learn:['spreadsheet'],
  signals:['Uses tables and structured references instead of hard-coded ranges','Picks XLOOKUP/INDEX-MATCH with exact match and visible fallbacks','Builds control totals that reconcile to source','Keeps inputs, calculations and outputs separate'],
  plan:['Convert data to a Table','Add lookups with an explicit "Missing" fallback','Summarise with SUMIFS or a PivotTable','Add a check cell that ties the summary to the source'],
  mcq:[
    ['VLOOKUP(A2, Rates, 2) returns a wrong but plausible cost. Most likely cause?',['The 4th argument is omitted, so it does an approximate match on unsorted data','Rates has too many columns','A2 is text','Excel version'],0,'Without FALSE (or 0) VLOOKUP does an approximate match. Always use exact match for IDs.'],
    ['Which formula sums West revenue for February when B holds dates?',['=SUMIF(Region,"West",Revenue)','=SUMIFS(Revenue,Region,"West",Date,">="&DATE(2026,2,1),Date,"<"&DATE(2026,3,1))','=SUM(IF(Region="West",Revenue))','=COUNTIFS(Region,"West")'],1,'SUMIFS with a half-open date range is exact and fast.'],
    ['Your model uses =B2*1.08 in 400 cells. An interviewer asks how you would improve it.',['Put 1.08 in a named input cell and reference it','Use a macro','Color the cells yellow','It is fine'],0,'Hard-coded constants hide assumptions. One input cell makes the model auditable and changeable.'],
    ['A PivotTable shows Count of Revenue instead of Sum. Why?',['The revenue column contains text or blanks','PivotTables always count','The table is too large','Wrong Excel version'],0,'Text values make Excel default to Count. Clean the column to numbers.'],
    ['XLOOKUP advantage over VLOOKUP?',['It can look left, defaults to exact match and has a built-in if_not_found argument','It is faster on all data','It works without data','It sorts the result'],0,'XLOOKUP is exact by default, returns from any column and handles missing keys cleanly.'],
    ['How do you prove a summary sheet is right?',['Trust the formulas','A check cell: total of the summary minus total of the source equals zero','Ask a colleague','Recalculate twice'],1,'A visible reconciliation is the evidence interviewers and auditors expect.'],
  ],
  prompts:[
    ['Walk me through how you build an Excel model someone else can audit.',['Inputs, calculations, outputs on separate sheets','Tables and named ranges, no hard-coded numbers','Consistent formulas across rows','Check cells and a check summary','A short notes or assumptions tab'],'How do you hand it over to a colleague?'],
    ['A lookup returns #N/A for 3% of rows. What do you do?',['Find why: trailing spaces, type mismatch, missing keys','Fix the cause with TRIM or VALUE, not IFERROR blanket','Show missing keys explicitly','Report the coverage','Add the fix to the refresh process'],'Why is wrapping everything in IFERROR dangerous?'],
    ['When would you use Power Query instead of formulas?',['Repeating the same cleaning every period','Combining many files or sources','Large data that slows formulas','Need an auditable step history','Keep formulas for calculation logic'],'What stays in formulas?'],
  ],
  tasks:[
    {id:'ex-1', kind:'numeric', title:'Live Excel test: margin with lookups', minutes:25, level:'Onsite',
      brief:'Download sales.csv and costs.csv. In Excel, add revenue (units × unit_price), look up std_cost with exact match, and build the answers. Products without a standard cost stay out of the margin calculation but are counted.',
      files:[['sales.csv',salesCsv],['costs.csv',costsCsv]],
      fields:[['Total revenue (all orders)',3755,0.5,''],['Gross margin % on orders with a known cost',40.6,0.1,'%'],['West revenue in February',700,0.5,''],['Orders whose product has no standard cost',1,0,'orders'],['Largest region-month revenue (any region, any month)',700,0.5,'']],
      solution:'Revenue 3,755. Known-cost revenue 3,455, cost 2,051, margin 1,404/3,455 = 40.6%. West February: 1005 (400) + 1007 (300) = 700. P5 has no cost. Largest region-month cell is West-February 700.',
      followups:['Show the check cell that proves the PivotTable ties to the data','How would you flag the missing cost on the report?']},
    {id:'ex-2', kind:'numeric', title:'Spot the lookup bug', minutes:10, level:'Phone screen',
      brief:'Rates are listed unsorted as P3 22, P1 15, P4 70, P2 50. A colleague wrote =VLOOKUP("P2", Rates, 2) (no 4th argument) and =VLOOKUP("P2", Rates, 2, FALSE). Think about what Excel does, then answer.',
      fields:[['Correct cost for P2 (exact match)',50,0,''],['Does the approximate formula reliably return 50? (1 = yes, 0 = no)',0,0,'']],
      solution:'Exact match returns 50. Approximate match assumes ascending order and does a binary search, so on unsorted data the result is unreliable even when it happens to look right.',
      followups:['How would you find every VLOOKUP without FALSE in a workbook?']},
  ],
},
{
  id:'power-query', domain:'bi', title:'Excel Power Query and multi-source consolidation', cv:'Excel (Power Query); automated multi-source consolidation', roles:['da','fpa','pmo'],
  learn:['power-query'],
  signals:['Sets types early and handles locale-specific dates','Appends sources into one canonical schema','Removes duplicates by a stated key and quarantines bad rows','Explains query folding and refresh behaviour'],
  plan:['Profile each source: headers, delimiters, locales','Rename to one schema and set types with the right locale','Append, trim, deduplicate on the key','Route errors to a quarantine query and count them'],
  mcq:[
    ['A source uses DD/MM/YYYY and Power Query reads 07/01/2026 as 1 July. Fix?',['Change type with locale (e.g., English UK) for that column','Format the cells in Excel','Add one month','Use text'],0,'"Using Locale" tells Power Query how to parse that source\'s dates.'],
    ['Unpivot Other Columns on a wide budget with blank months does what to blanks?',['Keeps them as zero','Drops null cells from the result','Errors','Duplicates them'],1,'Unpivot removes null values. Count rows before and after so the drop is intentional.'],
    ['What is query folding?',['Pushing transformation steps back to the source system as a native query','Collapsing steps in the UI','Compressing the file','Merging queries'],0,'Folding makes the source do the work, which matters for big databases.'],
    ['Merge Queries with Left Outer and then Expand duplicates rows. Why?',['The right table has repeated keys','Left Outer always duplicates','Expanding is broken','The left table is sorted'],0,'Same fan-out rule as SQL. Deduplicate or aggregate the right side first.'],
    ['Best way to combine 40 monthly files with the same layout?',['Copy-paste','From Folder + Combine Files with a sample-file transform','Open each and append manually','VBA only'],1,'Folder sources pick up new files on refresh with no manual steps.'],
    ['Rows with "n/a" in the amount column after a type change become…',['Zero','Errors, which you can keep in a quarantine query via Keep Errors','Blank text','Deleted automatically'],1,'Keep Errors in one query and Remove Errors in the main one, then report the count.'],
  ],
  prompts:[
    ['Describe how you automated the weekly management report consolidation.',['Agreed required content with users first','Connected sources with Power Query','Standardised schema, types and keys','VBA for refresh, checks and release','Documented as standard work; saved ~8 hours/week'],'What broke first after go-live and how did you handle it?'],
    ['How do you make a Power Query refresh safe when a source changes its headers?',['Rename by position or with a mapping table','Fail loudly on missing columns','Profile and count rows per source','Quarantine errors','Test with a changed sample file'],'How would you alert the owner?'],
    ['Power Query vs. VBA vs. formulas: when each?',['Power Query for repeatable data preparation','Formulas for live calculations','VBA for orchestration and UI steps PQ cannot do','Avoid duplicating logic across layers','Document where each rule lives'],'What would you move to Python or a database?'],
  ],
  tasks:[
    {id:'pq-1', kind:'numeric', title:'Live test: consolidate three regional files', minutes:30, level:'Onsite',
      brief:'Load the three files into Power Query. south.csv uses semicolons, DD/MM/YYYY dates and thousands separators. Normalise to order_id (trimmed, upper case), date and amount. Remove exact duplicates after normalising. Send rows whose amount is not a number to a quarantine query.',
      files:[['north.csv','OrderID,Date,Amount\nN1,2026-01-03,1200\nN2,2026-01-05,450\nN3,2026-01-07,300\n'],['south.csv','order_id;order_date;amount_jpy\nS1;07/01/2026;"1,500"\nS2;08/01/2026;"2,250"\nS2;08/01/2026;"2,250"\nS3;09/01/2026;n/a\n'],['east.csv','Order,Date,Amount\ne1 ,2026-01-10,800\nE2,2026-01-11,950\nE1,2026-01-10,800\n']],
      fields:[['Clean rows in the combined table',7,0,'rows'],['Duplicate rows removed',2,0,'rows'],['Rows in quarantine',1,0,'rows'],['Total amount of clean rows',7450,0.5,''],['Total amount dated on or after 8 January 2026',4000,0.5,'']],
      solution:'North 3 + South S1, S2 + East E1, E2 = 7 clean rows. Duplicates: the second S2 and E1 after trim/upper. S3 is quarantined. Total 7,450. On or after 8 Jan: S2 2,250 + E1 800 + E2 950 = 4,000. Reading south dates as MM/DD gives 5,500, which is the trap.',
      followups:['Where would you store the quarantine for the business owner?','How would you detect a fourth file arriving with new headers?']},
    {id:'pq-2', kind:'numeric', title:'Unpivot a wide budget', minutes:15, level:'Phone screen',
      brief:'Unpivot budget_wide.csv to cost_center, month, amount with Unpivot Other Columns (blank cells are dropped).',
      files:[['budget_wide.csv','cost_center,Jan,Feb,Mar,Apr,May,Jun\nCC10,100,110,120,130,140,150\nCC20,80,80,85,90,95,100\nCC30,60,,65,70,,75\n']],
      fields:[['Rows after unpivot',16,0,'rows'],['CC20 Q1 total',245,0,''],['H1 total for all cost centres',1550,0,''],['CC30 average of non-blank months',67.5,0.01,'']],
      solution:'18 cells minus 2 blanks = 16 rows. CC20 Q1 = 80+80+85 = 245. Totals: CC10 750, CC20 530, CC30 270, so 1,550 in total. CC30 averages 270/4 = 67.5 over the months it has.',
      followups:['Should blanks be zero or missing in the budget? Who decides?']},
  ],
},
{
  id:'vba', domain:'bi', title:'Excel VBA automation', cv:'Excel (VBA); automated report release', roles:['da','fpa','pmo'],
  learn:['vba-automation'],
  signals:['Reads and writes ranges in bulk instead of cell by cell','Finds the last row robustly','Handles errors and restores application settings','Logs what the macro did'],
  plan:['Turn off ScreenUpdating and set Calculation manual, restore on exit','Find last row with End(xlUp) from the bottom','Read ranges into arrays, process, write back once','Add an error handler and a run log'],
  mcq:[
    ['Most robust way to find the last used row in column A?',['Range("A1").End(xlDown).Row','Cells(Rows.Count, "A").End(xlUp).Row','ActiveSheet.UsedRange.Rows.Count','Range("A:A").Count'],1,'Coming up from the bottom skips blank gaps inside the data. xlDown stops at the first blank.'],
    ['Why turn off Application.ScreenUpdating in a long macro?',['It changes results','It avoids redrawing the screen for every change, which is much faster','It is required for loops','It hides errors'],1,'Speed. Turn it back on in the exit path, including after errors.'],
    ['On Error Resume Next at the top of a macro is risky because…',['It hides every error so the macro can finish with wrong results','It is slow','It is deprecated','It disables loops'],0,'Use it narrowly around one expected failure, then reset with On Error GoTo 0.'],
    ['Writing 50,000 values: which is fastest?',['Loop with Cells(i,1).Value = x','Fill a Variant array and assign it to the range once','Copy-paste each cell','Use Select then ActiveCell'],1,'One read and one write across the COM boundary instead of 50,000.'],
    ['A refresh macro must never publish a half-updated report. Design?',['Refresh, run checks, and only then copy to the release sheet; otherwise stop and log','Publish then check','Ask users to wait','Refresh twice'],0,'A release gate: checks pass before the published version changes.'],
    ['Option Explicit at the top of a module…',['Forces variable declaration, so typos become compile errors','Makes code faster','Enables error handling','Is only for classes'],0,'It catches misspelled variable names that would otherwise create silent new variables.'],
  ],
  prompts:[
    ['Walk me through the VBA in your weekly report automation.',['Refresh Power Query connections in order','Run data checks before release','Copy values to the release version','Log run time, row counts and failures','Restore settings in an error handler'],'How would someone else run it while you are on leave?'],
    ['How do you make a macro safe to run twice?',['Idempotent steps: clear and rebuild instead of appending','Check whether today\'s release already exists','Use a run log','Back up before overwriting','Confirm with the user'],'What would you do if a run fails halfway?'],
    ['When should you stop using VBA?',['When data is large or shared across teams','When the process needs a schedule without a desktop','When security policy blocks macros','Move to Power Query, Python or a database','Keep VBA for desktop UI glue'],'How would you migrate a VBA process gradually?'],
  ],
  tasks:[
    {id:'vb-1', kind:'numeric', title:'Trace the macro', minutes:10, level:'Phone screen',
      brief:'Column B rows 2–6 hold 120, 80, 150, (empty), 101. Column A rows 1–10 are filled, A11 is empty and A12 is filled.\nFor i = 2 To 6: If Cells(i, 2).Value > 100 Then total = total + Cells(i, 2).Value: Next i',
      fields:[['Value of total after the loop',371,0,''],['Value of i after the loop finishes',7,0,''],['Range("A1").End(xlDown).Row',10,0,''],['Cells(Rows.Count, "A").End(xlUp).Row',12,0,'']],
      solution:'120 + 150 + 101 = 371; the empty cell compares as 0. The loop counter ends at 7. xlDown stops at row 10, before the gap. xlUp from the bottom finds row 12.',
      followups:['Which last-row method would you use in the report macro and why?']},
    {id:'vb-2', kind:'case', title:'Design a safe refresh-and-release macro', minutes:30, level:'Onsite',
      brief:'The weekly report merges six source files. Files saved after the 18:00 Thursday cutoff must wait for next week. This week the files were saved at 16:40, 17:55, 18:00, 18:05, 09:30 (Thursday) and 19:10. Write the pseudo-code for the macro, then answer.',
      fields:[['Files included this week (saved strictly before 18:00)',3,0,'files'],['Files deferred',3,0,'files']],
      rubric:['Settings (ScreenUpdating, Calculation, EnableEvents) are turned off and restored in all exit paths','Sources are refreshed and checked before anything is published','Checks include row counts, control totals and the cutoff rule','Release copies values to a dated output only when checks pass','Errors are caught, logged with a reason and shown to the user','A run log records start, end, rows and result'],
      solution:'Strictly before 18:00: 16:40, 17:55 and 09:30 → 3 files. 18:00 itself is at the cutoff, so it waits under a "before" rule; state the rule explicitly in the interview.',
      followups:['Would you treat 18:00 exactly as late? How would you confirm with users?']},
  ],
},
{
  id:'powerbi-dax', domain:'bi', title:'Power BI semantic models and DAX', cv:'Power BI (DAX) dashboards; eight DAX measures', roles:['da','fpa'],
  learn:['power-bi'],
  signals:['Builds a star schema with a marked Date table','Explains filter context vs row context','Uses CALCULATE, ALL/ALLEXCEPT and DIVIDE correctly','Validates measures against a source total'],
  plan:['Model: facts, dimensions, one-to-many single-direction','Base measures first, then ratios and time intelligence','Test each measure in a table visual against SQL or Excel','Document each measure\'s definition'],
  mcq:[
    ['CALCULATE([Revenue], ALL(Product)) in a visual sliced by product returns…',['The product\'s revenue','Revenue for all products regardless of the product filter','Blank','An error'],1,'ALL removes filters on Product, so each row shows the grand total for the other active filters.'],
    ['A calculated column vs a measure: which is evaluated at query time in filter context?',['Calculated column','Measure','Both','Neither'],1,'Columns are computed at refresh per row. Measures are evaluated for each cell in the current filter context.'],
    ['TOTALYTD returns wrong results. Most likely missing piece?',['A continuous Date table marked as the date table and related to the fact','A sort order','A slicer','A calculated column'],0,'Time intelligence needs a complete, contiguous date table.'],
    ['Why use DIVIDE(a, b) instead of a / b?',['It returns blank (or an alternate value) instead of an error when b is 0','It is more precise','It rounds','It is required for percentages'],0,'Safe division keeps visuals clean.'],
    ['A bidirectional relationship between Sales and Customer may cause…',['Faster reports','Ambiguous filter paths and unexpected totals','Fewer rows','Nothing'],1,'Keep single-direction filters from dimension to fact unless there is a specific reason.'],
    ['Row context becomes filter context when…',['You use SUMX','A measure is referenced inside an iterator (context transition via CALCULATE)','You add a slicer','Always'],1,'Referencing a measure inside an iterator wraps it in CALCULATE, converting the current row to filters.'],
  ],
  prompts:[
    ['Explain filter context and row context with an example from your dashboard.',['Filter context comes from slicers, visuals and CALCULATE','Row context exists in calculated columns and iterators','Context transition when a measure is used in an iterator','Example: on-time rate per state','How you tested it against SQL'],'Where did context bite you in practice?'],
    ['How did you design the eight measures for the cost-to-serve dashboard?',['Base measures: GMV, freight, orders','Ratios with DIVIDE: freight share, on-time rate','Eligibility rules inside CALCULATE filters','Time comparisons on a Date table','Each measure tied out to the SQL result'],'Which measure was hardest to get right?'],
    ['A report is slow. How do you diagnose it?',['Performance Analyzer per visual','Check model size and high-cardinality columns','Simplify heavy iterators and FILTER on whole tables','Reduce visuals per page','Aggregate tables or incremental refresh'],'What is the VertiPaq engine optimising for?'],
  ],
  tasks:[
    {id:'dx-1', kind:'numeric', title:'Live Power BI test: time intelligence', minutes:30, level:'Onsite',
      brief:'Load sales_monthly.csv, create a Date table and relate it. Build Revenue, Revenue YTD, Revenue PY YTD, YoY % and Category share (with ALL on category). Read the values for March 2026.',
      files:[['sales_monthly.csv',daxCsv]],
      fields:[['Revenue YTD at March 2026',792,0.5,''],['Revenue PY YTD (Jan–Mar 2025)',504,0.5,''],['YoY % on YTD',57.1,0.1,'%'],['Category A share of Q1 2026 revenue',62.5,0.1,'%']],
      solution:'Q1 2026: A = 160+165+170 = 495 and B = 96+99+102 = 297, so YTD = 792. Q1 2025: A = 315 and B = 189, so 504. YoY = 288/504 = 57.1%. A share = 495/792 = 62.5%.',
      followups:['What happens to YTD if the Date table stops at December 2025?','How would you show the same measure by fiscal year starting in April?']},
    {id:'dx-2', kind:'numeric', title:'Predict the DAX results', minutes:15, level:'Phone screen',
      brief:'Sales has four rows: (Pen, Office, 10), (Pen, Office, 20), (Book, Office, 50), (Lamp, Home, 40).\n[Total] = SUM(Sales[Amount])\n[All] = CALCULATE([Total], ALL(Sales[Product]))\n[CatShare] = DIVIDE([Total], CALCULATE([Total], ALLEXCEPT(Sales, Sales[Category])))\nA table visual shows one row per Product.',
      fields:[['[All] on the Book row, no slicer',120,0,''],['[CatShare] on the Pen row (%)',37.5,0.01,'%'],['[All] on the Pen row with a slicer Category = Office',80,0,''],['[Total] grand total with slicer Category = Home',40,0,'']],
      solution:'ALL(Product) removes only the product filter. Without a slicer that is 120; with Category = Office it is 80. Pen is 30 of the Office total 80 = 37.5%.',
      followups:['How would you write [CatShare] with REMOVEFILTERS?']},
  ],
},
{
  id:'powerpoint', domain:'bi', title:'PowerPoint and decision-ready communication', cv:'PowerPoint; decision-ready variance analyses; board presentations', roles:['da','fpa','pmo'],
  learn:['kpi-report','c24'],
  signals:['Leads with the answer (pyramid principle)','Writes action titles that state the conclusion','One message per slide with the evidence that supports it','Quantifies the ask and the trade-off'],
  plan:['Write the one-sentence recommendation first','Storyboard 3–5 action titles that prove it','Build one chart per title','Add the decision and next steps'],
  mcq:[
    ['Which slide title is an action title?',['Freight analysis','Q3 freight data','Interstate lanes drive 76% of freight spend; renegotiate the top 5 first','Charts'],2,'An action title states the conclusion so a reader gets the story from titles alone.'],
    ['Pyramid principle means…',['Start with the answer, then group supporting arguments, then data','Start with data, end with the answer','Use triangle charts','Put the agenda first'],0,'Executives read the top line. Support follows.'],
    ['Best chart for a cost bridge from budget to actual?',['Pie','Waterfall','Radar','3D column'],1,'A waterfall shows how each driver adds or subtracts.'],
    ['Your manager has 2 minutes. What do you show?',['All 20 slides fast','One slide: recommendation, impact, ask, risk','The appendix','The raw data'],1,'Respect the time box. Details go in the appendix.'],
    ['A chart has 9 colours for 9 categories. Better?',['Keep it','Highlight the one category that matters, grey the rest','Use a 3D effect','Add a legend'],1,'Colour should point at the message, not decorate.'],
    ['What belongs on the last content slide of a decision deck?',['Thank you','The decision requested, owner, date and risks','Team photo','Glossary'],1,'End with what you need from the audience.'],
  ],
  prompts:[
    ['Present your cost-to-serve findings to a VP in 90 seconds.',['Answer first: three levers worth X','Evidence for each lever in one line','The ask: approve pilot on top lanes','Risk and how you will measure','Next step and date'],'The VP challenges your benchmark. How do you respond?'],
    ['How did you present feasibility cases to the BPUDL board?',['Recommendation up front','NPV, IRR, payback with assumptions','Sensitivity on the key driver','Risks and mitigations','Decision requested'],'Which assumption did the board push back on?'],
    ['How do you adapt the same analysis for engineers vs. finance vs. executives?',['Engineers: drivers and mechanisms','Finance: money, timing, risk','Executives: decision and trade-off','Same numbers, different emphasis','Appendix for detail'],'How do you handle a Japanese-speaking audience?'],
  ],
  tasks:[
    {id:'ppt-1', kind:'case', title:'Turn an analysis into a 3-slide decision deck', minutes:30, level:'Onsite',
      brief:'Freight spend is 1,200,000 per year. Interstate lanes are 75.6% of it and a renegotiation could cut their rate by 8%. There are 9,000 split-shipment orders a year costing 6.50 extra each, and 40% are avoidable by consolidating at the warehouse. Build the headline and storyboard.',
      fields:[['Annual saving from lanes',72576,1,''],['Annual saving from split shipments',23400,1,''],['Total headline saving',95976,1,''],['Total as % of freight spend',8.0,0.05,'%']],
      rubric:['Slide 1 title states the recommendation and the total saving','Each lever has its own slide with one chart and an action title','Assumptions (8%, 40%) are visible and sourced','Risks and how they are measured are named','The ask has an owner and a date','There is an appendix for method and data'],
      solution:'1,200,000 × 0.756 × 0.08 = 72,576. 9,000 × 6.50 × 0.40 = 23,400. Total 95,976, which is 8.0% of spend.',
      followups:['Which lever would you pilot first and why?','What would make you withdraw the recommendation?']},
    {id:'ppt-2', kind:'numeric', title:'Read a variance waterfall', minutes:10, level:'Phone screen',
      brief:'Budget profit 500. Price effect +60, volume effect −90, mix effect −25, FX +15, cost savings +40.',
      fields:[['Actual profit',500,0,''],['Largest negative driver (enter its value)',-90,0,''],['Net of price and volume',-30,0,'']],
      solution:'500 + 60 − 90 − 25 + 15 + 40 = 500. Volume (−90) is the largest negative driver. Price + volume = −30.',
      followups:['Profit is flat versus budget. Why is the waterfall still worth showing?']},
  ],
},
{
  id:'openpyxl', domain:'bi', title:'Python to Excel with openpyxl', cv:'openpyxl live-formula Excel tracker matching Python to the yen', roles:['fpa','da','tech'],
  learn:['workbook-code'],
  signals:['Writes formulas, not values, where users need to audit','Keeps Python and Excel rounding rules identical','Tests the generated workbook programmatically','Knows openpyxl does not calculate formulas'],
  plan:['Decide which cells are inputs, formulas and outputs','Generate with openpyxl and named styles','Recalculate in Excel or LibreOffice and compare to Python','Assert parity in a test'],
  mcq:[
    ['You write ws["D2"] = "=B2*C2" with openpyxl and read ws["D2"].value back. You get…',['The computed number','The formula string "=B2*C2"','None','An error'],1,'openpyxl stores formulas but does not calculate them. Excel calculates on open.'],
    ['Why might Python and Excel differ by 1 yen on a line?',['Python round() uses banker\'s rounding; Excel ROUND rounds half away from zero','Excel uses integers','openpyxl truncates','Different fonts'],0,'Use Decimal with ROUND_HALF_UP in Python to match Excel ROUND.'],
    ['load_workbook(path, data_only=True) returns…',['Formulas','The cached values saved by Excel last time, or None if never calculated','Only styles','A copy'],1,'data_only reads cached results. A file written by openpyxl and never opened in Excel has none.'],
    ['Best way to let users change a markup assumption in the generated tracker?',['Hard-code it in every formula','Write it to one input cell and reference it with an absolute reference','Put it in a comment','Store it in Python only'],1,'An input cell keeps the model live and auditable.'],
    ['How do you test a generated workbook in CI without Excel?',['Assert formulas and inputs with openpyxl, and compare recalculated values with LibreOffice headless','Skip testing','Screenshot it','Open it manually'],0,'Structure tests run anywhere. A headless recalculation checks the numbers.'],
    ['Which openpyxl feature keeps formatting consistent across many sheets?',['NamedStyle','print()','Workbook.save twice','iter_rows'],0,'Named styles are defined once and applied by name.'],
  ],
  prompts:[
    ['How did you prove the Excel tracker matched the Python model to the yen?',['Same inputs written to both','Same rounding rule (half up) in both','Recalculated the workbook','Compared every line and the total','Automated the comparison as a test'],'What was the first mismatch you found?'],
    ['Why generate a workbook with live formulas instead of pasting values?',['Users can audit the logic','Inputs can change without rerunning Python','Trust from finance colleagues','Values hide assumptions','Trade-off: formulas must match the code'],'When would values be the better choice?'],
    ['How would you structure the generator so it survives a new cost component?',['Columns defined in one config list','Formulas built from column letters, not hard-coded','Tests on structure','Version the template','Changelog for users'],'How do you avoid breaking users\' own formulas?'],
  ],
  tasks:[
    {id:'ox-1', kind:'python', title:'Generate a live-formula cost tracker', minutes:20, level:'Onsite',
      brief:'Write build_tracker(parts) that returns an openpyxl Workbook. Sheet "Tracker": header row A1:D1 = part, qty, unit_cost, line_cost. One row per (part, qty, unit_cost) tuple from row 2. Column D must be the formula =ROUND(B{r}*C{r},0). After the last part, put "Total" in column A and =SUM(D2:D{last}) in column D.',
      setup:'import micropip\nawait micropip.install("openpyxl")\nparts = [("Bracket", 4, 125.5), ("Bolt M8", 40, 12.25), ("Housing", 1, 3410.0)]',
      starter:'from openpyxl import Workbook\n\ndef build_tracker(parts):\n    wb = Workbook()\n    ws = wb.active\n    ws.title = "Tracker"\n    ...\n    return wb\n\nwb = build_tracker(parts)\nprint([c.value for c in wb["Tracker"]["D"]])',
      tests:'ws = build_tracker(parts)["Tracker"]\nassert [c.value for c in ws[1]][:4] == ["part","qty","unit_cost","line_cost"]\nassert ws["A2"].value == "Bracket" and ws["B3"].value == 40\nassert ws["D2"].value.replace(" ","") == "=ROUND(B2*C2,0)", ws["D2"].value\nassert ws["D4"].value.replace(" ","") == "=ROUND(B4*C4,0)"\nassert ws["A5"].value == "Total" and ws["D5"].value.replace(" ","") == "=SUM(D2:D4)", ws["D5"].value\nws2 = build_tracker([("X",1,1.0)])["Tracker"]\nassert ws2["D3"].value.replace(" ","") == "=SUM(D2:D2)"',
      solution:'def build_tracker(parts):\n    wb = Workbook(); ws = wb.active; ws.title = "Tracker"\n    ws.append(["part", "qty", "unit_cost", "line_cost"])\n    for i, (p, q, c) in enumerate(parts, start=2):\n        ws.append([p, q, c, f"=ROUND(B{i}*C{i},0)"])\n    last = len(parts) + 1\n    ws.append(["Total", None, None, f"=SUM(D2:D{last})"])\n    return wb',
      followups:['How would you check the totals equal the Python model?','How would you lock formula cells but leave inputs editable?']},
    {id:'ox-2', kind:'python', title:'Match Excel ROUND in Python', minutes:15, level:'Phone screen',
      brief:'Write excel_round(x, digits=0) that matches Excel ROUND (half away from zero) for floats such as 2.5, -2.5 and 2.675 with 2 digits. Return a float. Use decimal.Decimal from the string form of x.',
      setup:'',
      starter:'from decimal import Decimal, ROUND_HALF_UP\n\ndef excel_round(x, digits=0):\n    ...\n\nprint(excel_round(2.5), round(2.5))',
      tests:'assert excel_round(2.5) == 3.0 and excel_round(-2.5) == -3.0\nassert excel_round(2.675, 2) == 2.68\nassert excel_round(1234.5) == 1235.0 and excel_round(0.125, 2) == 0.13\nassert excel_round(-0.5) == -1.0 and excel_round(7) == 7.0',
      solution:'def excel_round(x, digits=0):\n    q = Decimal(1).scaleb(-digits)\n    return float(Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP))',
      followups:['Why does round(2.5) give 2 in Python?','Where would you apply rounding: per line or on the total?']},
  ],
},
];
