// English curriculum and deterministic practice fixtures for chapters 9–16.
export const chaptersB = [
  {
    "id": "c09",
    "order": 9,
    "title": "Analytical SQL: windows, rankings, and cohorts",
    "track": "SQL",
    "level": "Lanjut",

    "summary": "Keep transaction detail while calculating rankings, rolling totals, and auditable customer retention.",
    "objectives": [
      "Choose partitions, ordering, and frames that preserve the result grain.",
      "Rank transactions and calculate rolling values with deterministic ties.",
      "Build a retention grid that distinguishes zero activity from unobserved periods."
    ],
    "lessons": [
      {
        "title": "Rank without collapsing transactions",
        "body": "<p>A window adds a value to each input row. A GROUP BY collapses rows. A marketplace analyst can keep order IDs while assigning positions within each seller. Rank in a CTE and apply the row filter outside it.</p><pre><code>WITH positioned AS (\n  SELECT id, seller, amount,\n         ROW_NUMBER() OVER (\n           PARTITION BY seller ORDER BY amount DESC, id\n         ) AS position,\n         SUM(amount) OVER (PARTITION BY seller) AS seller_total\n  FROM orders\n)\nSELECT seller, id, amount, seller_total\nFROM positioned WHERE position = 1 ORDER BY seller;</code></pre><p>Seller A has (id, amount) pairs (8, 40), (4, 40), and (9, 15). The result is (A, 4, 40, 95). The winning order contributes 40 / 95 of seller A's revenue. Use a positive denominator before division. An unqualified SUM OVER () would use every seller. An ORDER BY inside SUM OVER can make the total accumulate. On amounts 40, 40, 15, RANK gives 1, 1, 3 and DENSE_RANK gives 1, 1, 2. Order ranking by amount alone to retain ties. Add the unique ID when a single row must win.</p>"
      },
      {
        "title": "Distinguish rows from elapsed time",
        "body": "<p>A rolling order metric depends on the chosen partition, the order within it, and the window frame. Give two same-day orders a unique tie breaker. Use the outer ORDER BY separately to define result display order.</p><pre><code>SELECT id, seller, order_day,\n       SUM(amount) OVER (\n         PARTITION BY seller ORDER BY order_day, id\n         ROWS BETWEEN 1 PRECEDING AND CURRENT ROW\n       ) AS last_two_total\nFROM orders\nORDER BY id;</code></pre><p>Consider one seller's orders of 50 on June 1, 12 on June 8, and 18 later on June 8. The rolling results are 50, 62, and 30. The first June 8 row can include June 1 because the frame counts rows. A different seller's first row starts a new frame. If you need a calendar-day total, aggregate by date and build a calendar before defining that frame.</p>"
      },
      {
        "title": "Build the retention denominator and calendar",
        "body": "<p>Define a cohort by first purchase month. Define an active customer as a customer with any purchase in a month. The first CTE has one row per customer, the activity CTE one row per customer and active month, and the final grid one row per cohort and observed month offset.</p><pre><code>WITH firsts AS (\n  SELECT customer, date(MIN(order_day), 'start of month') AS cohort\n  FROM orders GROUP BY customer\n), activity AS (\n  SELECT DISTINCT f.cohort, o.customer,\n                  date(o.order_day, 'start of month') AS active_month\n  FROM orders o JOIN firsts f ON o.customer = f.customer\n), counts AS (\n  SELECT cohort, active_month, COUNT(*) AS active\n  FROM activity GROUP BY cohort, active_month\n), sizes AS (\n  SELECT cohort, COUNT(*) AS size FROM firsts GROUP BY cohort\n), offsets AS (\n  SELECT 0 AS n UNION ALL SELECT 1\n), grid AS (\n  SELECT cohort, size, n, date(cohort, '+' || n || ' months') AS target\n  FROM sizes CROSS JOIN offsets\n)\nSELECT substr(g.cohort, 1, 7) AS cohort_month, g.n, g.size,\n       COALESCE(c.active, 0) AS active,\n       1.0 * COALESCE(c.active, 0) / g.size AS retention\nFROM grid g LEFT JOIN counts c ON g.cohort = c.cohort\n                              AND g.target = c.active_month\nWHERE g.target &lt;= '2026-07-01'\nORDER BY cohort_month, g.n;</code></pre><p>Suppose two customers first bought in June and only one of them returned twice in July. A third customer first bought in July. The complete June and July data yields (June, 0, 2, 2, 1.0), (June, 1, 2, 1, 0.5), and (July, 0, 1, 1, 1.0). July offset 1 falls beyond the observation cutoff. If nobody had returned in July, June offset 1 would still appear with zero. Check that every offset 0 is 100% and active never exceeds cohort size.</p>"
      }
    ],
    "labs": [
      {
        "id": "c09-l1",
        "title": "Largest transaction per customer",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>The table sales(id, customer, sold_on, amount) is available. Return customer, id, amount for the largest transaction per customer. Break ties with the smallest id and sort by customer ascending.</p>",
        "starter": "WITH ranked AS (\n -- TODO: calculate ROW_NUMBER\n)\nSELECT customer, id, amount FROM ranked;",
        "solution": "WITH ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY customer ORDER BY amount DESC,id) AS rn FROM sales) SELECT customer,id,amount FROM ranked WHERE rn=1 ORDER BY customer;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, customer TEXT, sold_on TEXT, amount REAL);\nINSERT INTO sales VALUES\n(1,'A','2026-01-01',100),(2,'A','2026-01-03',150),(3,'A','2026-02-01',50),\n(4,'B','2026-01-02',200),(5,'B','2026-02-02',100),\n(6,'C','2026-02-01',300),(7,'C','2026-02-03',100),(8,'D','2026-02-02',200),\n(9,'A','2026-01-03',150),(10,'B','2026-02-02',0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY customer ORDER BY amount DESC,id) AS rn FROM sales) SELECT customer,id,amount FROM ranked WHERE rn=1 ORDER BY customer;",
        "hint": "Rank within each customer using amount descending, then id ascending. Filter to the winner in the outer query.",
        "explanation": "The stable tie break picks exactly one transaction per customer."
      },
      {
        "id": "c09-l2",
        "title": "Two most recent transactions",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>Return id, customer, rolling_amount. Sum the current transaction and the preceding transaction for that customer, ordered by sold_on then id. Sort the result by id.</p>",
        "starter": "SELECT id, customer,\n -- TODO: SUM OVER with an explicit frame\nFROM sales ORDER BY id;",
        "solution": "SELECT id,customer,SUM(amount) OVER (PARTITION BY customer ORDER BY sold_on,id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS rolling_amount FROM sales ORDER BY id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, customer TEXT, sold_on TEXT, amount REAL);\nINSERT INTO sales VALUES\n(1,'A','2026-01-01',100),(2,'A','2026-01-03',150),(3,'A','2026-02-01',50),\n(4,'B','2026-01-02',200),(5,'B','2026-02-02',100),\n(6,'C','2026-02-01',300),(7,'C','2026-02-03',100),(8,'D','2026-02-02',200),\n(9,'A','2026-01-03',150),(10,'B','2026-02-02',0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT id,customer,SUM(amount) OVER (PARTITION BY customer ORDER BY sold_on,id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS rolling_amount FROM sales ORDER BY id;",
        "hint": "Use an explicit ROWS frame and restart it for each customer.",
        "explanation": "The first transaction contributes its own amount. The frame counts transactions even when dates are far apart."
      },
      {
        "id": "c09-l3",
        "title": "Monthly customer activity by cohort",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Return cohort_month, activity_month, active_customers. Use YYYY-MM for both months. Cohort is the month of the customer's earliest transaction. Count each customer once per active month. Sort by cohort_month then activity_month.</p>",
        "starter": "WITH firsts AS (\n -- TODO\n)\n-- TODO: deduplicate customer activity per month",
        "solution": "WITH firsts AS (SELECT customer,substr(MIN(sold_on),1,7) AS cohort_month FROM sales GROUP BY customer), activity AS (SELECT DISTINCT s.customer,f.cohort_month,substr(s.sold_on,1,7) AS activity_month FROM sales s JOIN firsts f USING(customer)) SELECT cohort_month,activity_month,COUNT(*) AS active_customers FROM activity GROUP BY cohort_month,activity_month ORDER BY cohort_month,activity_month;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, customer TEXT, sold_on TEXT, amount REAL);\nINSERT INTO sales VALUES\n(1,'A','2026-01-01',100),(2,'A','2026-01-03',150),(3,'A','2026-02-01',50),\n(4,'B','2026-01-02',200),(5,'B','2026-02-02',100),\n(6,'C','2026-02-01',300),(7,'C','2026-02-03',100),(8,'D','2026-02-02',200),\n(9,'A','2026-01-03',150),(10,'B','2026-02-02',0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH firsts AS (SELECT customer,substr(MIN(sold_on),1,7) AS cohort_month FROM sales GROUP BY customer), activity AS (SELECT DISTINCT s.customer,f.cohort_month,substr(s.sold_on,1,7) AS activity_month FROM sales s JOIN firsts f USING(customer)) SELECT cohort_month,activity_month,COUNT(*) AS active_customers FROM activity GROUP BY cohort_month,activity_month ORDER BY cohort_month,activity_month;",
        "hint": "Build first purchase months, then deduplicate customer and activity month before aggregating.",
        "explanation": "A customer with multiple purchases in one month contributes one active customer."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Keep one row per order and calculate each order's share of its customer's lifetime revenue. Which denominator works?",
          "options": [
            "SUM(amount) OVER (PARTITION BY customer)",
            "SUM(amount) OVER (PARTITION BY customer ORDER BY sold_on, id)",
            "SUM(amount) OVER ()",
            "SUM(amount) after grouping by customer"
          ],
          "answer": 0,
          "explanation": "Partitioning gives a full total per customer without collapsing orders."
        },
        {
          "question": "Promo amounts are 100, 100, 80, and 60. Keep all promos in the two highest distinct amounts. Which ranking works?",
          "options": [
            "ROW_NUMBER over amount DESC, id, filtered to <= 2",
            "RANK over amount DESC, filtered to <= 2",
            "DENSE_RANK over amount DESC, filtered to <= 2",
            "DENSE_RANK over amount DESC, id, filtered to <= 2"
          ],
          "answer": 2,
          "explanation": "DENSE_RANK gives 1, 1, 2, 3 when the ORDER BY excludes the unique ID."
        },
        {
          "question": "A customer places orders for 100 on May 1, then 20 and 30 on May 8 in ID order. A two-row rolling sum returns which values for May 8?",
          "options": [
            "20 and 50",
            "120 and 50",
            "120 and 150",
            "150 and 150"
          ],
          "answer": 1,
          "explanation": "The frame first includes 100 and 20, then shifts to 20 and 30."
        },
        {
          "question": "Ten customers joined in January. Two returned in February and made three purchases each. What is February retention?",
          "options": [
            "60%",
            "33.3%",
            "20%",
            "100%"
          ],
          "answer": 2,
          "explanation": "Divide two returning customers by the original cohort size of ten."
        },
        {
          "question": "The data is complete through March. A February cohort makes no purchases in March. What should March and April show?",
          "options": [
            "Both missing",
            "Both 0%",
            "March missing, April 0%",
            "March 0%, April unobserved"
          ],
          "answer": 3,
          "explanation": "March has known zero activity. April is outside the data coverage."
        }
      ],
      "challenge": {
        "id": "c09-exam",
        "title": "Practical exam: retention including observed zeroes",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Sales data is complete through March 31, 2026. Cohort is the month of a customer's first purchase. Return every cohort and month offset 0, 1, or 2 whose target month is observed. Count each customer once per active month. For observed months with no purchases, return zero active customers. Return cohort_month, month_offset, cohort_size, active_customers, retention. Use YYYY-MM for the cohort and a proportion for retention. Sort by cohort_month then month_offset.</p>",
        "starter": "WITH offsets AS (SELECT 0 AS month_offset UNION ALL SELECT 1 UNION ALL SELECT 2),\nfirsts AS (\n  -- TODO: one row per customer\n)\n-- TODO: build the observed cohort-by-offset grid, then join activity",
        "solution": "WITH offsets AS (\n  SELECT 0 AS month_offset UNION ALL SELECT 1 UNION ALL SELECT 2\n),\nfirsts AS (\n  SELECT customer, date(MIN(sold_on), 'start of month') AS cohort_start\n  FROM sales\n  GROUP BY customer\n),\nsizes AS (\n  SELECT cohort_start, COUNT(*) AS cohort_size\n  FROM firsts\n  GROUP BY cohort_start\n),\nactivity AS (\n  SELECT f.cohort_start, date(s.sold_on, 'start of month') AS activity_start,\n         COUNT(DISTINCT s.customer) AS active_customers\n  FROM sales s JOIN firsts f USING (customer)\n  GROUP BY f.cohort_start, date(s.sold_on, 'start of month')\n),\ngrid AS (\n  SELECT cohort_start, cohort_size, month_offset,\n         date(cohort_start, '+' || month_offset || ' months') AS target_start\n  FROM sizes CROSS JOIN offsets\n)\nSELECT substr(g.cohort_start, 1, 7) AS cohort_month, g.month_offset,\n       g.cohort_size, COALESCE(a.active_customers, 0) AS active_customers,\n       1.0 * COALESCE(a.active_customers, 0) / g.cohort_size AS retention\nFROM grid g\nLEFT JOIN activity a ON g.cohort_start = a.cohort_start\n                    AND g.target_start = a.activity_start\nWHERE g.target_start <= '2026-03-01'\nORDER BY cohort_month, month_offset;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE sales (id INTEGER PRIMARY KEY, customer TEXT, sold_on TEXT, amount REAL);\nINSERT INTO sales VALUES\n(1,'A','2026-01-01',100),(2,'A','2026-01-03',150),(3,'A','2026-02-01',50),\n(4,'B','2026-01-02',200),(5,'B','2026-02-02',100),\n(6,'C','2026-02-01',300),(7,'C','2026-02-03',100),(8,'D','2026-02-02',200),\n(9,'A','2026-01-03',150),(10,'B','2026-02-02',0);\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH offsets AS (\n  SELECT 0 AS month_offset UNION ALL SELECT 1 UNION ALL SELECT 2\n),\nfirsts AS (\n  SELECT customer, date(MIN(sold_on), 'start of month') AS cohort_start\n  FROM sales\n  GROUP BY customer\n),\nsizes AS (\n  SELECT cohort_start, COUNT(*) AS cohort_size\n  FROM firsts\n  GROUP BY cohort_start\n),\nactivity AS (\n  SELECT f.cohort_start, date(s.sold_on, 'start of month') AS activity_start,\n         COUNT(DISTINCT s.customer) AS active_customers\n  FROM sales s JOIN firsts f USING (customer)\n  GROUP BY f.cohort_start, date(s.sold_on, 'start of month')\n),\ngrid AS (\n  SELECT cohort_start, cohort_size, month_offset,\n         date(cohort_start, '+' || month_offset || ' months') AS target_start\n  FROM sizes CROSS JOIN offsets\n)\nSELECT substr(g.cohort_start, 1, 7) AS cohort_month, g.month_offset,\n       g.cohort_size, COALESCE(a.active_customers, 0) AS active_customers,\n       1.0 * COALESCE(a.active_customers, 0) / g.cohort_size AS retention\nFROM grid g\nLEFT JOIN activity a ON g.cohort_start = a.cohort_start\n                    AND g.target_start = a.activity_start\nWHERE g.target_start <= '2026-03-01'\nORDER BY cohort_month, month_offset;",
        "hint": "Cross join cohort sizes to offsets. Left join monthly activity and restrict the target date to the observation cutoff.",
        "explanation": "Offset zero is 100%. January offset two is observed with zero activity. February offset two is outside the observation period."
      }
    },
    "resources": [
      {
        "title": "SQLite: window functions",
        "url": "https://www.sqlite.org/windowfunctions.html"
      },
      {
        "title": "SQLite: WITH clause",
        "url": "https://www.sqlite.org/lang_with.html"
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
          1
        ],
        [
          2
        ],
        [
          3
        ],
        [
          3
        ]
      ],
      "exam": [
        3
      ]
    }
  },
  {
    "id": "c10",
    "order": 10,
    "title": "Production SQL: data quality, performance, and transactions",
    "track": "SQL",
    "level": "Lanjut",

    "summary": "Audit order data, validate query changes, and protect snapshot updates with transactions.",
    "objectives": [
      "Separate duplicate IDs, missing keys, and orphan records.",
      "Test index choices without changing business results.",
      "Reconcile a latest-version snapshot and define a safe rollback point."
    ],
    "lessons": [
      {
        "title": "Turn quality rules into measurable audits",
        "body": "<p>An order ledger may contain retries, corrections, missing customer IDs, and keys absent from the customer table. Test each condition separately. GROUP BY creates one group per key, and HAVING filters the aggregated groups.</p><pre><code>SELECT order_id, COUNT(*) AS copies\nFROM orders\nGROUP BY order_id HAVING COUNT(*) &gt; 1\nORDER BY order_id;\n\nSELECT SUM(CASE WHEN o.customer_id IS NULL THEN 1 ELSE 0 END) AS missing,\n       SUM(CASE WHEN o.customer_id IS NOT NULL AND c.customer_id IS NULL\n                THEN 1 ELSE 0 END) AS orphan\nFROM orders o LEFT JOIN customers c ON o.customer_id = c.customer_id;</code></pre><p>If order O2 appears twice and all others once, the first query returns (O2, 2). If four rows have customer IDs [10, NULL, 99, 99] and 10 is the only known key, the second returns (1, 2). Count at the row grain when the audit asks for row counts. Use IS NULL because an ordinary equality comparison with NULL cannot establish that a value is missing.</p>"
      },
      {
        "title": "Keep the same result when changing a query plan",
        "body": "<p>Start from a common query pattern and benchmark representative data. A composite index whose leading column matches an equality filter and whose next column matches a range can support both constraints. Maintaining indexes adds write work and storage.</p><pre><code>CREATE INDEX ix_orders_customer_date ON orders(customer_id, sold_on);\n\nEXPLAIN QUERY PLAN\nSELECT id, amount FROM orders\nWHERE customer_id = 42\n  AND sold_on &gt;= '2026-06-01'\n  AND sold_on &lt;  '2026-07-01';</code></pre><p>With ISO timestamps in one consistent time zone, this range includes June 30 at 23:59 and excludes July 1 at 00:00. Wrapping sold_on in date() can prevent use of an ordinary index on sold_on. Compare the old and new query rows and totals before timing. Look for useful search or scan information in the plan and avoid depending on its exact display text.</p>"
      },
      {
        "title": "Choose record versions before applying business filters",
        "body": "<p>For one current row per order, use ROW_NUMBER within each order_id. DESC picks the largest row ID and ASC picks the smallest. Rank before filtering status so a cancellation remains eligible to replace its original paid record.</p><pre><code>WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id ORDER BY row_id DESC\n  ) AS version_rank\n  FROM orders\n), valid AS (\n  SELECT row_id, customer_id, amount FROM ranked\n  WHERE version_rank = 1 AND status = 'paid' AND amount &gt;= 0\n)\nSELECT c.customer_id, COUNT(v.row_id) AS valid_orders,\n       COALESCE(SUM(v.amount), 0) AS total_amount\nFROM customers c LEFT JOIN valid v ON c.customer_id = v.customer_id\nGROUP BY c.customer_id ORDER BY c.customer_id;</code></pre><p>Customer 1 has a paid order of 100 superseded by a cancellation, plus one distinct paid order of zero. Customer 2 has no orders. The output is (1, 1, 0) and (2, 0, 0). COUNT(*) would count the preserved unmatched row for customer 2. If the requirement is a single ledger-wide total, aggregate valid directly. For a materialized snapshot, stage the refresh inside BEGIN, audit row counts, unique keys, and totals, then COMMIT on success or ROLLBACK the unit when any audit fails.</p>"
      }
    ],
    "labs": [
      {
        "id": "c10-l1",
        "title": "Audit duplicate order IDs",
        "difficulty": "Dasar",
        "language": "sql",
        "prompt": "<p>Return order_id, copies from orders for IDs appearing more than once. Sort by order_id.</p>",
        "starter": "SELECT order_id,\n -- TODO\nFROM orders;",
        "solution": "SELECT order_id,COUNT(*) AS copies FROM orders GROUP BY order_id HAVING COUNT(*)>1 ORDER BY order_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (row_id INTEGER PRIMARY KEY, order_id TEXT, customer_id INTEGER, amount REAL, status TEXT);\nINSERT INTO orders VALUES\n(1,'O1',1,100,'paid'),(2,'O2',2,200,'paid'),(3,'O2',2,220,'paid'),\n(4,'O3',3,-10,'paid'),(5,'O4',NULL,80,'paid'),(6,'O5',1,0,'cancelled');\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1,'Ayu'),(2,'Bima');\nCREATE INDEX ix_orders_customer ON orders(customer_id);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT order_id,COUNT(*) AS copies FROM orders GROUP BY order_id HAVING COUNT(*)>1 ORDER BY order_id;",
        "hint": "Group by order_id and filter aggregate counts with HAVING.",
        "explanation": "The count includes all versions of a repeated ID."
      },
      {
        "id": "c10-l2",
        "title": "Separate missing keys from orphan keys",
        "difficulty": "Menengah",
        "language": "sql",
        "prompt": "<p>Return one row with missing_keys and orphan_keys. Missing means orders.customer_id is NULL. An orphan key is non-NULL but absent from customers. Count all order rows, including duplicates.</p>",
        "starter": "SELECT\n -- TODO: conditional aggregation\nFROM orders o LEFT JOIN customers c ON o.customer_id=c.customer_id;",
        "solution": "SELECT SUM(CASE WHEN o.customer_id IS NULL THEN 1 ELSE 0 END) AS missing_keys,SUM(CASE WHEN o.customer_id IS NOT NULL AND c.customer_id IS NULL THEN 1 ELSE 0 END) AS orphan_keys FROM orders o LEFT JOIN customers c ON o.customer_id=c.customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (row_id INTEGER PRIMARY KEY, order_id TEXT, customer_id INTEGER, amount REAL, status TEXT);\nINSERT INTO orders VALUES\n(1,'O1',1,100,'paid'),(2,'O2',2,200,'paid'),(3,'O2',2,220,'paid'),\n(4,'O3',3,-10,'paid'),(5,'O4',NULL,80,'paid'),(6,'O5',1,0,'cancelled');\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1,'Ayu'),(2,'Bima');\nCREATE INDEX ix_orders_customer ON orders(customer_id);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT SUM(CASE WHEN o.customer_id IS NULL THEN 1 ELSE 0 END) AS missing_keys,SUM(CASE WHEN o.customer_id IS NOT NULL AND c.customer_id IS NULL THEN 1 ELSE 0 END) AS orphan_keys FROM orders o LEFT JOIN customers c ON o.customer_id=c.customer_id;",
        "hint": "Keep every order with a left join and test each case in its own conditional aggregate.",
        "explanation": "An orphan has a supplied key with no match. A missing key has no supplied value."
      },
      {
        "id": "c10-l3",
        "title": "Reconcile revenue after deduplication",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Keep the smallest row_id per order_id, then keep paid rows with amount &gt;= 0. Return one row with valid_orders and total_amount. Missing and orphan customer IDs are eligible for this ledger-wide total.</p>",
        "starter": "WITH ranked AS (\n -- TODO\n)\n-- TODO",
        "solution": "WITH ranked AS (SELECT *,ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY row_id) AS rn FROM orders) SELECT COUNT(*) AS valid_orders,SUM(amount) AS total_amount FROM ranked WHERE rn=1 AND status='paid' AND amount>=0;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (row_id INTEGER PRIMARY KEY, order_id TEXT, customer_id INTEGER, amount REAL, status TEXT);\nINSERT INTO orders VALUES\n(1,'O1',1,100,'paid'),(2,'O2',2,200,'paid'),(3,'O2',2,220,'paid'),\n(4,'O3',3,-10,'paid'),(5,'O4',NULL,80,'paid'),(6,'O5',1,0,'cancelled');\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1,'Ayu'),(2,'Bima');\nCREATE INDEX ix_orders_customer ON orders(customer_id);\n\"\"\")",
        "tests": "",
        "expectedSQL": "WITH ranked AS (SELECT *,ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY row_id) AS rn FROM orders) SELECT COUNT(*) AS valid_orders,SUM(amount) AS total_amount FROM ranked WHERE rn=1 AND status='paid' AND amount>=0;",
        "hint": "Rank ascending by row_id inside each order. Apply status and amount filters after keeping the first row.",
        "explanation": "The fixture yields three valid orders totaling 380. Customer coverage is a separate quality measure."
      },
      {
        "id": "c10-l4",
        "title": "Validate an indexed date-range query",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>Return <code>row_id</code> and <code>amount</code> for customer 42 in June 2026, ordered by <code>sold_on</code> then <code>row_id</code>. Include the start boundary and exclude July 1. Use a predicate that can use both columns of the supplied index.</p><p>Use <strong>Inspect plan</strong> to compare a predicate that wraps <code>sold_on</code> in <code>date()</code> with a half-open range on the original column. The grader checks the rows and that the intended index search uses both key parts.</p>",
        "starter": "SELECT row_id, amount\nFROM order_history\n-- Filter the customer and reporting window.\nORDER BY sold_on, row_id;",
        "solution": "SELECT row_id, amount\nFROM order_history\nWHERE customer_id = 42\n  AND sold_on >= '2026-06-01'\n  AND sold_on < '2026-07-01'\nORDER BY sold_on, row_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE order_history (row_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, sold_on TEXT NOT NULL, amount INTEGER NOT NULL);\nCREATE INDEX ix_history_customer_date ON order_history(customer_id,sold_on);\nINSERT INTO order_history VALUES\n(1,42,'2026-05-31 23:59:59',50),(2,42,'2026-06-01 00:00:00',60),\n(3,42,'2026-06-30 23:59:59',80),(4,42,'2026-07-01 00:00:00',90),\n(5,88,'2026-06-12 10:00:00',110),(6,42,'2026-06-12 10:00:00',20);\n\"\"\")",
        "tests": "",
        "expectedSQL": "SELECT row_id, amount\nFROM order_history\nWHERE customer_id = 42\n  AND sold_on >= '2026-06-01'\n  AND sold_on < '2026-07-01'\nORDER BY sold_on, row_id;",
        "hint": "Keep the index keys on the left of the predicates. Apply equality to customer_id and a half-open range to sold_on.",
        "explanation": "The composite index lets SQLite search by customer and date range. DATE(sold_on) can still use the customer key, but it does not use the plain sold_on range key. Compare returned rows before comparing plans."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A paid order is later cancelled. A query filters paid rows before choosing the latest version. How should it be repaired?",
          "options": [
            "Add DISTINCT to the output",
            "Rank all versions first, then filter the latest row by status",
            "Use MAX(updated_at) only among paid rows",
            "Group by order_id and status, then sum"
          ],
          "answer": 1,
          "explanation": "The cancellation must participate in version selection."
        },
        {
          "question": "A left join finds 55 unmatched order rows. Eighteen have NULL customer IDs. How many are nonmissing orphan keys?",
          "options": [
            "18",
            "55",
            "73",
            "37"
          ],
          "answer": 3,
          "explanation": "Orphans are 55 minus the 18 missing IDs."
        },
        {
          "question": "A frequent query uses customer_id equality and a sold_on range. Which composite index aligns most directly?",
          "options": [
            "(customer_id, sold_on)",
            "(sold_on, customer_id)",
            "(amount, sold_on)",
            "(customer_id, amount, sold_on)"
          ],
          "answer": 0,
          "explanation": "Equality on the leading customer column can be followed by a range on sold_on."
        },
        {
          "question": "An ordinary sold_on index is not used for date(sold_on) = ?. All values are ISO timestamps in one time zone. What first experiment preserves day boundaries?",
          "options": [
            "BETWEEN day_start AND next_day_start",
            "Move date(sold_on) to HAVING",
            "sold_on >= day_start AND sold_on < next_day_start, then compare results and plans",
            "Add ORDER BY sold_on and assume the index is used"
          ],
          "answer": 2,
          "explanation": "A half-open range excludes midnight of the next day and leaves the indexed column unwrapped."
        },
        {
          "question": "An atomic KPI refresh wrote staging rows. An audit fails before the final swap. What should happen?",
          "options": [
            "Commit staging and the swap together anyway",
            "Roll back the refresh, retain the previous snapshot, and investigate",
            "Commit now and delete staging later as the default workflow",
            "Insert again into staging without key checks"
          ],
          "answer": 1,
          "explanation": "Rollback preserves the last validated snapshot and avoids persisting a partial refresh."
        }
      ],
      "challenge": {
        "id": "c10-exam",
        "title": "Practical exam: snapshot after order corrections",
        "difficulty": "Tantangan",
        "language": "sql",
        "prompt": "<p>The largest row_id is the latest version per order_id. Select that version first, then count paid orders with amount &gt;= 0 for registered customers. Include every registered customer. Return customer_id, valid_orders, total_amount, ordered by customer_id. Both metrics are zero for customers with no qualifying orders. Submit one read-only query.</p>",
        "starter": "WITH ranked AS (\n  -- TODO: choose the latest version before filtering\n)\n-- TODO: include all registered customers",
        "solution": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY row_id DESC) AS rn\n  FROM orders\n),\npaid AS (\n  SELECT row_id, customer_id, amount\n  FROM ranked\n  WHERE rn = 1 AND status = 'paid' AND amount >= 0\n)\nSELECT c.customer_id, COUNT(p.row_id) AS valid_orders,\n       COALESCE(SUM(p.amount), 0) AS total_amount\nFROM customers c\nLEFT JOIN paid p ON p.customer_id = c.customer_id\nGROUP BY c.customer_id\nORDER BY c.customer_id;",
        "setup": "conn.executescript(\"\"\"\nCREATE TABLE orders (row_id INTEGER PRIMARY KEY, order_id TEXT, customer_id INTEGER, amount REAL, status TEXT);\nINSERT INTO orders VALUES\n(1,'O1',1,100,'paid'),(2,'O2',2,200,'paid'),(3,'O2',2,220,'paid'),\n(4,'O3',3,-10,'paid'),(5,'O4',NULL,80,'paid'),(6,'O5',1,0,'cancelled');\nCREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1,'Ayu'),(2,'Bima');\nCREATE INDEX ix_orders_customer ON orders(customer_id);\n\"\"\")\nconn.executescript(\"INSERT INTO orders VALUES (7,'O2',2,200,'cancelled'),(8,'O6',1,0,'paid'); INSERT INTO customers VALUES (4,'Citra');\")",
        "tests": "",
        "expectedSQL": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY row_id DESC) AS rn\n  FROM orders\n),\npaid AS (\n  SELECT row_id, customer_id, amount\n  FROM ranked\n  WHERE rn = 1 AND status = 'paid' AND amount >= 0\n)\nSELECT c.customer_id, COUNT(p.row_id) AS valid_orders,\n       COALESCE(SUM(p.amount), 0) AS total_amount\nFROM customers c\nLEFT JOIN paid p ON p.customer_id = c.customer_id\nGROUP BY c.customer_id\nORDER BY c.customer_id;",
        "hint": "Filter paid versions after ranking. Start the final query from customers and count a nonmissing field on the matched side.",
        "explanation": "The cancellation overrides the earlier paid version. A valid zero-amount order increases the count, and unmatched customers remain in the result."
      }
    },
    "resources": [
      {
        "title": "SQLite: EXPLAIN QUERY PLAN",
        "url": "https://www.sqlite.org/eqp.html"
      },
      {
        "title": "SQLite: transactions",
        "url": "https://www.sqlite.org/lang_transaction.html"
      },
      {
        "title": "SQLite: query planner",
        "url": "https://www.sqlite.org/queryplanner.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1
        ],
        [
          1
        ],
        [
          1,
          3
        ],
        [2]
      ],
      "questions": [
        [
          3
        ],
        [
          1
        ],
        [
          2
        ],
        [
          2
        ],
        [
          3
        ]
      ],
      "exam": [
        1,
        3
      ]
    }
  },
  {
    "id": "c11",
    "order": 11,
    "title": "NumPy: arrays, vectorization, and shapes",
    "track": "Python",
    "level": "Menengah",

    "summary": "Build numerical transformations that respect axes, broadcasting, and zero denominators.",
    "objectives": [
      "Compute elementwise quantities from compatible arrays.",
      "Use axes and singleton dimensions to broadcast intentionally.",
      "Fit scaling parameters once and reuse them without evaluation leakage."
    ],
    "lessons": [
      {
        "title": "Vectorize matched numeric inputs",
        "body": "<p>Convert lists to a common numeric dtype before applying elementwise arithmetic. A unit price and quantity vector describes paired fields on the same rows. Multiply element by element, then sum across the pairs.</p><pre><code>import numpy as np\n\nprices = np.asarray([12, 2.5], dtype=float)\nunits = np.asarray([3, 4], dtype=float)\nline_amounts = prices * units\ngross = float(line_amounts.sum())\nprint(line_amounts, gross)  # [36. 10.] 46.0\n\nrefunds = np.array([-5., 0., 10., np.nan, np.inf])\nmask = (refunds &gt; 0) &amp; (refunds &lt;= 10) &amp; np.isfinite(refunds)\nprint(refunds[mask])  # [10.]</code></pre><p>An ordinary Python list multiplied by an integer repeats the list. An array multiplies the values. Boolean masks use parenthesized conditions with &amp; or |. A test with 0 and 10 makes the exclusive lower boundary and inclusive upper boundary visible. Float conversion makes division and masked outputs predictable in later examples.</p>"
      },
      {
        "title": "Keep row and column operations distinct",
        "body": "<p>For a customer-by-feature matrix, axis 0 runs down the rows and leaves one value per feature. Axis 1 runs across columns and leaves one value per customer. Broadcasting matches shapes from the right. A singleton dimension lets one value apply across that dimension.</p><pre><code>import numpy as np\n\nx = np.array([[1., 4.], [3., 2.], [0., 0.]])\ncolumn_means = x.mean(axis=0)\ncentered = x - column_means\ntotals = x.sum(axis=1, keepdims=True)\nshares = np.divide(x, totals, out=np.zeros_like(x), where=totals != 0)\n\nprint(column_means)  # [1.33333333 2.        ]\nprint(shares)        # [[0.2 0.8], [0.6 0.4], [0. 0.]]</code></pre><p>Centering preserves shape and gives each output column mean zero. The row denominator has shape (3, 1). Without keepdims, (3,) would fail against (3, 2) and could silently align to columns on a square matrix. The explicit zero-filled output plus where condition prevents division by zero and preserves an all-zero row.</p>"
      },
      {
        "title": "Fit once and transform consistently",
        "body": "<p>For model evaluation, estimate the mean and scale on training features only. Reuse those exact parameters on every set. A shifted evaluation distribution can produce nonzero transformed means. When the contract sets training-constant features to zero, keep the same scale mask on both sets.</p><pre><code>import numpy as np\n\ntrain = np.asarray([[6, 4], [10, 4]], dtype=float)\nevaluation = np.asarray([[14, 9], [18, 3], [8, 4]], dtype=float)\ncenter = train.mean(axis=0)\nscale = train.std(axis=0, ddof=0)\n\ndef apply_scale(values, center, scale):\n    return np.divide(\n        values - center, scale,\n        out=np.zeros_like(values), where=scale != 0\n    )\n\nprint(apply_scale(train, center, scale))       # [[-1., 0.], [1., 0.]]\nprint(apply_scale(evaluation, center, scale))  # [[3., 0.], [5., 0.], [0., 0.]]</code></pre><p>The transformation allocates new outputs and works for different row counts. Using evaluation statistics would change the transformation after observing evaluation. Replacing zero scale with one would let a changed evaluation value produce a nonzero constant-feature output. Check both cases explicitly.</p>"
      }
    ],
    "labs": [
      {
        "id": "c11-l1",
        "title": "Vectorized revenue",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement revenue(prices, quantities). Accept two nonempty equally long lists or arrays of numbers and return the sum of pairwise price times quantity as a float.</p>",
        "starter": "import numpy as np\n\ndef revenue(prices, quantities):\n    # TODO\n    pass",
        "solution": "import numpy as np\n\ndef revenue(prices, quantities):\n    return float((np.asarray(prices, dtype=float) * np.asarray(quantities, dtype=float)).sum())",
        "setup": "import numpy as np",
        "tests": "assert abs(revenue([10,20,5],[2,1,4])-60)<1e-9\nassert abs(revenue([2.5,0],[4,9])-10)<1e-9",
        "expectedSQL": "",
        "hint": "Convert both inputs to float arrays, multiply elementwise, and sum.",
        "explanation": "Elementwise multiplication computes line revenue before aggregation."
      },
      {
        "id": "c11-l2",
        "title": "Center each feature",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement center_columns(x). Given a nonempty numerical matrix, return an array of the same shape with each column's own mean subtracted. Leave the input unchanged.</p>",
        "starter": "import numpy as np\n\ndef center_columns(x):\n    # TODO\n    pass",
        "solution": "import numpy as np\n\ndef center_columns(x):\n    arr=np.asarray(x,dtype=float)\n    return arr-arr.mean(axis=0)",
        "setup": "import numpy as np",
        "tests": "x=np.array([[1.,10.],[3.,20.],[8.,30.]])\ncopy=x.copy()\nout=center_columns(x)\nassert np.asarray(out).shape==(3,2)\nassert np.allclose(out,x-x.mean(axis=0))\nassert np.array_equal(x,copy)\nassert np.allclose(center_columns([[1,2,3],[5,6,7]]),[[-2,-2,-2],[2,2,2]])",
        "expectedSQL": "",
        "hint": "Axis 0 gives one mean per column that broadcasts over rows.",
        "explanation": "Subtraction creates a new array. A nonsquare test catches an axis mix-up."
      },
      {
        "id": "c11-l3",
        "title": "Normalize rows with zero totals",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement row_shares(x) for a nonnegative numerical matrix. Divide each row by its own sum. A zero-total row must become all zeros. Return a float array of the original shape.</p>",
        "starter": "import numpy as np\n\ndef row_shares(x):\n    # TODO\n    pass",
        "solution": "import numpy as np\n\ndef row_shares(x):\n    arr=np.asarray(x,dtype=float)\n    totals=arr.sum(axis=1,keepdims=True)\n    return np.divide(arr,totals,out=np.zeros_like(arr),where=totals!=0)",
        "setup": "import numpy as np",
        "tests": "assert np.allclose(row_shares([[1,3],[0,0],[2,2]]),[[.25,.75],[0,0],[.5,.5]])\na=row_shares([[1,2,1],[0,0,0]])\nassert a.shape==(2,3)\nassert np.isfinite(a).all()\nassert np.allclose(a[0],[.25,.5,.25])",
        "expectedSQL": "",
        "hint": "Keep row sums as a column vector. Initialize np.divide output to zeros and mask nonzero denominators.",
        "explanation": "Positive rows sum to one and zero-total rows contain no infinity or NaN."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A matrix holds five customers and three features. Which expression centers every feature?",
          "options": [
            "X - X.mean(axis=1, keepdims=True)",
            "X - X.mean()",
            "X - X.mean(axis=0)",
            "X - X.mean(axis=0).reshape(-1, 1)"
          ],
          "answer": 2,
          "explanation": "Axis 0 leaves one mean per feature."
        },
        {
          "question": "Refunds are [-5, 0, 10, NaN, 80]. Which mask selects finite values strictly above 0 and at most 10?",
          "options": [
            "(x > 0) & (x <= 10) & np.isfinite(x)",
            "(x >= 0) & (x <= 10)",
            "(x > 0) & (x < 10)",
            "(x > 0) | (x <= 10)"
          ],
          "answer": 0,
          "explanation": "The lower bound excludes 0 and the upper bound includes 10."
        },
        {
          "question": "X / X.sum(axis=1) runs on a square matrix but row shares are wrong. All row sums are positive. What correction works on both square and rectangular inputs?",
          "options": [
            "X / X.sum(axis=0)",
            "X / X.sum(axis=0, keepdims=True)",
            "X / X.sum()",
            "X / X.sum(axis=1, keepdims=True)"
          ],
          "answer": 3,
          "explanation": "A denominator of shape (rows, 1) applies each row total to its own row."
        },
        {
          "question": "A training feature is always 4. Its evaluation value is 9. The contract maps training-constant features to zero. What should the transform do?",
          "options": [
            "Replace zero scale with one and divide",
            "Initialize zeros and divide only where training scale is nonzero",
            "Use evaluation standard deviation for this feature",
            "Refit the feature mean on evaluation"
          ],
          "answer": 1,
          "explanation": "The fit-time mask makes this output zero even when the new value shifts."
        },
        {
          "question": "Training feature mean is 10 and evaluation mean is 18. Which statistics scale the evaluation values?",
          "options": [
            "Training mean and scale",
            "Evaluation mean and scale",
            "Statistics from the concatenated sets",
            "Training mean and evaluation scale"
          ],
          "answer": 0,
          "explanation": "Reuse the fitted preprocessing parameters."
        }
      ],
      "challenge": {
        "id": "c11-exam",
        "title": "Practical exam: scale evaluation with training statistics",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement fit_transform_pair(train, evaluation). Inputs are finite numerical matrices with equal column counts and possibly different row counts. Return a tuple of float arrays for scaled training and evaluation. Use the training column mean and standard deviation with ddof=0 for both. A column constant in training must become zero in both outputs even when evaluation values differ. Leave both inputs unchanged.</p>",
        "starter": "import numpy as np\n\ndef fit_transform_pair(train, evaluation):\n    # TODO\n    pass",
        "solution": "import numpy as np\n\ndef fit_transform_pair(train, evaluation):\n    train_array = np.asarray(train, dtype=float)\n    eval_array = np.asarray(evaluation, dtype=float)\n    center = train_array.mean(axis=0)\n    scale = train_array.std(axis=0, ddof=0)\n    scaled_train = np.divide(\n        train_array - center, scale, out=np.zeros_like(train_array), where=scale != 0\n    )\n    scaled_eval = np.divide(\n        eval_array - center, scale, out=np.zeros_like(eval_array), where=scale != 0\n    )\n    return scaled_train, scaled_eval",
        "setup": "import numpy as np",
        "tests": "train = np.array([[10., 7., 30.], [14., 7., 50.]])\nevaluation = np.array([[20., 9., 40.], [22., 3., 60.], [12., 7., 20.]])\ntrain_copy, eval_copy = train.copy(), evaluation.copy()\nscaled_train, scaled_eval = fit_transform_pair(train, evaluation)\nassert np.allclose(scaled_train, [[-1, 0, -1], [1, 0, 1]])\nassert np.allclose(scaled_eval, [[4, 0, 0], [5, 0, 2], [0, 0, -2]])\nassert np.array_equal(train, train_copy) and np.array_equal(evaluation, eval_copy)\nsingle_train, single_eval = fit_transform_pair([[3, 7]], [[4, 8], [1, 0]])\nassert np.allclose(single_train, [[0, 0]])\nassert np.allclose(single_eval, [[0, 0], [0, 0]])",
        "expectedSQL": "",
        "hint": "Calculate center and scale on training. Apply the same nonzero-scale mask to both arrays.",
        "explanation": "A shifted evaluation distribution can have a nonzero transformed mean. A training-constant column follows the zero policy in both outputs."
      }
    },
    "resources": [
      {
        "title": "NumPy: broadcasting",
        "url": "https://numpy.org/doc/stable/user/basics.broadcasting.html"
      },
      {
        "title": "NumPy: absolute basics",
        "url": "https://numpy.org/doc/stable/user/absolute_beginners.html"
      },
      {
        "title": "NumPy: divide",
        "url": "https://numpy.org/doc/stable/reference/generated/numpy.divide.html"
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
          2
        ]
      ],
      "questions": [
        [
          2
        ],
        [
          1
        ],
        [
          2
        ],
        [
          3
        ],
        [
          3
        ]
      ],
      "exam": [
        2,
        3
      ]
    }
  },
  {
    "id": "c12",
    "order": 12,
    "title": "pandas: cleaning, revisions, and audit trails",
    "track": "Python",
    "level": "Menengah",

    "summary": "Convert messy order data into a reproducible monthly table with explicit rules and row reconciliation.",
    "objectives": [
      "Measure missing values, failed parsing, and duplicate keys.",
      "Normalize categories and parse fields while preserving raw inputs.",
      "Resolve revisions, apply time zones, and reconcile each rejected row."
    ],
    "lessons": [
      {
        "title": "Measure data quality before changing rows",
        "body": "<p>The row grain determines whether repeated IDs are errors or revisions. Use len for row count, isna for missingness, and duplicated with a key subset to count later occurrences. Preserve the source and compare counts by stage.</p><pre><code>import pandas as pd\n\nraw = pd.DataFrame({\"id\": [7, 8, 8], \"amount\": [\"10\", None, \"bad\"]})\namount = pd.to_numeric(raw[\"amount\"], errors=\"coerce\")\naudit = {\n    \"rows\": len(raw),\n    \"source_missing\": int(raw[\"amount\"].isna().sum()),\n    \"duplicate_rows\": int(raw.duplicated(subset=[\"id\"]).sum()),\n    \"new_parse_failures\": int((raw[\"amount\"].notna() &amp; amount.isna()).sum()),\n}\nprint(audit)  # rows 3, source_missing 1, duplicate_rows 1, new_parse_failures 1</code></pre><p>Coercion turns an invalid string into missing and also preserves existing missingness. Count failed parses on the mask where a source value existed. For three copies of one ID, the default duplicated policy flags two rows. Use an empty input to check that each count returns zero.</p>"
      },
      {
        "title": "Clean categories and choose the authoritative record",
        "body": "<p>A nullable string preserves missing entries through trimming and case normalization. Keep an empty string separate when the source contract distinguishes it from missing. Select the authoritative duplicate before validation, then copy to avoid mutating raw data.</p><pre><code>import pandas as pd\n\ncities = pd.Series([\" Tokyo \", None, \"\"], index=[4, 7, 8])\nprint(cities.astype(\"string\").str.strip().str.lower())\n# Index 4: \"tokyo\", index 7: missing, index 8: \"\"\n\nraw_orders = pd.DataFrame({\n    \"order_id\": [\"A\", \"A\", \"B\", \"C\"],\n    \"amount\": [\"20\", \"90\", \"0\", \"55\"],\n    \"date\": [\"2026-01-01\", \"2026-01-02\", \"2026-02-01\", \"invalid\"],\n})\nclean = raw_orders.drop_duplicates(subset=[\"order_id\"], keep=\"first\").copy()\nclean[\"amount\"] = pd.to_numeric(clean[\"amount\"], errors=\"coerce\")\nclean[\"date\"] = pd.to_datetime(clean[\"date\"], format=\"%Y-%m-%d\", errors=\"coerce\")\nvalid = clean[\"amount\"].notna() &amp; (clean[\"amount\"] &gt;= 0) &amp; clean[\"date\"].notna()\nclean = clean.loc[valid, [\"order_id\", \"amount\", \"date\"]]\nclean = clean.sort_values(\"order_id\").reset_index(drop=True)</code></pre><p>Given two rows for A with amounts 20 and 90 in that order, the first-row policy keeps 20. If the first row is invalid, the second row cannot silently replace it. A valid zero amount is retained. Failed date parsing yields NaT and the date mask excludes it. For a latest-revision policy sort by revision descending before dropping duplicates. This fixture returns A with 20 and B with 0, in that order.</p>"
      },
      {
        "title": "Roll up valid revisions in reporting time",
        "body": "<p>Parse UTC timestamps, then convert before extracting the local month. Track raw rows, dropped revisions, invalid latest rows, and valid rows. Their partition must reconcile to the raw count.</p><pre><code>from datetime import timedelta, timezone\nimport numpy as np\nimport pandas as pd\n\nraw_orders = pd.DataFrame({\n    \"order_id\": [\"A\", \"A\", \"B\", \"C\"], \"revision\": [1, 2, 1, 1],\n    \"timestamp\": [\"2026-01-31T12:00:00Z\"] * 2 + [\"2026-01-31T18:30:00Z\", \"2026-02-01T02:00:00Z\"],\n    \"amount\": [\"50\", \"bad\", \"30\", \"inf\"],\n})\nlatest = raw_orders.sort_values(\"revision\", ascending=False)\nlatest = latest.drop_duplicates(\"order_id\").copy()\nlatest[\"timestamp\"] = pd.to_datetime(\n    latest[\"timestamp\"], format=\"%Y-%m-%dT%H:%M:%SZ\", utc=True, errors=\"coerce\"\n)\nlatest[\"amount\"] = pd.to_numeric(latest[\"amount\"], errors=\"coerce\")\nmask = latest[\"timestamp\"].notna() &amp; np.isfinite(latest[\"amount\"]) &amp; (latest[\"amount\"] &gt;= 0)\nvalid = latest.loc[mask].copy()\njapan = timezone(timedelta(hours=9))\nvalid[\"month\"] = valid[\"timestamp\"].dt.tz_convert(japan).dt.strftime(\"%Y-%m\")\nmonthly = valid.groupby(\"month\", as_index=False).agg(revenue=(\"amount\", \"sum\"))\nmonthly = monthly.sort_values(\"month\").reset_index(drop=True)\ncounts = (len(raw_orders), len(raw_orders) - len(latest),\n          len(latest) - len(valid), len(valid))</code></pre><p>For A, revision 1 has amount 50 and revision 2 has amount 'bad'. B pays 30 at 2026-01-31T18:30:00Z and C has amount 'inf'. The monthly table contains February with revenue 30. The count tuple is (4, 1, 2, 1). The later invalid A version is rejected, and the original stays available in raw data. Test a valid zero, a negative amount with a valid timestamp, and an empty input.</p>"
      }
    ],
    "labs": [
      {
        "id": "c12-l1",
        "title": "Audit missing amounts and repeated IDs",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement audit(df) for columns id and amount. Return a dict with rows, missing_amount, and duplicate_ids. Count every repeated occurrence of an ID after its first occurrence.</p>",
        "starter": "import pandas as pd\n\ndef audit(df):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef audit(df):\n    return {\"rows\":len(df),\"missing_amount\":int(df[\"amount\"].isna().sum()),\"duplicate_ids\":int(df.duplicated(subset=[\"id\"]).sum())}",
        "setup": "import pandas as pd",
        "tests": "a=pd.DataFrame({\"id\":[1,2,2,2],\"amount\":[10,None,5,None]})\nassert audit(a)=={\"rows\":4,\"missing_amount\":2,\"duplicate_ids\":2}\nassert audit(pd.DataFrame({\"id\":[],\"amount\":[]}))=={\"rows\":0,\"missing_amount\":0,\"duplicate_ids\":0}",
        "expectedSQL": "",
        "hint": "Combine len, amount.isna().sum(), and duplicated on the id subset.",
        "explanation": "Three equal IDs contribute two duplicate rows."
      },
      {
        "id": "c12-l2",
        "title": "Normalize city names without losing missingness",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement clean_cities(values) for a pandas Series of strings or missing values. Return a nullable string Series with leading and trailing whitespace removed and text lowercased. Preserve missing values and the original index.</p>",
        "starter": "import pandas as pd\n\ndef clean_cities(values):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef clean_cities(values):\n    return values.astype(\"string\").str.strip().str.lower()",
        "setup": "import pandas as pd",
        "tests": "s=pd.Series([\" Tokyo \",None,\"JAKARTA\",\"  \"],index=[4,7,9,12])\nout=clean_cities(s)\nassert out.index.equals(s.index)\nassert str(out.dtype)==\"string\"\nassert out.loc[4]==\"tokyo\" and out.loc[9]==\"jakarta\" and out.loc[12]==\"\"\nassert pd.isna(out.loc[7])\nassert s.loc[4]==\" Tokyo \"",
        "expectedSQL": "",
        "hint": "Convert with astype('string') before using the string accessor.",
        "explanation": "An empty string stays empty, and a missing source value stays missing."
      },
      {
        "id": "c12-l3",
        "title": "Build a clean order table",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement clean_orders(raw). Keep the first order_id in input order, parse amount numerically with coercion, and parse date as YYYY-MM-DD with coercion. Reject missing or negative amounts and invalid dates. Return order_id, amount, date sorted by order_id with a reset index. Leave input unchanged.</p>",
        "starter": "import pandas as pd\n\ndef clean_orders(raw):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef clean_orders(raw):\n    c=raw.drop_duplicates(subset=[\"order_id\"],keep=\"first\").copy()\n    c[\"amount\"]=pd.to_numeric(c[\"amount\"],errors=\"coerce\")\n    c[\"date\"]=pd.to_datetime(c[\"date\"],format=\"%Y-%m-%d\",errors=\"coerce\")\n    c=c.loc[c[\"amount\"].notna() & (c[\"amount\"]>=0) & c[\"date\"].notna(),[\"order_id\",\"amount\",\"date\"]]\n    return c.sort_values(\"order_id\").reset_index(drop=True)",
        "setup": "import pandas as pd",
        "tests": "raw=pd.DataFrame({\"order_id\":[3,1,1,2,4,5],\"amount\":[\"30\",\"10\",\"99\",\"bad\",\"-1\",\"0\"],\"date\":[\"2026-01-03\",\"2026-01-01\",\"2026-01-02\",\"2026-01-02\",\"bad\",\"2026-01-05\"]})\nbackup=raw.copy(deep=True)\nc=clean_orders(raw)\nassert c.columns.tolist()==[\"order_id\",\"amount\",\"date\"]\nassert c.order_id.tolist()==[1,3,5]\nassert c.amount.tolist()==[10,30,0]\nassert pd.api.types.is_datetime64_any_dtype(c.date)\nassert c.index.tolist()==[0,1,2]\npd.testing.assert_frame_equal(raw,backup)",
        "expectedSQL": "",
        "hint": "Deduplicate before parsing and filtering. Copy before changing columns.",
        "explanation": "A valid zero amount is retained. A later duplicate is ineligible even if it parses successfully."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Eight amounts were missing before numeric parsing. Thirteen are missing afterward with no row changes. How many new parsing failures are there?",
          "options": [
            "8",
            "13",
            "21",
            "5"
          ],
          "answer": 3,
          "explanation": "The newly missing count is 13 minus 8."
        },
        {
          "question": "A 09:00 version of an order is valid. Its 10:00 version has amount 'bad'. The contract selects the latest version before validation. What happens?",
          "options": [
            "Use the 09:00 version",
            "Exclude the order from clean data and log the latest version's parse failure",
            "Fill the 10:00 amount with zero",
            "Keep both in the clean table"
          ],
          "answer": 1,
          "explanation": "The selected version is invalid and the earlier version cannot replace it."
        },
        {
          "question": "Region values are [' Tokyo ', '', None]. How do you lowercase and trim while keeping empty strings distinct from missing values?",
          "options": [
            "astype(str).str.strip().str.lower()",
            "fillna('').str.strip().str.lower()",
            "astype('string').str.strip().str.lower()",
            "astype('string').str.strip().replace('', pd.NA).str.lower()"
          ],
          "answer": 2,
          "explanation": "Nullable string operations preserve missingness and leave an empty string intact."
        },
        {
          "question": "An order arrives at 16:00 UTC on July 31. The dashboard uses Japan time. Which reporting month contains it?",
          "options": [
            "August after conversion to UTC+9",
            "July based on the source date",
            "July after grouping before conversion",
            "August only if rounded to midnight UTC"
          ],
          "answer": 0,
          "explanation": "UTC+9 gives August 1 at 01:00."
        },
        {
          "question": "The pipeline starts with 100 rows, drops four revisions, then flags six invalid rows among the remaining 96. The final table has 85 rows at the same grain. What should you do?",
          "options": [
            "Accept 85 because removals may overlap",
            "Change invalid rows to eleven in the audit",
            "Append blank rows to reach 90",
            "Trace the five unexpected omissions using step counts and keys"
          ],
          "answer": 3,
          "explanation": "The two removal counts refer to successive stages. The expected result is 90."
        }
      ],
      "challenge": {
        "id": "c12-exam",
        "title": "Practical exam: monthly revenue and revision reconciliation",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement monthly_revenue(raw) for columns order_id, revision, timestamp, amount. Keep the greatest revision per order, with revisions unique per order. Then parse UTC timestamps as YYYY-MM-DDTHH:MM:SSZ and parse amounts numerically. Reject latest rows with invalid timestamps or missing, nonfinite, or negative amounts. Convert valid timestamps to UTC+9 before deriving YYYY-MM. Return (table, audit). Table columns are month, revenue, sorted by month with a reset index. Audit keys are raw_rows, dropped_duplicates, invalid_latest, valid_rows. Leave input unchanged.</p>",
        "starter": "from datetime import timedelta, timezone\nimport numpy as np\nimport pandas as pd\n\ndef monthly_revenue(raw):\n    # TODO\n    pass",
        "solution": "from datetime import timedelta, timezone\nimport numpy as np\nimport pandas as pd\n\ndef monthly_revenue(raw):\n    latest = raw.sort_values(\"revision\", ascending=False).drop_duplicates(\"order_id\").copy()\n    latest[\"amount\"] = pd.to_numeric(latest[\"amount\"], errors=\"coerce\")\n    latest[\"timestamp\"] = pd.to_datetime(\n        latest[\"timestamp\"], format=\"%Y-%m-%dT%H:%M:%SZ\", utc=True, errors=\"coerce\"\n    )\n    valid_mask = latest[\"timestamp\"].notna() & np.isfinite(latest[\"amount\"]) & (latest[\"amount\"] >= 0)\n    valid = latest.loc[valid_mask].copy()\n    japan_timezone = timezone(timedelta(hours=9))\n    valid[\"month\"] = valid[\"timestamp\"].dt.tz_convert(japan_timezone).dt.strftime(\"%Y-%m\")\n    table = valid.groupby(\"month\", as_index=False).agg(revenue=(\"amount\", \"sum\"))\n    table = table.sort_values(\"month\").reset_index(drop=True)\n    audit = {\n        \"raw_rows\": len(raw),\n        \"dropped_duplicates\": len(raw) - len(latest),\n        \"invalid_latest\": len(latest) - len(valid),\n        \"valid_rows\": len(valid),\n    }\n    return table, audit",
        "setup": "import pandas as pd",
        "tests": "raw = pd.DataFrame({\n    \"order_id\": [\"A\", \"B\", \"A\", \"C\", \"D\", \"E\", \"F\", \"G\"],\n    \"revision\": [2, 1, 1, 1, 1, 1, 1, 1],\n    \"timestamp\": [\"2026-01-31T18:00:00Z\", \"2026-01-31T12:00:00Z\",\n                  \"2026-01-31T01:00:00Z\", \"2026-01-31T18:30:00Z\",\n                  \"bad\", \"2026-02-01T00:00:00Z\", \"2026-02-01T05:00:00Z\", \"2026-02-01T05:00:00Z\"],\n    \"amount\": [\"bad\", \"10\", \"99\", \"20\", \"80\", \"0\", \"inf\", \"-1\"],\n})\nbackup = raw.copy(deep=True)\ntable, audit = monthly_revenue(raw)\nassert table.columns.tolist() == [\"month\", \"revenue\"]\nassert table.month.tolist() == [\"2026-01\", \"2026-02\"]\nassert table.revenue.tolist() == [10, 20]\nassert table.index.tolist() == [0, 1]\nassert audit == {\"raw_rows\": 8, \"dropped_duplicates\": 1, \"invalid_latest\": 4, \"valid_rows\": 3}\npd.testing.assert_frame_equal(raw, backup)\nempty, audit_empty = monthly_revenue(raw.iloc[0:0])\nassert empty.empty and empty.columns.tolist() == [\"month\", \"revenue\"]\nassert all(value == 0 for value in audit_empty.values())",
        "expectedSQL": "",
        "hint": "Count after each stage. Convert a parsed UTC Series with dt.tz_convert before deriving the month.",
        "explanation": "The output reconciles to the raw row count. A late January UTC timestamp can belong to February in UTC+9."
      }
    },
    "resources": [
      {
        "title": "pandas: missing data",
        "url": "https://pandas.pydata.org/docs/user_guide/missing_data.html"
      },
      {
        "title": "pandas: text data",
        "url": "https://pandas.pydata.org/docs/user_guide/text.html"
      },
      {
        "title": "pandas: to_datetime",
        "url": "https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html"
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
          2
        ]
      ],
      "questions": [
        [
          1
        ],
        [
          2
        ],
        [
          2
        ],
        [
          3
        ],
        [
          1,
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
    "id": "c13",
    "order": 13,
    "title": "Analytical pandas: joins, reshaping, and EDA",
    "track": "Python",
    "level": "Lanjut",

    "summary": "Combine sources at the correct grain and explain shifts using metrics that reconcile to source totals.",
    "objectives": [
      "Validate many-to-one joins and distinguish orphan keys from missing attributes.",
      "Calculate counts, weighted metrics, and pivoted totals.",
      "Decompose changes and report join coverage by segment."
    ],
    "lessons": [
      {
        "title": "Join with a cardinality contract",
        "body": "<p>A left join from order facts to a customer dimension should preserve all orders. The dimension promises one row per key, so use many-to-one validation. Preserve the merge indicator until the unmatched keys and missing dimension attributes have been counted.</p><pre><code>import pandas as pd\n\norders = pd.DataFrame({\n    \"order_id\": [1, 2, 3, 4], \"customer_id\": [10, 10, 20, 99],\n    \"amount\": [15, 20, 30, 40],\n})\ncustomers = pd.DataFrame({\"customer_id\": [10, 20], \"city\": [\"Tokyo\", None]})\njoined = orders.merge(\n    customers, on=\"customer_id\", how=\"left\", sort=False,\n    validate=\"many_to_one\", indicator=True\n)\nmatched = joined[\"_merge\"].eq(\"both\")\nmissing_dimension_key = ~matched\nmissing_attribute = matched &amp; joined[\"city\"].isna()\ncity_orders = joined[[\"order_id\", \"customer_id\", \"amount\", \"city\"]]</code></pre><p>Orders for keys [10, 10, 20, 99] join against customer 10 with city Tokyo and customer 20 with missing city. The city values become [Tokyo, Tokyo, missing, missing]. Only customer 99 is unmatched, and only 20 has a matched row with a missing city. Left order is preserved. A second dimension row for 10 raises MergeError before it can inflate order counts. pandas can match null join keys to each other, so validate key presence before merging if null keys are possible.</p>"
      },
      {
        "title": "Aggregate before dividing or pivoting",
        "body": "<p>Use named aggregation to show each denominator and numerator. One order per row permits size for order counts. When a metric calls for distinct keys, use nunique. Grouping by a missing category can drop rows, so choose an explicit category first if they must be preserved.</p><pre><code>import pandas as pd\n\nsales = pd.DataFrame({\n    \"city\": [\"Tokyo\", \"Tokyo\", \"Osaka\"], \"order_id\": [1, 2, 3],\n    \"month\": [\"2026-01\", \"2026-01\", \"2026-02\"], \"amount\": [10, 30, 20],\n})\ncity = sales.groupby(\"city\", as_index=False).agg(\n    orders=(\"order_id\", \"nunique\"), revenue=(\"amount\", \"sum\")\n)\ncity[\"aov\"] = city[\"revenue\"] / city[\"orders\"]\ncity = city.sort_values(\"city\").reset_index(drop=True)\n\nwide = sales.pivot_table(\n    index=\"city\", columns=\"month\", values=\"amount\", aggfunc=\"sum\", fill_value=0\n)\nwide = wide.sort_index().sort_index(axis=1)\nlong = wide.reset_index().melt(id_vars=\"city\", var_name=\"month\", value_name=\"revenue\")</code></pre><p>In the code example, both cities have AOV 20, the Tokyo January cell is 40, and the Osaka February cell is 20. In a separate weighting example, Tokyo has two orders worth 100 each and Osaka has eight worth 40 each. The combined average is 520/10 = 52. Taking the average of city AOVs would give 70. Two January transactions worth 10 and 30 must become one Tokyo January cell of 40. A plain pivot requires unique index/column pairs. Fill absent combinations with zero only when the input is complete and missing cells represent no activity.</p>"
      },
      {
        "title": "Report coverage and decompose business movements",
        "body": "<p>After a validated join, keep unmatched keys and matched rows with missing attributes in the result when the report promises full order coverage. A single display label can combine them, while the match indicator preserves the distinction for audit.</p><pre><code>import pandas as pd\n\norders = pd.DataFrame({\n    \"order_id\": [1, 2, 3], \"customer_id\": [99, 99, 20], \"amount\": [25, 15, 20]\n})\ncustomers = pd.DataFrame({\"customer_id\": [20], \"segment\": [None]})\njoined = orders.merge(\n    customers, on=\"customer_id\", how=\"left\",\n    validate=\"many_to_one\", indicator=True\n)\njoined[\"segment\"] = joined[\"segment\"].astype(\"string\").fillna(\"unknown\")\njoined[\"matched\"] = joined[\"_merge\"].eq(\"both\")\nresult = joined.groupby(\"segment\", as_index=False).agg(\n    orders=(\"order_id\", \"size\"),\n    active_customers=(\"customer_id\", \"nunique\"),\n    matched_orders=(\"matched\", \"sum\"),\n    revenue=(\"amount\", \"sum\"),\n)\nresult[\"aov\"] = result[\"revenue\"] / result[\"orders\"]\nresult = result.sort_values(\"segment\").reset_index(drop=True)</code></pre><p>Use a joined table containing two orphan orders for key 99 worth 25 and 15, and one order worth 20 for a matched key whose segment is missing. The unknown row contains 3 orders, 2 customers, 1 matched order, 60 revenue, and 20 AOV. Sum segment revenue and compare it to the raw total. If overall order count goes 100 to 75 and AOV goes 100 to 120, revenue changes by 0.75 × 1.20 = 0.90. Look at segment volume and mix before attributing a cause.</p>"
      }
    ],
    "labs": [
      {
        "id": "c13-l1",
        "title": "Join orders to customer cities safely",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement attach_city(orders, customers). Left merge on customer_id with many-to-one validation. Return order_id, customer_id, amount, city in original order-row order. Duplicate customer keys must raise pandas MergeError.</p>",
        "starter": "import pandas as pd\n\ndef attach_city(orders, customers):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef attach_city(orders, customers):\n    return orders.merge(customers,on=\"customer_id\",how=\"left\",validate=\"many_to_one\",sort=False)[[\"order_id\",\"customer_id\",\"amount\",\"city\"]]",
        "setup": "import pandas as pd",
        "tests": "orders=pd.DataFrame({\"order_id\":[3,1,2],\"customer_id\":[1,1,9],\"amount\":[20,30,40]})\ncust=pd.DataFrame({\"customer_id\":[1,2],\"city\":[\"Tokyo\",\"Osaka\"]})\nr=attach_city(orders,cust)\nassert r.columns.tolist()==[\"order_id\",\"customer_id\",\"amount\",\"city\"]\nassert r.order_id.tolist()==[3,1,2] and len(r)==3\nassert r.amount.sum()==90 and pd.isna(r.iloc[2].city)\nraised=False\ntry:\n    attach_city(orders,pd.concat([cust,cust.iloc[[0]]],ignore_index=True))\nexcept pd.errors.MergeError:\n    raised=True\nassert raised,\"The join must reject duplicate customer keys\"",
        "expectedSQL": "",
        "hint": "Set how='left' and validate='many_to_one'. Select columns after the merge.",
        "explanation": "The left join preserves revenue and unmatched order rows. Validation blocks duplicated dimension keys."
      },
      {
        "id": "c13-l2",
        "title": "City metrics with explicit denominators",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement city_metrics(sales) for city, order_id, amount with one row per order and no missing values. Return city, orders, revenue, aov. Count distinct orders, sum amount, and divide revenue by orders. Sort city and reset the index.</p>",
        "starter": "import pandas as pd\n\ndef city_metrics(sales):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef city_metrics(sales):\n    s=sales.groupby(\"city\",as_index=False).agg(orders=(\"order_id\",\"nunique\"),revenue=(\"amount\",\"sum\"))\n    s[\"aov\"]=s[\"revenue\"]/s[\"orders\"]\n    return s.sort_values(\"city\").reset_index(drop=True)",
        "setup": "import pandas as pd",
        "tests": "s=pd.DataFrame({\"city\":[\"B\",\"A\",\"A\",\"B\"],\"order_id\":[1,2,3,4],\"amount\":[10,20,40,30]})\nr=city_metrics(s)\nassert r.columns.tolist()==[\"city\",\"orders\",\"revenue\",\"aov\"]\nassert r.city.tolist()==[\"A\",\"B\"]\nassert r.orders.tolist()==[2,2] and r.revenue.tolist()==[60,40]\nassert r.aov.tolist()==[30.,20.]\nassert r.index.tolist()==[0,1]",
        "expectedSQL": "",
        "hint": "Use named aggregation and divide aggregated values.",
        "explanation": "AOV comes from revenue and orders within each city."
      },
      {
        "id": "c13-l3",
        "title": "Pivot a complete revenue matrix",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement revenue_matrix(sales) for city, month, amount without missing values. Return a DataFrame whose named index is city and named columns axis is month. Sum amounts for each cell and fill absent combinations with zero. Sort both axes ascending.</p>",
        "starter": "import pandas as pd\n\ndef revenue_matrix(sales):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef revenue_matrix(sales):\n    return sales.pivot_table(index=\"city\",columns=\"month\",values=\"amount\",aggfunc=\"sum\",fill_value=0).sort_index().sort_index(axis=1)",
        "setup": "import pandas as pd",
        "tests": "s=pd.DataFrame({\"city\":[\"B\",\"A\",\"A\",\"A\"],\"month\":[\"2026-02\",\"2026-01\",\"2026-01\",\"2026-02\"],\"amount\":[40,10,20,5]})\nr=revenue_matrix(s)\nassert r.index.tolist()==[\"A\",\"B\"]\nassert r.columns.tolist()==[\"2026-01\",\"2026-02\"]\nassert r.index.name==\"city\" and r.columns.name==\"month\"\nassert r.loc[\"A\",\"2026-01\"]==30\nassert r.loc[\"B\",\"2026-01\"]==0\nassert r.to_numpy().sum()==s.amount.sum()",
        "expectedSQL": "",
        "hint": "Use pivot_table with sum and fill_value=0. Sort each axis.",
        "explanation": "Repeated city-month rows combine, and the matrix total reconciles to source revenue."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A left merge grows 200 order rows to 204. Customer keys should be unique in the dimension but can repeat in orders. Which validation enforces this?",
          "options": [
            "one_to_one",
            "many_to_one",
            "one_to_many",
            "many_to_many"
          ],
          "answer": 1,
          "explanation": "The left keys may repeat. The right keys must be unique."
        },
        {
          "question": "After a left merge, some segments are missing. How can you separate orphan keys from matched rows with missing attributes?",
          "options": [
            "Compare total order counts only",
            "Use an inner join and compare category names",
            "Check isna after filling missing values",
            "Use the merge indicator before filling segment values"
          ],
          "answer": 3,
          "explanation": "Compare left_only with both rows whose segment is missing."
        },
        {
          "question": "Tokyo January has two orders of 10 and 30. Complete data has no Tokyo February orders, while another city has February sales. What should Tokyo's pivot cells be?",
          "options": [
            "40 and 0",
            "20 and 0",
            "40 and missing",
            "30 and 0"
          ],
          "answer": 0,
          "explanation": "Sum both January rows and fill the observed empty combination with zero."
        },
        {
          "question": "Berlin has two orders and AOV 80. Madrid has six orders and AOV 40. What is combined AOV?",
          "options": [
            "60",
            "45",
            "50",
            "120"
          ],
          "answer": 2,
          "explanation": "Total revenue is 2 × 80 + 6 × 40 = 400 across eight orders."
        },
        {
          "question": "Revenue moves from 10,000 to 9,000. Orders fall from 100 to 75 and AOV rises from 100 to 120. What should the first report say?",
          "options": [
            "AOV fell and explains the decline",
            "Order volume fell 25%, partly offset by 20% higher AOV. Check channel contributions next.",
            "Revenue should have increased 20%",
            "All channels must have lost the same share of orders"
          ],
          "answer": 1,
          "explanation": "Revenue = orders × AOV. The factor is 0.75 × 1.20 = 0.90."
        }
      ],
      "challenge": {
        "id": "c13-exam",
        "title": "Practical exam: segment metrics and join coverage",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement segment_revenue(orders, customers). Orders has order_id, customer_id, amount and one row per order. Customers has unique, nonmissing customer_id and a segment that may be missing. Order customer IDs are present but may be absent from the dimension. Left merge with many-to-one validation. Label orphan or missing segment values 'unknown'. Segment values are never empty strings. Return segment, orders, active_customers, matched_orders, revenue, aov, sorted by segment with reset index. Count all orders, all distinct order-side customer IDs, and orders with a matched customer key even if its segment is missing. Use revenue/orders for aov. Duplicate dimension keys must raise MergeError.</p>",
        "starter": "import pandas as pd\n\ndef segment_revenue(orders, customers):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef segment_revenue(orders, customers):\n    merged = orders.merge(\n        customers, on=\"customer_id\", how=\"left\", validate=\"many_to_one\", indicator=True\n    )\n    merged[\"segment\"] = merged[\"segment\"].astype(\"string\").fillna(\"unknown\")\n    merged[\"matched\"] = merged[\"_merge\"].eq(\"both\")\n    result = merged.groupby(\"segment\", as_index=False).agg(\n        orders=(\"order_id\", \"size\"),\n        active_customers=(\"customer_id\", \"nunique\"),\n        matched_orders=(\"matched\", \"sum\"),\n        revenue=(\"amount\", \"sum\"),\n    )\n    result[\"aov\"] = result[\"revenue\"] / result[\"orders\"]\n    return result.sort_values(\"segment\").reset_index(drop=True)",
        "setup": "import pandas as pd",
        "tests": "orders = pd.DataFrame({\n    \"order_id\": [1, 2, 3, 4, 5, 6],\n    \"customer_id\": [1, 1, 2, 9, 3, 9],\n    \"amount\": [10, 20, 40, 50, 10, 20],\n})\ncustomers = pd.DataFrame({\"customer_id\": [1, 2, 3], \"segment\": [\"pro\", \"basic\", None]})\nbefore_orders, before_customers = orders.copy(deep=True), customers.copy(deep=True)\nresult = segment_revenue(orders, customers)\nassert result.columns.tolist() == [\"segment\", \"orders\", \"active_customers\", \"matched_orders\", \"revenue\", \"aov\"]\nassert result.segment.tolist() == [\"basic\", \"pro\", \"unknown\"]\nassert result.orders.tolist() == [1, 2, 3]\nassert result.active_customers.tolist() == [1, 1, 2]\nassert result.matched_orders.tolist() == [1, 2, 1]\nassert result.revenue.tolist() == [40, 30, 80]\nassert abs(result.aov.iloc[2] - 80/3) < 1e-9\nassert result.revenue.sum() == orders.amount.sum()\npd.testing.assert_frame_equal(orders, before_orders)\npd.testing.assert_frame_equal(customers, before_customers)\ntry:\n    segment_revenue(orders, pd.concat([customers, customers.iloc[[0]]], ignore_index=True))\nexcept pd.errors.MergeError:\n    pass\nelse:\n    raise AssertionError(\"A duplicate dimension key must be rejected\")",
        "expectedSQL": "",
        "hint": "Keep the merge indicator. Count rows, distinct keys, and matched rows separately before calculating AOV.",
        "explanation": "The unknown group preserves source revenue while still distinguishing matched customers from orphan keys in the coverage count."
      }
    },
    "resources": [
      {
        "title": "pandas: merge and join",
        "url": "https://pandas.pydata.org/docs/user_guide/merging.html"
      },
      {
        "title": "pandas: groupby",
        "url": "https://pandas.pydata.org/docs/user_guide/groupby.html"
      },
      {
        "title": "pandas: reshaping",
        "url": "https://pandas.pydata.org/docs/user_guide/reshaping.html"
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
          2
        ]
      ],
      "questions": [
        [
          1
        ],
        [
          1
        ],
        [
          2
        ],
        [
          2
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
    "id": "c14",
    "order": 14,
    "title": "Visualization and analytical communication",
    "track": "Python",
    "level": "Menengah",

    "summary": "Prepare chart data that preserves denominators, missing periods, and comparison limits.",
    "objectives": [
      "Choose a chart based on the decision and label scale, units, and sample sizes.",
      "Produce reproducible aggregates and show coverage gaps.",
      "Compare rates on common support and explain percentage-point changes."
    ],
    "lessons": [
      {
        "title": "Choose the chart and prepare its rows",
        "body": "<p>Use bars for categorical magnitudes, lines for ordered time, histograms for distributions, and scatterplots for pairs of numeric variables. Compare rates across cities with a dot plot, denominators, and intervals when sampling assumptions support them. A bar's length should start from zero when it represents magnitude.</p><pre><code>import pandas as pd\n\nsales = pd.DataFrame({\n    \"city\": [\"Oslo\", \"Seoul\", \"Oslo\", \"Lima\"], \"amount\": [10, 30, 20, 40]\n})\ntotals = sales.groupby(\"city\", as_index=False)[\"amount\"].sum()\nordered = totals.sort_values([\"amount\", \"city\"], ascending=[False, True])\nplot_rows = list(ordered.itertuples(index=False, name=None))\n\n# Optional rendering in a Python notebook\nimport matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.bar(ordered[\"city\"], ordered[\"amount\"])\nax.set(ylabel=\"Revenue (JPY)\", title=\"Revenue by city\")</code></pre><p>If Oslo has 10 and 20, Seoul has 30, and Lima has 40, plot_rows is [(Lima, 40), (Oslo, 30), (Seoul, 30)]. Sort the totals descending and the names ascending to make ties stable. For rates of 6/20 and 4,000/20,000, show 30% and 20% alongside both denominators. A count chart answers a different question. In a scatterplot, inspect grouped patterns when a pooled relationship may reflect regional composition. Report an observed association and identify what data or design would test its cause.</p>"
      },
      {
        "title": "Build a calendar and distinguish zero from a gap",
        "body": "<p>A complete feed may report no orders on a given day. A partial feed cannot establish the day's total. Use a reporting calendar so the x-axis includes both dates, and retain a separate coverage flag.</p><pre><code>import pandas as pd\n\norders = pd.DataFrame({\n    \"date\": [\"2026-06-01\", \"2026-06-01\", \"2026-06-02\"], \"amount\": [15, 5, 80]\n})\ncomplete_days = [\"2026-06-01\", \"2026-06-03\"]\ndates = pd.date_range(\"2026-06-01\", \"2026-06-04\").strftime(\"%Y-%m-%d\")\ndaily = pd.DataFrame({\"date\": dates})\ntotals = orders.groupby(\"date\")[\"amount\"].sum()\ndaily[\"observed\"] = daily[\"date\"].isin(complete_days)\ndaily[\"revenue\"] = daily[\"date\"].map(totals).fillna(0).where(daily[\"observed\"])\ndaily = daily[[\"date\", \"revenue\", \"observed\"]]</code></pre><p>Suppose June 1 has two orders worth 15 and 5, June 2 has a partial order worth 80, June 3 is complete with no orders, and June 4 has no feed. Revenue is [20, missing, 0, missing]. Coverage is [True, False, True, False]. strftime makes an ISO key that matches the source dates. Line charts render missing values as gaps and keep the observed zero at its real date.</p>"
      },
      {
        "title": "Compare rates only when both periods support the comparison",
        "body": "<p>Group raw counts at channel and period grain, then divide total conversions by total visitors. A rate change of 5% to 4% is −1 percentage point or −20% relative. If traffic doubles from 1,000 to 2,000, conversion count still increases from 50 to 80. Report the unit and denominator.</p><pre><code>import pandas as pd\n\nevents = pd.DataFrame({\n    \"channel\": [\"A\", \"A\", \"A\", \"B\", \"C\", \"C\"],\n    \"period\": [\"before\", \"before\", \"after\", \"after\", \"before\", \"after\"],\n    \"visitors\": [10, 90, 80, 60, 20, 70],\n    \"conversions\": [3, 9, 12, 9, 2, 14],\n})\nsummary = events.groupby([\"channel\", \"period\"], as_index=False).agg(\n    visitors=(\"visitors\", \"sum\"), conversions=(\"conversions\", \"sum\")\n)\nperiods = [\"before\", \"after\"]\nv = summary.pivot(index=\"channel\", columns=\"period\", values=\"visitors\").reindex(columns=periods)\nc = summary.pivot(index=\"channel\", columns=\"period\", values=\"conversions\").reindex(columns=periods)\nrates = c.div(v.where(v &gt; 0))\neligible = v.ge(50).fillna(False).all(axis=1)\ndelta_pp = ((rates[\"after\"] - rates[\"before\"]) * 100).where(eligible)\n\ncomparison = pd.DataFrame({\n    \"before_rate\": rates[\"before\"], \"after_rate\": rates[\"after\"],\n    \"change_pp\": delta_pp, \"comparable\": eligible,\n}).sort_index().reset_index()\n\nsingle = summary.loc[summary[\"period\"].eq(\"before\")].copy()\nsingle[\"rate\"] = single[\"conversions\"].div(\n    single[\"visitors\"].where(single[\"visitors\"] &gt; 0)\n).fillna(0)  # only for an explicit zero-display policy</code></pre><p>If A has 12/100 before and 12/80 after, its comparison is +3 percentage points at a threshold of 50. B has only 9/60 after, so it stays in the chart table with its after rate and a missing change. C has 2/20 before and 14/70 after. Its rates are defined, but its change is ineligible. Missing comparison and zero change carry distinct meanings. For an ordinary single-period display, fill a zero-denominator rate with zero only when the report contract explicitly says so.</p>"
      }
    ],
    "labs": [
      {
        "id": "c14-l1",
        "title": "Prepare ordered bar chart rows",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement bar_data(sales) for city and amount with no missing values. Return a list of (city, total_amount) tuples. Aggregate by city, order total_amount descending, and break ties by city ascending.</p>",
        "starter": "import pandas as pd\n\ndef bar_data(sales):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef bar_data(sales):\n    s=sales.groupby(\"city\",as_index=False)[\"amount\"].sum().sort_values([\"amount\",\"city\"],ascending=[False,True])\n    return list(s.itertuples(index=False,name=None))",
        "setup": "import pandas as pd",
        "tests": "s=pd.DataFrame({\"city\":[\"C\",\"A\",\"B\",\"A\"],\"amount\":[30,10,30,20]})\nassert bar_data(s)==[(\"A\",30),(\"B\",30),(\"C\",30)]\ns2=pd.DataFrame({\"city\":[\"X\",\"Y\",\"X\"],\"amount\":[10,100,20]})\nassert bar_data(s2)==[(\"Y\",100),(\"X\",30)]",
        "expectedSQL": "",
        "hint": "Use a two-column sort with ascending=[False, True], then extract row tuples.",
        "explanation": "Aggregation and deterministic ties make the chart data reproducible."
      },
      {
        "id": "c14-l2",
        "title": "Build a conversion chart table",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement conversion_table(df) for channel, visitors, conversions with multiple rows per channel. Sum counts per channel and return channel, visitors, conversions, rate. Divide the counts and return 0 for a zero visitor total. Sort channel and reset index. The grader checks prepared chart data.</p>",
        "starter": "import pandas as pd\n\ndef conversion_table(df):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef conversion_table(df):\n    r=df.groupby(\"channel\",as_index=False).agg(visitors=(\"visitors\",\"sum\"),conversions=(\"conversions\",\"sum\"))\n    r[\"rate\"]=r[\"conversions\"].div(r[\"visitors\"].replace(0,float(\"nan\"))).fillna(0)\n    return r.sort_values(\"channel\").reset_index(drop=True)",
        "setup": "import pandas as pd",
        "tests": "d=pd.DataFrame({\"channel\":[\"B\",\"A\",\"A\",\"C\"],\"visitors\":[100,10,90,0],\"conversions\":[20,5,9,0]})\nr=conversion_table(d)\nassert r.columns.tolist()==[\"channel\",\"visitors\",\"conversions\",\"rate\"]\nassert r.channel.tolist()==[\"A\",\"B\",\"C\"]\nassert r.visitors.tolist()==[100,100,0]\nassert r.conversions.tolist()==[14,20,0]\nassert abs(r.rate.iloc[0]-.14)<1e-9 and r.rate.iloc[2]==0",
        "expectedSQL": "",
        "hint": "Sum numerator and denominator before dividing. Apply the explicit zero-display policy afterward.",
        "explanation": "Three conversions from five visitors and seven from ninety-five produce 10%, not an equally weighted average of the two row rates."
      },
      {
        "id": "c14-l3",
        "title": "Prepare a time series with true gaps",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement daily_chart(orders, start, end, complete_days). Orders has ISO date strings and numeric amount. Return one row for every date from start through end, inclusive. Sum amounts on complete days and use zero when a complete day has no orders. Use missing revenue on incomplete days, even if partial orders exist. Return date, revenue, observed, with ISO date strings and a Boolean observed flag. Sort by date and reset index.</p>",
        "starter": "import pandas as pd\n\ndef daily_chart(orders, start, end, complete_days):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef daily_chart(orders, start, end, complete_days):\n    dates = pd.date_range(start, end).strftime(\"%Y-%m-%d\")\n    daily_totals = orders.groupby(\"date\")[\"amount\"].sum()\n    result = pd.DataFrame({\"date\": dates})\n    result[\"observed\"] = result[\"date\"].isin(complete_days)\n    result[\"revenue\"] = result[\"date\"].map(daily_totals).fillna(0).where(result[\"observed\"])\n    return result[[\"date\", \"revenue\", \"observed\"]]",
        "setup": "import pandas as pd",
        "tests": "orders = pd.DataFrame({\n    \"date\": [\"2026-05-02\", \"2026-05-01\", \"2026-05-01\", \"2026-05-05\"],\n    \"amount\": [99, 10, 20, 50],\n})\nresult = daily_chart(orders, \"2026-05-01\", \"2026-05-04\", [\"2026-05-01\", \"2026-05-03\"])\nassert result.columns.tolist() == [\"date\", \"revenue\", \"observed\"]\nassert result.date.tolist() == [\"2026-05-01\", \"2026-05-02\", \"2026-05-03\", \"2026-05-04\"]\nassert result.observed.tolist() == [True, False, True, False]\nassert result.revenue.iloc[0] == 30 and result.revenue.iloc[2] == 0\nassert pd.isna(result.revenue.iloc[1]) and pd.isna(result.revenue.iloc[3])\nassert result.index.tolist() == [0, 1, 2, 3]",
        "expectedSQL": "",
        "hint": "Map grouped totals onto a full date range, fill absent totals with zero, then mask incomplete dates.",
        "explanation": "A complete no-order day is a measured zero. An incomplete day remains a gap."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Eight cities have conversion denominators from 20 to 20,000. Which chart best supports comparing the rates for an audit?",
          "options": [
            "Dot plot of rates with denominators and suitable intervals",
            "Pie chart of conversion counts",
            "Line chart of rates with cities in alphabetical order",
            "Bar chart of conversions without visitor counts"
          ],
          "answer": 0,
          "explanation": "Compare rates and show how much data supports each estimate."
        },
        {
          "question": "Bars for revenue 95 and 100 start at 90, making their visible heights 5 and 10. How should you show absolute magnitudes?",
          "options": [
            "Keep 90 and add a percent label",
            "Switch to unlabeled log scaling",
            "Start the bars at zero and label 95 and 100",
            "Normalize each city by its own value"
          ],
          "answer": 2,
          "explanation": "A zero baseline makes bar lengths proportional to revenue."
        },
        {
          "question": "Traffic doubles from 1,000 to 2,000 while conversion goes from 5% to 4%. What changed?",
          "options": [
            "Rate fell 20 percentage points and conversions rose 30",
            "Rate fell 1% relatively and conversions fell to 40",
            "Rate fell 1 percentage point and conversions stayed at 50",
            "Rate fell 1 percentage point and conversions rose from 50 to 80"
          ],
          "answer": 3,
          "explanation": "Multiplying each rate by its own denominator gives the counts."
        },
        {
          "question": "The feed is incomplete on Tuesday and Wednesday. Thursday is complete with zero orders. What should the line chart show?",
          "options": [
            "Zero on all three days",
            "Gaps on Tuesday and Wednesday, zero on Thursday",
            "Interpolated values until Thursday",
            "Remove all three days and compress time"
          ],
          "answer": 1,
          "explanation": "A gap represents missing coverage. Thursday has an observed zero."
        },
        {
          "question": "The pooled scatterplot shows a positive price-volume association, but it reverses within each region. What should you do?",
          "options": [
            "Show both pooled and regional patterns and investigate composition",
            "Report the pooled slope alone",
            "Treat the regional slopes as causal",
            "Drop the region with the smallest slope"
          ],
          "answer": 0,
          "explanation": "Region can explain a change in the pooled pattern and merits further investigation."
        }
      ],
      "challenge": {
        "id": "c14-exam",
        "title": "Practical exam: compare eligible conversion rates",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement conversion_comparison(events, min_visitors). Events has channel, period, visitors, conversions, and period is before or after. Aggregate counts per channel and period. Keep every channel present in either period. Report rates as proportions and leave a rate missing without a positive denominator. comparable is True only when both periods have at least min_visitors, a positive integer. Report change_pp only for comparable channels. Return channel, before_rate, after_rate, change_pp, comparable, ordered by channel with reset index.</p>",
        "starter": "import pandas as pd\n\ndef conversion_comparison(events, min_visitors):\n    # TODO\n    pass",
        "solution": "import pandas as pd\n\ndef conversion_comparison(events, min_visitors):\n    totals = events.groupby([\"channel\", \"period\"], as_index=False).agg(\n        visitors=(\"visitors\", \"sum\"),\n        conversions=(\"conversions\", \"sum\"),\n    )\n    visitors = totals.pivot(index=\"channel\", columns=\"period\", values=\"visitors\")\n    conversions = totals.pivot(index=\"channel\", columns=\"period\", values=\"conversions\")\n    visitors = visitors.reindex(columns=[\"before\", \"after\"])\n    conversions = conversions.reindex(columns=[\"before\", \"after\"])\n    rates = conversions.div(visitors.where(visitors > 0))\n    comparable = visitors.ge(min_visitors).fillna(False).all(axis=1)\n    result = pd.DataFrame({\n        \"before_rate\": rates[\"before\"],\n        \"after_rate\": rates[\"after\"],\n        \"change_pp\": ((rates[\"after\"] - rates[\"before\"]) * 100).where(comparable),\n        \"comparable\": comparable,\n    })\n    return result.sort_index().reset_index()",
        "setup": "import pandas as pd",
        "tests": "events = pd.DataFrame({\n    \"channel\": [\"A\", \"A\", \"A\", \"B\", \"C\", \"C\", \"D\", \"D\"],\n    \"period\": [\"before\", \"before\", \"after\", \"after\", \"before\", \"after\", \"before\", \"after\"],\n    \"visitors\": [5, 95, 50, 80, 9, 50, 0, 90],\n    \"conversions\": [3, 7, 8, 8, 1, 10, 0, 9],\n})\nresult = conversion_comparison(events, 50)\nassert result.columns.tolist() == [\"channel\", \"before_rate\", \"after_rate\", \"change_pp\", \"comparable\"]\nassert result.channel.tolist() == [\"A\", \"B\", \"C\", \"D\"]\nassert result.comparable.tolist() == [True, False, False, False]\nassert abs(result.before_rate.iloc[0] - .10) < 1e-9\nassert abs(result.after_rate.iloc[0] - .16) < 1e-9\nassert abs(result.change_pp.iloc[0] - 6) < 1e-9\nassert result.change_pp.iloc[1:].isna().all()\nassert pd.isna(result.before_rate.iloc[1]) and pd.isna(result.before_rate.iloc[3])\nassert abs(result.before_rate.iloc[2] - 1/9) < 1e-9\nassert conversion_comparison(events[events.period == \"after\"], 50).before_rate.isna().all()\nnullable = events.astype({\"visitors\": \"Int64\", \"conversions\": \"Int64\"})\nassert conversion_comparison(nullable, 50).comparable.tolist() == [True, False, False, False]",
        "expectedSQL": "",
        "hint": "After aggregating, pivot the counts and ensure both period columns exist. Check rate denominators and comparison eligibility separately.",
        "explanation": "A channel may have a valid rate but too little traffic for a comparison. Missing periods remain visible in the output."
      }
    },
    "resources": [
      {
        "title": "Matplotlib: quick start",
        "url": "https://matplotlib.org/stable/users/explain/quick_start.html"
      },
      {
        "title": "Matplotlib: plot types",
        "url": "https://matplotlib.org/stable/plot_types/index.html"
      },
      {
        "title": "Matplotlib: choosing colormaps",
        "url": "https://matplotlib.org/stable/users/explain/colors/colormaps.html"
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
          2
        ]
      ],
      "questions": [
        [
          1
        ],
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
          1
        ]
      ],
      "exam": [
        1,
        3
      ]
    }
  },
  {
    "id": "c15",
    "order": 15,
    "title": "Descriptive statistics, probability, and sampling",
    "track": "Statistik",
    "level": "Menengah",

    "summary": "Summarize variation, choose the correct denominator, and separate rate changes from shifts in traffic mix.",
    "objectives": [
      "Report location and spread while retaining visibility into extremes.",
      "Calculate conditional rates and compare classification thresholds with explicit costs.",
      "Assess coverage bias and standardize rates to a fixed mix."
    ],
    "lessons": [
      {
        "title": "Choose statistics that answer the operational question",
        "body": "<p>Use the median for a typical observation in skewed data and the mean for reconciling totals. Use a spread or tail measure to keep rare slow cases visible. Sample standard deviation in this chapter uses ddof=1, so the variance denominator is n−1.</p><pre><code>import numpy as np\n\nx = np.asarray([2, 3, 3, 4, 40], dtype=float)\nreport = {\n    \"n\": len(x),\n    \"mean\": float(x.mean()),\n    \"median\": float(np.median(x)),\n    \"sample_std\": float(x.std(ddof=1)),\n}\nprint(report[\"n\"], report[\"mean\"], report[\"median\"], x.max())\n# 5 10.4 3.0 40.0\nprint(np.asarray([2., 4., 6.]).std(ddof=1))  # 2.0</code></pre><p>For [2, 4, 6], squared deviations sum to 8, sample variance is 8/2 = 4, and standard deviation is 2. A repeated constant yields zero spread. Include the unit and sample count in the report. If the operational question is a service limit, also calculate the fraction exceeding the limit.</p>"
      },
      {
        "title": "Use conditional denominators and decision costs",
        "body": "<p>A funnel rate divides by the relevant population. If 1,000 visited, 200 opened checkout, and 40 paid, checkout rate is 20%, payment given checkout is 20%, and overall payment rate is 4%. In classification, precision conditions on predicted positives while recall conditions on actual positives.</p><pre><code>visitors, checkouts, paid = 1000, 200, 40\nfunnel = {\n    \"checkout_rate\": checkouts / visitors,\n    \"paid_given_checkout\": paid / checkouts,\n    \"paid_rate\": paid / visitors,\n}\nprint(funnel)  # 0.2, 0.2, 0.04 in key order\n\ndef evaluate_cutoff(labels, scores, cutoff, fp_cost, fn_cost):\n    tp = fp = fn = 0\n    for actual, score in zip(labels, scores):\n        predicted = score &gt;= cutoff\n        tp += int(predicted and actual == 1)\n        fp += int(predicted and actual == 0)\n        fn += int(not predicted and actual == 1)\n    return {\n        \"threshold\": cutoff,\n        \"cost\": fp * fp_cost + fn * fn_cost,\n        \"precision\": tp / (tp + fp) if tp + fp else 0,\n        \"recall\": tp / (tp + fn) if tp + fn else 0,\n    }\n\ncandidates = [evaluate_cutoff([1, 0, 1], [.9, .7, .6], t, 2, 5) for t in [.9, .7, .6]]\nwinner = min(candidates, key=lambda row: (row[\"cost\"], -row[\"threshold\"]))\nprint(winner)  # threshold 0.6, cost 2, precision 2/3, recall 1</code></pre><p>At cutoff 0.9, the score exactly on the boundary is positive. One false negative costs 5. At cutoff 0.6, one false positive costs 2. The negative threshold as secondary sort key prefers the larger threshold if costs tie. A cutoff with no predicted positives uses precision zero under this exercise's convention. For rare fraud with 80 true positives and 198 false positives, precision is 80/278, about 28.8%. Validate threshold choice on other representative data before operational use.</p>"
      },
      {
        "title": "Hold mix fixed to diagnose an aggregate shift",
        "body": "<p>Larger samples reduce random variation but cannot add people excluded by the sampling frame. For a survey of all visitors, recruit visitors who did not reach checkout. A random subset or bootstrap of checkout responses preserves that coverage problem. For traffic-mix comparisons, use aligned segments and explicit weights.</p><pre><code>before_success, before_total = [40, 2], [80, 20]\nafter_success, after_total = [12, 12], [20, 80]\nbefore_rate = sum(before_success) / sum(before_total)\nafter_rate = sum(after_success) / sum(after_total)\nafter_at_before_mix = sum(\n    (success / total) * (prior_count / sum(before_total))\n    for success, total, prior_count in zip(after_success, after_total, before_total)\n)\nprint(before_rate, after_rate, after_at_before_mix)  # 0.42, 0.24, 0.51</code></pre><p>Each segment's rate increased, from 50% to 60% and from 10% to 15%. The share of the higher-rate segment fell from 80% to 20%, so actual aggregate performance fell. Holding initial weights gives 51% after. If segment mix is unchanged, the fixed-mix and actual after rates coincide. Align segment order before zip and require positive per-segment totals.</p>"
      }
    ],
    "labs": [
      {
        "id": "c15-l1",
        "title": "Summarize a distribution",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement describe_values(values) for at least two finite numbers. Return a dict with n, mean, median, sample_std, using ddof=1. Do not round.</p>",
        "starter": "import numpy as np\n\ndef describe_values(values):\n    # TODO\n    pass",
        "solution": "import numpy as np\n\ndef describe_values(values):\n    x=np.asarray(values,dtype=float)\n    return {\"n\":len(x),\"mean\":float(x.mean()),\"median\":float(np.median(x)),\"sample_std\":float(x.std(ddof=1))}",
        "setup": "import numpy as np",
        "tests": "r=describe_values([1,2,3,4,100])\nassert r[\"n\"]==5 and abs(r[\"mean\"]-22)<1e-9 and r[\"median\"]==3\nassert abs(r[\"sample_std\"]-np.std([1,2,3,4,100],ddof=1))<1e-9\ns=describe_values([5,5])\nassert s[\"sample_std\"]==0",
        "expectedSQL": "",
        "hint": "Convert to a NumPy array and calculate sample standard deviation explicitly.",
        "explanation": "The median and mean capture different aspects of skew, and sample standard deviation uses n−1."
      },
      {
        "id": "c15-l2",
        "title": "Calculate conditional funnel probabilities",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement funnel_probabilities(visitors, checkouts, paid) with 0 &lt; paid &lt;= checkouts &lt;= visitors. Every buyer reached checkout. Return checkout_rate, paid_given_checkout, paid_rate as proportions.</p>",
        "starter": "def funnel_probabilities(visitors, checkouts, paid):\n    # TODO\n    pass",
        "solution": "def funnel_probabilities(visitors, checkouts, paid):\n    return {\"checkout_rate\":checkouts/visitors,\"paid_given_checkout\":paid/checkouts,\"paid_rate\":paid/visitors}",
        "setup": "",
        "tests": "r=funnel_probabilities(1000,200,40)\nassert abs(r[\"checkout_rate\"]-.2)<1e-9\nassert abs(r[\"paid_given_checkout\"]-.2)<1e-9\nassert abs(r[\"paid_rate\"]-.04)<1e-9\ns=funnel_probabilities(100,50,25)\nassert abs(s[\"checkout_rate\"]*s[\"paid_given_checkout\"]-s[\"paid_rate\"])<1e-9",
        "expectedSQL": "",
        "hint": "Use visitors for the overall rates and checkouts for the conditional payment rate.",
        "explanation": "Checkout rate multiplied by payment given checkout gives the overall payment rate."
      },
      {
        "id": "c15-l3",
        "title": "Hold the traffic mix fixed",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement mix_adjusted(before_success, before_total, after_success, after_total). Lists use the same segment order and all segment totals are positive. Return before_rate, after_rate, after_at_before_mix. Compute actual rates from sums. For the fixed-mix after rate, weight each after segment rate by its share of before traffic.</p>",
        "starter": "def mix_adjusted(before_success, before_total, after_success, after_total):\n    # TODO\n    pass",
        "solution": "def mix_adjusted(before_success, before_total, after_success, after_total):\n    before_count = sum(before_total)\n    standardized = sum(\n        (success / total) * (weight / before_count)\n        for success, total, weight in zip(after_success, after_total, before_total)\n    )\n    return {\n        \"before_rate\": sum(before_success) / before_count,\n        \"after_rate\": sum(after_success) / sum(after_total),\n        \"after_at_before_mix\": standardized,\n    }",
        "setup": "",
        "tests": "result = mix_adjusted([40, 2], [80, 20], [12, 12], [20, 80])\nassert set(result) == {\"before_rate\", \"after_rate\", \"after_at_before_mix\"}\nassert abs(result[\"before_rate\"] - .42) < 1e-9\nassert abs(result[\"after_rate\"] - .24) < 1e-9\nassert abs(result[\"after_at_before_mix\"] - .51) < 1e-9\nsame_mix = mix_adjusted([4, 7], [10, 20], [8, 14], [20, 40])\nassert abs(same_mix[\"after_rate\"] - same_mix[\"after_at_before_mix\"]) < 1e-9",
        "expectedSQL": "",
        "hint": "Zip each after segment with the corresponding before total. Normalize the before counts to weights.",
        "explanation": "The fixed-mix result isolates a descriptive within-segment rate change at the initial mix."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Service times are [3, 4, 4, 5, 34] minutes. Which summary captures typical time and keeps slow incidents visible?",
          "options": [
            "Mean 10 alone",
            "Median 4 after discarding 34",
            "Median 4, maximum 34, and n=5",
            "Total 50 and n=5 only"
          ],
          "answer": 2,
          "explanation": "The median represents a typical case and the maximum exposes the slow incident."
        },
        {
          "question": "For sample [2,4,6], squared deviations sum to 8. What is sample variance with ddof=1?",
          "options": [
            "8/3",
            "8",
            "2",
            "4"
          ],
          "answer": 3,
          "explanation": "Divide 8 by n−1 = 2. Two is the standard deviation."
        },
        {
          "question": "A fraud tool flags 80 fraudulent transactions and 198 legitimate transactions. What share of flagged transactions is fraud?",
          "options": [
            "80%",
            "About 28.8%",
            "1%",
            "About 97.2%"
          ],
          "answer": 1,
          "explanation": "The denominator is all 278 flagged transactions."
        },
        {
          "question": "25,000 survey responses come from checkout users only. How should you estimate satisfaction for all visitors?",
          "options": [
            "Recruit a sample that covers non-checkout visitors and use weights consistent with the design",
            "Use a narrower interval",
            "Randomly keep 5,000 existing responses",
            "Bootstrap the existing responses until all visitors are represented"
          ],
          "answer": 0,
          "explanation": "The sampling frame must cover the target population."
        },
        {
          "question": "Channel H rises from 40% to 50%, and L from 10% to 20%. H's traffic share drops from 70% to 30%. What are the actual aggregate rates?",
          "options": [
            "25% to 35%",
            "31% to 41%",
            "19% to 29%",
            "31% to 29%"
          ],
          "answer": 3,
          "explanation": "The actual rate uses each period's own mix: 0.7 × 40% + 0.3 × 10% = 31%, then 0.3 × 50% + 0.7 × 20% = 29%."
        }
      ],
      "challenge": {
        "id": "c15-exam",
        "title": "Practical exam: select a cutoff by error cost",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement choose_threshold(labels, scores, thresholds, fp_cost, fn_cost). Lists are nonempty with finite values. Labels are 0 or 1 and pair with scores. A score at or above a cutoff is positive. Minimize FP × fp_cost + FN × fn_cost across candidates. For a cost tie choose the largest cutoff. Costs are nonnegative. Return threshold, cost, precision, recall in a dict. Use zero for a zero precision or recall denominator. Leave inputs unchanged.</p>",
        "starter": "def choose_threshold(labels, scores, thresholds, fp_cost, fn_cost):\n    # TODO\n    pass",
        "solution": "def choose_threshold(labels, scores, thresholds, fp_cost, fn_cost):\n    best = None\n    for threshold in thresholds:\n        true_positive = false_positive = false_negative = 0\n        for label, score in zip(labels, scores):\n            predicted = score >= threshold\n            true_positive += int(predicted and label == 1)\n            false_positive += int(predicted and label == 0)\n            false_negative += int(not predicted and label == 1)\n        cost = false_positive * fp_cost + false_negative * fn_cost\n        precision_denominator = true_positive + false_positive\n        recall_denominator = true_positive + false_negative\n        candidate = {\n            \"threshold\": threshold,\n            \"cost\": cost,\n            \"precision\": true_positive / precision_denominator if precision_denominator else 0,\n            \"recall\": true_positive / recall_denominator if recall_denominator else 0,\n        }\n        if best is None or (cost, -threshold) < (best[\"cost\"], -best[\"threshold\"]):\n            best = candidate\n    return best",
        "setup": "",
        "tests": "result = choose_threshold([1, 0, 1, 0], [.9, .8, .5, .1], [.9, .8, .5], 1, 4)\nassert result[\"threshold\"] == .5 and result[\"cost\"] == 1\nassert abs(result[\"precision\"] - 2/3) < 1e-9 and result[\"recall\"] == 1\ncostly_review = choose_threshold([1, 0, 1, 0], [.9, .8, .5, .1], [.5, .8, .9], 5, 1)\nassert costly_review == {\"threshold\": .9, \"cost\": 1, \"precision\": 1, \"recall\": .5}\ntie = choose_threshold([0, 0], [.3, .2], [.4, .7], 1, 10)\nassert tie == {\"threshold\": .7, \"cost\": 0, \"precision\": 0, \"recall\": 0}",
        "expectedSQL": "",
        "hint": "Calculate TP, FP, and FN for each threshold. Compare candidates by (cost, -threshold).",
        "explanation": "A larger false-negative cost can favor more positive predictions. A higher false-positive cost can shift the cutoff upward."
      }
    },
    "resources": [
      {
        "title": "Python: statistics module",
        "url": "https://docs.python.org/3/library/statistics.html"
      },
      {
        "title": "NumPy: standard deviation",
        "url": "https://numpy.org/doc/stable/reference/generated/numpy.std.html"
      },
      {
        "title": "NIST: exploratory data analysis",
        "url": "https://www.itl.nist.gov/div898/handbook/eda/eda.htm"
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
          1
        ],
        [
          2
        ],
        [
          3
        ],
        [
          3
        ]
      ],
      "exam": [
        2
      ]
    }
  },
  {
    "id": "c16",
    "order": 16,
    "title": "Inference, confidence intervals, and A/B testing",
    "track": "Statistik",
    "level": "Lanjut",

    "summary": "Quantify uncertainty in a randomized experiment and separate evidence of improvement from a business threshold.",
    "objectives": [
      "Interpret a confidence interval and diagnose sample-size effects.",
      "Calculate a two-proportion z test and a separate interval for the observed lift.",
      "Apply a planned decision rule with practical thresholds and guardrails."
    ],
    "lessons": [
      {
        "title": "Estimate uncertainty around a mean",
        "body": "<p>A point estimate has sampling variability. For independent observations and a suitable large-sample normal approximation, estimate standard error as s/sqrt(n) and form a 95% interval with a 1.96 multiplier. A small sample with unknown population variance may need a t-based method under appropriate assumptions.</p><pre><code>from math import sqrt\n\nmean, sample_std, n = 100, 20, 400\nmargin = 1.96 * sample_std / sqrt(n)\nprint(mean - margin, mean + margin)  # 98.04, 101.96</code></pre><p>At n=1,600 with the same standard deviation, standard error halves and the interval becomes [99.02, 100.98]. The 95% claim refers to repeated use of the interval procedure under its assumptions. A narrow interval cannot fix coverage bias or dependence. A zero sample standard deviation gives a zero margin under this arithmetic contract. Check whether the constant data represents a real measurement before interpreting it.</p>"
      },
      {
        "title": "Separate the test standard error from the interval standard error",
        "body": "<p>For independent randomized groups and adequate expected successes and failures, compare pB − pA. The equality test uses pooled conversion under the null. The approximate interval for the observed difference uses each group's own estimated variance.</p><pre><code>from math import sqrt, erfc\n\na, na, b, nb = 80, 800, 180, 1200\nrate_a, rate_b = a / na, b / nb\npooled = (a + b) / (na + nb)\ntest_se = sqrt(pooled * (1 - pooled) * (1 / na + 1 / nb))\ninterval_se = sqrt(rate_a * (1 - rate_a) / na + rate_b * (1 - rate_b) / nb)\nlift = rate_b - rate_a\nz = lift / test_se\np_value = erfc(abs(z) / sqrt(2))\nci_pp = (100 * (lift - 1.96 * interval_se), 100 * (lift + 1.96 * interval_se))\nprint(z, p_value, ci_pp)  # about 3.26, 0.0011, (2.10, 7.90)</code></pre><p>Pooling adds successes and denominators across groups. It does not average group rates when group sizes differ. The p-value is a tail probability under the null and assumptions. It does not supply the probability that B wins. Swapping groups flips z and reflects the interval but leaves the two-sided p-value unchanged. For rare events or boundary rates, check assumptions and select an appropriate interval method.</p>"
      },
      {
        "title": "Use planned stopping, units, and practical thresholds",
        "body": "<p>Specify the primary metric, outcome unit, horizon, minimum useful lift, and guardrails before looking. If you randomize by user and the target is buying at least once, aggregate one indicator per user. Repeated sessions are dependent. If a fixed-horizon test shows p&lt;.05 on day five of a two-week run, follow the planned horizon unless a safety rule requires a stop. Predefine a primary metric. If several metrics are tested, account for multiple comparisons in the analysis plan.</p><pre><code>def quick_screen(p_value, lift_pp, guardrails_ok, minimum_pp=1.0):\n    if not guardrails_ok:\n        return \"review\"\n    if p_value &lt; .05 and lift_pp &gt;= minimum_pp:\n        return \"candidate\"\n    return \"insufficient\"\n\ndef interval_screen(low_pp, guardrails_ok, minimum_pp):\n    if not guardrails_ok:\n        return \"review\"\n    if low_pp &gt;= minimum_pp:\n        return \"candidate\"\n    if low_pp &gt; 0:\n        return \"positive_below_business\"\n    return \"insufficient\"</code></pre><p>quick_screen(.05, 2, True) returns insufficient because the p-value boundary is strict. With a minimum of 1 pp, interval_screen(.1, True, 1) returns positive_below_business, interval_screen(1, True, 1) returns candidate, and interval_screen(2, False, 1) returns review. These are two stated screening policies. The exam uses the interval policy. Significant lift of +0.4 pp with interval [0.1, 0.7] pp does not clear a 1 pp business threshold. Report the estimate, interval, and guardrail outcome so a reviewer can verify the decision.</p>"
      }
    ],
    "labs": [
      {
        "id": "c16-l1",
        "title": "Calculate a normal-approximation interval for a mean",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Implement mean_ci(mean, sample_std, n) and return (low, high) from mean ± 1.96 * sample_std / sqrt(n). Assume n &gt;= 100, independent observations, and a suitable approximation. Do not round.</p>",
        "starter": "from math import sqrt\n\ndef mean_ci(mean, sample_std, n):\n    # TODO\n    pass",
        "solution": "from math import sqrt\n\ndef mean_ci(mean, sample_std, n):\n    margin=1.96*sample_std/sqrt(n)\n    return (mean-margin,mean+margin)",
        "setup": "",
        "tests": "lo,hi=mean_ci(100,20,400)\nassert abs(lo-98.04)<1e-9 and abs(hi-101.96)<1e-9\nlo2,hi2=mean_ci(100,20,1600)\nassert abs((hi2-lo2)-(hi-lo)/2)<1e-9\nassert mean_ci(5,0,100)==(5,5)",
        "expectedSQL": "",
        "hint": "Calculate standard error, then the margin and both endpoints.",
        "explanation": "At fixed spread, quadrupling n halves the interval width."
      },
      {
        "id": "c16-l2",
        "title": "Calculate the two-proportion z statistic",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Implement two_proportion_z(a, na, b, nb) and return z for B minus A. Use pooled=(a+b)/(na+nb) and SE=sqrt(pooled*(1-pooled)*(1/na+1/nb)). Assume positive denominators, pooled strictly between 0 and 1, and suitable normal approximation.</p>",
        "starter": "from math import sqrt\n\ndef two_proportion_z(a, na, b, nb):\n    # TODO\n    pass",
        "solution": "from math import sqrt\n\ndef two_proportion_z(a, na, b, nb):\n    pooled=(a+b)/(na+nb)\n    se=sqrt(pooled*(1-pooled)*(1/na+1/nb))\n    return (b/nb-a/na)/se",
        "setup": "",
        "tests": "from math import sqrt\nz=two_proportion_z(100,1000,140,1000)\nexpected=(.14-.1)/sqrt(.12*.88*(1/1000+1/1000))\nassert abs(z-expected)<1e-9\nassert abs(two_proportion_z(140,1000,100,1000)+z)<1e-9\nassert two_proportion_z(200,1000,400,2000)==0",
        "expectedSQL": "",
        "hint": "Use total successes over total sample size for the pooled rate.",
        "explanation": "Swapping groups flips the sign, and equal rates give z=0."
      },
      {
        "id": "c16-l3",
        "title": "Screen a result against a practical threshold",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement evaluate_result(p_value, lift_pp, guardrails_ok, min_lift_pp=1.0). Return 'review' when guardrails_ok is False. Otherwise return 'candidate' only when p_value &lt; 0.05 and lift_pp &gt;= min_lift_pp, or 'insufficient' for all other cases.</p>",
        "starter": "def evaluate_result(p_value, lift_pp, guardrails_ok, min_lift_pp=1.0):\n    # TODO\n    pass",
        "solution": "def evaluate_result(p_value, lift_pp, guardrails_ok, min_lift_pp=1.0):\n    if not guardrails_ok:\n        return \"review\"\n    if p_value<0.05 and lift_pp>=min_lift_pp:\n        return \"candidate\"\n    return \"insufficient\"",
        "setup": "",
        "tests": "assert evaluate_result(.01,2,True)==\"candidate\"\nassert evaluate_result(.01,.1,True)==\"insufficient\"\nassert evaluate_result(.2,4,True)==\"insufficient\"\nassert evaluate_result(.01,3,False)==\"review\"\nassert evaluate_result(.05,1,True)==\"insufficient\"\nassert evaluate_result(.04,1,True)==\"candidate\"\nassert evaluate_result(.01,.5,True,min_lift_pp=.4)==\"candidate\"",
        "expectedSQL": "",
        "hint": "Check guardrails first. The p threshold is exclusive and the lift threshold is inclusive.",
        "explanation": "Statistical evidence, useful lift, and guardrails are separate requirements."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A two-sided A/B test gives p=0.03. How should you explain it to a product manager who asks whether B has a 97% chance of winning?",
          "options": [
            "Yes, that is the meaning of a two-sided p-value",
            "Yes, if groups have equal sample sizes",
            "B has a 98.5% chance after dividing p by two",
            "Under the null and assumptions, a statistic this extreme or more has probability 0.03. Check direction and interval for the estimated effect."
          ],
          "answer": 3,
          "explanation": "The probability is conditional on the null, not a posterior probability of an effect."
        },
        {
          "question": "An estimated +2 pp lift has a normal interval [0,4] pp. Both sample sizes quadruple and observed rates stay fixed. What is the approximate new interval?",
          "options": [
            "[0,4] pp",
            "[1,3] pp",
            "[1.5,2.5] pp",
            "[-2,6] pp"
          ],
          "answer": 1,
          "explanation": "Standard error and the margin halve around the same point estimate."
        },
        {
          "question": "A two-week fixed-horizon test has p=0.04 on day five. No safety rule is triggered. What keeps the original inference plan valid?",
          "options": [
            "Stop immediately",
            "Change to a one-sided test on day five",
            "Continue to the planned horizon and report as specified",
            "Continue only until p exceeds .05"
          ],
          "answer": 2,
          "explanation": "Stopping because an interim p-value crosses a fixed-horizon threshold changes the error rate."
        },
        {
          "question": "A valid experiment has +0.6 pp lift, interval [0.2,0.9] pp, and safe guardrails. Minimum useful lift is 1 pp. What does the interval policy imply?",
          "options": [
            "Positive evidence, but insufficient lift for the 1 pp business criterion",
            "Candidate because the interval excludes zero",
            "Candidate because guardrails passed",
            "Extend without a stopping rule until the estimate is 1 pp"
          ],
          "answer": 0,
          "explanation": "The entire interval remains below the specified minimum useful lift."
        },
        {
          "question": "Users are randomized, have 1–50 sessions, and the outcome is whether a user buys at least once. What is the appropriate unit?",
          "options": [
            "Each session as an independent observation",
            "The last purchase session per group",
            "One binary purchase indicator per user",
            "Mean session conversion while retaining the original target definition"
          ],
          "answer": 2,
          "explanation": "A per-user indicator matches the randomized unit and outcome definition."
        }
      ],
      "challenge": {
        "id": "c16-exam",
        "title": "Practical exam: A/B report and minimum useful lift",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Implement ab_report(a, na, b, nb, min_lift_pp, guardrails_ok). Return rate_a, rate_b, lift_pp, z, p_value, ci_low_pp, ci_high_pp, decision in a dict. Rates are proportions. Use the pooled SE for z for B minus A and its two-sided p-value. Use unpooled SE and 1.96 for the normal 95% interval. Report lift and endpoints in percentage points. Assume positive denominators and suitable normal approximation with pooled rate strictly between zero and one. Return 'review' if guardrails fail. Otherwise return 'candidate' if the lower endpoint is at least min_lift_pp, 'positive_below_business' if it is positive but below that threshold, and 'insufficient' otherwise. The minimum is positive. Do not round.</p>",
        "starter": "from math import erfc, sqrt\n\ndef ab_report(a, na, b, nb, min_lift_pp, guardrails_ok):\n    # TODO\n    pass",
        "solution": "from math import erfc, sqrt\n\ndef ab_report(a, na, b, nb, min_lift_pp, guardrails_ok):\n    rate_a, rate_b = a / na, b / nb\n    pooled = (a + b) / (na + nb)\n    test_se = sqrt(pooled * (1 - pooled) * (1 / na + 1 / nb))\n    interval_se = sqrt(rate_a * (1 - rate_a) / na + rate_b * (1 - rate_b) / nb)\n    lift = rate_b - rate_a\n    z = lift / test_se\n    ci_low_pp = 100 * (lift - 1.96 * interval_se)\n    ci_high_pp = 100 * (lift + 1.96 * interval_se)\n    if not guardrails_ok:\n        decision = \"review\"\n    elif ci_low_pp >= min_lift_pp:\n        decision = \"candidate\"\n    elif ci_low_pp > 0:\n        decision = \"positive_below_business\"\n    else:\n        decision = \"insufficient\"\n    return {\n        \"rate_a\": rate_a, \"rate_b\": rate_b, \"lift_pp\": 100 * lift, \"z\": z,\n        \"p_value\": erfc(abs(z) / sqrt(2)), \"ci_low_pp\": ci_low_pp,\n        \"ci_high_pp\": ci_high_pp, \"decision\": decision,\n    }",
        "setup": "",
        "tests": "from math import erfc, sqrt\nreport = ab_report(100, 1000, 140, 1000, 1, True)\nassert set(report) == {\"rate_a\", \"rate_b\", \"lift_pp\", \"z\", \"p_value\", \"ci_low_pp\", \"ci_high_pp\", \"decision\"}\nassert abs(report[\"rate_a\"] - .10) < 1e-12 and abs(report[\"rate_b\"] - .14) < 1e-12\nz_expected = (.14 - .10) / sqrt(.12 * .88 * .002)\nmargin_pp = 196 * sqrt(.10 * .90 / 1000 + .14 * .86 / 1000)\nassert abs(report[\"z\"] - z_expected) < 1e-9\nassert abs(report[\"p_value\"] - erfc(abs(z_expected) / sqrt(2))) < 1e-9\nassert abs(report[\"ci_low_pp\"] - (4 - margin_pp)) < 1e-9\nassert abs(report[\"ci_high_pp\"] - (4 + margin_pp)) < 1e-9\nassert report[\"decision\"] == \"candidate\"\nassert ab_report(100, 1000, 140, 1000, 2, True)[\"decision\"] == \"positive_below_business\"\nassert ab_report(100, 1000, 140, 1000, 1, False)[\"decision\"] == \"review\"\nswapped = ab_report(140, 1000, 100, 1000, 1, True)\nassert abs(swapped[\"p_value\"] - report[\"p_value\"]) < 1e-12\nassert abs(swapped[\"ci_high_pp\"] + report[\"ci_low_pp\"]) < 1e-9\nassert swapped[\"decision\"] == \"insufficient\"\nequal = ab_report(200, 1000, 400, 2000, 1, True)\nassert equal[\"z\"] == 0 and equal[\"p_value\"] == 1",
        "expectedSQL": "",
        "hint": "Keep the two standard errors separate. Compare the lower endpoint and threshold in the same units.",
        "explanation": "A +4 pp estimate with a lower endpoint near +1.16 pp clears a 1 pp threshold under this policy. A 2 pp threshold requires more evidence."
      }
    },
    "resources": [
      {
        "title": "NIST: confidence limits for the mean",
        "url": "https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm"
      },
      {
        "title": "NIST: confidence intervals for proportions",
        "url": "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm"
      },
      {
        "title": "Python: math.erfc",
        "url": "https://docs.python.org/3/library/math.html#math.erfc"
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
        ]
      ],
      "exam": [
        1,
        2,
        3
      ]
    }
  }
];
