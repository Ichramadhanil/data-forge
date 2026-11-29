export const financeModules = [
{
 id:'budgets', track:'finance', level:'Foundation', title:'Budgets, forecasts and financial ratios',
 skills:['Budget and forecast','P&L and cash timing','Financial ratios','Actual vs. budget','Programme budget control'],
 lessons:[
 ['Separate the baselines','A budget is the approved plan. Actuals are posted events. A forecast combines actuals to date with current expectations for the remaining periods. Show both budget and forecast versions. For costs, positive actual minus budget is unfavorable.',
 'Quarter budget 90, posted actual 63, remaining forecast 37. Latest quarter forecast 100, 10 unfavorable to budget.',
 ['Actuals to date are 75, remaining estimate is 30 and budget is 100. Enter the forecast.',105,'Add the remaining estimate to actuals.'],
 ['Actuals to date 110 and remaining estimate 42. Quarter budget 150. Enter forecast minus budget.',2,'110 + 42 − 150 = 2.']],
 ['Recognize when cash moves','Profit compares earned revenue and incurred costs. Cash depends on collection and payment timing. Opening cash + receipts − payments = ending cash. Track receivables separately from cash.',
 'A sale for 200 posted in April collects in May. April receipts from this sale are zero. April profit still includes the revenue.',
 ['Opening cash 55, collections 20, payments 30. Enter closing cash.',45,'55 + 20 − 30 = 45.'],
 ['Opening cash 80, booked revenue 50, collected 30, payments 40. Enter closing cash.',70,'Use collections: 80 + 30 − 40.']],
 ['Read comparable ratios','Gross margin = (revenue − direct cost) / revenue. Current ratio = current assets / current liabilities. Compare consistent definitions and periods. A ratio without a denominator or with zero denominator is undefined.',
 'Revenue 500 and direct cost 300 produce gross margin 40%. Current assets 120 and current liabilities 80 give current ratio 1.5.',
 ['Revenue 240 and direct cost 180. Enter gross margin as percent.',25,'60 / 240 = 25%.'],
 ['Current assets 150 and current liabilities 100. Enter current ratio as a multiple.',1.5,'150 / 100 = 1.5.']]
 ],
 assessment:[['A cost line is forecast at 84 versus budget 80. How should the difference be described?', ['4 favorable','4 unfavorable','No variance until paid'],1,'Use the agreed cost sign: forecast less budget is positive and unfavorable.',0],['Current liabilities are zero. How should the current ratio be reported?', ['0','100%','Undefined with the denominator disclosed'],2,'A zero denominator does not imply a valid ratio.',2]],
 lab:['Excel','Build a monthly control model for a small program. Use separate budget, actual and forecast columns and reconcile cash to earnings.',['Calculate forecast as actual plus estimate-to-complete by cost line. Add a forecast-minus-budget variance with cost signs.','Compute gross margin against earned revenue and closing cash from collections and payments.','Build a cost-center summary and verify that period totals equal the line-level workbook.'],['Forecast event and platform spend = 142, with 12 unfavorable vs plan.','Gross margin on earned revenue is 35%.','Closing cash is 70 using the cash inputs, with uncollected revenue shown separately.','Follow-up has an owner and a specific variance line.'],{'budget.csv':'line,budget,actual,remaining\nEvents,80,70,25\nPlatform,50,35,12','cash.csv':'metric,value\nopening_cash,80\nearned_revenue,200\ndirect_cost,130\ncollections,30\npayments,40'}]
},
{
 id:'should-cost', track:'finance', level:'Applied', title:'Concept estimates, BOM and should-cost',
 skills:['Concept-stage cost estimation','Bill of materials','Material, process and overhead','Supplier margin vs. markup','Cost and lead-time specification tradeoffs'],
 lessons:[
 ['Start with a transparent estimate','At concept stage state the unit, output volume, currency, rate date and low/base/high assumptions. Use mass × material rate / yield for gross material cost. Treat tooling and setup as one-offs amortized over the agreed volume. Do not combine per-lot and per-unit values directly.',
 'Finished mass 1.8 kg, yield 90%, material 5 per kg. Gross input is 2 kg and material cost is 10 per part.',
 ['A part is 4 kg finished, yield 80% and material costs 6/kg. Enter material cost.',30,'4 / 0.8 × 6 = 30.'],
 ['Finished mass 3 kg, yield 75%, rate 7/kg. Enter material cost.',28,'3 / 0.75 × 7 = 28.']],
 ['Build the unit cost','Process = machine time in hours × machine hourly rate, plus separate labor only if excluded from the rate. Add overhead on the stated base and check double-counting. If supplier profit is an 8% margin on selling price, divide cost by 0.92. If it is 8% markup, multiply by 1.08.',
 'A part costs 92 before profit. At 8% selling-price margin the quote is 100. Overhead included in the machine rate must not be added again.',
 ['Cost is 72 and margin on selling price is 10%. Enter the quote.',80,'72 / (1 − 0.10) = 80.'],
 ['Cost is 120 and markup is 10%. Enter the quote.',132,'120 × 1.10 = 132.']],
 ['Roll up the BOM and challenge estimates','Multiply each component unit quote by its quantity. If design uses thicker material, change the mass and check process time, tooling and supplier capacity. Report cost and lead-time deltas with assumptions. Cite the source for each parameter.',
 'A part increases from 15 to 17 and appears 4 times. Assembly cost rises by 8. Tool availability moves a dependent gate by two weeks.',
 ['Unit cost falls from 18 to 15 with quantity 4. Enter assembly cost change (new − old).',-12,'4 × (15 − 18) = −12.'],
 ['A 3-unit component will cost 8 each instead of 6. Enter assembly change (new − old).',6,'3 × (8 − 6) = 6.']]
 ],
 assessment:[['A loaded hourly machine rate includes labor. What happens to a proposed separate labor line?', ['It is added twice to be conservative','It is included only if the scope shows additional labor','It must always be excluded regardless of scope'],1,'Check included cost bases and add only incremental work.',1],['Setup costs 1,500 for a 300-unit run. Enter setup per unit.',5,'Spread the one-off across 300 units.',0]],
 lab:['Excel or Python','Build a parameterized should-cost model using the supplied three-part bill of materials.',['Compute material, process and overhead per part. Divide the resulting cost by 1 − margin.','Multiply by BOM quantity and aggregate. Check the baseline against a hand calculation.','Change P1 yield to 80% and model the resulting cost change. Document where to validate the lead-time impact.'],['P1 standalone quote = 22.00; BOM quantity 2 yields 44.00.','Baseline assembly cost = 92.00.','P1 yield scenario assembly cost ≈ 95.67 before final rounding.','Document units, overhead base, margin basis and an evidence owner for lead time.'],{'bom.csv':'part,qty,mass_kg,yield,material_per_kg,process_minutes,machine_hourly,overhead_rate,margin\nP1,2,1.8,0.9,5,6,50,0.32,0.1\nP2,1,4,0.8,4,6,50,0.08,0.1\nP3,3,0.5,1,6,3,40,0.08,0.1\n','assumptions.txt':'Overhead is applied to material + process cost. Margin is on selling price. Round only the final totals. Lead times require supplier confirmation.'}]
},
{
 id:'target-cost', track:'finance', level:'Advanced', title:'Target costing, variance and VE/VA',
 skills:['Target cost attainment','Rate and usage variance bridges','Value engineering and value analysis','Design maturity and costed countermeasures','Supplier negotiation evidence'],
 lessons:[
 ['Translate market price into cost target','Target cost = selling price × (1 − target margin on selling price). Assign component targets and reconcile to the product target. Define gap = estimate − target. Show estimate versions, open assumptions and remaining risks.',
 'Price 1,000 and target margin 20% gives target 800. Estimate 840 leaves a 40 gap.',
 ['Price 450, required margin 20%, estimate 380. Enter the remaining gap.',20,'Target 360; gap 20.'],
 ['Price 1,200 at a 25% required margin, with estimated cost 930. Enter the gap.',30,'Target 900; gap 30.']],
 ['Build an additive cost bridge','For total cost = quantity × rate, usage variance = (actual qty − planned qty) × planned rate. Rate variance = actual qty × (actual rate − planned rate). They sum to total actual minus plan. Use one bridge convention consistently.',
 'Plan: 10 × 5 = 50. Actual: 12 × 6 = 72. Usage 10 and rate 12 explain all 22.',
 ['Plan 5 × 8, actual 6 × 7. Enter the usage variance.',8,'(6 − 5) × 8 = 8.'],
 ['Plan 8 × 4, actual 10 × 6. Enter the rate variance.',20,'10 × (6 − 4) = 20.']],
 ['Protect function while reducing cost','Value engineering changes the design before release. Value analysis looks for improvements in an existing product or process. Define the required function, acceptance test and lead-time constraint before estimating savings. Compare supplier quotes at equal scope, currency and Incoterms. Separate recurring savings from tooling and validation.',
 'Choice saves 2 per unit at 10,000 units, needs 6,000 tooling and 2,000 validation. First-year net is 12,000 before timing and risk effects.',
 ['Savings 4 per unit at 1,500 units, one-time cost 2,000. Enter period net savings.',4000,'1,500 × 4 − 2,000.'],
 ['A pilot saves 3 per unit at 2,500 units, with tooling 1,200 and validation 300. Enter first-period net savings.',6000,'7,500 − 1,200 − 300 = 6,000.']]
 ],
 assessment:[['How do you compare a delivered supplier quote to an ex-works quote?', ['Normalize logistics, FX and included scope','Compare unit price as printed','Multiply both by the same arbitrary premium'],0,'Benchmark like-for-like delivered cost.',2],['A proposed change saves cost but has no required durability evidence. What brings it to review?', ['Book all savings now','Define a verification test and conditional savings with an owner','Ignore durability for concept approval'],1,'Preserve function and associate savings with verification.',2]],
 lab:['Excel or Python','Prepare a target-cost gap tracker and an evidence-backed proposal for one spec change.',['Calculate targets for the current product and bridge planned and actual cost from the inputs.','Rank proposals by net period savings after tooling and tests. Add a quality constraint and a supply lead-time dependency.','Prepare a negotiation sheet with cost bases, unanswered questions, and a validation owner.'],['Target cost = 800 and estimated cost gap = 40.','Usage variance 10 + rate variance 12 = 22 in the sample line.','Proposal net savings = 12,000 at the planned volume.','No savings is booked before its validation gate.'],{'case.csv':'field,value\nprice,1000\nmargin,0.2\nestimate,840\nplanned_qty,10\nplanned_rate,5\nactual_qty,12\nactual_rate,6\nannual_units,10000\nsavings_per_unit,2\ntooling,6000\nvalidation,2000'}]
},
{
 id:'feasibility', track:'finance', level:'Senior', title:'Investment feasibility, NPV, IRR and payback',
 skills:['Projected cash flows','NPV','IRR and multiple-root caveats','Payback and sensitivity','Board-level investment memos'],
 lessons:[
 ['Forecast incremental cash flows','Include capex at time zero, incremental operating flows, working capital changes and recovery. Use a stated nominal rate for nominal cash flows and a consistent period. Sunk costs are excluded from the go-forward decision. In Excel use =CF0+NPV(rate, CF1:CFn) for regular periods.',
 'Invest 100 now and receive 121 after two years with no cash in year one. At 10%, 121 / 1.1^2 = 100, so NPV is zero.',
 ['Invest 100 now and receive 110 at year one with 10% discount. Enter NPV.',0,'−100 + 110 / 1.10 = 0.'],
 ['Invest 100 now and receive 132 at year one at 10%. Enter the NPV.',20,'−100 + 132 / 1.10 = 20.']],
 ['Compare IRR and payback','IRR is a discount rate that sets NPV to zero. Cash flows that change sign multiple times can yield multiple roots or no useful IRR. Use NPV at the approved discount rate for a value comparison. Simple payback uses cumulative undiscounted cash, with an optional uniform-within-period interpolation.',
 'Project costs 80 and returns 40 at each year end. Simple payback is 2 years. An interim cash deficit or ongoing obligations still matter.',
 ['Spend 60 and recover 20 each year with no other flows. Enter simple payback in years.',3,'60 / 20 = 3.'],
 ['Invest 120 now and recover 60 each year. At year-end cash-flow dates, enter simple payback in years.',2,'Two receipts cover the investment.']],
 ['Model a downside and write the decision','Change a tied set of operating assumptions for a coherent case. Price, volume and collections can move together. Show NPV under approved, upside and downside, compute the distance to break-even, and state conditions for commitment.',
 'Initial outlay 100 and hurdle 10%. A single end-year cash flow must reach 110 to break even. Downside 99 gives NPV −10.',
 ['At 5%, enter the one-year cash inflow needed to recover investment 200 in present value.',210,'200 × 1.05 = 210.'],
 ['Investment 300, hurdle 10%, and a single year-one receipt. Enter the break-even receipt.',330,'300 × 1.1 = 330.']]
 ],
 assessment:[['Which Excel formula correctly keeps the time-zero outflow undiscounted?', ['=NPV(rate, CF0:CFn)','=CF0+NPV(rate, CF1:CFn)','=SUM(CF0:CFn)*rate'],1,'Excel NPV discounts the first value it receives one period.',0],['An early outflow, mid-term inflow and large decommissioning outflow produce multiple sign changes. What is the review metric?', ['Always the highest IRR','NPV at an agreed hurdle with a sensitivity table','Only undiscounted revenue'],1,'NPV shows economic value without relying on a unique IRR.',1]],
 lab:['Excel','Build a venture model and a short board memo showing scenario NPV, IRR and payback.',['Import year-zero and year-one cash flows. Place the discount rate in an assumption cell and calculate base and downside NPV.','Calculate IRR for the conventional one-outflow/one-inflow project and determine payback at period endpoints.','Write the decision and two conditions that would change it.'],['Base NPV 20, downside NPV −10, rate 10%.','Base one-year IRR 32%, downside −1%.','The base has payback by year one. Downside never recovers within the supplied horizon.','Memo distinguishes earnings and cash, and identifies break-even receipts of 110.'],{'feasibility.csv':'year,base,downside\n0,-100,-100\n1,132,99'}]
},
{
 id:'workbook-code', track:'finance', level:'Senior', title:'Python–Excel parity with openpyxl',
 skills:['openpyxl','Formula-driven Excel tracker','Python and Excel reconciliation','Currency rounding','Workbook regression and release'],
 lessons:[
 ['Keep assumptions separate','Create a Workbook, give sheets predictable names and write assumptions as cells so reviewers can change them. Assign formulas as strings beginning with =. Link each row to assumptions instead of embedding the current rate.',
 'Writing ws["D2"]="=B2*C2" keeps the dependency live. Writing the Python result 42 into D2 does not.',
 ['Which assignment writes a formula rather than a cached number?', ['ws["D2"] = 42','ws["D2"] = "=B2*C2"','ws["D2"] = "B2*C2"'],1,'Formula strings begin with =.'],
 ['The supplier rate is editable in Assumptions!B2. What should cost cells depend on?', ['A formula referencing Assumptions!$B$2','A copy of the latest value pasted into every row','A comment containing the rate'],0,'The absolute reference keeps the driver live.']],
 ['Verify the formula and its computed value','openpyxl writes and reads formulas but does not calculate them. Inspect formula text on load, recalculate and save in a spreadsheet engine, then load cached values with data_only=True. Cache is missing or stale before recalculation. Compare with independent Python results.',
 'A reopened workbook with data_only=True reports None before Excel saves a calculated cache. The expected numeric result comes from a separately computed control.',
 ['A fresh workbook returns None for a formula cell in data_only mode. What next?', ['Replace None with zero','Recalculate in Excel and inspect the cache again','Assume the Python model passed'],1,'Missing cache does not establish equality.'],
 ['After editing an assumption, cached Excel value is unchanged. What is the first verification step?', ['Recalculate and save using the spreadsheet engine','Round both values to 10,000','Overwrite formulas with Python numbers'],0,'Parity needs fresh computed values.']],
 ['Use a stated rounding convention','Which rows round and when changes totals. For currency amounts use a documented method and compare each line as well as totals. Excel ROUND(x,0) rounds midpoint magnitudes away from zero. Python round uses ties-to-even on exact midpoints. Use Decimal from strings with ROUND_HALF_UP for the corresponding currency rule.',
 'Amounts 2.5 and 2.5 round row-by-row to 3 + 3 = 6 under Excel ROUND. Summing first then rounding gives 5.',
 ['Round 4.5 then 2.5 separately away from midpoint zero. Enter their sum.',8,'5 + 3 = 8.'],
 ['Two line amounts are 3.5 and 2.5. Round each to a whole currency unit with Excel ROUND. Enter their total.',7,'4 + 3 = 7.']]
 ],
 assessment:[['Totals tie but line A is 3 high and line B is 3 low. What is the acceptance test?', ['Pass because the total ties','Compare every line plus the control total','Ignore lines smaller than sales'],1,'Opposite errors offset at total level.',2],['Which load mode lets you inspect formula strings?', ['load_workbook(..., data_only=False)','load_workbook(..., data_only=True)','read_csv(...)'],0,'data_only=False returns stored formulas.',1]],
 lab:['Python + openpyxl + Excel','Build a reusable live-formula cost tracker and reconcile cached Excel outputs to independent Python calculations.',['Run the starter and extend it to read the input CSV. Use formulas for row cost and sum. Add a rate input on an Assumptions sheet.','Reopen with data_only=False and assert the formula references, then recalculate in Excel and check data_only=True.','Test the midpoint and edit the rate. Record both model values per row and their differences.'],['At rate 1, the 3.5 and 2.5 lines round to 4 and 3, total 7.','At rate 2, they recalculate to 7 and 5, total 12.','Formula text is verifiable and no inputs are copied to output values.','No stale or missing cache passes the reconciliation.'],{'inputs.csv':'part,raw_cost\nA,3.5\nB,2.5','starter.py':'from openpyxl import Workbook\n\nwb = Workbook()\nws = wb.active\nws.title = "Model"\nws.append(["part", "raw_cost", "rounded"])\nws.append(["A", 3.5, "=ROUND(B2,0)"])\nwb.save("workbench.xlsx")\n'}]
}
];
