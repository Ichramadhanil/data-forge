export const projects = [
  {
    id: 'p01', after: 10, title: 'E-commerce sales audit', subtitle: 'SQL analysis and a decision memo', tag: 'SQL',
    brief: 'An online retailer reports rising sales. The team needs to understand whether growth comes from new customers, repeat purchases, or discounting. Audit the data and support a recommendation with margin as well as sales.',
    files: ['customers.csv', 'orders.csv'],
    preparation: ['c06','c07','c08','c09','c10'],
    questions: [
      'Calculate paid net sales, paid order count, average order value, and gross margin by month. State the grain and key of each input table.',
      'Which segment is growing? Define a repeat customer as a customer with at least two paid orders in the reporting period, then divide repeat customers by distinct paid customers in that period.',
      'Use CTEs and window functions to calculate month-over-month change, category rank, and running revenue.',
      'Check unique order IDs, unmatched customer IDs, NULLs, status exclusions, and join duplication before trusting the results.',
    ],
    deliverables: ['analysis.sql with at least two window calculations', 'A data dictionary and repeatable quality checks', 'A one-page memo with numerical evidence, a recommendation, and limitations'],
    steps: ['Day 1: define metrics, inspect inputs, and write data checks.', 'Day 2: join, aggregate, rank, and compare periods.', 'Day 3: reconcile totals, inspect the query plan, and write the memo.'],
    rubric: ['Metric definitions and grain are consistent', 'Join and quality checks are correct', 'CTEs and window calculations are appropriate', 'Findings include evidence and limitations', 'Queries can be rerun'],
    starter: "-- Load customers.csv and orders.csv into SQLite, or run dataset.sql.\n-- Inspect status before defining the paid population.\nSELECT status, COUNT(*) AS rows FROM orders GROUP BY status;",
    ext: 'sql',
  },
  {
    id: 'p02', after: 14, title: 'From raw data to a dashboard', subtitle: 'Python cleaning, visualization, and reconciliation', tag: 'Python · EDA',
    brief: 'Build a repeatable order analysis that helps an operations team see what changed. Deliver a notebook dashboard with plots and a date-and-channel filter function. You may recreate it in a BI tool after the Python version works.',
    files: ['orders.csv', 'customers.csv'],
    preparation: ['c12','c13','c14'],
    questions: [
      'Check schema, missing values, duplicate keys, value ranges, and totals before and after cleaning.',
      'Use a validated many-to-one merge to analyze paid net sales and margin by channel, country, and category.',
      'Create a monthly trend, a segment comparison, and a distribution. Label the metric, units, and date range.',
      'Put the plots in a notebook section. Pass a start date, an exclusive end date, and a channel into a filtering function; rerun the same KPI and plot code on the filtered rows.',
    ],
    deliverables: ['Reproducible notebook or script that produces a clean dataset', 'A dashboard view with three plots and a date-and-channel filter', 'README, data dictionary, and decision memo'],
    steps: ['Day 1: validate inputs and build a cleaning pipeline.', 'Day 2: explore data, plot findings, and build the filter.', 'Day 3: test empty selections, reconcile totals, and document the decision.'],
    rubric: ['Cleaning is deterministic and validated', 'KPIs reconcile to the source', 'Plots and filters support the analysis', 'Findings support a concrete decision', 'The README explains how to reproduce the work'],
    starter: "import pandas as pd\norders = pd.read_csv('orders.csv', parse_dates=['order_date'])\ncustomers = pd.read_csv('customers.csv')\n\n# Adapt this filter to your cleaned table. Recompute every KPI from its result.\ndef select_orders(data, start, end, channel):\n    dates = data['order_date']\n    return data.loc[(dates >= pd.Timestamp(start)) & (dates < pd.Timestamp(end)) & (data['channel'] == channel)].copy()\n\n# TODO: validate keys, clean, merge, and plot.\nprint(orders.head())",
    ext: 'py',
  },
  {
    id: 'p03', after: 19, title: 'An experiment you can trust', subtitle: 'Statistical evidence and a product decision in R', tag: 'R · A/B testing',
    brief: 'A product team is testing a new checkout. Evaluate conversion with synthetic randomized assignment data. Report the size and uncertainty of the effect and whether the evidence clears your decision threshold.',
    files: ['experiment.csv'],
    preparation: ['c15','c16','c18','c19'],
    questions: [
      'Check one row per user, valid A/B assignment, missing outcomes, and the observed allocation ratio.',
      'Specify the unit of randomization, primary outcome, and a guardrail before comparing groups. Use a fixed minimum effect that would justify shipping.',
      'Estimate the B-minus-A conversion difference, report a 95% interval, and run a two-proportion test. Use the B, A order consistently.',
      'Explain the decision, including uncertainty, guardrail behavior, and the limits of generalizing from the sample.',
    ],
    deliverables: ['analysis.R from source CSV to estimates and checks', 'An effect estimate and interval, plotted or tabulated', 'A decision memo: ship, collect more data, or stop'],
    steps: ['Day 1: write an analysis plan and validate assignment.', 'Day 2: estimate the effect and uncertainty.', 'Day 3: test assumptions, document limits, and write the memo.'],
    rubric: ['Hypothesis and unit of analysis are explicit', 'Assignment and outcomes are checked', 'Test and interval match the estimand', 'Decision uses effect size and uncertainty', 'The analysis can be rerun'],
    starter: "d <- read.csv('experiment.csv')\nprint(table(d$variant, d$converted, useNA='ifany'))\n# After checking the data, create two vectors in B, A order:\n# wins = numbers converted; totals = numbers assigned.\n# prop.test(x=wins, n=totals, correct=FALSE) gives an interval for B minus A.\n# The two group rates are wins / totals.",
    ext: 'R',
  },
  {
    id: 'p04', after: 24, title: 'Capstone: churn prediction', subtitle: 'Model evaluation and an intervention decision', tag: 'Machine learning',
    brief: 'Build a model to prioritize a limited number of retention interventions. Compare a baseline and two candidate models. Estimate the tradeoff between missed churners and unnecessary outreach on synthetic data.',
    files: ['churn.csv'],
    preparation: ['c20','c21','c22','c23','c24'],
    questions: [
      'Hold out a stratified test split before fitting preprocessing. Keep the test set for final evaluation.',
      'Compare a dummy baseline, logistic regression, and a tree model. Fit imputation and encoding inside each model pipeline.',
      'Choose a candidate on training-only cross-validation. Report average precision, precision, recall, ROC AUC, and a confusion matrix on the held-out data.',
      'Use validation predictions to select a threshold under a stated capacity and error cost. Describe which groups may need further review.',
      'Document the intended use, limits, and what you would monitor after launch. Include a short stakeholder memo.',
    ],
    deliverables: ['A reproducible notebook or script with dependencies and a seed', 'Model comparison table and evaluation plots or tables', 'A model card, README, and decision memo'],
    steps: ['Day 1: frame the decision, validate data, split, and build baselines.', 'Day 2: compare candidates and choose the threshold.', 'Day 3: run final evaluation, analyze errors, and document limitations.'],
    rubric: ['Problem and baseline are clear', 'Split and preprocessing avoid leakage', 'Validation, metrics, and threshold fit the decision', 'Error analysis and limitations are explicit', 'The work can be reproduced'],
    starter: "import pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.tree import DecisionTreeClassifier\n\ndf = pd.read_csv('churn.csv')\nX = df.drop(columns=['churn', 'customer_id'])\ny = df['churn']\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=.2, stratify=y, random_state=42)\n# Reuse your preprocessing pipeline from Chapter 20.\n# Compare DummyClassifier(strategy='prior'), logistic regression, and\n# DecisionTreeClassifier(max_depth=4, random_state=42) using training folds.\n# Evaluate the selected model and fixed threshold on test data once.",
    ext: 'py',
  },
];
let seed=42;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
export function datasets(){
 seed=42;const customers=[['customer_id','country','signup_date','segment']];for(let i=1;i<=400;i++)customers.push([i,['ID','JP','SG'][i%3],`2025-${String(1+i%9).padStart(2,'0')}-${String(1+i%27).padStart(2,'0')}`,i%4===0?'business':'consumer']);
 const orders=[['order_id','customer_id','order_date','category','channel','status','quantity','unit_price','discount','unit_cost']];for(let i=1;i<=3000;i++){let price=Math.round(10+rand()*190),cost=Math.round(price*(.4+rand()*.3));orders.push([i,1+Math.floor(rand()*400),`2026-${String(1+Math.floor(rand()*6)).padStart(2,'0')}-${String(1+Math.floor(rand()*28)).padStart(2,'0')}`,['Office','Home','Tech'][Math.floor(rand()*3)],['organic','ads','email'][Math.floor(rand()*3)],rand()<.09?'cancelled':rand()<.05?'refunded':'paid',1+Math.floor(rand()*5),price,rand()<.3?.1:0,cost]);}
 const experiment=[['user_id','variant','converted','revenue','device']];for(let i=1;i<=6000;i++){const b=rand()<.5,converted=rand()<(b?.125:.10);experiment.push([i,b?'B':'A',+converted,converted?+(20+rand()*80).toFixed(2):0,rand()<.65?'mobile':'desktop']);}
 const churn=[['customer_id','tenure_months','monthly_spend','support_tickets','contract','payment','churn']];for(let i=1;i<=1800;i++){const tenure=1+Math.floor(rand()*60),spend=20+Math.floor(rand()*130),tickets=Math.floor(rand()*6),contract=rand()<.6?'monthly':'annual',payment=rand()<.5?'card':'transfer';const logit=-1.5-.025*tenure+.007*spend+.35*tickets+(contract==='monthly'?.6:-.6);churn.push([i,tenure,spend,tickets,contract,payment,+(rand()<1/(1+Math.exp(-logit)))]);}
 return {'customers.csv':customers,'orders.csv':orders,'experiment.csv':experiment,'churn.csv':churn};
}
export function asCSV(rows){return rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');}
export function asSQL(data){return Object.entries(data).map(([name,rows])=>{const table=name.replace('.csv',''),cols=rows[0],types=rows[1].map(v=>typeof v==='number'?'REAL':'TEXT');return `CREATE TABLE ${table} (${cols.map((c,i)=>c+' '+types[i]).join(', ')});\n`+rows.slice(1).map(r=>`INSERT INTO ${table} VALUES (${r.map(v=>typeof v==='number'?v:"'"+v.replaceAll("'","''")+"'").join(',')});`).join('\n');}).join('\n');}
