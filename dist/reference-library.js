// Reference library: quick-reference sheets, a glossary and two working calculators.
// Every snippet is plain, runnable syntax for the tool named in its sheet.

export const sheets = [
  {id:'python', title:'Python essentials', tool:'Python 3.12', track:'Coding', icon:'code',
    intro:'The built-ins and idioms the labs use most. Each line runs on its own in a Python shell.',
    groups:[
      {title:'Values and text', items:[
        ['Clean a label', 'label = "  North Hub ".strip().lower()', 'strip removes outer spaces, lower normalises case before you compare'],
        ['Format a number', 'f"{48210.5:,.2f}"  # 48,210.50', 'Thousands separator and two decimals in one format spec'],
        ['Format a share', 'f"{0.1234:.1%}"  # 12.3%', 'The % spec multiplies by 100 for you'],
        ['Safe conversion', 'def to_float(text):\n    try:\n        return float(text)\n    except (TypeError, ValueError):\n        return None', 'Return None instead of crashing on blanks or bad input'],
        ['Split a record', 'order_id, qty, price = "A17;3;12.50".split(";")', 'Unpack straight into names. Convert types afterwards'],
      ]},
      {title:'Collections', items:[
        ['Count by key', 'from collections import Counter\nCounter(row["status"] for row in rows)', 'Counter returns a dict-like tally'],
        ['Group and sum', 'from collections import defaultdict\ntotals = defaultdict(float)\nfor row in rows:\n    totals[row["hub"]] += row["amount"]', 'defaultdict starts each missing key at 0.0'],
        ['Deduplicate, keep order', 'unique = list(dict.fromkeys(ids))', 'set() would lose the original order'],
        ['Filter with a comprehension', 'paid = [r for r in rows if r["status"] == "paid"]', 'Reads as one sentence. Keep conditions simple'],
        ['Sort by two keys', 'rows.sort(key=lambda r: (r["hub"], -r["amount"]))', 'Negate a number to sort that key descending'],
        ['Read safely from a dict', 'rate = config.get("fx_rate", 1.0)', 'get returns the default when the key is missing'],
      ]},
      {title:'Functions and checks', items:[
        ['Guard an empty input', 'def mean(values):\n    if not values:\n        return None\n    return sum(values) / len(values)', 'Decide what an empty list means before you divide'],
        ['Weighted average', 'sum(p * q for p, q in pairs) / sum(q for _, q in pairs)', 'Weight by volume, never average the averages'],
        ['Assert a contract', 'assert all(r["qty"] >= 0 for r in rows), "negative quantity"', 'Fail early with a message a reviewer understands'],
        ['Round money at the end', 'from decimal import Decimal, ROUND_HALF_UP\nDecimal("2.675").quantize(Decimal("0.01"), ROUND_HALF_UP)', 'float rounding of 2.675 gives 2.67. Decimal gives 2.68'],
      ]},
      {title:'Files', items:[
        ['Read a CSV as dicts', 'import csv\nwith open("orders.csv", newline="", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))', 'Every value arrives as text. Convert before maths'],
        ['Write a CSV', 'with open("out.csv", "w", newline="", encoding="utf-8") as f:\n    w = csv.DictWriter(f, fieldnames=["hub", "total"])\n    w.writeheader(); w.writerows(result)', 'newline="" avoids blank lines on Windows'],
        ['Paths that work everywhere', 'from pathlib import Path\nPath("data") / "orders.csv"', 'The / operator joins path parts for any OS'],
      ]},
    ]},
  {id:'pandas', title:'pandas for analysis', tool:'pandas 2.x', track:'Data analytics', icon:'database',
    intro:'Load, audit, reshape and summarise tables. Assume import pandas as pd.',
    groups:[
      {title:'Load and audit', items:[
        ['Read with types', 'df = pd.read_csv("orders.csv", parse_dates=["order_date"], dtype={"sku": "string"})', 'Declare dates and IDs up front so nothing is guessed'],
        ['Shape and types', 'df.shape, df.dtypes, df.isna().sum()', 'Run these three before any calculation'],
        ['Check the grain', 'df.duplicated(["order_id", "line_no"]).sum()', 'Zero means one row per order line'],
        ['Profile a column', 'df["amount"].describe(percentiles=[.05, .5, .95])', 'Outer percentiles expose outliers faster than min and max'],
        ['Find bad rows', 'df.query("qty <= 0 or amount.isna()", engine="python")', 'Keep the rule readable so others can review it'],
      ]},
      {title:'Clean and derive', items:[
        ['Normalise text', 'df["hub"] = df["hub"].str.strip().str.title()', 'Vectorised string methods live under .str'],
        ['Convert carefully', 'df["amount"] = pd.to_numeric(df["amount"], errors="coerce")', 'Bad values become NaN so you can count them'],
        ['New column from a rule', 'df["late"] = df["delivered"] > df["promised"]', 'Comparisons return a boolean column'],
        ['Bucket values', 'pd.cut(df["weight_kg"], bins=[0, 1, 5, 20, float("inf")], labels=["S", "M", "L", "XL"])', 'Bins are right-closed by default'],
        ['Month key', 'df["month"] = df["order_date"].dt.to_period("M")', 'Period keeps calendar months exact'],
      ]},
      {title:'Summarise', items:[
        ['Group with named results', 'df.groupby("hub").agg(orders=("order_id", "nunique"), revenue=("amount", "sum"))', 'nunique counts orders, not lines'],
        ['Share of total', 'df.groupby("hub")["amount"].sum().pipe(lambda s: s / s.sum())', 'Divide once by the grand total'],
        ['Pivot table', 'df.pivot_table(index="hub", columns="month", values="amount", aggfunc="sum", fill_value=0)', 'fill_value keeps empty cells at zero'],
        ['Running total', 'df.sort_values("order_date").groupby("hub")["amount"].cumsum()', 'Sort first, then accumulate within each group'],
        ['Month over month', 'monthly.pct_change()', 'The first period is NaN because it has no base'],
      ]},
      {title:'Combine', items:[
        ['Join with a check', 'df.merge(rates, on="lane", how="left", validate="many_to_one", indicator=True)', 'validate stops silent row duplication'],
        ['Find unmatched rows', 'merged.query("_merge == \'left_only\'")', 'indicator=True adds the _merge column'],
        ['Stack tables', 'pd.concat([jan, feb], ignore_index=True)', 'Columns must share names and types'],
      ]},
    ]},
  {id:'sql', title:'SQL patterns', tool:'SQLite / ANSI SQL', track:'Data analytics', icon:'database',
    intro:'Query shapes for reconciliation, ranking and cohort work. Written for SQLite, which the labs use.',
    groups:[
      {title:'Read and filter', items:[
        ['Order of evaluation', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'Why a SELECT alias cannot be used in WHERE'],
        ['Date range that uses an index', "WHERE order_date >= '2026-01-01'\n  AND order_date <  '2026-02-01'", 'A half-open range keeps every row of the last day'],
        ['Null-safe default', "COALESCE(discount, 0)", 'Replace NULL before arithmetic, or the whole expression is NULL'],
        ['Conditional count', "SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_orders", 'Works in every SQL dialect'],
        ['Safe division', 'amount * 1.0 / NULLIF(qty, 0)', 'NULLIF returns NULL instead of dividing by zero. 1.0 avoids integer division'],
      ]},
      {title:'Aggregate and join', items:[
        ['Group with a filter on groups', 'SELECT hub, SUM(amount) AS revenue\nFROM orders\nGROUP BY hub\nHAVING SUM(amount) > 10000;', 'WHERE filters rows, HAVING filters groups'],
        ['Left join and keep unmatched', 'SELECT o.*, r.rate\nFROM orders o\nLEFT JOIN rates r ON r.lane = o.lane;', 'Rows without a rate keep NULL in r.rate'],
        ['Find orphans', 'SELECT o.order_id FROM orders o\nLEFT JOIN customers c ON c.id = o.customer_id\nWHERE c.id IS NULL;', 'Anti-join pattern for reconciliation'],
        ['Check join cardinality', 'SELECT lane, COUNT(*) FROM rates GROUP BY lane HAVING COUNT(*) > 1;', 'Any row here will multiply your facts'],
      ]},
      {title:'Window functions', items:[
        ['Rank within a group', 'RANK() OVER (PARTITION BY hub ORDER BY revenue DESC)', 'Ties share a rank. ROW_NUMBER never ties'],
        ['Running total', 'SUM(amount) OVER (PARTITION BY hub ORDER BY order_date\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', 'An explicit frame avoids surprises with tied dates'],
        ['Previous period', 'LAG(revenue) OVER (ORDER BY month)', 'Use for month-over-month change'],
        ['Quartiles', 'NTILE(4) OVER (ORDER BY spend DESC) AS quartile', 'Buckets differ by at most one row'],
        ['Latest row per key', 'WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY sku ORDER BY updated_at DESC) AS rn\n  FROM prices)\nSELECT * FROM ranked WHERE rn = 1;', 'The standard deduplication pattern'],
      ]},
      {title:'Structure and performance', items:[
        ['Name steps with CTEs', 'WITH paid AS (SELECT * FROM orders WHERE status = \'paid\')\nSELECT hub, COUNT(*) FROM paid GROUP BY hub;', 'Each CTE is a step a reviewer can test'],
        ['Composite index', 'CREATE INDEX idx_orders_hub_date ON orders(hub, order_date);', 'Equality column first, range column second'],
        ['Read the plan', 'EXPLAIN QUERY PLAN SELECT ...;', 'Look for SEARCH using your index, not SCAN'],
      ]},
    ]},
  {id:'excel', title:'Excel and Power Query', tool:'Microsoft 365 Excel', track:'Excel & BI', icon:'grid',
    intro:'Formulas for auditable workbooks and the M steps behind a repeatable refresh.',
    groups:[
      {title:'Lookup and aggregate', items:[
        ['Exact lookup with a fallback', '=XLOOKUP([@SKU], Rates[SKU], Rates[Cost], "Missing")', 'Show the gap instead of hiding it with 0'],
        ['Two-way lookup', '=INDEX(Matrix, MATCH(A2, Matrix_Rows, 0), MATCH(B1, Matrix_Cols, 0))', 'Works in every Excel version'],
        ['Conditional sum', '=SUMIFS(Sales[Amount], Sales[Hub], $A2, Sales[Month], B$1)', 'Mixed references let one formula fill the grid'],
        ['Count distinct', '=COUNTA(UNIQUE(FILTER(Sales[Order], Sales[Hub]=A2)))', 'Dynamic arrays spill, so leave room below'],
        ['Name intermediate steps', '=LET(rev, SUM(Sales[Amount]), cost, SUM(Sales[Cost]), (rev-cost)/rev)', 'LET makes a margin formula readable'],
      ]},
      {title:'Checks and controls', items:[
        ['Reconcile two totals', '=IF(ABS(SUM(Detail[Amount]) - Summary!B12) < 0.005, "OK", "Check")', 'A visible check cell beats a hidden assumption'],
        ['Flag blanks', '=COUNTBLANK(Sales[Cost])', 'Put control counts next to the outputs they protect'],
        ['Error with a reason', '=IFERROR(A2/B2, "No volume")', 'Say why the value is missing'],
      ]},
      {title:'Power Query M', items:[
        ['Typed columns', 'Table.TransformColumnTypes(Source, {{"Date", type date}, {"Amount", type number}})', 'Set types early so later steps fail loudly'],
        ['Remove rows with errors', 'Table.RemoveRowsWithErrors(Typed, {"Amount"})', 'Count them first so nothing disappears silently'],
        ['Unpivot months', 'Table.UnpivotOtherColumns(Source, {"Hub"}, "Month", "Amount")', 'Turns a wide report into a tidy table'],
        ['Merge a lookup', 'Table.NestedJoin(Sales, {"SKU"}, Rates, {"SKU"}, "Rate", JoinKind.LeftOuter)', 'Expand the nested column in the next step'],
        ['Group in M', 'Table.Group(Sales, {"Hub"}, {{"Revenue", each List.Sum([Amount]), type number}})', 'Same idea as GROUP BY'],
      ]},
    ]},
  {id:'dax', title:'Power BI and DAX', tool:'Power BI Desktop', track:'Excel & BI', icon:'chart',
    intro:'Measures for a star schema with a Date table marked as the date table.',
    groups:[
      {title:'Core measures', items:[
        ['Base measure', 'Revenue = SUM(Sales[Amount])', 'Build every other measure on top of base measures'],
        ['Safe ratio', 'Margin % = DIVIDE([Revenue] - [Cost], [Revenue])', 'DIVIDE returns blank instead of an error'],
        ['Distinct count', 'Orders = DISTINCTCOUNT(Sales[OrderID])', 'Counts orders, not lines'],
        ['Change filter context', 'Revenue North = CALCULATE([Revenue], Hub[Name] = "North")', 'CALCULATE is how a measure changes filters'],
        ['Share of all hubs', 'Hub share = DIVIDE([Revenue], CALCULATE([Revenue], ALL(Hub)))', 'ALL removes the hub filter in the denominator'],
      ]},
      {title:'Time intelligence', items:[
        ['Year to date', 'Revenue YTD = TOTALYTD([Revenue], \'Date\'[Date])', 'Needs a continuous Date table'],
        ['Same period last year', 'Revenue PY = CALCULATE([Revenue], SAMEPERIODLASTYEAR(\'Date\'[Date]))', 'Compare like for like'],
        ['Year-over-year change', 'YoY % = DIVIDE([Revenue] - [Revenue PY], [Revenue PY])', 'Blank when there is no prior year'],
        ['Rolling 3 months', 'Revenue R3M = CALCULATE([Revenue], DATESINPERIOD(\'Date\'[Date], MAX(\'Date\'[Date]), -3, MONTH))', 'Smooths a noisy monthly series'],
      ]},
      {title:'Model hygiene', items:[
        ['Relationships', 'Dimension (1) → Fact (*), single direction', 'Bidirectional filters create ambiguous paths'],
        ['Hide keys', 'Hide foreign keys in the fact table', 'Report authors then use dimension fields only'],
        ['Rank in a visual', 'Hub rank = RANKX(ALL(Hub[Name]), [Revenue])', 'ALL lets each hub rank against every hub'],
      ]},
    ]},
  {id:'r', title:'R and dplyr', tool:'R 4.x, tidyverse', track:'Coding', icon:'code',
    intro:'Data frame verbs and model output. Assume library(dplyr) is loaded.',
    groups:[
      {title:'Verbs', items:[
        ['Filter and select', 'orders |> filter(status == "paid") |> select(hub, amount)', 'The native pipe |> needs R 4.1 or later'],
        ['New columns', 'orders |> mutate(margin = (price - cost) / price)', 'mutate keeps every row'],
        ['Group and summarise', 'orders |> group_by(hub) |> summarise(revenue = sum(amount, na.rm = TRUE), .groups = "drop")', 'Drop groups so later steps are not grouped by accident'],
        ['Count', 'orders |> count(hub, status, sort = TRUE)', 'Shorthand for group_by plus n()'],
        ['Join with keys', 'left_join(orders, rates, by = join_by(lane))', 'join_by makes the key explicit'],
      ]},
      {title:'Statistics', items:[
        ['Two-sample t-test', 't.test(time ~ variant, data = trial)', 'Welch version by default, no equal-variance assumption'],
        ['Linear model', 'fit <- lm(cost ~ weight + distance, data = lanes)\nsummary(fit)', 'Read coefficients with their standard errors'],
        ['Confidence interval', 'confint(fit, level = 0.95)', 'Report the interval, not only the p-value'],
        ['Reproducible sample', 'set.seed(42); slice_sample(orders, n = 100)', 'Seed before any random step'],
      ]},
    ]},
  {id:'stats', title:'Statistics and experiments', tool:'Any tool', track:'Statistics', icon:'target',
    intro:'The formulas behind the experiment and forecasting chapters, with what each one assumes.',
    groups:[
      {title:'Describe', items:[
        ['Mean and median', 'mean = Σx / n   median = middle value of sorted x', 'Use the median when a few large values pull the mean'],
        ['Standard deviation', 's = √( Σ(x − x̄)² / (n − 1) )', 'n − 1 because the sample mean was estimated'],
        ['Standard error', 'SE = s / √n', 'Uncertainty of the mean, shrinks with more data'],
        ['Coefficient of variation', 'CV = s / x̄', 'Compares spread across scales'],
      ]},
      {title:'Infer', items:[
        ['95% interval for a mean', 'x̄ ± 1.96 × SE', 'Use the t value instead of 1.96 for small samples'],
        ['Interval for a proportion', 'p ± 1.96 × √( p(1 − p) / n )', 'Weak when p is near 0 or 1 or n is small'],
        ['Two proportions', 'z = (p₁ − p₂) / √( p(1 − p)(1/n₁ + 1/n₂) )', 'p is the pooled rate of both groups'],
        ['Sample size per arm', 'n ≈ 16 × σ² / δ²', 'About 80% power at α = 0.05 for a difference δ'],
      ]},
      {title:'Model and evaluate', items:[
        ['MAE', 'MAE = Σ|y − ŷ| / n', 'Same units as the target, easy to explain'],
        ['RMSE', 'RMSE = √( Σ(y − ŷ)² / n )', 'Punishes large misses more than MAE'],
        ['Precision and recall', 'precision = TP / (TP + FP)   recall = TP / (TP + FN)', 'Choose by the cost of each kind of error'],
        ['Baseline first', 'Compare every model with the mean or last-value forecast', 'A model that cannot beat the baseline is not ready'],
      ]},
    ]},
  {id:'finance', title:'FP&A and cost engineering', tool:'Any tool', track:'FP&A', icon:'chart',
    intro:'Definitions for budgets, cost reviews and investment cases. The calculators below run them on your numbers.',
    groups:[
      {title:'Variance and margin', items:[
        ['Budget variance', 'variance = actual − budget   variance % = variance / budget', 'State whether a positive number is favourable'],
        ['Price and volume split', 'price effect = (P_act − P_bud) × Q_act\nvolume effect = (Q_act − Q_bud) × P_bud', 'The two effects add up to the revenue variance'],
        ['Contribution margin', 'CM = price − variable cost per unit\nCM ratio = CM / price', 'What each unit adds towards fixed costs'],
        ['Break-even volume', 'Q* = fixed costs / CM per unit', 'Sensitive to price, so test a range'],
      ]},
      {title:'Should-cost and target cost', items:[
        ['Should-cost build-up', 'material + conversion (labour + machine) + overhead + logistics + margin', 'Compare line by line with the supplier quote'],
        ['Target cost', 'target cost = target price − required margin', 'Start from the market, not from the current cost'],
        ['Cost gap', 'gap = estimated cost − target cost', 'Assign the gap to VE/VA ideas with owners'],
      ]},
      {title:'Investment', items:[
        ['Net present value', 'NPV = Σ CFₜ / (1 + r)ᵗ, t = 0…n', 'Positive NPV clears the required return'],
        ['Internal rate of return', 'IRR = r where NPV = 0', 'Can mislead when cash flows change sign more than once'],
        ['Payback', 'years until cumulative cash flow ≥ 0', 'Ignores time value and later cash'],
      ]},
      {title:'Earned value', items:[
        ['Cost and schedule variance', 'CV = EV − AC   SV = EV − PV', 'Negative means over cost or behind schedule'],
        ['Performance indices', 'CPI = EV / AC   SPI = EV / PV', 'Below 1.0 needs an explanation'],
        ['Estimate at completion', 'EAC = BAC / CPI', 'Assumes current cost efficiency continues'],
      ]},
    ]},
  {id:'git', title:'Git and testing', tool:'Git 2.x, pytest', track:'Software & AI', icon:'network',
    intro:'The commands for small, reviewable changes and tests that protect them.',
    groups:[
      {title:'Everyday Git', items:[
        ['Start a branch', 'git switch -c fix/freight-rounding', 'One branch per change keeps reviews small'],
        ['Review before commit', 'git status\ngit diff --staged', 'Read your own diff first'],
        ['Stage part of a file', 'git add -p', 'Commit one idea at a time'],
        ['Commit with intent', 'git commit -m "Round freight at invoice level"', 'Say what changed and why it matters'],
        ['Update from main', 'git fetch origin\ngit rebase origin/main', 'Resolve conflicts on your branch, not on main'],
        ['Undo safely', 'git restore file.py      # discard local edits\ngit revert <commit>     # undo a pushed commit', 'revert keeps history intact'],
      ]},
      {title:'pytest', items:[
        ['A focused test', 'def test_weighted_margin_ignores_zero_qty():\n    assert weighted_margin([(10, 0), (20, 2)]) == 20', 'Name the behaviour, not the function'],
        ['Many cases at once', '@pytest.mark.parametrize("raw, expected", [("1,200", 1200), ("", None)])\ndef test_parse(raw, expected):\n    assert parse_amount(raw) == expected', 'Edge cases sit next to normal ones'],
        ['Expect an error', 'with pytest.raises(ValueError):\n    load_rates("missing.csv")', 'Prove the code fails loudly'],
        ['Run what changed', 'pytest -q -k freight', 'Fast feedback while you work'],
      ]},
    ]},
];

export const glossary = [
  ['A3 report','PMO & lean','One-page problem-solving record: background, current state, root cause, countermeasures, plan and follow-up.'],
  ['Acceptance criteria','PMO & lean','Conditions a deliverable must meet before the sponsor signs it off.'],
  ['Anti-join','SQL','A join that keeps rows from one table with no match in another, usually LEFT JOIN plus IS NULL.'],
  ['Baseline model','Statistics','The simplest reasonable forecast, such as the mean or last value, that any model must beat.'],
  ['Bill of materials','Cost engineering','Structured list of parts, quantities and sub-assemblies used to build a product.'],
  ['Break-even point','FP&A','Volume where contribution margin covers fixed costs and profit is zero.'],
  ['Cardinality','SQL','How many rows on each side of a relationship match: one-to-one, one-to-many or many-to-many.'],
  ['Cohort','Data analytics','A group defined by a shared start event, like customers who first ordered in the same month.'],
  ['Confidence interval','Statistics','A range that would contain the true value in a stated share of repeated samples.'],
  ['Contribution margin','FP&A','Price minus variable cost per unit. What each unit adds towards fixed costs.'],
  ['CPI','PMO & lean','Cost performance index, EV divided by AC. Below 1.0 means the work costs more than planned.'],
  ['Critical path','PMO & lean','The longest chain of dependent tasks. Any delay on it delays the finish date.'],
  ['CTE','SQL','Common table expression. A named query step written with WITH.'],
  ['DAX','Excel & BI','Data Analysis Expressions, the formula language for Power BI measures and columns.'],
  ['Denominator','Data analytics','The population a rate is divided by. Most metric disputes are denominator disputes.'],
  ['Earned value','PMO & lean','Budgeted cost of the work actually completed.'],
  ['EAC','PMO & lean','Estimate at completion, the forecast total cost, often BAC divided by CPI.'],
  ['Filter context','Excel & BI','The set of filters active when a DAX measure is evaluated.'],
  ['FMEA','Engineering','Failure mode and effects analysis. Ranks how parts can fail by severity, occurrence and detection.'],
  ['Gantt chart','PMO & lean','A bar chart of tasks against time that shows sequence and overlap.'],
  ['Grain','Data analytics','What one row represents, such as one order line or one shipment.'],
  ['Holdout set','Statistics','Data kept out of training and used once to estimate real performance.'],
  ['Idempotent','Software & AI','An operation that gives the same result when run more than once.'],
  ['Index (database)','SQL','A sorted structure that lets the database find rows without scanning the table.'],
  ['IRR','FP&A','Internal rate of return, the discount rate at which NPV equals zero.'],
  ['Join explosion','SQL','Rows multiplying because the join key is not unique on the side you assumed.'],
  ['KPI','Data analytics','Key performance indicator. A metric with an owner, a definition and a target.'],
  ['Lead time','PMO & lean','Time from request to delivery, including all waiting.'],
  ['Load schedule','Engineering','Table of connected electrical loads used to size feeders, breakers and supply.'],
  ['MAE','Statistics','Mean absolute error, the average size of forecast misses in the target’s units.'],
  ['Measure','Excel & BI','A DAX calculation evaluated at query time in the current filter context.'],
  ['NPV','FP&A','Net present value, the sum of cash flows discounted at the required return.'],
  ['NTILE','SQL','Window function that splits ordered rows into a given number of near-equal buckets.'],
  ['Overfitting','Statistics','A model that learns noise in training data and does worse on new data.'],
  ['p-value','Statistics','Probability of a result at least this extreme if there were no real effect.'],
  ['Pareto analysis','PMO & lean','Ranking causes by impact to find the few that drive most of the effect.'],
  ['PDCA','PMO & lean','Plan, do, check, act. The improvement loop behind lean experiments.'],
  ['Pivot','Excel & BI','Rotating rows into columns to summarise one measure across two dimensions.'],
  ['Power Query','Excel & BI','The refreshable data preparation engine in Excel and Power BI, written in M.'],
  ['Precision','Statistics','Of the cases flagged positive, the share that really are positive.'],
  ['RACI','PMO & lean','Responsible, accountable, consulted, informed. Who does what on each deliverable.'],
  ['Recall','Statistics','Of the real positive cases, the share the model found.'],
  ['Reconciliation','Data analytics','Proving two numbers that should agree do agree, and explaining any gap.'],
  ['Retrieval practice','Learning','Recalling a method from memory before checking it. It strengthens long-term memory.'],
  ['Risk register','PMO & lean','List of risks with probability, impact, owner, response and trigger.'],
  ['Row-level check','Data analytics','A rule tested on every row, such as quantity greater than zero.'],
  ['Should-cost','Cost engineering','An independent estimate of what a part ought to cost, built from its materials and processes.'],
  ['Single-line diagram','Engineering','Simplified drawing of a power system showing sources, protection and loads on one line.'],
  ['SPI','PMO & lean','Schedule performance index, EV divided by PV. Below 1.0 means behind plan.'],
  ['Spaced repetition','Learning','Reviewing at growing intervals, here 1, 3, 7, 14 and 30 days.'],
  ['Star schema','Excel & BI','A fact table of events surrounded by dimension tables that describe them.'],
  ['Standard error','Statistics','Standard deviation of an estimate, such as s divided by √n for a mean.'],
  ['Target costing','Cost engineering','Setting the allowable cost from the market price minus the required margin.'],
  ['Text-to-SQL','Software & AI','Turning a plain-language question into a SQL query, then checking it on held-out questions.'],
  ['Tidy data','Data analytics','Each variable a column, each observation a row, each value a cell.'],
  ['VE/VA','Cost engineering','Value engineering and value analysis. Keeping the function while removing cost.'],
  ['Variance (budget)','FP&A','Actual minus budget, labelled favourable or unfavourable.'],
  ['WBS','PMO & lean','Work breakdown structure. The deliverable-oriented split of all project work.'],
  ['Weighted average','Data analytics','An average where each value counts in proportion to its weight, such as volume.'],
  ['Window function','SQL','A calculation across related rows that keeps each row, written with OVER().'],
];

const money = value => Number.isFinite(value) ? value.toLocaleString('en-US',{maximumFractionDigits:2}) : '—';
const ratio = value => Number.isFinite(value) ? value.toFixed(2) : '—';
const pct = value => Number.isFinite(value) ? (value*100).toFixed(1)+'%' : '—';

function npv(rate, flows){return flows.reduce((sum,cash,t)=>sum+cash/(1+rate)**t,0);}
function irr(flows){
  if(!flows.some(v=>v<0)||!flows.some(v=>v>0))return NaN;
  let low=-0.99, high=10, fLow=npv(low,flows);
  if(fLow*npv(high,flows)>0)return NaN;
  for(let i=0;i<200;i++){const mid=(low+high)/2,f=npv(mid,flows);if(Math.abs(f)<1e-9)return mid;if(fLow*f<0)high=mid;else{low=mid;fLow=f;}}
  return (low+high)/2;
}

const calculators = {
  evm:{title:'Earned value', note:'Enter planned value, earned value, actual cost and budget at completion from your status report',
    fields:[['pv','Planned value (PV)',120000],['ev','Earned value (EV)',108000],['ac','Actual cost (AC)',126000],['bac','Budget at completion (BAC)',400000]],
    run:({pv,ev,ac,bac})=>{const cpi=ev/ac,spi=ev/pv,eac=bac/cpi;return [
      ['Cost variance',money(ev-ac),ev-ac<0?'bad':'good'],['Schedule variance',money(ev-pv),ev-pv<0?'bad':'good'],
      ['CPI',ratio(cpi),cpi<1?'bad':'good'],['SPI',ratio(spi),spi<1?'bad':'good'],
      ['Estimate at completion',money(eac),''],['Variance at completion',money(bac-eac),bac-eac<0?'bad':'good']];}},
  invest:{title:'Investment case', note:'Cash flows per year, starting with the investment as a negative number in year 0',
    fields:[['rate','Discount rate (%)',8],['flows','Cash flows, comma separated','-250000, 70000, 80000, 90000, 90000']],
    run:({rate,flows})=>{const list=String(flows).split(',').map(v=>Number(v.trim())).filter(Number.isFinite);
      let cumulative=0,payback=NaN;list.forEach((cash,t)=>{const before=cumulative;cumulative+=cash;if(Number.isNaN(payback)&&before<0&&cumulative>=0)payback=t-1+(-before/cash);});
      const value=npv(rate/100,list);return [['NPV',money(value),value<0?'bad':'good'],['IRR',pct(irr(list)),''],['Payback',Number.isFinite(payback)?payback.toFixed(1)+' years':'Not reached',''],['Years',String(Math.max(0,list.length-1)),'']];}},
  breakeven:{title:'Break-even', note:'Unit economics for one product line',
    fields:[['price','Price per unit',42],['variable','Variable cost per unit',27],['fixed','Fixed costs for the period',180000],['volume','Planned volume',15000]],
    run:({price,variable,fixed,volume})=>{const cm=price-variable,q=fixed/cm,profit=cm*volume-fixed;return [
      ['Contribution margin',money(cm),cm<=0?'bad':''],['CM ratio',pct(cm/price),''],['Break-even volume',cm>0?Math.ceil(q).toLocaleString('en-US')+' units':'Not reachable',''],
      ['Profit at plan',money(profit),profit<0?'bad':'good'],['Margin of safety',cm>0?pct((volume-q)/volume):'—','']];}},
};

export function createReferenceLibrary({esc, icon, toast}) {
  const search = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
  const itemsCount = sheet => sheet.groups.reduce((sum,group)=>sum+group.items.length,0);
  let query = '';

  function row([name, code, note], sheet, group='') {
    return `<div class="ref-item" data-search="${esc(search(name+' '+code+' '+note+' '+group+' '+(sheet?.title??'')))}">
      <div class="ref-item-text"><h4>${esc(name)}</h4><p>${esc(note)}</p>${sheet?`<a href="#library/${sheet.id}">${esc(sheet.title)}</a>`:''}</div>
      <pre class="ref-code"><code>${esc(code)}</code></pre></div>`;
  }
  function rail(current) {
    return `<nav class="ref-rail panel sticky" aria-label="Reference sheets">
      <a href="#library" ${current==='all'?'aria-current="page"':''}><span>${icon('library',17)}</span><strong>All sheets</strong><small>${sheets.length}</small></a>
      ${sheets.map(sheet=>`<a href="#library/${sheet.id}" ${current===sheet.id?'aria-current="page"':''}><span>${icon(sheet.icon,17)}</span><strong>${esc(sheet.title)}</strong><small>${itemsCount(sheet)}</small></a>`).join('')}
      <div class="ref-rail-split"></div>
      <a href="#library/glossary" ${current==='glossary'?'aria-current="page"':''}><span>${icon('glossary',17)}</span><strong>Glossary</strong><small>${glossary.length}</small></a>
      <a href="#library/calculators" ${current==='calculators'?'aria-current="page"':''}><span>${icon('target',17)}</span><strong>Calculators</strong><small>${Object.keys(calculators).length}</small></a>
    </nav>`;
  }
  function overview() {
    return `<div class="ref-cards">${sheets.map(sheet=>`<a class="ref-card" href="#library/${sheet.id}"><span class="ref-card-icon">${icon(sheet.icon,18)}</span>
      <div><h3>${esc(sheet.title)}</h3><p>${esc(sheet.intro)}</p></div><div class="ref-card-foot"><span>${esc(sheet.tool)}</span><span>${itemsCount(sheet)} entries</span></div></a>`).join('')}
      <a class="ref-card" href="#library/glossary"><span class="ref-card-icon">${icon('glossary',18)}</span><div><h3>Glossary</h3><p>Plain definitions for the terms used across lessons, exams and workbenches.</p></div><div class="ref-card-foot"><span>All tracks</span><span>${glossary.length} terms</span></div></a>
      <a class="ref-card" href="#library/calculators"><span class="ref-card-icon">${icon('target',18)}</span><div><h3>Calculators</h3><p>Earned value, investment case and break-even, worked on your own numbers.</p></div><div class="ref-card-foot"><span>FP&amp;A and PMO</span><span>3 tools</span></div></a>
    </div>
    <div class="ref-results" id="ref-results" hidden>${sheets.flatMap(sheet=>sheet.groups.flatMap(group=>group.items.map(item=>row(item,sheet,group.title)))).join('')}</div>`;
  }
  function sheetView(sheet) {
    return `<article class="reference-sheet"><header class="ref-sheet-head"><div><h2>${esc(sheet.title)}</h2><p>${esc(sheet.intro)}</p></div><span class="ref-tool">${esc(sheet.tool)}</span></header>
      ${sheet.groups.map(group=>`<section class="panel ref-group"><h3>${esc(group.title)}</h3>${group.items.map(item=>row(item,null,group.title)).join('')}</section>`).join('')}</article>`;
  }
  function glossaryView() {
    const letters=[...new Set(glossary.map(([term])=>term[0].toUpperCase()))];
    return `<article class="reference-sheet"><header class="ref-sheet-head"><div><h2>Glossary</h2><p>${glossary.length} terms from the lessons, exams and workbenches</p></div></header>
      <nav class="ref-letters" aria-label="Jump to letter">${letters.map(l=>`<a href="#library/glossary" data-letter="${l}">${l}</a>`).join('')}</nav>
      <dl class="panel ref-glossary">${glossary.map(([term,area,text])=>`<div class="ref-term" id="term-${esc(term[0].toUpperCase())}" data-letter="${esc(term[0].toUpperCase())}" data-search="${esc(search(term+' '+area+' '+text))}"><dt>${esc(term)}<span>${esc(area)}</span></dt><dd>${esc(text)}</dd></div>`).join('')}</dl></article>`;
  }
  function calculatorView() {
    return `<article class="reference-sheet"><header class="ref-sheet-head"><div><h2>Calculators</h2><p>Results update as you type. Formulas are on the FP&amp;A sheet</p></div></header>
      <div class="ref-calcs">${Object.entries(calculators).map(([id,calc])=>`<section class="panel ref-calc" data-calc="${id}"><h3>${esc(calc.title)}</h3><p>${esc(calc.note)}</p>
        <div class="ref-calc-fields">${calc.fields.map(([key,label,value])=>`<label><span>${esc(label)}</span><input ${key==='flows'?'type="text"':'type="number" step="any"'} data-key="${key}" value="${esc(value)}" inputmode="decimal"></label>`).join('')}</div>
        <dl class="ref-calc-out" aria-live="polite"></dl></section>`).join('')}</div></article>`;
  }
  function view(route) {
    const id = route[1] || 'all';
    const sheet = sheets.find(item=>item.id===id);
    const current = sheet ? sheet.id : ['glossary','calculators'].includes(id) ? id : 'all';
    const body = sheet ? sheetView(sheet) : current==='glossary' ? glossaryView() : current==='calculators' ? calculatorView() : overview();
    return `<div class="page-head ref-head"><div><h1>Reference library</h1><p>Syntax, formulas and definitions to keep open next to a lab or workbench. Every snippet has a copy button</p></div></div>
      ${current!=='calculators'?`<label class="ref-search">${icon('search',17)}<span class="sr-only">Filter the reference library</span><input id="ref-filter" type="search" placeholder="${current==='glossary'?'Filter terms':'Filter, e.g. window, XLOOKUP or NPV'}" value="${esc(query)}" autocomplete="off"><small id="ref-count" aria-live="polite"></small></label>`:''}
      <div class="ref-layout">${rail(current)}<div class="ref-main">${body}<p class="ref-empty" id="ref-empty" hidden>No entries match. Try a shorter word</p></div></div>`;
  }
  function bind() {
    const input = document.querySelector('#ref-filter');
    const apply = () => {
      query = input?.value ?? '';
      const words = search(query).split(/\s+/).filter(Boolean);
      const results = document.querySelector('#ref-results');
      const cards = document.querySelector('.ref-cards');
      if (results && cards) { results.hidden = !words.length; cards.hidden = !!words.length; }
      let shown = 0, total = 0;
      for (const item of document.querySelectorAll('.ref-main [data-search]')) {
        if (results && !words.length && item.closest('#ref-results')) continue;
        total++;
        const match = words.every(word=>item.dataset.search.includes(word));
        item.hidden = !match; if (match) shown++;
      }
      for (const group of document.querySelectorAll('.ref-group')) group.hidden = ![...group.querySelectorAll('.ref-item')].some(item=>!item.hidden);
      const count = document.querySelector('#ref-count');
      if (count) count.textContent = words.length ? `${shown} of ${total}` : '';
      const empty = document.querySelector('#ref-empty');
      if (empty) empty.hidden = !words.length || shown > 0;
    };
    input?.addEventListener('input', apply);
    if (query) apply();
    for (const link of document.querySelectorAll('[data-letter]:not(.ref-term)')) link.addEventListener('click', event => {
      event.preventDefault();
      document.querySelector('#term-'+link.dataset.letter)?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    for (const panel of document.querySelectorAll('[data-calc]')) {
      const calc = calculators[panel.dataset.calc];
      const out = panel.querySelector('.ref-calc-out');
      const update = () => {
        const values = Object.fromEntries([...panel.querySelectorAll('input')].map(field=>[field.dataset.key, field.dataset.key==='flows'?field.value:Number(field.value)]));
        out.innerHTML = calc.run(values).map(([label,value,tone])=>`<div${tone?` class="${tone}"`:''}><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');
      };
      panel.addEventListener('input', update); update();
    }
  }
  const topics = [
    ...sheets.map(sheet=>({title:sheet.title,href:'#library/'+sheet.id,kind:'Reference sheet',keywords:sheet.tool+' '+sheet.groups.flatMap(g=>g.items.map(i=>i[0])).join(' '),icon:'library'})),
    {title:'Glossary',href:'#library/glossary',kind:'Reference',keywords:glossary.map(g=>g[0]).join(' '),icon:'glossary'},
    {title:'Calculators',href:'#library/calculators',kind:'Reference',keywords:'earned value CPI SPI EAC NPV IRR payback break-even contribution margin',icon:'target'},
  ];
  return {view, bind, topics};
}
