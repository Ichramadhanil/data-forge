export const chaptersA = [
  {
    "id": "c01",
    "order": 1,
    "title": "Think in data grains with Python",
    "track": "Fondasi",
    "level": "Pemula",

    "summary": "Audit business metrics across item, order, and branch grains. Use functions that work on new inputs.",
    "objectives": [
      "Identify what each row and business key represent.",
      "Filter and aggregate records in reusable Python functions.",
      "Calculate AOV, discounts, profit, and margin at the correct grain."
    ],
    "lessons": [
      {
        "title": "Define the population, grain, and metric",
        "body": "<p>Start with one decision: should the store continue a promotion? Before calculating a metric, write which records count, the time period, and what one row represents. What one row represents is its <strong>grain</strong>. A payment event, a line item, and an entire order have different grains.</p><h3>Step 1. Read one record</h3><p>Each dictionary below is one event. Its <code>order_id</code> identifies an order, so an order can appear more than once. <code>events[0]</code> reads the first dictionary. The brackets with <code>\"status\"</code> read one value from that dictionary.</p><pre><code>events = [{\"order_id\": \"X\", \"status\": \"created\"},\n          {\"order_id\": \"X\", \"status\": \"paid\"},\n          {\"order_id\": \"X\", \"status\": \"paid\"},\n          {\"order_id\": \"Y\", \"status\": \"created\"},\n          {\"order_id\": \"Y\", \"status\": \"cancelled\"}]\nfirst_event = events[0]\nprint(first_event[\"status\"])  # created</code></pre><h3>Step 2. Keep only paid events</h3><p>Read each dictionary with a <code>for</code> loop. The <code>if</code> condition compares that event’s status with <code>\"paid\"</code>. The indented line runs only when the comparison is true. This first pass counts paid <em>events</em>.</p><pre><code>paid_event_count = 0\nfor event in events:\n    if event[\"status\"] == \"paid\":\n        paid_event_count += 1\nprint(paid_event_count)  # 2</code></pre><h3>Step 3. Count distinct paid orders</h3><p>Use the same filter, but add each qualifying order ID to a set. A set stores each distinct value once. <code>set()</code> starts empty. <code>.add()</code> records a value, and <code>len()</code> counts how many values are stored.</p><pre><code>paid_ids = set()\nfor event in events:\n    if event[\"status\"] == \"paid\":\n        paid_ids.add(event[\"order_id\"])\nprint(len(paid_ids))  # 1</code></pre><p>Trace the loop line by line. On each pass, <code>event</code> takes the next dictionary, the condition checks its status, and the indented line may update the set.</p><table><thead><tr><th>Event</th><th>Condition true?</th><th>Set after this pass</th></tr></thead><tbody><tr><td>X created</td><td>No</td><td>Empty</td></tr><tr><td>X paid</td><td>Yes</td><td>{\"X\"}</td></tr><tr><td>X paid again</td><td>Yes</td><td>{\"X\"}, unchanged</td></tr><tr><td>Y created</td><td>No</td><td>{\"X\"}</td></tr><tr><td>Y cancelled</td><td>No</td><td>{\"X\"}</td></tr></tbody></table><p>After the loop, <code>len(paid_ids)</code> returns 1. Filtering first keeps Y out. Using a set keeps the payment retry from counting X twice.</p><details><summary>Predict before checking</summary><p>Append a third paid event for X and a paid event for a new order Z. What are the paid event count and distinct paid order count now?</p><p>The event count is 4, and the order count is 2. The additional X event increases only the event count. The Z event also adds a new ID to the set.</p></details><p>Now change the grain. If two rows for X describe different paid items worth 40 and 60, add both amounts for revenue of 100. Count X once when dividing by orders, so average order value (AOV) is 100. Dividing by two would give the average line value of 50. Write the grain beside each metric before deciding what to add or count.</p>"
      },
      {
        "title": "Filter, accumulate, and separate item and order fields",
        "body": "<p>A dictionary holds a record's named fields. A function takes input through its parameters and returns a result. Use four spaces to indent each block. In the example below, quantity and price multiply at the row grain. Initialize the total before the loop so earlier contributions survive. An empty list has no contributions and returns zero.</p><pre><code>def eligible_value(rows):\n    total = 0\n    for row in rows:\n        if row[\"state\"] != \"approved\":\n            continue\n        total += row[\"units\"] * row[\"rate\"]\n    return total\n\nassert eligible_value([{\"state\": \"approved\", \"units\": 3, \"rate\": 5},\n                       {\"state\": \"draft\", \"units\": 4, \"rate\": 7}]) == 15\nassert eligible_value([]) == 0</code></pre><p>Some fields repeat on each line because they belong to the parent entity. Suppose two lines for shipment A both carry a shipment fee of 8, and a line for shipment B also carries a fee of 8. Sum product values per line, but save the fee once under each shipment ID. A set of fee <em>amounts</em> would mistakenly collapse A and B into one charge. Dictionary assignment by key safely replaces a repeated value when the dataset guarantees consistency.</p><pre><code>fees = {}\nfor line in [{\"shipment_id\": \"A\", \"fee\": 8},\n             {\"shipment_id\": \"A\", \"fee\": 8},\n             {\"shipment_id\": \"B\", \"fee\": 8}]:\n    fees[line[\"shipment_id\"]] = line[\"fee\"]\nassert len(fees) == 2 and sum(fees.values()) == 16</code></pre><p>For a paid-order audit, use the same structure with separate accumulators for gross and cost. Multiply quantity by the relevant unit value. Skip non-paid records before updating anything. A dictionary of order-level deductions supplies the order count and the total deductions. Build the output in a new dictionary and leave source rows untouched.</p>"
      },
      {
        "title": "Reconcile revenue, profit, and weighted ratios",
        "body": "<p>Gross is the sum of paid line revenue. Net revenue subtracts order-level discounts. Profit subtracts costs from net revenue. Margin uses profit divided by net revenue. Dividing by cost would give markup. Use the raw figures until presentation. For example, gross 500 less discount 50 gives net 450. Cost 360 gives profit 90 and margin 20%.</p><p>Roll up additive quantities before computing ratios. If two branches had 2 orders and revenue 200, and 8 orders and revenue 400, combined AOV is (200 + 400) / (2 + 8) = 60. Averaging the two branch AOVs would give 75 because it weights both branches equally. Margin instead uses total profit divided by total net revenue.</p><pre><code>def ratio_or_none(numerator, denominator):\n    return numerator / denominator if denominator != 0 else None\n\nbranches = [{\"orders\": 2, \"revenue\": 200}, {\"orders\": 8, \"revenue\": 400}]\ncount = sum(b[\"orders\"] for b in branches)\nrevenue = sum(b[\"revenue\"] for b in branches)\nassert ratio_or_none(revenue, count) == 60\nassert ratio_or_none(0, 1) == 0\nassert ratio_or_none(0, 0) is None</code></pre><p>In an audit, check each denominator independently. A fully discounted paid order has AOV zero, but margin is undefined because net revenue is zero. With no paid orders, AOV and margin are both undefined. Test an empty input, a paid line with zero value, a non-paid line with a large value, repeated lines under one ID, and distinct IDs with equal discounts. Reversing line order should not affect these metrics. For calculations with non-integer floats, use a small tolerance instead of relying on exact equality.</p><h3>Worked example: audit a dispatch invoice</h3><p>A warehouse invoice contains one row per carton type in a dispatch. Each row has a carton quantity, a charge per carton, and a handling expense per carton. The dispatch fee repeats on each row for the same dispatch. Include dispatched records only. Sum the carton charges and expenses at row grain, and add the fee once per dispatch. Report the average bill per dispatch and handling expense as a share of total billed.</p><p>D1 contributes 20 + 8 in carton charges and D2 contributes 12. Each dispatch adds a fee of 5, so billed totals 50. The held D3 contributes nothing. The test checks that a zero bill can have a defined average of zero and an undefined expense share. An empty input has no dispatches, so both ratios are undefined.</p><pre><code>def shipment_report(carton_rows):\n    carton_charges = 0\n    handling_expense = 0\n    dispatch_fees = {}\n\n    for row in carton_rows:\n        if row[\"stage\"] != \"dispatched\":\n            continue\n        carton_charges += row[\"cartons\"] * row[\"charge_per_carton\"]\n        handling_expense += row[\"cartons\"] * row[\"handling_per_carton\"]\n        dispatch_fees[row[\"dispatch_ref\"]] = row[\"dispatch_fee\"]\n\n    dispatches = len(dispatch_fees)\n    billed = carton_charges + sum(dispatch_fees.values())\n    average_bill = billed / dispatches if dispatches else None\n    expense_share = handling_expense / billed if billed else None\n    return {\"dispatches\": dispatches, \"billed\": billed,\n            \"handling_expense\": handling_expense,\n            \"average_bill\": average_bill, \"expense_share\": expense_share}\n\n\ndef carton(ref, stage, count, charge, handling, fee):\n    return {\"dispatch_ref\": ref, \"stage\": stage, \"cartons\": count,\n            \"charge_per_carton\": charge, \"handling_per_carton\": handling,\n            \"dispatch_fee\": fee}\n\n\nrows = [carton(\"D1\", \"dispatched\", 2, 10, 3, 5),\n        carton(\"D1\", \"dispatched\", 1, 8, 2, 5),\n        carton(\"D2\", \"dispatched\", 1, 12, 2, 5),\n        carton(\"D3\", \"held\", 10, 99, 50, 20)]\nassert shipment_report(rows) == {\n    \"dispatches\": 2, \"billed\": 50, \"handling_expense\": 10,\n    \"average_bill\": 25, \"expense_share\": 0.2\n}\nassert shipment_report([carton(\"D4\", \"dispatched\", 1, 0, 2, 0)]) == {\n    \"dispatches\": 1, \"billed\": 0, \"handling_expense\": 2,\n    \"average_bill\": 0, \"expense_share\": None\n}\nassert shipment_report([]) == {\n    \"dispatches\": 0, \"billed\": 0, \"handling_expense\": 0,\n    \"average_bill\": None, \"expense_share\": None\n}</code></pre><p>Transfer the structure to a different report. Identify which measures contribute once per row, which belong to an entity key, and which totals serve as denominators. Keep the source records unchanged so you can reconcile the output to the original data.</p>"
      }
    ],
    "labs": [
      {
        "id": "c01-l1",
        "title": "Paid revenue from order records",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement <code>paid_revenue(rows)</code>. Each dictionary represents one order with <code>quantity</code>, <code>price</code>, and <code>status</code>. Sum quantity × price only for <code>paid</code> orders. Return 0 for empty input. Compute from the parameter so the function works on other data.</p>",
        "starter": "def paid_revenue(rows):\n    total = 0\n    for row in rows:\n        # Check status, then add the order value.\n        pass\n    return total\n\nprint(paid_revenue(example_rows))",
        "solution": "def paid_revenue(rows):\n    total = 0\n    for row in rows:\n        if row[\"status\"] == \"paid\":\n            total += row[\"quantity\"] * row[\"price\"]\n    return total\n\nprint(paid_revenue(example_rows))",
        "tests": "assert paid_revenue(example_rows) == 420\nassert paid_revenue([]) == 0\nassert paid_revenue([{\"quantity\": 4, \"price\": 1.25, \"status\": \"paid\"},\n                     {\"quantity\": 8, \"price\": 100, \"status\": \"pending\"}]) == 5\nassert paid_revenue([{\"quantity\": 2, \"price\": 100, \"status\": \"refunded\"}]) == 0",
        "hint": "Check status before adding quantity × price. Initialize the total to zero.",
        "explanation": "The test cases vary the records, cover excluded statuses, and check empty input.",
        "setup": "example_rows = [\n    {\"quantity\": 2, \"price\": 120, \"status\": \"paid\"},\n    {\"quantity\": 3, \"price\": 60, \"status\": \"paid\"},\n    {\"quantity\": 5, \"price\": 70, \"status\": \"cancelled\"},\n]",
        "expectedSQL": ""
      },
      {
        "id": "c01-l2",
        "title": "AOV without double-counting orders",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement <code>summarize_lines(lines)</code>. Each line has <code>order_id</code>, <code>status</code>, and <code>line_amount</code>. For paid lines, return a dictionary with <code>order_count</code> (unique orders), <code>revenue</code> (sum of all paid line amounts), and <code>aov</code> (revenue / order_count, or None when the count is zero). Leave the input unchanged.</p>",
        "starter": "def summarize_lines(lines):\n    seen = set()\n    revenue = 0\n    for line in lines:\n        # Skip non-paid lines, then record the ID and line amount.\n        pass\n    # Calculate the count and AOV, then return the dictionary.\n    return {}",
        "solution": "def summarize_lines(lines):\n    seen = set()\n    revenue = 0\n    for line in lines:\n        if line[\"status\"] == \"paid\":\n            seen.add(line[\"order_id\"])\n            revenue += line[\"line_amount\"]\n    count = len(seen)\n    return {\"order_count\": count, \"revenue\": revenue,\n            \"aov\": revenue / count if count else None}",
        "tests": "rows = [\n    {\"order_id\":\"O1\",\"status\":\"paid\",\"line_amount\":50},\n    {\"order_id\":\"O1\",\"status\":\"paid\",\"line_amount\":70},\n    {\"order_id\":\"O2\",\"status\":\"paid\",\"line_amount\":30},\n    {\"order_id\":\"O3\",\"status\":\"cancelled\",\"line_amount\":500},\n]\nfrom copy import deepcopy\noriginal = deepcopy(rows)\nassert summarize_lines(rows) == {\"order_count\":2,\"revenue\":150,\"aov\":75}\nassert rows == original\nassert summarize_lines([]) == {\"order_count\":0,\"revenue\":0,\"aov\":None}\nassert summarize_lines([{\"order_id\":\"X\",\"status\":\"paid\",\"line_amount\":0}]) == {\"order_count\":1,\"revenue\":0,\"aov\":0}",
        "hint": "Collect unique order IDs in a set while adding every paid line amount.",
        "explanation": "Line values accumulate at item grain. The AOV denominator counts orders.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c01-l3",
        "title": "Roll up AOV and margin across branches",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>combine_branches(branches)</code>. Each record already has a branch's <code>orders</code>, net <code>revenue</code>, and <code>cost</code>. Return <code>{\"orders\": ..., \"revenue\": ..., \"profit\": ..., \"aov\": ..., \"margin\": ...}</code> across branches. Profit is net revenue minus cost. AOV is revenue divided by orders. Margin is profit divided by net revenue. Return None for either ratio whose denominator is zero. Leave values unrounded.</p>",
        "starter": "def combine_branches(branches):\n    # Sum count, revenue, and cost before calculating ratios.\n    pass",
        "solution": "def combine_branches(branches):\n    orders = sum(b[\"orders\"] for b in branches)\n    revenue = sum(b[\"revenue\"] for b in branches)\n    cost = sum(b[\"cost\"] for b in branches)\n    profit = revenue - cost\n    return {\"orders\": orders, \"revenue\": revenue, \"profit\": profit,\n            \"aov\": revenue / orders if orders else None,\n            \"margin\": profit / revenue if revenue else None}",
        "tests": "result = combine_branches([{\"orders\":2,\"revenue\":240,\"cost\":120},\n                           {\"orders\":8,\"revenue\":360,\"cost\":320},\n                           {\"orders\":0,\"revenue\":0,\"cost\":0}])\nassert result[\"orders\"] == 10 and result[\"revenue\"] == 600 and result[\"profit\"] == 160\nassert abs(result[\"aov\"] - 60) < 1e-9\nassert abs(result[\"margin\"] - 160/600) < 1e-9\nassert combine_branches([]) == {\"orders\":0,\"revenue\":0,\"profit\":0,\"aov\":None,\"margin\":None}\nassert combine_branches([{\"orders\":1,\"revenue\":0,\"cost\":10}]) == {\"orders\":1,\"revenue\":0,\"profit\":-10,\"aov\":0,\"margin\":None}",
        "hint": "Combine additive figures before calculating the two ratios.",
        "explanation": "AOV is weighted by order count. Margin is effectively weighted by net revenue.",
        "setup": "",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "An event table records state changes. O1 has created, paid, paid after a retry. O2 has created and cancelled. How do you count orders that ever reached paid?",
          "options": [
            "Count three rows after removing created events.",
            "Count two unique order IDs before filtering.",
            "Filter paid events and count distinct order IDs, yielding one.",
            "Divide the number of paid rows by the number of different states."
          ],
          "answer": 2,
          "explanation": "The grain is orders that ever reached paid. Filter the event population and deduplicate by order ID."
        },
        {
          "question": "Branch A has 10 paid orders with AOV 90. Branch B has 90 paid orders with AOV 30. A report shows combined AOV of 60. Which correction is right?",
          "options": [
            "36, using (10 × 90 + 90 × 30) / 100",
            "60, because each branch has one AOV",
            "54, using the AOV difference times B's share",
            "30, because the largest branch determines the result"
          ],
          "answer": 0,
          "explanation": "Combined AOV uses total revenue divided by total order count."
        },
        {
          "question": "A paid order has gross revenue 800, discount 80, and cost 540. The team reports margin of 32.5% using (800−540)/800. What is the margin on net revenue?",
          "options": [
            "33.33%, profit 180 divided by cost 540",
            "32.5%, treating the discount as cost",
            "22.5%, profit 180 divided by gross revenue 800",
            "25%, profit 180 divided by net revenue 720"
          ],
          "answer": 3,
          "explanation": "The discount reduces revenue to 720. Profit is 180, so margin is 180 / 720."
        },
        {
          "question": "A new channel has no paid orders. How should a report distinguish unavailable AOV from a measured zero?",
          "options": [
            "Report AOV of 0 because total revenue is zero.",
            "Report AOV of None and paid order count of 0.",
            "Report AOV of 1 after replacing the denominator with 1.",
            "Drop the channel and set all other channels' AOV to zero."
          ],
          "answer": 1,
          "explanation": "Without paid orders, AOV is undefined. The order count is a known zero."
        },
        {
          "question": "An order has two items worth 120 and 80. The order_discount column is 20 on each row. What is net revenue for the order?",
          "options": [
            "160, subtract 20 from each item",
            "200, ignore the repeated discount entirely",
            "180, sum both item values and subtract the discount once",
            "100, average the item values to reach order grain"
          ],
          "answer": 2,
          "explanation": "The discount belongs to the order. Apply it once after adding the line amounts."
        }
      ],
      "challenge": {
        "id": "c01-exam",
        "title": "Audit revenue and discounts at two grains",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>audit_orders(lines)</code>. Each item has <code>order_id</code>, <code>status</code>, <code>quantity</code>, <code>unit_price</code>, <code>unit_cost</code>, and <code>order_discount</code>. Status and discount are consistent within each order. Count only paid orders. Sum gross revenue and cost at item grain. Subtract each order's discount once. Return a dictionary with <code>orders</code>, <code>gross</code>, <code>net</code>, <code>profit</code>, <code>aov</code> (net / orders), and <code>margin</code> (profit / net). Use None for each ratio with a zero denominator. Do not round or modify the input.</p>",
        "starter": "def audit_orders(lines):\n    # Accumulate item contributions and retain one discount per order.\n    pass",
        "solution": "def audit_orders(lines):\n    gross = 0\n    cost = 0\n    discounts = {}\n    for line in lines:\n        if line[\"status\"] != \"paid\":\n            continue\n        gross += line[\"quantity\"] * line[\"unit_price\"]\n        cost += line[\"quantity\"] * line[\"unit_cost\"]\n        discounts[line[\"order_id\"]] = line[\"order_discount\"]\n    orders = len(discounts)\n    net = gross - sum(discounts.values())\n    profit = net - cost\n    return {\"orders\": orders, \"gross\": gross, \"net\": net, \"profit\": profit,\n            \"aov\": net / orders if orders else None,\n            \"margin\": profit / net if net else None}",
        "tests": "lines = [\n    {\"order_id\":\"A\",\"status\":\"paid\",\"quantity\":2,\"unit_price\":60,\"unit_cost\":30,\"order_discount\":20},\n    {\"order_id\":\"A\",\"status\":\"paid\",\"quantity\":1,\"unit_price\":80,\"unit_cost\":40,\"order_discount\":20},\n    {\"order_id\":\"B\",\"status\":\"paid\",\"quantity\":1,\"unit_price\":70,\"unit_cost\":30,\"order_discount\":20},\n    {\"order_id\":\"C\",\"status\":\"cancelled\",\"quantity\":7,\"unit_price\":90,\"unit_cost\":0,\"order_discount\":50},\n]\nfrom copy import deepcopy\nbefore = deepcopy(lines)\nexpected = {\"orders\":2,\"gross\":270,\"net\":230,\"profit\":100,\"aov\":115,\"margin\":100/230}\nassert audit_orders(lines) == expected\nassert lines == before\nassert audit_orders(list(reversed(lines))) == expected\nassert audit_orders([]) == {\"orders\":0,\"gross\":0,\"net\":0,\"profit\":0,\"aov\":None,\"margin\":None}\nassert audit_orders([{\"order_id\":\"D\",\"status\":\"paid\",\"quantity\":1,\"unit_price\":10,\"unit_cost\":4,\"order_discount\":10}]) == {\"orders\":1,\"gross\":10,\"net\":0,\"profit\":-4,\"aov\":0,\"margin\":None}",
        "hint": "Use order_id as the discount key. Equal discount amounts on different orders still count separately.",
        "explanation": "Reconcile item-level gross and cost, order-level discounts and AOV, and the population-wide margin.",
        "setup": "",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python: numbers and text",
        "url": "https://docs.python.org/3/tutorial/introduction.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          2
        ],
        [
          1,
          2,
          3
        ],
        [
          3
        ]
      ],
      "questions": [
        [
          1
        ],
        [
          3
        ],
        [
          3
        ],
        [
          3
        ],
        [
          2,
          3
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c02",
    "order": 2,
    "title": "Variables, types, and text normalization",
    "track": "Python",
    "level": "Pemula",

    "summary": "Turn raw labels and delimited records into typed values without changing their meaning.",
    "objectives": [
      "Preserve identifiers while converting numeric fields.",
      "Normalize prices according to source locale.",
      "Apply exact boolean labels and inclusive eligibility rules."
    ],
    "lessons": [
      {
        "title": "Preserve identity while converting numeric fields",
        "body": "<p>Python distinguishes a string such as <code>\"42\"</code> from the number <code>42</code>. A file import often produces strings. Use <code>int</code> for whole counts and <code>float</code> for decimal amounts after checking the format. Applying a numerical conversion to an identifier can be destructive. <code>\"00042\"</code> and <code>\"42\"</code> are distinct keys but both become 42 after <code>int</code>.</p><pre><code>def clean_account(raw):\n    if raw is None:\n        return None\n    cleaned = raw.strip().upper()\n    return cleaned if cleaned else None\n\nassert clean_account(\"  c-00017  \") == \"C-00017\"\nassert clean_account(\" \") is None\nassert clean_account(None) is None\ncount = int(\" 12 \")\nprice = float(\"19.50\")\nprint(f\"{count * price:.2f}\")</code></pre><p><code>strip()</code> removes leading and trailing whitespace. <code>upper()</code> preserves internal punctuation while standardizing letter case. Both return new strings. Preserve an untouched source column when cleaning records, and check whether the mapping would collapse genuinely different keys. Count and price, in contrast, should be numeric before multiplication.</p>"
      },
      {
        "title": "Parse delimiters and locale-specific numbers",
        "body": "<p>Given a contract for a delimited record, use <code>split</code> with the known separator. The first position is index 0. Cast the fields that are quantities or amounts after cleaning them. For real CSV files, use a parser that understands quoted delimiters, which you will practice in Chapter 4.</p><pre><code>record = \"  a-004 | 3 | $1,240.25 \"\nfields = record.split(\"|\")\nitem_id = fields[0].strip().upper()\nquantity = int(fields[1].strip())\nprice = float(fields[2].replace(\"$\", \"\").replace(\",\", \"\").strip())\nassert (item_id, quantity, price) == (\"A-004\", 3, 1240.25)</code></pre><p>In Indonesian-format prices, a period separates thousands and a comma marks the decimal. Remove the thousands marker <em>before</em> translating the decimal marker. In US-format prices, remove the thousands comma and preserve the decimal period. An optional currency prefix is text and can be removed once its meaning is confirmed.</p><pre><code>id_text = \" Rp 2.450,75 \"\nus_text = \" $2,450.75 \"\nid_value = float(id_text.replace(\"Rp\", \"\").replace(\".\", \"\").replace(\",\", \".\").strip())\nus_value = float(us_text.replace(\"$\", \"\").replace(\",\", \"\").strip())\nassert id_value == us_value == 2450.75</code></pre><p>Test a value with both markers, a value below a thousand, and an unsupported locale. Specify how unsupported inputs are reported instead of guessing a format.</p><p>Choose the conversion rule with <code>if</code>, <code>elif</code>, and <code>else</code> inside a function. The first matching branch runs. This analogous parser handles two timestamp formats and returns None for an unsupported source.</p><pre><code>def split_clock(text, source):\n    if source == \"colon\":\n        hours, minutes = text.strip().split(\":\")\n    elif source == \"dot\":\n        hours, minutes = text.strip().split(\".\")\n    else:\n        return None\n    return int(hours), int(minutes)\n\nassert split_clock(\" 09:30 \", \"colon\") == (9, 30)\nassert split_clock(\"09.30\", \"dot\") == (9, 30)\nassert split_clock(\"09h30\", \"unknown\") is None</code></pre><p>For a numeric amount, branch on locale before choosing how to remove thousands markers and normalize the decimal point.</p>"
      },
      {
        "title": "Normalize truth labels and test rule boundaries",
        "body": "<p>Nonempty strings such as <code>\"false\"</code> are truthy, so <code>bool(raw)</code> cannot parse literal boolean labels. Compare the cleaned label to the contract's exact accepted text. With <code>and</code>, Python stops when the first condition is false, which lets you guard against calling string methods on None. Compare normalized country or status labels too.</p><pre><code>raw = \" FALSE \"\napproved = raw is not None and raw.strip().lower() == \"true\"\ncountry = \"JP\"\nverified = False\nbad = country == \"JP\" or country == \"ID\" and verified\ngood = country in (\"JP\", \"ID\") and verified\nassert (approved, bad, good) == (False, True, False)</code></pre><p>Python groups <code>and</code> more tightly than <code>or</code>. Use parentheses or membership to make alternatives explicit. To build a transaction record, normalize each field, compute revenue as quantity × price, then store both the numeric result and a boolean decision in a dictionary.</p><pre><code>status, label, revenue = \" completed \", \" TRUE \", 74.999\nqualifies = status.strip().lower() == \"completed\" and label.strip().lower() == \"true\" and revenue >= 75\nresult = {\"revenue\": revenue, \"qualifies\": qualifies}\nassert result[\"qualifies\"] is False</code></pre><p>Here the display may show 75.00 while the raw amount falls below 75. Test the exact threshold, just below it, and a record failing only one condition. Include a missing or false verification label so the test would catch an accidental truthiness check.</p>"
      }
    ],
    "labs": [
      {
        "id": "c02-l1",
        "title": "Normalize identifiers without losing leading zeros",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement <code>normalize_id(raw)</code> for a string or None. Trim outer whitespace and uppercase letters. Preserve leading zeros and internal separators. Return None for None or an empty result after trimming.</p>",
        "starter": "def normalize_id(raw):\n    # Handle None and whitespace before returning the key.\n    pass",
        "solution": "def normalize_id(raw):\n    if raw is None:\n        return None\n    cleaned = raw.strip().upper()\n    return cleaned if cleaned else None",
        "tests": "assert normalize_id(\"  c-00042  \") == \"C-00042\"\nassert normalize_id(\"00042\") != normalize_id(\"42\")\nassert normalize_id(\"   \") is None\nassert normalize_id(None) is None",
        "hint": "Keep the ID as a string. Check None before calling strip.",
        "explanation": "Leading zeros can be part of a business key.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c02-l2",
        "title": "Parse prices in two locales",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement <code>parse_price(raw, locale)</code> for valid price strings. <code>locale=\"ID\"</code> uses optional Rp, a thousands period, and a decimal comma. <code>locale=\"US\"</code> uses optional $, a thousands comma, and a decimal period. Outer whitespace is allowed. Return float, or None for an unsupported locale. Invalid formatting is outside this exercise's contract.</p>",
        "starter": "def parse_price(raw, locale):\n    # Apply the conversion rules for the selected locale.\n    pass",
        "solution": "def parse_price(raw, locale):\n    if locale == \"ID\":\n        cleaned = raw.replace(\"Rp\", \"\").replace(\".\", \"\").replace(\",\", \".\")\n    elif locale == \"US\":\n        cleaned = raw.replace(\"$\", \"\").replace(\",\", \"\")\n    else:\n        return None\n    return float(cleaned.strip())",
        "tests": "assert parse_price(\" Rp 1.250,50 \", \"ID\") == 1250.5\nassert parse_price(\"$1,250.50\", \"US\") == 1250.5\nassert parse_price(\" 20,05 \", \"ID\") == 20.05\nassert parse_price(\"20.05\", \"US\") == 20.05\nassert parse_price(\"0\", \"ID\") == 0.0\nassert parse_price(\"1\", \"JP\") is None",
        "hint": "For ID, remove thousands periods before translating the decimal comma.",
        "explanation": "The same punctuation can serve different roles depending on the source locale.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c02-l3",
        "title": "Evaluate promotion eligibility from raw labels",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>promo_eligible(age, country, verified, spend)</code>. Require age at least 18, country ID or JP after trimming and uppercasing, and spend at least 500. Verification must be the string <code>true</code> after trimming and lowercasing. None for verification does not qualify. Age and spend are numeric.</p>",
        "starter": "def promo_eligible(age, country, verified, spend):\n    # Normalize labels and apply inclusive thresholds.\n    pass",
        "solution": "def promo_eligible(age, country, verified, spend):\n    country_ok = country.strip().upper() in (\"ID\", \"JP\")\n    verified_ok = verified is not None and verified.strip().lower() == \"true\"\n    return age >= 18 and country_ok and verified_ok and spend >= 500",
        "tests": "assert promo_eligible(18, \" jp \", \" TRUE \", 500) is True\nassert promo_eligible(22, \"ID\", \"true\", 600) is True\nassert promo_eligible(25, \"JP\", \"false\", 700) is False\nassert promo_eligible(25, \"ID\", None, 700) is False\nassert promo_eligible(17, \"ID\", \"true\", 700) is False\nassert promo_eligible(25, \"ID\", \"true\", 499.99) is False\nassert promo_eligible(25, \"SG\", \"true\", 700) is False",
        "hint": "Check country membership and compare verification to the literal true label.",
        "explanation": "The tests change one condition at a time and include the exact boundaries.",
        "setup": "",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "The input \" Rp 1.250,50 \" uses Indonesian formatting. Which conversion preserves 1250.50?",
          "options": [
            "Remove all commas, then call float.",
            "Remove Rp and thousands periods, replace the decimal comma with a period, then call float.",
            "Replace the period with a comma, then call float.",
            "Remove all punctuation and divide the result by 10."
          ],
          "answer": 1,
          "explanation": "The source uses a thousands period and a decimal comma. Apply a different rule to each."
        },
        {
          "question": "A verified field contains \"true\", \"false\", or None. bool(raw) treats \"false\" as active. Which expression accepts only the normalized true label?",
          "options": [
            "raw is not None",
            "raw != \"false\"",
            "bool(str(raw).strip())",
            "raw is not None and raw.strip().lower() == \"true\""
          ],
          "answer": 3,
          "explanation": "Compare the text with the accepted label, and guard against None before calling a string method."
        },
        {
          "question": "Customer IDs \"00042\" and \"42\" are different keys. After converting to int, a merge produces false matches. What should you change?",
          "options": [
            "Keep IDs as strings and trim whitespace if the source contract allows it.",
            "Use float to retain more precision.",
            "Keep the int conversion and drop duplicates.",
            "Pad all IDs to five digits without checking the business rules."
          ],
          "answer": 0,
          "explanation": "Leading zeros distinguish these IDs. A numeric cast discards that information."
        },
        {
          "question": "A promotion requires a JP or ID customer who is verified. Which case exposes the bug in country == \"JP\" or country == \"ID\" and verified?",
          "options": [
            "ID and verified=True",
            "SG and verified=False",
            "JP and verified=False",
            "ID and verified=False"
          ],
          "answer": 2,
          "explanation": "The expression groups the AND first and accepts all JP customers. Group the country alternatives before applying verified."
        },
        {
          "question": "An app displays 99.995 as 100.00. The high-value rule requires a raw total of at least 100. What decision is correct?",
          "options": [
            "True because the display says 100.00",
            "False because the raw value is below 100",
            "True because all floats are rounded before comparison",
            "None because decimals cannot be compared"
          ],
          "answer": 1,
          "explanation": "The format controls presentation. The classification uses the raw value under this contract."
        }
      ],
      "challenge": {
        "id": "c02-exam",
        "title": "Normalize a cross-channel transaction record",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>normalize_order(record)</code> for five pipe-delimited fields in order: ID, quantity, unit_price (thousands comma, decimal period, optional Rp prefix), status, and verified. All fields may have outer whitespace. Uppercase the ID and keep it as text. Return <code>{\"order_id\": ..., \"quantity\": ..., \"unit_price\": ..., \"revenue\": ..., \"eligible\": ...}</code>. Quantity must be int and unit_price float. Eligible requires normalized paid status, normalized true verification, and raw revenue of at least 1000. Inputs are correctly formatted and nonnegative.</p>",
        "starter": "def normalize_order(record):\n    # Split the record, normalize its fields, and compute eligibility.\n    pass",
        "solution": "def normalize_order(record):\n    fields = record.split(\"|\")\n    order_id = fields[0].strip().upper()\n    quantity = int(fields[1].strip())\n    unit_price = float(fields[2].replace(\"Rp\", \"\").replace(\",\", \"\").strip())\n    status = fields[3].strip().lower()\n    verified = fields[4].strip().lower() == \"true\"\n    revenue = quantity * unit_price\n    return {\"order_id\": order_id, \"quantity\": quantity, \"unit_price\": unit_price,\n            \"revenue\": revenue, \"eligible\": status == \"paid\" and verified and revenue >= 1000}",
        "tests": "x = normalize_order(\"  a-0007 | 2 | Rp 1,250.50 | PAID | TrUe \")\nassert x == {\"order_id\":\"A-0007\",\"quantity\":2,\"unit_price\":1250.5,\"revenue\":2501,\"eligible\":True}\nassert type(x[\"quantity\"]) is int and type(x[\"unit_price\"]) is float\nassert normalize_order(\"0001|4|250|paid|true\")[\"eligible\"] is True\nassert normalize_order(\"0001|1|999.999|paid|true\")[\"eligible\"] is False\nassert normalize_order(\"0001|9|250|paid|false\")[\"eligible\"] is False\nassert normalize_order(\"0001|9|250|pending|true\")[\"eligible\"] is False",
        "hint": "Split on the pipe, normalize each field, and compare the raw revenue and cleaned labels.",
        "explanation": "The cases cover types, leading zeros, exact boundaries, and labels that fail eligibility.",
        "setup": "",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python: numbers and text",
        "url": "https://docs.python.org/3/tutorial/introduction.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          2
        ],
        [
          3
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          3
        ],
        [
          1
        ],
        [
          3
        ],
        [
          3
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c03",
    "order": 3,
    "title": "Collections, branching, and loops",
    "track": "Python",
    "level": "Pemula",

    "summary": "Filter records and build grouped summaries with predictable behavior for missing, repeated, and negative values.",
    "objectives": [
      "Choose lists, sets, and dictionaries for distinct analytical jobs.",
      "Filter records without mutating inputs or silently dropping zero.",
      "Aggregate measures and reconcile the result against its source."
    ],
    "lessons": [
      {
        "title": "Choose a collection and understand copying",
        "body": "<p>A list preserves order and repetitions. A set keeps each key once. A dictionary stores a value under each key and supports both record fields and grouped totals. Choose the structure based on what the business metric counts. For example, deduplicate ticket IDs for a ticket count while preserving every charge in a list of amounts.</p><pre><code>amounts = [10, 5, 10]\nassert amounts[0] == 10\nassert amounts[:2] == [10, 5]\nassert len(set(amounts)) == 2\nrecord = {\"ticket_id\": \"T01\", \"amount\": 10}\nassert record.get(\"region\", \"unknown\") == \"unknown\"</code></pre><p>Assignment shares a reference. <code>list.copy()</code> copies the outer list, but its dictionaries still refer to the original objects. Predict the output before you run this example.</p><pre><code>raw = [{\"amount\": 75}]\nouter = raw.copy()\nouter[0][\"amount\"] = 0\nassert raw[0][\"amount\"] == 0\ncleaned = [row.copy() for row in raw]\ncleaned[0][\"amount\"] = 12\nassert raw[0][\"amount\"] == 0</code></pre><p>Copying each record is enough here because fields are scalar. For a summary, it is often simpler to build fresh outputs and avoid editing source records at all. Test that input equals its pre-call state.</p>"
      },
      {
        "title": "Use explicit filters and reusable accumulators",
        "body": "<p><code>if</code> chooses a branch and <code>for</code> visits each record. A comprehension is useful for a short filter, with the output expression followed by a loop and optional condition. Use <code>is not None</code> to distinguish missing data from the number zero. Guard None before comparisons such as <code>value &gt; 0</code>.</p><pre><code>values = [0, None, 8, -4, 8]\npresent = [x for x in values if x is not None]\npositive = [x for x in values if x is not None and x > 0]\nassert present == [0, 8, -4, 8]\nassert positive == [8, 8]\nassert sum(positive) == 16</code></pre><p>Normalize labels before counting so whitespace and case do not split one category. Initialize the accumulator outside the loop. Use <code>get(key, 0)</code> to start a previously unseen group.</p><pre><code>counts = {}\nfor label in [\" North \", None, \"north\", \"\", \"SOUTH\"]:\n    if label is None:\n        continue\n    key = label.strip().lower()\n    if key:\n        counts[key] = counts.get(key, 0) + 1\nassert counts == {\"north\": 2, \"south\": 1}</code></pre><p>Move <code>counts = {}</code> into the loop and predict which groups disappear. For filtering a dictionary record, apply every status and quantity condition before updating a total or a set of IDs.</p><p>Put the filter inside a function that accepts a list and returns a new result. This allows the same logic to run on a second batch without relying on a global variable.</p><pre><code>def available_values(batch):\n    known = [value for value in batch if value is not None]\n    return {\"known\": known, \"count\": len(known)}\n\nassert available_values([0, None, 0]) == {\"known\": [0, 0], \"count\": 2}\nassert available_values([]) == {\"known\": [], \"count\": 0}</code></pre>"
      },
      {
        "title": "Reconcile grouped measures and unique entities",
        "body": "<p>Revenue and order count often have different grains. An order can contain items from two categories. Add every valid item's <code>quantity * price</code> to its category while collecting each valid order ID once globally. Adding per-category distinct counts can double-count an order across categories.</p><pre><code>lines = [(\"X\", \"paper\", 2, 4), (\"X\", \"pens\", 1, 5),\n         (\"Y\", \"paper\", 3, 4)]\ntotals, orders = {}, set()\nfor order_id, category, quantity, price in lines:\n    totals[category] = totals.get(category, 0) + quantity * price\n    orders.add(order_id)\nassert totals == {\"paper\": 20, \"pens\": 5}\nassert len(orders) == 2</code></pre><p>For region reporting, keep a documented <code>\"unknown\"</code> group when a record has revenue but no region. Use <code>region if region is not None else \"unknown\"</code>. Negative adjustments and zero amounts remain valid when the metric contract includes them. If the paid total is 120 and named regions sum to 110, investigate the gap before publishing. Adding the unknown bucket of 10 reconciles it.</p><p>Transfer: add a pending line, a zero-quantity line, and an order with two categories to a tiny dataset. Keep only valid paid lines, check both group totals and global unique orders, and reverse the input to verify that totals remain stable.</p>"
      }
    ],
    "labs": [
      {
        "id": "c03-l1",
        "title": "Keep positive amounts in their original order",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement <code>positive_summary(amounts)</code> for a list of numbers or None. Return <code>{\"positive\": [...], \"positive_total\": ...}</code>. Keep only values &gt; 0 in original order, including repetitions. Ignore None and leave the input unchanged.</p>",
        "starter": "def positive_summary(amounts):\n    # Ignore None and preserve the order and repeated values.\n    pass",
        "solution": "def positive_summary(amounts):\n    positive = [value for value in amounts if value is not None and value > 0]\n    return {\"positive\": positive, \"positive_total\": sum(positive)}",
        "tests": "amounts = [120, None, -10, 0, 80, 80]\nassert positive_summary(amounts) == {\"positive\":[120,80,80],\"positive_total\":280}\nassert amounts == [120,None,-10,0,80,80]\nassert positive_summary([None,-1,0]) == {\"positive\":[],\"positive_total\":0}\nassert positive_summary([]) == {\"positive\":[],\"positive_total\":0}",
        "hint": "Check that a value is not None before comparing it with zero.",
        "explanation": "A list preserves order and repeated values.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c03-l2",
        "title": "Count categories after normalization",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement <code>category_counts(categories)</code> for a list of strings or None. Discard None and strings that are empty after trimming. Count the remaining labels after lowercasing. Return a dictionary with observed categories only. Leave the input unchanged.</p>",
        "starter": "def category_counts(categories):\n    counts = {}\n    # Normalize labels before updating the counts.\n    return counts",
        "solution": "def category_counts(categories):\n    counts = {}\n    for category in categories:\n        if category is None:\n            continue\n        key = category.strip().lower()\n        if key:\n            counts[key] = counts.get(key, 0) + 1\n    return counts",
        "tests": "labels = [\" A \", \"a\", None, \"B\", \" b \", \"\", \"   \", \"A\"]\nassert category_counts(labels) == {\"a\":3,\"b\":2}\nassert labels == [\" A \",\"a\",None,\"B\",\" b \",\"\",\"   \",\"A\"]\nassert category_counts([None,\" \"]) == {}\nassert category_counts([\"New\",\"New\",\"Other\"]) == {\"new\":2,\"other\":1}",
        "hint": "Normalize the label before using it as a key.",
        "explanation": "Whitespace and case variants belong in the same group under this contract.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c03-l3",
        "title": "Reconcile paid revenue by region",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>region_totals(rows)</code>. Sum <code>amount</code> by <code>region</code> for paid rows and return a dictionary. Map a None region to the key <code>\"unknown\"</code>, even when its amount is zero. Keep negative adjustments. Omit regions with only non-paid rows.</p>",
        "starter": "def region_totals(rows):\n    totals = {}\n    # Map missing regions to unknown and aggregate paid amounts.\n    return totals",
        "solution": "def region_totals(rows):\n    totals = {}\n    for row in rows:\n        if row[\"status\"] != \"paid\":\n            continue\n        region = row[\"region\"] if row[\"region\"] is not None else \"unknown\"\n        totals[region] = totals.get(region, 0) + row[\"amount\"]\n    return totals",
        "tests": "rows = [{\"region\":\"west\",\"amount\":100,\"status\":\"paid\"},\n        {\"region\":\"west\",\"amount\":-50,\"status\":\"paid\"},\n        {\"region\":None,\"amount\":80,\"status\":\"paid\"},\n        {\"region\":\"zero\",\"amount\":0,\"status\":\"paid\"},\n        {\"region\":\"north\",\"amount\":90,\"status\":\"cancelled\"}]\nassert region_totals(rows) == {\"west\":50,\"unknown\":80,\"zero\":0}\nassert sum(region_totals(rows).values()) == 130\nassert region_totals(rows[4:]) == {}\nassert region_totals([]) == {}",
        "hint": "Check status before choosing the bucket. Missing region does not imply missing revenue.",
        "explanation": "The unknown bucket lets the group total reconcile to the paid population.",
        "setup": "",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Code initializes totals = {} inside the loop before totals[k] = totals.get(k,0)+amount. What remains after rows A:5, B:7, A:4?",
          "options": [
            "{A:9,B:7}",
            "{A:4,B:7}",
            "{A:9}",
            "{A:4}"
          ],
          "answer": 3,
          "explanation": "The dictionary is cleared on every iteration. Initialize it before the loop."
        },
        {
          "question": "A filter should keep valid zero amounts and exclude None. What goes wrong with if row[\"amount\"]?",
          "options": [
            "It drops zero. Use is not None.",
            "It keeps None whenever the key exists.",
            "It counts zero twice.",
            "It removes the amount key from the row."
          ],
          "answer": 0,
          "explanation": "Truthiness excludes zero and None. Test missingness directly."
        },
        {
          "question": "After raw = [{\"amount\": 50}]; clean = raw.copy(); clean[0][\"amount\"] = 0, what is raw?",
          "options": [
            "It still contains 50 because the list was copied.",
            "It becomes an empty list.",
            "It contains 0 because the nested dictionary is shared.",
            "It becomes a tuple."
          ],
          "answer": 2,
          "explanation": "The shallow copy creates a new outer list but shares its nested objects."
        },
        {
          "question": "Order lines are (O1,A,100), (O1,A,80), and (O2,B,90). What are category A's revenue and distinct order count?",
          "options": [
            "180 and 2",
            "180 and 1",
            "100 and 1",
            "90 and 2"
          ],
          "answer": 1,
          "explanation": "Both lines contribute revenue, but the order key is counted once."
        },
        {
          "question": "Total paid revenue is 100. Named regions sum to 90 because one paid row has region None. What check helps most?",
          "options": [
            "Replace all None values in amount with zero.",
            "Sort regions to make aggregation stable.",
            "Rescale regional totals so they add to 100.",
            "Trace the missing 10 to an unknown bucket or document its exclusion."
          ],
          "answer": 3,
          "explanation": "Reconcile the gap to specific records. Rescaling would hide missing coverage."
        }
      ],
      "challenge": {
        "id": "c03-exam",
        "title": "Count unique orders and category revenue",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>summarize_orders(lines)</code>. Each item has order_id, category, quantity, price, and status. Keep paid rows with quantity &gt; 0. Return <code>{\"revenue_by_category\": {...}, \"valid_orders\": ...}</code>. Revenue is the sum of quantity × price by category. An order can span categories, but valid_orders counts distinct order_id values across all categories. Leave the input unchanged.</p>",
        "starter": "def summarize_orders(lines):\n    # Accumulate category values and collect distinct valid order IDs.\n    pass",
        "solution": "def summarize_orders(lines):\n    revenue_by_category = {}\n    seen = set()\n    for row in lines:\n        if row[\"status\"] != \"paid\" or row[\"quantity\"] <= 0:\n            continue\n        category = row[\"category\"]\n        revenue_by_category[category] = (revenue_by_category.get(category, 0)\n                                         + row[\"quantity\"] * row[\"price\"])\n        seen.add(row[\"order_id\"])\n    return {\"revenue_by_category\": revenue_by_category, \"valid_orders\": len(seen)}",
        "tests": "from copy import deepcopy\nrows = [\n {\"order_id\":1,\"category\":\"A\",\"quantity\":2,\"price\":50,\"status\":\"paid\"},\n {\"order_id\":1,\"category\":\"B\",\"quantity\":1,\"price\":80,\"status\":\"paid\"},\n {\"order_id\":2,\"category\":\"A\",\"quantity\":3,\"price\":40,\"status\":\"paid\"},\n {\"order_id\":3,\"category\":\"B\",\"quantity\":0,\"price\":80,\"status\":\"paid\"},\n {\"order_id\":4,\"category\":\"C\",\"quantity\":4,\"price\":25,\"status\":\"pending\"},\n {\"order_id\":5,\"category\":\"C\",\"quantity\":-1,\"price\":25,\"status\":\"paid\"},\n]\nbefore = deepcopy(rows)\nassert summarize_orders(rows) == {\"revenue_by_category\":{\"A\":220,\"B\":80},\"valid_orders\":2}\nassert summarize_orders(rows[::-1]) == {\"revenue_by_category\":{\"A\":220,\"B\":80},\"valid_orders\":2}\nassert summarize_orders(rows[3:]) == {\"revenue_by_category\":{},\"valid_orders\":0}\nassert summarize_orders([]) == {\"revenue_by_category\":{},\"valid_orders\":0}\nassert rows == before",
        "hint": "Use one dictionary for category revenue and one set for the global order count.",
        "explanation": "An order can contribute to multiple categories without increasing the global count more than once.",
        "setup": "",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python: control flow",
        "url": "https://docs.python.org/3/tutorial/controlflow.html"
      },
      {
        "title": "Python: data structures",
        "url": "https://docs.python.org/3/tutorial/datastructures.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1,
          2
        ],
        [
          2
        ],
        [
          2,
          3
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          2
        ],
        [
          1
        ],
        [
          3
        ],
        [
          3
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c04",
    "order": 4,
    "title": "Functions, errors, and tabular files",
    "track": "Python",
    "level": "Pemula",

    "summary": "Write functions with clear contracts and audit CSV inputs with Python's standard library.",
    "objectives": [
      "Return values suitable for downstream calculations.",
      "Catch known conversion failures and check the numeric domain.",
      "Parse quoted CSV records and separate valid, invalid, and excluded rows."
    ],
    "lessons": [
      {
        "title": "Define function contracts and test edge cases",
        "body": "<p>A function's contract specifies its inputs, outputs, and boundary behavior. <code>print</code> sends text to the output stream and returns None. Use <code>return</code> to pass a value to calling code. A function that reaches the end without an explicit return also produces None. Keep business logic in functions that take their data as arguments instead of relying on global state.</p><pre><code>def rate(numerator, denominator):\n    if denominator == 0:\n        return None\n    return numerator / denominator\n\nassert rate(0, 7) == 0\nassert rate(4, 0) is None\nassert rate(-3, 2) == -1.5</code></pre><p>These tests isolate three meanings: a measured zero, an undefined ratio, and a valid signed value. The guard must run before division. If a ratio is intended for later sorting, return the value and let the caller decide how to display None. Predict what <code>result = print(0.5)</code> stores, then try it.</p>"
      },
      {
        "title": "Separate parsing errors from invalid values",
        "body": "<p>Catch known failures close to the operation that can fail. <code>float(\"bad\")</code> raises ValueError. Calling <code>strip</code> on None is a different problem, so handle missingness first. Avoid a broad exception that hides unrelated programming errors.</p><pre><code>import math\n\ndef parse_adjustment(raw):\n    if raw is None:\n        return None\n    try:\n        value = float(raw.strip().replace(\",\", \"\"))\n    except ValueError:\n        return None\n    return value if math.isfinite(value) else None\n\nassert parse_adjustment(\" -1,020.25 \") == -1020.25\nassert parse_adjustment(\"0\") == 0\nassert parse_adjustment(\"NaN\") is None\nassert parse_adjustment(\"inf\") is None</code></pre><p>NaN and infinity can parse successfully. Test <code>math.isfinite</code> before aggregation so they do not contaminate the total. Domain rules are separate. A credit adjustment can be negative, while a payment amount may be required to be nonnegative. Write the rule and test a negative finite amount, a zero, a missing value, and a successful parse outside the permitted domain.</p>"
      },
      {
        "title": "Read CSV rows and audit only the intended population",
        "body": "<p><code>csv.DictReader</code> maps headers to field names and respects quoted commas. Use <code>StringIO</code> to read text as a file in these exercises. CSV fields begin as text. An omitted trailing field is None and an explicitly empty field is an empty string. Both can be turned into a conversion failure with <code>float(row[\"amount\"] or \"\")</code> inside a try block.</p><pre><code>import csv\nfrom io import StringIO\nsample = 'stage,name,units\\nshipped,\"Tan, A.\",5\\nheld,Lee,bad\\nshipped,Kim\\n'\nrows = list(csv.DictReader(StringIO(sample)))\nassert rows[0][\"name\"] == \"Tan, A.\"\nassert rows[2][\"units\"] is None</code></pre><p>Apply the status filter before parsing numeric values. Otherwise an excluded row with a bad value can inflate the invalid count. In this example, classify shipped units only. Initialize counters and totals outside the loop, and update the valid count only after parsing and domain checks succeed.</p><pre><code>import math\nresult = {\"total\": 0.0, \"valid\": 0, \"invalid\": 0}\nfor row in rows:\n    if row[\"stage\"].strip().lower() != \"shipped\":\n        continue\n    try:\n        units = float(row[\"units\"] or \"\")\n    except ValueError:\n        result[\"invalid\"] += 1\n        continue\n    if not math.isfinite(units) or units &lt; 0:\n        result[\"invalid\"] += 1\n        continue\n    result[\"total\"] += units\n    result[\"valid\"] += 1\nassert result == {\"total\": 5.0, \"valid\": 1, \"invalid\": 1}</code></pre><p>For a trusted CSV with valid amounts, a simple filter and running total are enough. For an audit, test a header-only file, a status with extra spaces, a valid zero, a missing field, and an invalid amount in an excluded status.</p>"
      }
    ],
    "labs": [
      {
        "id": "c04-l1",
        "title": "Return a safe ratio",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement <code>safe_ratio(numerator, denominator)</code>. Return the quotient when the denominator is nonzero, and None otherwise.</p>",
        "starter": "def safe_ratio(numerator, denominator):\n    # Implement the ratio contract.\n    pass\n",
        "solution": "def safe_ratio(numerator, denominator):\n    if denominator == 0:\n        return None\n    return numerator / denominator",
        "tests": "assert safe_ratio(10, 2) == 5\nassert safe_ratio(0, 4) == 0\nassert safe_ratio(1, 0) is None\nassert safe_ratio(-3, 2) == -1.5",
        "hint": "Handle the zero denominator before performing division.",
        "explanation": "Zero as a numerator is a valid result. A zero denominator makes the ratio undefined.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c04-l2",
        "title": "Distinguish zero, missing, and nonfinite amounts",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement <code>parse_amount(text)</code> for a string or None. Trim outer whitespace and remove thousands commas before converting to float. Return None for missing, unparseable, or nonfinite values. Negative finite values are valid adjustments.</p>",
        "starter": "import math\n\ndef parse_amount(text):\n    # Separate parsing from the finite-value check.\n    pass",
        "solution": "import math\n\ndef parse_amount(text):\n    if text is None:\n        return None\n    try:\n        value = float(text.strip().replace(\",\", \"\"))\n    except ValueError:\n        return None\n    return value if math.isfinite(value) else None",
        "tests": "assert parse_amount(\" 1,250.5 \") == 1250.5\nassert parse_amount(\"0\") == 0.0\nassert parse_amount(\" -3.25 \") == -3.25\nfor bad in (\"bad\", \"\", \"NaN\", \"inf\", \"-Infinity\", None):\n    assert parse_amount(bad) is None",
        "hint": "float can parse NaN and infinity. Check math.isfinite after conversion.",
        "explanation": "The contract accepts negative adjustments and excludes nonfinite values.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "c04-l3",
        "title": "Calculate the paid total from CSV",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>paid_total(csv_text)</code> to read a CSV with header status,amount and return the floating-point sum for paid rows only. All amounts are valid. A header-only CSV returns 0.0.</p>",
        "starter": "import csv\nfrom io import StringIO\n\ndef paid_total(csv_text):\n    # Read the CSV and sum paid amounts.\n    pass\n",
        "solution": "import csv\nfrom io import StringIO\n\ndef paid_total(csv_text):\n    total = 0.0\n    for row in csv.DictReader(StringIO(csv_text)):\n        if row[\"status\"] == \"paid\":\n            total += float(row[\"amount\"])\n    return total",
        "tests": "assert paid_total(\"status,amount\\npaid,10\\npending,9\\npaid,2.5\\n\") == 12.5\nassert paid_total(\"status,amount\\n\") == 0.0\nassert paid_total(\"status,amount\\npending,200\\n\") == 0.0",
        "hint": "Read records with csv.DictReader(StringIO(csv_text)). Filter status before adding amounts.",
        "explanation": "Start the total outside the loop so it also works with no data rows.",
        "setup": "",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A function prints numerator / denominator when the denominator is nonzero, then returns None. Its caller needs the value for sorting. What should change?",
          "options": [
            "Return the quotient when defined, and None for zero denominator.",
            "Print twice so the caller can read the result.",
            "Replace a zero denominator with 1.",
            "Use return print(numerator / denominator)."
          ],
          "answer": 0,
          "explanation": "Print displays a value and returns None. Return the quotient directly."
        },
        {
          "question": "A CSV field contains the quoted name \"Ayu, S.E.\". A split(\",\") parser produces an extra field. What should you do?",
          "options": [
            "Remove all commas from the file.",
            "Split at the first comma without checking the header.",
            "Use csv.DictReader to parse quoted delimiters.",
            "Remove every quotation mark."
          ],
          "answer": 2,
          "explanation": "A CSV parser distinguishes a delimiter inside quotes from a separator between fields."
        },
        {
          "question": "float(\"NaN\") succeeds, but a later sum becomes NaN. What check enforces a finite amount?",
          "options": [
            "Only catch ValueError.",
            "Check math.isfinite after conversion.",
            "Check whether the result equals None.",
            "Check whether the string contains a period."
          ],
          "answer": 1,
          "explanation": "NaN and infinity can parse as floats. isfinite excludes both."
        },
        {
          "question": "An input has two valid paid rows, one malformed paid row, and one malformed pending row. Only paid rows are evaluated. What are the counts?",
          "options": [
            "valid=2 and invalid=2",
            "valid=3 and invalid=1",
            "valid=4 and invalid=0",
            "valid=2 and invalid=1"
          ],
          "answer": 3,
          "explanation": "The pending row is outside the population, so it does not increase the invalid count."
        },
        {
          "question": "safe_ratio(0,10) and safe_ratio(2,4) are correct, but safe_ratio(2,0) raises an error. Which test isolates the bug?",
          "options": [
            "assert safe_ratio(2,0) is None",
            "assert safe_ratio(2,4) == 0.5",
            "assert safe_ratio(0,10) == 0",
            "assert callable(safe_ratio)"
          ],
          "answer": 0,
          "explanation": "Test the special zero-denominator contract directly."
        }
      ],
      "challenge": {
        "id": "c04-exam",
        "title": "Audit malformed and nonfinite payment records",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement <code>summarize(csv_text)</code>. Return a dictionary with <code>total</code>, <code>valid</code>, and <code>invalid</code>. The CSV header is status,amount. Trim and lowercase status, and evaluate only paid rows. A valid amount parses as a finite float and is ≥0. Amounts have no thousands commas. A paid row with a missing amount counts as invalid. Ignore other statuses. A header-only CSV returns zero for the total and both counts.</p>",
        "starter": "import csv\nimport math\nfrom io import StringIO\n\ndef summarize(csv_text):\n    # Filter status, validate amounts, and compute the three outputs.\n    pass",
        "solution": "import csv\nimport math\nfrom io import StringIO\n\ndef summarize(csv_text):\n    result = {\"total\": 0.0, \"valid\": 0, \"invalid\": 0}\n    for row in csv.DictReader(StringIO(csv_text)):\n        if row[\"status\"].strip().lower() != \"paid\":\n            continue\n        try:\n            amount = float(row[\"amount\"] or \"\")\n        except ValueError:\n            result[\"invalid\"] += 1\n            continue\n        if not math.isfinite(amount) or amount < 0:\n            result[\"invalid\"] += 1\n            continue\n        result[\"total\"] += amount\n        result[\"valid\"] += 1\n    return result",
        "tests": "assert summarize(\"status,amount\\npaid,10\\n PAID ,2.5\\npaid,bad\\npending,bad\\n\") == {\"total\":12.5,\"valid\":2,\"invalid\":1}\nassert summarize(\"status,amount\\npaid,0\\npaid,-1\\npaid,NaN\\npaid,inf\\npaid\\n\") == {\"total\":0.0,\"valid\":1,\"invalid\":4}\nassert summarize(\"status,amount\\n\") == {\"total\":0.0,\"valid\":0,\"invalid\":0}\nassert summarize(\"status,amount\\ncancelled,999\\n\") == {\"total\":0.0,\"valid\":0,\"invalid\":0}",
        "hint": "Filter status first. Use try/except for conversion, then apply math.isfinite and the nonnegative rule.",
        "explanation": "A successful conversion can still produce a value outside the allowed domain.",
        "setup": "",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python: functions",
        "url": "https://docs.python.org/3/tutorial/controlflow.html"
      },
      {
        "title": "Python: exceptions",
        "url": "https://docs.python.org/3/tutorial/errors.html"
      },
      {
        "title": "Python: csv",
        "url": "https://docs.python.org/3/library/csv.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          2
        ],
        [
          3
        ]
      ],
      "questions": [
        [
          1
        ],
        [
          3
        ],
        [
          2
        ],
        [
          3
        ],
        [
          1
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c05",
    "order": 5,
    "title": "Relational tables and SELECT",
    "track": "SQL",
    "level": "Pemula",

    "summary": "Filter, calculate, and rank transaction rows without changing the intended population.",
    "objectives": [
      "Identify table grain and the meaning of a row key.",
      "Use SELECT, WHERE, ORDER BY, and LIMIT.",
      "Compute row-level metrics and handle ties and integer division."
    ],
    "lessons": [
      {
        "title": "Read the schema and identify the row grain",
        "body": "<p>A relational table stores records with named columns. A primary key identifies a row. A foreign key references another table. Read the grain before interpreting a count. On a table with one row per shipment item, a unique item ID says nothing about whether the shipment ID repeats. <code>COUNT(*)</code> counts rows, so it gives an item count in this example.</p><pre><code>SELECT id, product, price\nFROM sales\nORDER BY id ASC;\n\nSELECT COUNT(*) AS transaction_rows\nFROM sales;</code></pre><p><code>SELECT</code> controls which columns appear and in which order. <code>FROM</code> names the source table. <code>AS</code> labels a computed value. While exploring, <code>SELECT *</code> can help inspect the schema. For an analysis output, name the columns so downstream consumers have a stable contract.</p><p>Transfer: if a table has three item rows for two orders, predict the output of <code>COUNT(*)</code> and what additional column you would need to count unique orders. If <code>order_id</code> exists, <code>COUNT(DISTINCT order_id)</code> counts unique non-NULL orders.</p>"
      },
      {
        "title": "Build filters and test their boundaries",
        "body": "<p><code>WHERE</code> keeps rows whose conditions are true. Use single quotes for SQL strings and combine requirements with <code>AND</code>. For allowed alternatives, use <code>IN</code> or parentheses. Since <code>AND</code> takes precedence over <code>OR</code>, a missing pair of parentheses can widen the population.</p><pre><code>SELECT id, product\nFROM sales\nWHERE status IN ('paid', 'pending')\n  AND quantity > 1\nORDER BY id;</code></pre><p>To see the bug, try the unparenthesized version <code>status = 'paid' OR status = 'pending' AND quantity &gt; 1</code>. A paid row with quantity 1 still passes. Make a truth table for paid and pending at quantities 1 and 2, then add a cancelled row with quantity 3.</p><p>When the threshold applies to a calculated value, include the full expression in <code>WHERE</code>. For example, <code>WHERE status = 'paid' AND quantity * price &gt;= 250</code> accepts exactly 250. Repeat the expression instead of relying on a SELECT alias being available in WHERE across SQL dialects. Validate records on each side of the boundary, including a non-paid record with a high value.</p>"
      },
      {
        "title": "Order by the business metric and handle ties",
        "body": "<p>Row revenue is quantity times unit price. A low-priced product with a large quantity can rank above a high-priced product with a single unit. Calculate the metric before sorting. <code>ORDER BY</code> is necessary for a predictable result. Use <code>DESC</code> to rank largest first and add a stable key in ascending order to break ties. <code>LIMIT</code> selects the first N rows after ordering.</p><pre><code>SELECT id, product, quantity * price AS revenue\nFROM sales\nWHERE status = 'paid'\nORDER BY revenue DESC, id ASC\nLIMIT 3;</code></pre><p>If two rows tie for the last position, this contract picks the lower ID. Inspect the full ordered result before applying the limit. A value-based inclusion rule, such as all rows worth at least 250, belongs in WHERE and does not require LIMIT.</p><p>SQLite truncates the fraction in integer division. Cast an operand before dividing or multiply one operand by 1.0. Casting the result afterward does not recover the lost fraction.</p><pre><code>SELECT 95 / 2 AS truncated,\n       CAST(95 AS REAL) / 2 AS exact_ratio,\n       CAST(95 / 2 AS REAL) AS cast_too_late;</code></pre><p>Expected results are 47, 47.5, and 47.0. Try another numerator that is exactly divisible and explain why that case alone cannot detect the integer-division bug.</p>"
      }
    ],
    "labs": [
      {
        "id": "c05-l1",
        "title": "Select transaction columns",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>The sales table has id, product, category, quantity, price, and status, with one row per product transaction. Return <code>id, product, price</code> for all rows, ordered by id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT id, product, price FROM sales ORDER BY id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, product TEXT, category TEXT, quantity INTEGER, price REAL, status TEXT);\nINSERT INTO sales VALUES (1,'Mouse','Accessories',2,150.0,'paid'),(2,'Monitor','Display',1,2200.0,'paid'),(3,'Keyboard','Accessories',3,400.0,'cancelled'),(4,'Cable','Accessories',5,50.0,'paid'),(5,'Laptop','Computer',1,8500.0,'pending'),(6,'Stand','Accessories',2,300.0,'paid'),(7,'Webcam','Accessories',1,700.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id, product, price FROM sales ORDER BY id;",
        "hint": "List the three columns in order and use ORDER BY id.",
        "explanation": "A clear output contract specifies both the columns and their ordering."
      },
      {
        "id": "c05-l2",
        "title": "Find relevant paid transactions",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>From sales(id, product, category, quantity, price, status), return <code>id, product</code> for paid rows in Accessories with quantity at least 2. Order by id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT id, product FROM sales WHERE status = 'paid' AND category = 'Accessories' AND quantity >= 2 ORDER BY id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, product TEXT, category TEXT, quantity INTEGER, price REAL, status TEXT);\nINSERT INTO sales VALUES (1,'Mouse','Accessories',2,150.0,'paid'),(2,'Monitor','Display',1,2200.0,'paid'),(3,'Keyboard','Accessories',3,400.0,'cancelled'),(4,'Cable','Accessories',5,50.0,'paid'),(5,'Laptop','Computer',1,8500.0,'pending'),(6,'Stand','Accessories',2,300.0,'paid'),(7,'Webcam','Accessories',1,700.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id, product FROM sales WHERE status = 'paid' AND category = 'Accessories' AND quantity >= 2 ORDER BY id;",
        "hint": "Combine all three conditions with AND.",
        "explanation": "Mouse, Cable, and Stand meet the three requirements."
      },
      {
        "id": "c05-l3",
        "title": "Find the two largest paid transactions",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>From sales, return <code>id, product, revenue</code> for the two highest-revenue paid transactions. Revenue is quantity × price. Sort by revenue descending and id ascending for ties.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT id, product, quantity * price AS revenue FROM sales WHERE status = 'paid' ORDER BY revenue DESC, id ASC LIMIT 2;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, product TEXT, category TEXT, quantity INTEGER, price REAL, status TEXT);\nINSERT INTO sales VALUES (1,'Mouse','Accessories',2,150.0,'paid'),(2,'Monitor','Display',1,2200.0,'paid'),(3,'Keyboard','Accessories',3,400.0,'cancelled'),(4,'Cable','Accessories',5,50.0,'paid'),(5,'Laptop','Computer',1,8500.0,'pending'),(6,'Stand','Accessories',2,300.0,'paid'),(7,'Webcam','Accessories',1,700.0,'paid');\nINSERT INTO sales VALUES (8,'Kit','Accessories',14,50.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id, product, quantity * price AS revenue FROM sales WHERE status = 'paid' ORDER BY revenue DESC, id ASC LIMIT 2;",
        "hint": "Calculate revenue, sort it descending with an ID tie-breaker, then limit to two rows.",
        "explanation": "Monitor ranks first. Webcam and Kit tie at 700, so the smaller ID takes the second slot."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "WHERE status = 'paid' OR status = 'pending' AND quantity > 1 still includes paid rows with quantity 1. Which fix works?",
          "options": [
            "WHERE status = 'paid' AND status = 'pending' AND quantity > 1",
            "WHERE (status = 'paid' OR status = 'pending') AND quantity > 1",
            "WHERE status = 'paid' OR (status = 'pending' AND quantity > 1)",
            "WHERE status IN ('paid', 'pending') OR quantity > 1"
          ],
          "answer": 1,
          "explanation": "AND takes precedence. Parentheses apply the quantity requirement to both statuses."
        },
        {
          "question": "Transaction A has price 250 and quantity 1. B has price 90 and quantity 4. How should you rank by revenue?",
          "options": [
            "ORDER BY price DESC, id ASC",
            "ORDER BY quantity DESC, price DESC",
            "ORDER BY quantity * price ASC",
            "ORDER BY quantity * price DESC, id ASC"
          ],
          "answer": 3,
          "explanation": "A is worth 250 and B is worth 360. Sort on the calculated transaction value."
        },
        {
          "question": "Two transactions tie on revenue and one top-N slot remains. The contract picks the smaller ID. What is the smallest change to ORDER BY revenue DESC LIMIT 3?",
          "options": [
            "Add id ASC after revenue DESC.",
            "Replace the entire ordering with id ASC.",
            "Apply DISTINCT to revenue.",
            "Increase the limit to four."
          ],
          "answer": 0,
          "explanation": "The secondary key resolves ties without changing the primary revenue ranking."
        },
        {
          "question": "Price 299 and quantity 2 are both integers. In SQLite, price / quantity produces 149. Which expression yields 149.5?",
          "options": [
            "ROUND(price / quantity, 1)",
            "CAST(price / quantity AS REAL)",
            "CAST(price AS REAL) / quantity",
            "CAST(price AS INTEGER) / quantity"
          ],
          "answer": 2,
          "explanation": "Convert an operand before division. Converting the result after division does not restore the fraction."
        },
        {
          "question": "A product transaction has a unique row ID, and each order can contain several product transactions. How should COUNT(*) on this table be labeled?",
          "options": [
            "Distinct orders",
            "Product transaction rows",
            "Distinct customers",
            "Active categories"
          ],
          "answer": 1,
          "explanation": "The primary key identifies one row at this table's item grain."
        }
      ],
      "challenge": {
        "id": "c05-exam",
        "title": "Prioritize paid transactions above a revenue threshold",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>From sales(id, product, category, quantity, price, status), select paid rows whose quantity × price is at least 700, including exactly 700. Return <code>id, product, revenue</code>. Sort by revenue descending and id ascending for ties.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT id, product, quantity * price AS revenue FROM sales WHERE status = 'paid' AND quantity * price >= 700 ORDER BY revenue DESC, id ASC;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, product TEXT, category TEXT, quantity INTEGER, price REAL, status TEXT);\nINSERT INTO sales VALUES (1,'Mouse','Accessories',2,150.0,'paid'),(2,'Monitor','Display',1,2200.0,'paid'),(3,'Keyboard','Accessories',3,400.0,'cancelled'),(4,'Cable','Accessories',5,50.0,'paid'),(5,'Laptop','Computer',1,8500.0,'pending'),(6,'Stand','Accessories',2,300.0,'paid'),(7,'Webcam','Accessories',1,700.0,'paid');\nINSERT INTO sales VALUES (8,'Kit','Accessories',14,50.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id, product, quantity * price AS revenue FROM sales WHERE status = 'paid' AND quantity * price >= 700 ORDER BY revenue DESC, id ASC;",
        "hint": "Use quantity × price in the WHERE condition.",
        "explanation": "Pending and cancelled rows can have large values. Apply both filters before ordering."
      }
    },
    "resources": [
      {
        "title": "SQLite: SELECT",
        "url": "https://www.sqlite.org/lang_select.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          1,
          2
        ],
        [
          1,
          2,
          3
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          3
        ],
        [
          3
        ],
        [
          3
        ],
        [
          1
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c06",
    "order": 6,
    "title": "Aggregation, NULL, and CASE",
    "track": "SQL",
    "level": "Pemula",

    "summary": "Build channel-level KPIs with explicit populations, group filters, and missing-value rules.",
    "objectives": [
      "Choose the right aggregation grain and filter stage.",
      "Distinguish missing values from zero and enforce the source contract.",
      "Calculate conditional counts, rates, and weighted averages."
    ],
    "lessons": [
      {
        "title": "Change the grain with GROUP BY and HAVING",
        "body": "<p>Aggregation changes one row per order into one row per group, such as channel. Put grouping dimensions in <code>GROUP BY</code>. Use <code>COUNT</code> for counts and <code>SUM</code> for additive values. A selected nonaggregated field should match the grouping grain. SQLite sometimes accepts other fields, but their meaning can be ambiguous.</p><pre><code>SELECT channel,\n       COUNT(*) AS paid_orders,\n       SUM(amount) AS gross_revenue\nFROM orders\nWHERE status = 'paid'\nGROUP BY channel\nHAVING COUNT(*) >= 2 AND SUM(amount) >= 150\nORDER BY gross_revenue DESC, channel ASC;</code></pre><p><code>WHERE</code> filters rows before grouping. <code>HAVING</code> filters completed groups, so it can refer to counts and sums. This pattern checks both eligibility by volume and performance by value. A single high-value order fails the count test. A group of several small orders can fail the revenue test. Test both before publishing a KPI.</p><p>For a company-wide AOV, sum revenue and counts before dividing. If a channel has one order worth 100 and another has four averaging 50, company AOV is (100 + 200) / 5 = 60. AVG of the two channel averages gives 75 and weights both channels equally.</p>"
      },
      {
        "title": "Use NULL intentionally and audit missing fields",
        "body": "<p><code>NULL</code> marks a missing or unknown value. Use <code>IS NULL</code> to test for it. <code>COUNT(*)</code> counts all rows, while <code>COUNT(discount)</code> counts non-NULL values, including an explicit zero. Arithmetic with NULL produces NULL. SUM skips NULL expressions, which can silently remove an entire row's contribution.</p><pre><code>SELECT channel,\n       COUNT(*) - COUNT(discount) AS missing_discounts,\n       SUM(amount - COALESCE(discount, 0)) AS net_revenue\nFROM orders\nGROUP BY channel\nORDER BY channel;</code></pre><p><code>COALESCE(discount, 0)</code> returns the original discount when it exists and zero otherwise. Apply it to the discount before subtracting. For amounts 80 and 40 with discounts 5 and NULL, <code>SUM(amount - discount)</code> yields 75. Applying the contract that NULL means no discount gives 115. If NULL means the discount has yet to arrive, substituting zero could overstate net revenue. Document the source meaning before deciding.</p><p>Transfer: insert one explicit zero discount and one missing discount. Predict which rows contribute to each count. Then combine the net expression with a status filter and repeat it inside a HAVING threshold to screen groups by net revenue.</p>"
      },
      {
        "title": "Calculate conditional measures with a shared denominator",
        "body": "<p><code>CASE WHEN ... THEN ... ELSE ... END</code> assigns a value for each row. Use an indicator of 1 for paid and 0 for other statuses. That lets you count paid orders and total orders from the same population. Filtering to paid in WHERE first would make their ratio one for any remaining group.</p><pre><code>SELECT channel,\n       COUNT(*) AS total_orders,\n       SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_orders,\n       1.0 * SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)\n           / COUNT(*) AS paid_rate\nFROM orders\nGROUP BY channel\nHAVING COUNT(*) >= 3\nORDER BY channel;</code></pre><p>Multiplying by 1.0 before dividing preserves a fractional rate in SQLite. Two paid out of three is about 0.667. Three pending out of three gives a measured zero paid rate. A channel with no rows does not form a group. If you start from a channel dimension and retain empty groups, guard a zero denominator with <code>NULLIF(total_orders, 0)</code>.</p><p>If the report still needs all-order counts but must exclude groups with fewer than three paid orders, change the HAVING clause to compare <code>SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)</code> with 3. Keep all statuses in the source population.</p>"
      }
    ],
    "labs": [
      {
        "id": "c06-l1",
        "title": "Summarize paid revenue by channel",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>From orders(id, channel, amount, discount, status), return <code>channel, order_count, gross_revenue</code> for paid orders only, one row per channel. Order by channel ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT channel, COUNT(*) AS order_count, SUM(amount) AS gross_revenue FROM orders WHERE status = 'paid' GROUP BY channel ORDER BY channel;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, channel TEXT, amount REAL, discount REAL, status TEXT);\nINSERT INTO orders VALUES (1,'web',100.0,10.0,'paid'),(2,'web',200.0,NULL,'paid'),(3,'app',150.0,0.0,'paid'),(4,'app',80.0,NULL,'cancelled'),(5,'web',50.0,5.0,'paid'),(6,'store',300.0,30.0,'paid'),(7,'store',120.0,NULL,'pending'),(8,'app',90.0,10.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT channel, COUNT(*) AS order_count, SUM(amount) AS gross_revenue FROM orders WHERE status = 'paid' GROUP BY channel ORDER BY channel;",
        "hint": "Filter paid orders before grouping by channel.",
        "explanation": "The resulting grain is one channel."
      },
      {
        "id": "c06-l2",
        "title": "Audit missing discounts and net revenue",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>Across all orders, return <code>channel, missing_discounts, net_revenue</code>. NULL discount means zero discount. Count NULL discounts, and calculate net revenue as the sum of amount minus discount using that rule. Order by channel ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT channel, SUM(CASE WHEN discount IS NULL THEN 1 ELSE 0 END) AS missing_discounts, SUM(amount - COALESCE(discount, 0)) AS net_revenue FROM orders GROUP BY channel ORDER BY channel;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, channel TEXT, amount REAL, discount REAL, status TEXT);\nINSERT INTO orders VALUES (1,'web',100.0,10.0,'paid'),(2,'web',200.0,NULL,'paid'),(3,'app',150.0,0.0,'paid'),(4,'app',80.0,NULL,'cancelled'),(5,'web',50.0,5.0,'paid'),(6,'store',300.0,30.0,'paid'),(7,'store',120.0,NULL,'pending'),(8,'app',90.0,10.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT channel, SUM(CASE WHEN discount IS NULL THEN 1 ELSE 0 END) AS missing_discounts, SUM(amount - COALESCE(discount, 0)) AS net_revenue FROM orders GROUP BY channel ORDER BY channel;",
        "hint": "Count missingness explicitly and use COALESCE before subtraction.",
        "explanation": "The output preserves the missing-value count even when the source contract permits substitution."
      },
      {
        "id": "c06-l3",
        "title": "Compute paid rates for channels with repeat volume",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>From all orders, return <code>channel, total_orders, paid_orders, paid_rate</code> for channels with at least three orders. The paid rate is paid_orders divided by total_orders as a fraction. Order by channel ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT channel, COUNT(*) AS total_orders, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_orders, 1.0 * SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) / COUNT(*) AS paid_rate FROM orders GROUP BY channel HAVING COUNT(*) >= 3 ORDER BY channel;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, channel TEXT, amount REAL, discount REAL, status TEXT);\nINSERT INTO orders VALUES (1,'web',100.0,10.0,'paid'),(2,'web',200.0,NULL,'paid'),(3,'app',150.0,0.0,'paid'),(4,'app',80.0,NULL,'cancelled'),(5,'web',50.0,5.0,'paid'),(6,'store',300.0,30.0,'paid'),(7,'store',120.0,NULL,'pending'),(8,'app',90.0,10.0,'paid');\nINSERT INTO orders VALUES (9,'phone',100.0,NULL,'pending'),(10,'phone',20.0,NULL,'pending'),(11,'phone',30.0,NULL,'cancelled');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT channel, COUNT(*) AS total_orders, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_orders, 1.0 * SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) / COUNT(*) AS paid_rate FROM orders GROUP BY channel HAVING COUNT(*) >= 3 ORDER BY channel;",
        "hint": "Use conditional aggregation and filter the grouped count with HAVING.",
        "explanation": "Keep all statuses in the rate denominator."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Web has two paid amounts, 100 and 200. Discounts are 10 and NULL, where NULL means no discount. What does SUM(amount - discount) return without COALESCE?",
          "options": [
            "290",
            "300",
            "NULL",
            "90"
          ],
          "answer": 3,
          "explanation": "The second subtraction becomes NULL and SUM skips it. Apply COALESCE to the discount first."
        },
        {
          "question": "App has two paid and one cancelled order. A query filters WHERE status = 'paid' before computing paid_count / COUNT(*). What does it report?",
          "options": [
            "2/3 because cancelled stays in the denominator",
            "1 because WHERE removes the cancelled row",
            "0 because SQLite always truncates rates",
            "NULL because CASE requires GROUP BY"
          ],
          "answer": 1,
          "explanation": "Both counts see only paid orders. The denominator must retain cancelled orders for an all-order rate."
        },
        {
          "question": "You need the number of all orders for channels with at least three paid orders. Which pattern preserves both requirements?",
          "options": [
            "WHERE status = 'paid' then HAVING COUNT(*) >= 3",
            "WHERE COUNT(*) >= 3, then group by channel",
            "Group all rows and use COUNT(*) for total, with HAVING SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) >= 3",
            "Group by channel and status, then keep only the paid groups"
          ],
          "answer": 2,
          "explanation": "A conditional aggregate tests the group without discarding rows needed in the total."
        },
        {
          "question": "Discount values are 0, NULL, and 10. Which counts distinguish missing values from a real zero?",
          "options": [
            "COUNT(*)=3, COUNT(discount)=2",
            "COUNT(*)=2, COUNT(discount)=1",
            "COUNT(*)=3, COUNT(discount)=1",
            "COUNT(*)=2, COUNT(discount)=2"
          ],
          "answer": 0,
          "explanation": "COUNT(discount) skips NULL and still counts zero."
        },
        {
          "question": "Two channels report AOV of 80 and 40, based on 1 and 9 orders respectively. What is company-wide AOV?",
          "options": [
            "60",
            "40",
            "80",
            "44"
          ],
          "answer": 3,
          "explanation": "Calculate (80 × 1 + 40 × 9) / 10. Each order has equal weight."
        }
      ],
      "challenge": {
        "id": "c06-exam",
        "title": "Find channels that meet paid KPI thresholds",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>From orders, return <code>channel, paid_orders, paid_net_revenue</code>. Only paid orders contribute. NULL discount means zero. Keep channels with at least two paid orders and paid net revenue of at least 200. Sort paid_net_revenue descending and channel ascending for ties.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT channel, COUNT(*) AS paid_orders, SUM(amount - COALESCE(discount, 0)) AS paid_net_revenue FROM orders WHERE status = 'paid' GROUP BY channel HAVING COUNT(*) >= 2 AND SUM(amount - COALESCE(discount, 0)) >= 200 ORDER BY paid_net_revenue DESC, channel ASC;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, channel TEXT, amount REAL, discount REAL, status TEXT);\nINSERT INTO orders VALUES (1,'web',100.0,10.0,'paid'),(2,'web',200.0,NULL,'paid'),(3,'app',150.0,0.0,'paid'),(4,'app',80.0,NULL,'cancelled'),(5,'web',50.0,5.0,'paid'),(6,'store',300.0,30.0,'paid'),(7,'store',120.0,NULL,'pending'),(8,'app',90.0,10.0,'paid');\nINSERT INTO orders VALUES (9,'phone',45.0,NULL,'paid'),(10,'phone',25.0,0.0,'paid'),(11,'phone',900.0,0.0,'cancelled');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT channel, COUNT(*) AS paid_orders, SUM(amount - COALESCE(discount, 0)) AS paid_net_revenue FROM orders WHERE status = 'paid' GROUP BY channel HAVING COUNT(*) >= 2 AND SUM(amount - COALESCE(discount, 0)) >= 200 ORDER BY paid_net_revenue DESC, channel ASC;",
        "hint": "Filter status with WHERE. Apply both aggregate conditions with HAVING.",
        "explanation": "Use a consistent paid population, missing-discount rule, and channel grain."
      }
    },
    "resources": [
      {
        "title": "SQLite: SELECT",
        "url": "https://www.sqlite.org/lang_select.html"
      },
      {
        "title": "SQLite: aggregate functions",
        "url": "https://www.sqlite.org/lang_aggfunc.html"
      },
      {
        "title": "SQLite: expressions",
        "url": "https://www.sqlite.org/lang_expr.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          1,
          2
        ],
        [
          1,
          3
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          3
        ],
        [
          1,
          3
        ],
        [
          2
        ],
        [
          1
        ]
      ],
      "exam": [
        1,
        2
      ]
    }
  },
  {
    "id": "c07",
    "order": 7,
    "title": "JOINs, cardinality, and duplicate measures",
    "track": "SQL",
    "level": "Menengah",

    "summary": "Combine relational tables while preserving the grain of counts and monetary measures.",
    "objectives": [
      "Choose an inner or left join based on the population.",
      "Diagnose one-to-many and many-to-many fan-out.",
      "Aggregate detail before joining and preserve missing matches."
    ],
    "lessons": [
      {
        "title": "Connect tables through stable keys",
        "body": "<p>Customers, orders, and order items represent different entities. Join on stable IDs instead of names. Name collisions or changed labels can produce wrong matches. With <code>INNER JOIN</code>, only matching rows survive. A <code>LEFT JOIN</code> preserves every left-hand row and fills missing right-hand fields with NULL.</p><pre><code>SELECT o.order_id, c.name, c.region\nFROM orders AS o\nJOIN customers AS c\n  ON o.customer_id = c.customer_id\nWHERE o.status = 'paid'\nORDER BY o.order_id;</code></pre><p>This query returns one row per paid order when each order references at most one customer. A customer with multiple orders will appear more than once. That is correct at order grain. If your report is meant to have one row per customer, plan aggregation or deduplication based on the metric.</p><pre><code>SELECT customer_id, COUNT(*) AS matches\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) > 1;</code></pre><p>Use this diagnostic to see which customers can multiply across a join. Compare counts and identify unmatched IDs on each side. An increase in rows is expected for a one-to-many join and needs to be interpreted in the context of the intended output grain.</p>"
      },
      {
        "title": "Preserve zero-match customers and test for absence",
        "body": "<p>To find customers with no paid order, start from customers and apply the paid condition in <code>ON</code>. Then check for a missing right-hand key. A customer with only cancelled orders must remain in this output. If you leave the status condition out of ON, a cancelled order is still a match and the customer disappears from an anti-join.</p><pre><code>SELECT c.customer_id, c.name\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON c.customer_id = o.customer_id\n AND o.status = 'paid'\nWHERE o.order_id IS NULL\nORDER BY c.customer_id;</code></pre><p>Placing <code>o.status = 'paid'</code> in WHERE would remove the rows with a NULL right-hand status. When making a summary, <code>COUNT(*)</code> counts the placeholder row for a customer without orders. <code>COUNT(o.order_id)</code> counts actual matches and returns zero for that customer. Use <code>COALESCE(SUM(...), 0)</code> for a zero contribution only when the business contract allows it.</p><p>Test customers with no orders, cancelled orders only, and paid orders. Compare the results after moving the status filter from ON to WHERE.</p>"
      },
      {
        "title": "Prevent fan-out by matching grains before joins",
        "body": "<p>Joining orders to items makes one row per item. Sum quantity × price at that grain. If the output is per customer, <code>COUNT(DISTINCT o.order_id)</code> counts orders even when several items match. <code>SUM(DISTINCT amount)</code> is a different operation. Two legitimate orders can share a value, and summing distinct values drops one of them.</p><p>Two detail tables can multiply each other. Two items and two payments on one order make four rows if joined directly, doubling the payment total. Preaggregate each source to one row per order before combining. A subquery in FROM or JOIN can provide a named table for that step.</p><pre><code>SELECT c.customer_id,\n       COUNT(s.shipment_id) AS sent_shipments,\n       COALESCE(SUM(w.total_weight), 0) AS shipped_weight\nFROM customers AS c\nLEFT JOIN shipments AS s\n  ON s.customer_id = c.customer_id AND s.state = 'sent'\nLEFT JOIN (\n    SELECT shipment_id, SUM(weight) AS total_weight\n    FROM packages\n    GROUP BY shipment_id\n) AS w ON w.shipment_id = s.shipment_id\nGROUP BY c.customer_id\nORDER BY c.customer_id;</code></pre><p>Here a sent shipment with no recorded package still counts as a shipment. Its weight contribution is zero under the report contract. A customer with no sent shipment has both counts at zero. For an order report, use the same approach with one derived value per order and a left join that preserves a paid order even when its item details have not arrived.</p><p>Transfer: add two legitimate equal-value items to one order and a second paid order with no items. Verify that one affects the sum twice and the other increases the order count only.</p>"
      }
    ],
    "labs": [
      {
        "id": "c07-l1",
        "title": "Attach customer attributes to paid orders",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>Schema: customers(customer_id, name, region), orders(order_id, customer_id, status), items(item_id, order_id, sku, quantity, unit_price). Return <code>order_id, name, region</code> for paid orders. Order by order_id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT o.order_id, c.name, c.region FROM orders AS o JOIN customers AS c ON o.customer_id = c.customer_id WHERE o.status = 'paid' ORDER BY o.order_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, region TEXT);\nCREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nCREATE TABLE items (item_id INTEGER PRIMARY KEY, order_id INTEGER, sku TEXT, quantity INTEGER, unit_price REAL);\nINSERT INTO customers VALUES (1,'Ayu','West'),(2,'Bima','East'),(3,'Citra','West'),(4,'Deni','North');\nINSERT INTO orders VALUES (101,1,'paid'),(102,1,'paid'),(103,2,'cancelled'),(104,3,'paid');\nINSERT INTO items VALUES (1,101,'A',2,50.0),(2,101,'B',1,80.0),(3,102,'A',1,50.0),(4,103,'C',3,40.0),(5,104,'B',2,80.0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT o.order_id, c.name, c.region FROM orders AS o JOIN customers AS c ON o.customer_id = c.customer_id WHERE o.status = 'paid' ORDER BY o.order_id;",
        "hint": "Join orders.customer_id to customers.customer_id.",
        "explanation": "The output grain remains one paid order."
      },
      {
        "id": "c07-l2",
        "title": "Find customers without a paid order",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>Schema: customers(customer_id, name, region), orders(order_id, customer_id, status), items(item_id, order_id, sku, quantity, unit_price). Return <code>customer_id, name</code> for customers without any paid order, including customers whose orders are all cancelled. Order by customer_id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT c.customer_id, c.name FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'paid' WHERE o.order_id IS NULL ORDER BY c.customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, region TEXT);\nCREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nCREATE TABLE items (item_id INTEGER PRIMARY KEY, order_id INTEGER, sku TEXT, quantity INTEGER, unit_price REAL);\nINSERT INTO customers VALUES (1,'Ayu','West'),(2,'Bima','East'),(3,'Citra','West'),(4,'Deni','North');\nINSERT INTO orders VALUES (101,1,'paid'),(102,1,'paid'),(103,2,'cancelled'),(104,3,'paid');\nINSERT INTO items VALUES (1,101,'A',2,50.0),(2,101,'B',1,80.0),(3,102,'A',1,50.0),(4,103,'C',3,40.0),(5,104,'B',2,80.0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT c.customer_id, c.name FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'paid' WHERE o.order_id IS NULL ORDER BY c.customer_id;",
        "hint": "Put the paid requirement in ON and check for a NULL order_id.",
        "explanation": "Bima and Deni qualify because a cancelled order is not a paid match."
      },
      {
        "id": "c07-l3",
        "title": "Count paid orders and item revenue by customer",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Schema: customers(customer_id, name, region), orders(order_id, customer_id, status), items(item_id, order_id, sku, quantity, unit_price). Return <code>customer_id, paid_orders, revenue</code> for customers with paid orders. Count distinct orders and sum quantity × unit_price. Order by customer_id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT c.customer_id, COUNT(DISTINCT o.order_id) AS paid_orders, SUM(i.quantity * i.unit_price) AS revenue FROM customers AS c JOIN orders AS o ON c.customer_id = o.customer_id JOIN items AS i ON o.order_id = i.order_id WHERE o.status = 'paid' GROUP BY c.customer_id ORDER BY c.customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, region TEXT);\nCREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nCREATE TABLE items (item_id INTEGER PRIMARY KEY, order_id INTEGER, sku TEXT, quantity INTEGER, unit_price REAL);\nINSERT INTO customers VALUES (1,'Ayu','West'),(2,'Bima','East'),(3,'Citra','West'),(4,'Deni','North');\nINSERT INTO orders VALUES (101,1,'paid'),(102,1,'paid'),(103,2,'cancelled'),(104,3,'paid');\nINSERT INTO items VALUES (1,101,'A',2,50.0),(2,101,'B',1,80.0),(3,102,'A',1,50.0),(4,103,'C',3,40.0),(5,104,'B',2,80.0);\nINSERT INTO items VALUES (6,104,'C',4,40.0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT c.customer_id, COUNT(DISTINCT o.order_id) AS paid_orders, SUM(i.quantity * i.unit_price) AS revenue FROM customers AS c JOIN orders AS o ON c.customer_id = o.customer_id JOIN items AS i ON o.order_id = i.order_id WHERE o.status = 'paid' GROUP BY c.customer_id ORDER BY c.customer_id;",
        "hint": "Count distinct order IDs, and add every item contribution.",
        "explanation": "Ayu has two paid orders with three item rows."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Customer B has only a cancelled order. An anti-join uses LEFT JOIN orders ON customer_id and WHERE o.order_id IS NULL. Does B appear as a customer without paid orders?",
          "options": [
            "Yes, because cancelled status automatically becomes NULL.",
            "No, because the cancelled order still matches.",
            "Yes, twice.",
            "The result is always empty because LEFT JOIN requires a status condition."
          ],
          "answer": 1,
          "explanation": "Add the paid condition in ON so cancelled orders are not considered matches."
        },
        {
          "question": "O1 has two items and two payments. Joining both details directly doubles SUM(payment.amount). Which fix is safe?",
          "options": [
            "Always use SUM(DISTINCT payment.amount).",
            "Add WHERE payment.amount > 0.",
            "Aggregate payments and items separately to one row per order before joining.",
            "Apply DISTINCT to all columns after aggregation."
          ],
          "answer": 2,
          "explanation": "Independent detail rows multiply. Equal payment amounts may represent separate legitimate payments."
        },
        {
          "question": "A customer without an order still has a placeholder row after LEFT JOIN. Which expression returns zero orders for that customer?",
          "options": [
            "COUNT(o.order_id)",
            "COUNT(*)",
            "COUNT(c.customer_id)",
            "SUM(1)"
          ],
          "answer": 0,
          "explanation": "The right-hand order key is NULL, which COUNT(column) skips."
        },
        {
          "question": "Ayu has two paid orders of 80 each and one cancelled order of 200. What does SUM(DISTINCT revenue) yield after filtering to paid, and what should paid revenue be?",
          "options": [
            "160, target 160",
            "280, target 360",
            "80, target 80",
            "80, target 160"
          ],
          "answer": 3,
          "explanation": "DISTINCT compares the amount. Separate valid orders with the same amount should both count."
        },
        {
          "question": "A LEFT JOIN from customers to orders produces more rows than customers. When is that expected?",
          "options": [
            "When the report must have customer grain without any aggregation.",
            "When the result is at order grain and a customer can have many orders.",
            "When customer_id is unique in both tables.",
            "When no orders match."
          ],
          "answer": 1,
          "explanation": "A one-to-many match increases row count. Check that this matches the intended grain before aggregating."
        }
      ],
      "challenge": {
        "id": "c07-exam",
        "title": "Report all customers, including customers with zero paid revenue",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Schema: customers(customer_id, name, region), orders(order_id, customer_id, status), items(item_id, order_id, sku, quantity, unit_price). Return <code>customer_id, name, paid_orders, revenue</code> for every customer. Only paid orders contribute. Count a paid order without items as an order with zero revenue. A customer with no paid order has zero orders and zero revenue. Order by customer_id ascending. If helpful, aggregate items by order in a subquery.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT c.customer_id, c.name, COUNT(o.order_id) AS paid_orders, COALESCE(SUM(t.order_revenue), 0) AS revenue FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'paid' LEFT JOIN (SELECT order_id, SUM(quantity * unit_price) AS order_revenue FROM items GROUP BY order_id) AS t ON o.order_id = t.order_id GROUP BY c.customer_id, c.name ORDER BY c.customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, region TEXT);\nCREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nCREATE TABLE items (item_id INTEGER PRIMARY KEY, order_id INTEGER, sku TEXT, quantity INTEGER, unit_price REAL);\nINSERT INTO customers VALUES (1,'Ayu','West'),(2,'Bima','East'),(3,'Citra','West'),(4,'Deni','North');\nINSERT INTO orders VALUES (101,1,'paid'),(102,1,'paid'),(103,2,'cancelled'),(104,3,'paid');\nINSERT INTO items VALUES (1,101,'A',2,50.0),(2,101,'B',1,80.0),(3,102,'A',1,50.0),(4,103,'C',3,40.0),(5,104,'B',2,80.0);\nINSERT INTO customers VALUES (5,'Eka','East'); INSERT INTO orders VALUES (105,4,'paid'); INSERT INTO items VALUES (6,104,'C',4,40.0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT c.customer_id, c.name, COUNT(o.order_id) AS paid_orders, COALESCE(SUM(t.order_revenue), 0) AS revenue FROM customers AS c LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'paid' LEFT JOIN (SELECT order_id, SUM(quantity * unit_price) AS order_revenue FROM items GROUP BY order_id) AS t ON o.order_id = t.order_id GROUP BY c.customer_id, c.name ORDER BY c.customer_id;",
        "hint": "A one-row-per-order item total lets COUNT(o.order_id) count orders accurately.",
        "explanation": "Aggregating before the join preserves the intended grain. LEFT JOIN keeps every customer."
      }
    },
    "resources": [
      {
        "title": "SQLite: SELECT and JOIN",
        "url": "https://www.sqlite.org/lang_select.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          1,
          2
        ],
        [
          1,
          3
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          3
        ],
        [
          2
        ],
        [
          3
        ],
        [
          1
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "c08",
    "order": 8,
    "title": "Subqueries, CTEs, and time analysis",
    "track": "SQL",
    "level": "Menengah",

    "summary": "Build inspectable query stages and apply date windows with clear boundaries.",
    "objectives": [
      "Use scalar subqueries and correlated existence checks.",
      "Build and reconcile CTEs at different grains.",
      "Apply half-open date ranges, monthly labels, and date spans."
    ],
    "lessons": [
      {
        "title": "Use a subquery to define the comparison population",
        "body": "<p>A scalar subquery supplies one value to an outer query. For transactions above the average paid transaction, the outer query and average must both use the paid population. A cancelled outlier should not move the comparison threshold.</p><pre><code>SELECT id, amount\nFROM transactions\nWHERE status = 'paid'\n  AND amount > (\n      SELECT AVG(amount) FROM transactions WHERE status = 'paid'\n  )\nORDER BY id;</code></pre><p><code>IN</code> tests membership in a list of keys. <code>NOT IN</code> can return no rows when the list contains NULL because an absent comparison is unknown. A correlated <code>NOT EXISTS</code> checks whether any row actually matches the current outer key.</p><pre><code>SELECT c.customer_id\nFROM customers AS c\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders AS o\n    WHERE o.customer_id = c.customer_id AND o.status = 'paid'\n);</code></pre><p>Try this with one paid record whose customer_id is NULL. It cannot match any customer key. Compare it with NOT IN over the same unfiltered key list. The customers and orders tables are the schema from the previous chapter.</p>"
      },
      {
        "title": "Name and reconcile CTE stages",
        "body": "<p>A common table expression (CTE) uses WITH to name a result inside a statement. Break a query into stages such as filtering transactions, grouping by customer, and comparing customer totals. Separate CTEs with commas. The final SELECT can reference the CTEs by name.</p><pre><code>WITH paid AS (\n    SELECT customer_id, amount\n    FROM transactions\n    WHERE status = 'paid'\n), customer_totals AS (\n    SELECT customer_id, SUM(amount) AS revenue\n    FROM paid\n    GROUP BY customer_id\n)\nSELECT customer_id, revenue\nFROM customer_totals\nWHERE revenue > (SELECT AVG(revenue) FROM customer_totals)\nORDER BY revenue DESC, customer_id ASC;</code></pre><p>The average of customer totals has a different denominator from the average of transactions. If customer A has values 10 and 50 and B has 40, their average total is (60 + 40) / 2 = 50. The mean transaction is 100 / 3. Inspect each intermediate result by changing the final SELECT. Before applying the comparison filter, the sum of paid amounts should match the sum of customer totals. The row counts typically differ because the grain changed.</p><p>Use a similar CTE to filter by status and dates before aggregation. Then GROUP BY the entity and use HAVING COUNT(*) to require repeat activity.</p>"
      },
      {
        "title": "Define time boundaries, labels, and elapsed days",
        "body": "<p>SQLite often stores dates as ISO text. For consistently formatted ISO dates or timestamps in the same time convention, text order matches chronological order. Filter a period with an inclusive start and exclusive start of the next period. For April, use <code>event_date &gt;= '2026-04-01' AND event_date &lt; '2026-05-01'</code>. Comparing with <code>&lt;= '2026-04-30'</code> can omit a timestamp late on April 30.</p><pre><code>SELECT strftime('%Y-%m', order_date) AS month,\n       SUM(amount) AS revenue\nFROM transactions\nWHERE status = 'paid'\n  AND order_date >= '2026-04-01'\n  AND order_date &lt; '2026-07-01'\nGROUP BY strftime('%Y-%m', order_date)\nORDER BY month;</code></pre><p>The year-month label keeps January in different years separate. A month with no rows is absent unless you join to a calendar. Align event times to the reporting timezone before assigning days and months.</p><pre><code>SELECT account_id, COUNT(*) AS tickets,\n       julianday(MAX(opened_at)) - julianday(MIN(opened_at)) AS span_days\nFROM support_tickets\nWHERE opened_at >= '2026-04-01' AND opened_at &lt; '2026-05-01'\nGROUP BY account_id\nHAVING COUNT(*) >= 3;</code></pre><p>Subtract the earliest Julian day value from the latest to get elapsed days. With timestamps, the result can include a fraction. Test records at the exact start, at the last time on the final day, and at the next period's start. Add an excluded status inside the period to verify both status and date filtering.</p>"
      }
    ],
    "labs": [
      {
        "id": "c08-l1",
        "title": "Find paid transactions above their population average",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>Schema: transactions(id, customer_id, order_date, amount, status) with ISO dates. Return <code>id, amount</code> for paid transactions above the average amount of all paid transactions. Order by id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT id, amount FROM transactions WHERE status = 'paid' AND amount > (SELECT AVG(amount) FROM transactions WHERE status = 'paid') ORDER BY id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE transactions (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount REAL, status TEXT);\nINSERT INTO transactions VALUES (1,1,'2026-01-02',100.0,'paid'),(2,2,'2026-01-04',80.0,'paid'),(3,1,'2026-01-12',150.0,'paid'),(4,3,'2026-01-20',70.0,'cancelled'),(5,2,'2026-02-01',120.0,'paid'),(6,3,'2026-02-08',200.0,'paid'),(7,1,'2026-02-15',90.0,'paid'),(8,4,'2026-02-28',60.0,'paid'),(9,1,'2026-03-01',40.0,'pending');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id, amount FROM transactions WHERE status = 'paid' AND amount > (SELECT AVG(amount) FROM transactions WHERE status = 'paid') ORDER BY id;",
        "hint": "Use the same paid filter for both the row selection and scalar AVG.",
        "explanation": "Use a consistent population for the comparison."
      },
      {
        "id": "c08-l2",
        "title": "Aggregate monthly paid revenue",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>From transactions, return <code>month, revenue</code> for paid orders in January and February 2026. Use YYYY-MM labels. Include the start of January and exclude the start of March. Order by month ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue FROM transactions WHERE status = 'paid' AND order_date >= '2026-01-01' AND order_date < '2026-03-01' GROUP BY strftime('%Y-%m', order_date) ORDER BY month;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE transactions (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount REAL, status TEXT);\nINSERT INTO transactions VALUES (1,1,'2026-01-02',100.0,'paid'),(2,2,'2026-01-04',80.0,'paid'),(3,1,'2026-01-12',150.0,'paid'),(4,3,'2026-01-20',70.0,'cancelled'),(5,2,'2026-02-01',120.0,'paid'),(6,3,'2026-02-08',200.0,'paid'),(7,1,'2026-02-15',90.0,'paid'),(8,4,'2026-02-28',60.0,'paid'),(9,1,'2026-03-01',40.0,'pending');\nINSERT INTO transactions VALUES (10,4,'2025-12-31',700.0,'paid'),(11,4,'2026-01-01',55.0,'paid'),(12,4,'2026-02-28 23:59:59',45.0,'paid'),(13,4,'2026-03-01',800.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue FROM transactions WHERE status = 'paid' AND order_date >= '2026-01-01' AND order_date < '2026-03-01' GROUP BY strftime('%Y-%m', order_date) ORDER BY month;",
        "hint": "Use strftime('%Y-%m', order_date) and a half-open date range.",
        "explanation": "A half-open range includes late timestamps on the final day."
      },
      {
        "id": "c08-l3",
        "title": "Find customers above the average customer total",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Use a CTE to total paid transaction revenue by customer_id. Return <code>customer_id, revenue</code> for customers whose total exceeds the mean of those paid customer totals. Sort by revenue descending and customer_id ascending for ties.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "WITH customer_totals AS (SELECT customer_id, SUM(amount) AS revenue FROM transactions WHERE status = 'paid' GROUP BY customer_id) SELECT customer_id, revenue FROM customer_totals WHERE revenue > (SELECT AVG(revenue) FROM customer_totals) ORDER BY revenue DESC, customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE transactions (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount REAL, status TEXT);\nINSERT INTO transactions VALUES (1,1,'2026-01-02',100.0,'paid'),(2,2,'2026-01-04',80.0,'paid'),(3,1,'2026-01-12',150.0,'paid'),(4,3,'2026-01-20',70.0,'cancelled'),(5,2,'2026-02-01',120.0,'paid'),(6,3,'2026-02-08',200.0,'paid'),(7,1,'2026-02-15',90.0,'paid'),(8,4,'2026-02-28',60.0,'paid'),(9,1,'2026-03-01',40.0,'pending');\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH customer_totals AS (SELECT customer_id, SUM(amount) AS revenue FROM transactions WHERE status = 'paid' GROUP BY customer_id) SELECT customer_id, revenue FROM customer_totals WHERE revenue > (SELECT AVG(revenue) FROM customer_totals) ORDER BY revenue DESC, customer_id;",
        "hint": "Compute AVG after SUM has produced one row per customer.",
        "explanation": "The comparison is at customer grain."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "February reporting includes '2026-02-28 23:59:59', but WHERE order_date <= '2026-02-28' excludes that row. Which boundary is correct?",
          "options": [
            "order_date BETWEEN '2026-02-01' AND '2026-02-28'",
            "order_date > '2026-02-01' AND order_date <= '2026-03-01'",
            "order_date >= '2026-02-01' AND order_date < '2026-03-01'",
            "order_date >= '2026-02-01' AND order_date <= '2026-03-01'"
          ],
          "answer": 2,
          "explanation": "Use an inclusive start and exclusive next period start to include all February timestamps."
        },
        {
          "question": "A has two transactions, 20 and 60. B has one worth 20. AVG(amount) produces 33.33. What is the average customer revenue total?",
          "options": [
            "50 from customer totals 80 and 20",
            "33.33 from three transactions",
            "40 from repeat customers only",
            "100 from summing all transactions"
          ],
          "answer": 0,
          "explanation": "Aggregate to customer totals first, then average those totals."
        },
        {
          "question": "January 2025 and January 2026 are mixed when grouping by strftime('%m', date). How do you preserve separate periods and chronological ordering?",
          "options": [
            "GROUP BY customer_id",
            "GROUP BY strftime('%m', date) ORDER BY MAX(date)",
            "GROUP BY strftime('%d', date)",
            "GROUP BY strftime('%Y-%m', date) ORDER BY the month label"
          ],
          "answer": 3,
          "explanation": "ISO year-month labels distinguish months across years and sort chronologically."
        },
        {
          "question": "NOT IN (SELECT customer_id FROM paid) returns no rows even though some customers have no paid transaction. The subquery contains a NULL customer_id. What fixes the comparison?",
          "options": [
            "Add ORDER BY to the subquery.",
            "Use NOT EXISTS with a matching customer key.",
            "Replace every NULL with 0 in all tables.",
            "Change NOT IN to IN."
          ],
          "answer": 1,
          "explanation": "NOT EXISTS tests actual matching rows. NULL makes the NOT IN comparison unknown when no equal key is found."
        },
        {
          "question": "A paid_jan CTE has one row per transaction. A totals CTE groups by customer. What reconciliation helps most before the final filter?",
          "options": [
            "The transaction row count must equal the customer count.",
            "All customers in totals must have the same revenue.",
            "SUM(amount) in paid_jan must equal SUM(revenue) in totals.",
            "CTE revenue must equal revenue from all statuses."
          ],
          "answer": 2,
          "explanation": "Grouping reduces rows while preserving additive amounts for the same population."
        }
      ],
      "challenge": {
        "id": "c08-exam",
        "title": "Summarize repeat customers within a time window",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>From transactions(id, customer_id, order_date, amount, status), keep paid transactions from 2026-01-01 inclusive to 2026-03-01 exclusive. Return <code>customer_id, orders, revenue, span_days</code> for customers with at least two orders in the period. Compute span_days as the latest order date's julianday minus the earliest's. Sort by revenue descending, then customer_id ascending.</p>",
        "starter": "-- Write one SELECT query below.\n",
        "solution": "WITH period_paid AS (SELECT customer_id, order_date, amount FROM transactions WHERE status = 'paid' AND order_date >= '2026-01-01' AND order_date < '2026-03-01') SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS revenue, julianday(MAX(order_date)) - julianday(MIN(order_date)) AS span_days FROM period_paid GROUP BY customer_id HAVING COUNT(*) >= 2 ORDER BY revenue DESC, customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE transactions (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount REAL, status TEXT);\nINSERT INTO transactions VALUES (1,1,'2026-01-02',100.0,'paid'),(2,2,'2026-01-04',80.0,'paid'),(3,1,'2026-01-12',150.0,'paid'),(4,3,'2026-01-20',70.0,'cancelled'),(5,2,'2026-02-01',120.0,'paid'),(6,3,'2026-02-08',200.0,'paid'),(7,1,'2026-02-15',90.0,'paid'),(8,4,'2026-02-28',60.0,'paid'),(9,1,'2026-03-01',40.0,'pending');\nINSERT INTO transactions VALUES (10,4,'2025-12-31',700.0,'paid'),(11,2,'2026-01-01',55.0,'paid'),(12,4,'2026-03-01',800.0,'paid');\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH period_paid AS (SELECT customer_id, order_date, amount FROM transactions WHERE status = 'paid' AND order_date >= '2026-01-01' AND order_date < '2026-03-01') SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS revenue, julianday(MAX(order_date)) - julianday(MIN(order_date)) AS span_days FROM period_paid GROUP BY customer_id HAVING COUNT(*) >= 2 ORDER BY revenue DESC, customer_id;",
        "hint": "Filter rows first, aggregate by customer, then test the order minimum with HAVING.",
        "explanation": "Keep status, period, customer grain, and elapsed-day definitions consistent."
      }
    },
    "resources": [
      {
        "title": "SQLite: SELECT",
        "url": "https://www.sqlite.org/lang_select.html"
      },
      {
        "title": "SQLite: WITH",
        "url": "https://www.sqlite.org/lang_with.html"
      },
      {
        "title": "SQLite: date functions",
        "url": "https://www.sqlite.org/lang_datefunc.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          3
        ],
        [
          1,
          2
        ]
      ],
      "questions": [
        [
          3
        ],
        [
          2
        ],
        [
          3
        ],
        [
          1
        ],
        [
          2
        ]
      ],
      "exam": [
        2,
        3
      ]
    }
  }
];
