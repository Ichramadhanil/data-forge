export const chaptersC = [
  {
    "id": "c17",
    "order": 17,
    "title": "R vectors, functions, and missing values",
    "track": "R",
    "level": "Pemula",

    "summary": "Audit transaction amounts and write vectorized R functions that distinguish missing values from zero.",
    "objectives": [
      "Use vector arithmetic and logical indexing.",
      "Write predictable functions for missing and empty inputs.",
      "Classify nonfinite amounts and interpret factor labels."
    ],
    "lessons": [
      {
        "title": "Calculate at transaction grain",
        "body": "<p>Create a vector with <code>c()</code>. Assign it using <code>&lt;-</code>. The first position is 1. Arithmetic combines corresponding positions, so line up records by transaction ID before multiplying columns from different sources.</p><pre><code>unit_cost &lt;- c(7, 9, 12)\nunits &lt;- c(3, 2, 1)\nstopifnot(length(unit_cost) == length(units))\nline_cost &lt;- unit_cost * units\nline_cost     # 21 18 12\nline_cost[1]  # 21\nsum(line_cost) # 51\nsum(c(30, 0, -8)) # 22: retain refunds and recorded zeros</code></pre><p>R can silently recycle a short vector. <code>c(4,8) * c(1,2,3,4)</code> returns 4, 16, 12, 32. That behavior is useful for a repeated rate only when the pairing is intentional. Compare key order as well as lengths.</p>"
      },
      {
        "title": "Logical masks and empty-input contracts",
        "body": "<p>Use <code>is.na()</code> for each element. It detects both NA and NaN. Comparing directly with NA produces an unknown result. A logical index containing NA can return an unknown element, so remove missingness explicitly before applying a numerical condition.</p><pre><code>x &lt;- c(7, NA, -3, 0, 9)\nx[!is.na(x) &amp; x &gt; 7] # 9\n\nmean_observed &lt;- function(values) {\n  usable &lt;- values[!is.na(values)]\n  if (length(usable) == 0) return(NA_real_)\n  mean(usable)\n}\nmean_observed(c(3, NA, 9)) # 6\nmean_observed(numeric(0))  # NA\nmean_observed(c(NA, NA))   # NA</code></pre><p>Use elementwise <code>&amp;</code> and <code>|</code> for two vector conditions, and <code>if</code> for a single condition. An empty sum is zero. An empty mean is undefined. Compare floating-point results with <code>isTRUE(all.equal(actual, expected))</code>.</p>"
      },
      {
        "title": "Named summaries, infinities, and factor labels",
        "body": "<p>Separate finite, missing, and infinite amounts with <code>is.finite()</code>, <code>is.na()</code>, and <code>is.infinite()</code>. Sum only finite amounts when an infinity is a processing error. A finite sum of zero may represent balanced payouts and refunds; a feed with no finite amounts has no usable balance.</p><pre><code>x &lt;- c(7, 8, 4, -2, 0, NA, NaN, Inf)\nfinite &lt;- x[is.finite(x)]\nlarge &lt;- finite[finite &gt; 4]\nc(observed=length(finite), missing=sum(is.na(x)),\n  infinite=sum(is.infinite(x)), large_count=length(large),\n  large_total=sum(large), net=if (length(finite)) sum(finite) else NA_real_)\n# observed=5, missing=2, infinite=1, large_count=2, large_total=15, net=17\n\ntier &lt;- factor(c(\"100\", \"250\", \"100\"))\nas.numeric(tier)               # 1 2 1: internal level codes\nas.numeric(as.character(tier)) # 100 250 100: the labels</code></pre><p>Return a named vector with <code>c(name=value)</code> and preserve the specified name order. A value equal to a strict threshold does not qualify. After converting factor labels to numbers, inspect new NA values because some labels may be nonnumeric.</p><h3>Independent practice</h3><p>Build one payout sample whose finite values sum to zero and one whose values are all missing or infinite. Write checks proving that the summaries distinguish both cases.</p>"
      }
    ],
    "labs": [
      {
        "id": "c17-l1",
        "title": "Revenue per transaction",
        "difficulty": "Dasar",
        "language": "r",
        "prompt": "<p>Multiply the provided <code>harga</code> (price) and <code>jumlah</code> (quantity) vectors. Store the result as <code>pendapatan</code> and its sum as <code>total</code>.</p>",
        "starter": "pendapatan <- NULL\ntotal <- NULL",
        "solution": "pendapatan <- harga * jumlah\ntotal <- sum(pendapatan)",
        "setup": "harga <- c(12, 25, 10)\njumlah <- c(3, 2, 4)",
        "tests": "stopifnot(isTRUE(all.equal(pendapatan, c(36, 50, 40))), isTRUE(all.equal(total, 126)))",
        "hint": "Calculate each line amount before summing.",
        "explanation": "Transaction amounts make the total traceable to its source rows."
      },
      {
        "id": "c17-l2",
        "title": "Mean with explicit missing-value behavior",
        "difficulty": "Menengah",
        "language": "r",
        "prompt": "<p>Define <code>mean_safe(x)</code>. Exclude missing values and return the mean. Return <code>NA_real_</code> if the vector is empty or entirely missing.</p>",
        "starter": "mean_safe <- function(x) {\n  # TODO\n}",
        "solution": "mean_safe <- function(x) {\n  valid <- x[!is.na(x)]\n  if (length(valid) == 0) return(NA_real_)\n  mean(valid)\n}",
        "setup": "",
        "tests": "stopifnot(isTRUE(all.equal(mean_safe(c(10, NA, 20)), 15)), is.na(mean_safe(c(NA_real_, NA_real_))), is.na(mean_safe(numeric(0))), isTRUE(all.equal(mean_safe(c(-3, 3)), 0)))",
        "hint": "Check the remaining length after filtering with is.na().",
        "explanation": "An empty observed sample has no defined mean."
      },
      {
        "id": "c17-l3",
        "title": "Payouts above a threshold",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Write <code>profile_values(x, min_payout=0)</code>. Return a named vector in this order: <code>n_valid</code>, <code>n_missing</code>, <code>n_qualified</code>, <code>qualified_total</code>. Valid values are nonmissing, and the input contains no infinities. Qualified values are strictly greater than min_payout. Return four zeros for an empty vector.</p>",
        "starter": "profile_values <- function(x, min_payout=0) {\n  # TODO\n}",
        "solution": "profile_values <- function(x, min_payout=0) {\n  valid <- x[!is.na(x)]\n  qualified <- valid[valid>min_payout]\n  c(n_valid=length(valid), n_missing=sum(is.na(x)), n_qualified=length(qualified), qualified_total=sum(qualified))\n}",
        "setup": "",
        "tests": "stopifnot(isTRUE(all.equal(profile_values(c(2,NA,-4,5,5,0)),c(n_valid=5,n_missing=1,n_qualified=3,qualified_total=12))), isTRUE(all.equal(profile_values(c(2,NA,-4,5,6),5),c(n_valid=4,n_missing=1,n_qualified=1,qualified_total=6))), isTRUE(all.equal(profile_values(numeric(0)),c(n_valid=0,n_missing=0,n_qualified=0,qualified_total=0))))",
        "hint": "Filter valid values and then apply the threshold.",
        "explanation": "A valid amount need not qualify. Zero remains valid."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "An invoice export contains x = c(25, NA, 0, -5). Zero and refunds are valid. What are the valid count and net revenue?",
          "options": [
            "2 and 20",
            "3 and 20",
            "3 and 25",
            "4 and 20"
          ],
          "answer": 1,
          "explanation": "Only NA is excluded."
        },
        {
          "question": "R evaluates c(10,20) * c(2,3,4,5) as c(20,60,40,100). What can make this result unsafe for billing?",
          "options": [
            "It applies the largest price to the last two orders.",
            "It drops two orders without prices.",
            "It treats the price vector as a matrix.",
            "It silently repeats prices that may belong to different orders."
          ],
          "answer": 3,
          "explanation": "R can recycle without a warning when the longer length is a multiple of the shorter length."
        },
        {
          "question": "Shipping fees are stored as factor labels \"10\" and \"20\". How do you obtain the numeric fee for each row?",
          "options": [
            "Call as.integer(fee).",
            "Use levels(fee) directly.",
            "Use as.numeric(as.character(fee)) and inspect new NA values.",
            "Call as.numeric(fee) and add the smallest level."
          ],
          "answer": 2,
          "explanation": "The character conversion retrieves row labels. Direct numeric conversion retrieves internal level codes."
        },
        {
          "question": "For x = c(8, NA, -2), x[x > 0] returns c(8, NA). Which expression returns only observed positive values?",
          "options": [
            "x[!is.na(x) & x > 0]",
            "x[!is.na(x) | x > 0]",
            "x[x > 0 & x != NA]",
            "x[!anyNA(x) & x > 0]"
          ],
          "answer": 0,
          "explanation": "Combine a per-element nonmissing mask with the positive-value condition."
        },
        {
          "question": "Every sensor reading failed at one location. The dashboard needs the mean and observed count. What should it display?",
          "options": [
            "Mean 0 and count 0",
            "Mean NA and count 0",
            "Mean 0 and count equal to attempts",
            "Mean from another location and count 0"
          ],
          "answer": 1,
          "explanation": "There are no observations with which to compute a mean."
        }
      ],
      "challenge": {
        "id": "c17-exam",
        "title": "Audit nonfinite values in a payout export",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Write <code>net_summary(x)</code>. Return a named vector in order <code>valid</code> (finite count), <code>missing</code> (NA and NaN count), <code>invalid</code> (Inf and -Inf count), and <code>net</code> (sum of finite values, including zeros and refunds). Return <code>NA_real_</code> for net if there are no finite values, including for an empty input.</p>",
        "starter": "net_summary <- function(x) {\n  # TODO\n}",
        "solution": "net_summary <- function(x) {\n  ok <- is.finite(x)\n  c(valid=sum(ok), missing=sum(is.na(x)), invalid=sum(is.infinite(x)),\n    net=if (any(ok)) sum(x[ok]) else NA_real_)\n}",
        "setup": "",
        "tests": "stopifnot(isTRUE(all.equal(net_summary(c(100,-20,NA,NaN,Inf,-Inf,0)), c(valid=3,missing=2,invalid=2,net=80))), isTRUE(all.equal(net_summary(c(NA_real_,Inf)), c(valid=0,missing=1,invalid=1,net=NA_real_))), isTRUE(all.equal(net_summary(numeric(0)), c(valid=0,missing=0,invalid=0,net=NA_real_))), isTRUE(all.equal(net_summary(c(5,-5)), c(valid=2,missing=0,invalid=0,net=0))))",
        "hint": "Use separate finite, missing, and infinite masks.",
        "explanation": "Zero net is an observed amount, whereas an unavailable balance has no finite values."
      }
    },
    "resources": [
      {
        "title": "R Core: An Introduction to R",
        "url": "https://cran.r-project.org/doc/manuals/r-release/R-intro.html"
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
          2,
          3
        ]
      ],
      "questions": [
        [
          1,
          2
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
          2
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
    "id": "c18",
    "order": 18,
    "title": "R data frames, aggregation, and joins",
    "track": "R",
    "level": "Menengah",

    "summary": "Turn raw orders into a reconciled segment report without losing rows or inflating revenue.",
    "objectives": [
      "Filter rows with explicit validity rules.",
      "Aggregate values at a specified grain.",
      "Audit join keys and distinguish unmatched rows from missing attributes."
    ],
    "lessons": [
      {
        "title": "Filter rows while preserving their meaning",
        "body": "<p>A data frame contains aligned columns. Here one row represents one shipment. Subset with <code>frame[rows, columns, drop=FALSE]</code> to retain a data frame, even when selecting one column. Make a TRUE or FALSE condition for every row.</p><pre><code>shipment &lt;- data.frame(id=c(\"a\",\"b\",\"c\",\"d\"),\n  units=c(3,NA,0,2), rate=c(5,8,3,7))\nkeep &lt;- !is.na(shipment$units) &amp; shipment$units &gt; 0\nclean &lt;- shipment[keep, , drop=FALSE]\nclean$charge &lt;- clean$units * clean$rate\nclean$id      # \"a\" \"d\"\nclean$charge  # 15 14</code></pre><p>Filtering preserves input order. A direct comparison of NA with zero gives NA, which can add an unknown row when used for indexing. Use the stated business rule for signed amounts because negative amounts sometimes represent refunds.</p>"
      },
      {
        "title": "Group with explicit coverage and denominators",
        "body": "<p>Aggregation changes grain from a row per transaction to a row per reporting group. Formula-based <code>aggregate()</code> can omit rows with missing grouping values. Assign an explicit unknown category when the business total must include those amounts.</p><pre><code>d &lt;- data.frame(area=c(\"East\",\"West\",\"East\",NA), amount=c(7,12,-2,8))\nd$area[is.na(d$area)] &lt;- \"unknown\"\nd$orders &lt;- 1L\nreport &lt;- aggregate(cbind(orders,amount) ~ area, d, sum)\nreport &lt;- report[order(report$area), , drop=FALSE]\n# East: 2 orders, 5 amount; West: 1, 12; unknown: 1, 8\nstopifnot(sum(report$orders)==nrow(d), sum(report$amount)==sum(d$amount))</code></pre><p>For a single metric use <code>aggregate(amount ~ area, d, sum)</code>. Compute a combined mean from group totals and counts. If two orders total 30 and eight orders total 40, the overall mean is 70/10 = 7, whereas the mean of group means is 10. Preserve output columns for empty inputs, for example <code>data.frame(area=character(), orders=integer(), amount=numeric())</code>.</p>"
      },
      {
        "title": "Audit join cardinality, missing keys, and attributes",
        "body": "<p>A left join keeps left rows via <code>merge(left, right, by=\"key\", all.x=TRUE)</code>. Multiple records for a right key can repeat an order. Reject duplicate keys or resolve them with a documented record-selection rule before joining. Base R can match NA keys to each other, so remove unknown identifiers from the dimension when they cannot identify a real entity.</p><pre><code>payments &lt;- data.frame(payment=1:4, account=c(\"a\",\"b\",\"x\",NA))\naccounts &lt;- data.frame(account=c(\"a\",\"b\",NA), tier=c(\"gold\",NA,\"bad-key\"))\nvalid &lt;- accounts[!is.na(accounts$account), , drop=FALSE]\nif (anyDuplicated(valid$account)) stop(\"duplicate account\")\njoined &lt;- merge(payments,valid,by=\"account\",all.x=TRUE)\nmatched &lt;- joined$account %in% valid$account\nsum(!matched)                    # 2\nsum(matched &amp; is.na(joined$tier)) # 1\njoined$unmatched &lt;- as.integer(!matched)\njoined$tier &lt;- as.character(joined$tier)\njoined$tier[is.na(joined$tier)] &lt;- \"unknown\"</code></pre><p>Track the key match before filling missing attributes. Sum the unmatched flag in the report. Check output keys and amounts as well as row count because an omitted order and a duplicate can cancel each other out in the count.</p><h3>Independent practice</h3><p>Build six orders and a dimension containing a duplicate key, an NA key, and a missing segment. Predict the audit counts, then reconcile revenue after the join. Verify the report schema on empty orders.</p>"
      }
    ],
    "labs": [
      {
        "id": "c18-l1",
        "title": "Filter valid orders",
        "difficulty": "Dasar",
        "language": "r",
        "prompt": "<p>Create <code>clean</code> from <code>orders</code> with nonmissing qty greater than zero. Preserve order and add <code>revenue = qty * price</code>.</p>",
        "starter": "clean <- orders[FALSE, , drop=FALSE]\n# TODO",
        "solution": "ok <- !is.na(orders$qty) & orders$qty > 0\nclean <- orders[ok, , drop=FALSE]\nclean$revenue <- clean$qty * clean$price",
        "setup": "orders <- data.frame(id=1:5, qty=c(2, 0, NA, 3, -1), price=c(10, 8, 4, 7, 9))",
        "tests": "stopifnot(is.data.frame(clean), identical(clean$id, c(1L,4L)), isTRUE(all.equal(clean$revenue,c(20,21))))",
        "hint": "Combine a nonmissing mask with a positive-value mask.",
        "explanation": "The filter keeps unknown quantities out of transaction-level arithmetic."
      },
      {
        "id": "c18-l2",
        "title": "Revenue by city",
        "difficulty": "Menengah",
        "language": "r",
        "prompt": "<p>Build data frame <code>totals</code> with columns city and revenue, summing revenue per city and sorting city ascending. The inputs are valid.</p>",
        "starter": "totals <- NULL",
        "solution": "totals <- aggregate(revenue ~ city, sales, sum)\ntotals <- totals[order(totals$city), , drop=FALSE]",
        "setup": "sales <- data.frame(city=c(\"B\",\"A\",\"B\",\"C\",\"A\"), revenue=c(10,20,5,7,8))",
        "tests": "stopifnot(is.data.frame(totals), identical(as.character(totals$city),c(\"A\",\"B\",\"C\")), isTRUE(all.equal(as.numeric(totals$revenue),c(28,15,7))), sum(totals$revenue)==sum(sales$revenue))",
        "hint": "Use aggregate(), followed by order().",
        "explanation": "The city totals should reconcile to the source amount."
      },
      {
        "id": "c18-l3",
        "title": "Separate unmatched customers from missing segments",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Left join <code>orders</code> to <code>customers</code> by customer_id as <code>joined</code>. Store the number of transactions with no matching key as <code>missing_customers</code>. Store the number with a matching key but NA segment as <code>missing_segments</code>. Customer keys are unique and nonmissing. Output row order is unrestricted.</p>",
        "starter": "joined <- NULL\nmissing_customers <- NULL\nmissing_segments <- NULL",
        "solution": "joined <- merge(orders, customers, by=\"customer_id\", all.x=TRUE)\nmatched <- joined$customer_id %in% customers$customer_id\nmissing_customers <- sum(!matched)\nmissing_segments <- sum(matched & is.na(joined$segment))",
        "setup": "orders <- data.frame(order_id=1:5, customer_id=c(1,2,1,9,NA), revenue=c(10,20,30,40,50))\ncustomers <- data.frame(customer_id=c(1,2), segment=c(\"new\",NA))",
        "tests": "stopifnot(is.data.frame(joined), setequal(joined$order_id,orders$order_id), nrow(joined)==5, sum(joined$revenue)==150, missing_customers==2, missing_segments==1, all(joined$segment[joined$customer_id %in% 1]==\"new\"))",
        "hint": "Use membership to flag key matches independently of segment.",
        "explanation": "A matched customer can have an incomplete attribute."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "The join returns 400 rows for 400 input orders, but only 398 distinct order IDs. What should you do?",
          "options": [
            "Accept the row-count match.",
            "Publish revenue before checking the IDs.",
            "Investigate lost and duplicated orders, then reconcile revenue.",
            "Discard every order whose ID occurs more than once."
          ],
          "answer": 2,
          "explanation": "Missing and duplicated orders can cancel out in the overall count."
        },
        {
          "question": "Some customer IDs have two active dimension records. The output needs one row per order. What should you do before joining?",
          "options": [
            "Apply a documented record-selection rule and verify key uniqueness.",
            "Join first and keep the largest amount for each order.",
            "Disable sorting so duplicates disappear.",
            "Switch to an inner join to guarantee many-to-one cardinality."
          ],
          "answer": 0,
          "explanation": "Neither sorting nor join type enforces uniqueness on the dimension."
        },
        {
          "question": "City A has 10 orders with mean revenue 100. City B has 90 with mean revenue 20. What is the combined mean per transaction?",
          "options": [
            "60",
            "20",
            "28",
            "30"
          ],
          "answer": 2,
          "explanation": "Use (10 × 100 + 90 × 20) / 100."
        },
        {
          "question": "Order 9 matches a customer with segment NA. Order 10 has no customer match. How do you count unmatched orders?",
          "options": [
            "Count both because segment is NA for both.",
            "Check whether the customer key matches separately from segment.",
            "Fill segment with unknown and count the unknown group.",
            "Subtract the joined row count from the source row count."
          ],
          "answer": 1,
          "explanation": "A missing attribute does not imply that a key is unmatched."
        },
        {
          "question": "Revenue falls from 2,000 to 1,750 after aggregate(revenue ~ city). Rows with city NA contain the remaining 250. What preserves the total?",
          "options": [
            "Map missing city to an unknown category before grouping.",
            "Assign the 250 to the largest city.",
            "Increase every city mean proportionally.",
            "Pass na.rm=TRUE to sum without changing city."
          ],
          "answer": 0,
          "explanation": "Formula grouping can omit those rows before summing."
        }
      ],
      "challenge": {
        "id": "c18-exam",
        "title": "Reconcile a report with an incomplete customer dimension",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Write <code>report_orders(orders, customers)</code>. Ignore dimension rows with NA customer_id, and use <code>stop()</code> if a remaining key is duplicated. Keep every order. Set segment to <code>unknown</code> for unmatched orders or missing segments. Return a data frame sorted by segment with columns <code>segment</code>, <code>n_orders</code>, <code>revenue</code>, <code>n_unmatched</code>. An order with NA key is unmatched. Revenue is complete and includes refunds. Return a zero-row data frame with those four columns for empty orders.</p>",
        "starter": "report_orders <- function(orders, customers) {\n  # TODO\n}",
        "solution": "report_orders <- function(orders, customers) {\n  dim <- customers[!is.na(customers$customer_id), , drop=FALSE]\n  if (anyDuplicated(dim$customer_id)) stop(\"duplicate customer key\")\n  if (nrow(orders)==0) return(data.frame(segment=character(), n_orders=integer(), revenue=numeric(), n_unmatched=integer()))\n  joined <- merge(orders, dim, by=\"customer_id\", all.x=TRUE)\n  joined$n_unmatched <- as.integer(!(joined$customer_id %in% dim$customer_id))\n  joined$segment <- as.character(joined$segment)\n  joined$segment[is.na(joined$segment)] <- \"unknown\"\n  joined$n_orders <- 1L\n  report <- aggregate(cbind(n_orders,revenue,n_unmatched) ~ segment, joined, sum)\n  report[order(report$segment), , drop=FALSE]\n}",
        "setup": "",
        "tests": "o <- data.frame(order_id=1:5,customer_id=c(1,2,9,1,NA),revenue=c(20,30,40,-10,5))\nd <- data.frame(customer_id=c(1,2,NA),segment=c(\"A\",NA,\"InvalidKey\"))\nr <- report_orders(o,d)\nstopifnot(is.data.frame(r), identical(names(r),c(\"segment\",\"n_orders\",\"revenue\",\"n_unmatched\")), identical(as.character(r$segment),c(\"A\",\"unknown\")), isTRUE(all.equal(as.numeric(r$n_orders),c(2,3))), isTRUE(all.equal(as.numeric(r$revenue),c(10,75))), isTRUE(all.equal(as.numeric(r$n_unmatched),c(0,2))), sum(r$revenue)==sum(o$revenue), nrow(report_orders(o[FALSE,],d))==0, inherits(try(report_orders(o,rbind(d,d[1,])),silent=TRUE),\"try-error\"))",
        "hint": "Store a key-match flag before filling missing segment values.",
        "explanation": "Key checks preserve the transaction grain and make missing matches auditable."
      }
    },
    "resources": [
      {
        "title": "R Core: Data frames and lists",
        "url": "https://cran.r-project.org/doc/manuals/r-release/R-intro.html#Lists-and-data-frames"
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
          3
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
          2
        ]
      ],
      "exam": [
        2,
        3
      ]
    }
  },
  {
    "id": "c19",
    "order": 19,
    "title": "Statistical inference and linear models in R",
    "track": "R",
    "level": "Menengah",

    "summary": "Estimate uncertainty, fit linear models, and validate forecasts against a training-only baseline.",
    "objectives": [
      "Construct and interpret a t interval.",
      "Fit and interpret a linear model and produce prediction intervals.",
      "Evaluate paired predictions and compare a baseline on holdout data."
    ],
    "lessons": [
      {
        "title": "Estimate the uncertainty around a mean",
        "body": "<p>For independent observations with unknown population variance, use a t interval with n−1 degrees of freedom. Its standard error is sample standard deviation divided by the square root of the sample size. For 95%, use the 97.5th percentile because 2.5% remains in each tail.</p><pre><code>time &lt;- c(9,11,13,15,17)\nn &lt;- length(time)\nmargin &lt;- qt(0.975, df=n-1) * sd(time) / sqrt(n)\nbounds &lt;- mean(time) + c(-margin, margin)\nround(bounds, 2) # 9.07 16.93</code></pre><p>Under the assumptions, the procedure targets 95% coverage across repeated samples. Small, dependent, or biased samples can give misleading intervals. If a checkout experiment produces p=0.01 and a lift interval of 0.2 to 0.6 percentage points, it provides evidence of positive lift. The entire estimated range still falls below a 1-point minimum worthwhile effect.</p>"
      },
      {
        "title": "Fit, interpret, and predict with lm",
        "body": "<p>Use <code>lm(y ~ x, data=df)</code> to fit an intercept and slope. The slope is the estimated change in the mean response per unit of x. An observed association can reflect confounding. A high R-squared or a small p-value alone cannot establish what an intervention will do.</p><pre><code>work &lt;- data.frame(hours=0:3, output=c(3,5,7,9))\nfit &lt;- lm(output ~ hours, data=work)\ncoef(fit) # intercept 3, slope 2\npredict(fit,newdata=data.frame(hours=c(4,7))) # 11 and 17\n\nnoisy &lt;- data.frame(hours=0:4, output=c(3,6,6,10,10))\nfit2 &lt;- lm(output ~ hours, data=noisy)\nintervals &lt;- predict(fit2,newdata=data.frame(hours=2),\n  interval=\"prediction\",level=0.95)\nintervals[,\"fit\"] # 7\nintervals[,c(\"lwr\",\"upr\")] # lower and upper bounds for one new outcome</code></pre><p>A confidence interval for the mean response and a prediction interval for an individual have different targets. The latter includes residual variability. A U-shaped residual-versus-fitted plot suggests a nonlinear mean relationship. Examine residuals and be especially cautious about predictions outside the training range.</p>"
      },
      {
        "title": "Check paired errors and holdout coverage",
        "body": "<p>Check equal lengths before subtracting predictions from observations. Filter the two vectors with one mask so the pairs stay aligned. MAE averages absolute errors. RMSE takes the square root of the average squared error and gives more influence to large misses.</p><pre><code>actual &lt;- c(10, NA, 6, Inf, 9)\nforecast &lt;- c(12, 8, 7, 5, NA)\nif (length(actual)!=length(forecast)) stop(\"length mismatch\")\nusable &lt;- is.finite(actual) &amp; is.finite(forecast)\nerr &lt;- actual[usable] - forecast[usable]\nc(n=length(err), mae=mean(abs(err)), rmse=sqrt(mean(err^2)))\n# n=2, MAE=1.5, RMSE=sqrt(2.5)\n\ntrain_target &lt;- c(3,5,7,9)\nholdout &lt;- c(5,12)\npoint &lt;- c(6,10)\nmean(abs(holdout - point))                    # 1.5\nmean(abs(holdout - mean(train_target)))       # 3.5\nmean(holdout &gt;= c(4,8) &amp; holdout &lt;= c(8,11))   # 0.5</code></pre><p>If no pair remains, return count zero and typed NA metrics. Evaluate both methods on the same holdout rows. Estimate the baseline mean from training only. With a prediction matrix, extract bounds using <code>pred[,\"lwr\"]</code> and <code>pred[,\"upr\"]</code>. Coverage based on a few holdout rows is noisy. Render the report from a clean R session to catch missing steps and hidden console objects.</p><h3>Independent practice</h3><p>Build a noisy training dataset and a holdout containing one spike. Compare MAE with a training-mean baseline. Identify the spike in the interval coverage audit and record the sample size.</p>"
      }
    ],
    "labs": [
      {
        "id": "c19-l1",
        "title": "Compute a 95% t interval",
        "difficulty": "Dasar",
        "language": "r",
        "prompt": "<p>From <code>x</code>, create the length-two vector <code>ci</code> with lower and upper 95% t interval bounds. Use the sample standard deviation, sample size, and <code>qt(0.975, n-1)</code>.</p>",
        "starter": "ci <- NULL",
        "solution": "n <- length(x)\nmargin <- qt(0.975, df=n-1) * sd(x) / sqrt(n)\nci <- c(mean(x)-margin, mean(x)+margin)",
        "setup": "x <- c(10,12,14,16,18)",
        "tests": "n0 <- length(x)\nm0 <- qt(0.975,n0-1)*sd(x)/sqrt(n0)\nstopifnot(length(ci)==2, isTRUE(all.equal(as.numeric(ci),c(mean(x)-m0,mean(x)+m0))), ci[1]<mean(x),ci[2]>mean(x))",
        "hint": "Add and subtract the t critical value times the standard error.",
        "explanation": "The t distribution accounts for estimating variation from the sample."
      },
      {
        "id": "c19-l2",
        "title": "Fit and predict with a linear model",
        "difficulty": "Menengah",
        "language": "r",
        "prompt": "<p>Fit <code>fit</code> with lm for y ~ x on <code>df</code>. Store predictions for x=5 and x=6 in <code>pred</code>, in that order.</p>",
        "starter": "fit <- NULL\npred <- NULL",
        "solution": "fit <- lm(y ~ x, data=df)\npred <- predict(fit, newdata=data.frame(x=c(5,6)))",
        "setup": "df <- data.frame(x=0:4,y=c(2,5,8,11,14))",
        "tests": "stopifnot(inherits(fit,\"lm\"), isTRUE(all.equal(as.numeric(coef(fit)),c(2,3),tolerance=1e-7)), isTRUE(all.equal(as.numeric(pred),c(17,20),tolerance=1e-7)))",
        "hint": "Use newdata with the same predictor column name as the formula.",
        "explanation": "Matching the column names makes the fitted formula applicable to new rows."
      },
      {
        "id": "c19-l3",
        "title": "Evaluate aligned finite pairs",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Write <code>evaluate_predictions(actual, predicted)</code>, returning a named vector <code>n</code>, <code>mae</code>, <code>rmse</code> in that order. Call <code>stop()</code> on different lengths. Retain only pairs with two finite values. If none remain, return n=0 and <code>NA_real_</code> for both errors.</p>",
        "starter": "evaluate_predictions <- function(actual, predicted) {\n  # TODO\n}",
        "solution": "evaluate_predictions <- function(actual, predicted) {\n  if (length(actual)!=length(predicted)) stop(\"invalid lengths\")\n  ok <- is.finite(actual) & is.finite(predicted)\n  e <- actual[ok]-predicted[ok]\n  if (!length(e)) return(c(n=0,mae=NA_real_,rmse=NA_real_))\n  c(n=length(e),mae=mean(abs(e)),rmse=sqrt(mean(e^2)))\n}",
        "setup": "",
        "tests": "stopifnot(isTRUE(all.equal(evaluate_predictions(c(1,3,NA,9,Inf),c(2,1,4,NA,4)),c(n=2,mae=1.5,rmse=sqrt(2.5)))), isTRUE(all.equal(evaluate_predictions(c(NA_real_,2),c(4,Inf)),c(n=0,mae=NA_real_,rmse=NA_real_))), isTRUE(all.equal(evaluate_predictions(numeric(0),numeric(0)),c(n=0,mae=NA_real_,rmse=NA_real_))), inherits(try(evaluate_predictions(c(1),c(1,2)),silent=TRUE),\"try-error\"))",
        "hint": "Use one shared mask for both vectors.",
        "explanation": "Separate filtering can pair predictions with the wrong outcomes."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "An experiment gives p=0.02 and a 95% lift interval of 0.1 to 0.8 percentage points. The minimum worthwhile lift is 1 point. What does the evidence support?",
          "options": [
            "Roll out immediately because p is below 0.05.",
            "There is evidence of positive lift, but the estimated range falls short of the business threshold.",
            "There is no effect because the interval excludes 1.",
            "The rollout has a 2% chance of failing."
          ],
          "answer": 1,
          "explanation": "Evidence of nonzero lift does not establish a worthwhile effect."
        },
        {
          "question": "Premium customers purchase more often and also have longer tenure. What should you do before claiming premium access causes more purchases?",
          "options": [
            "Add tenure and call the remaining association causal.",
            "Use R-squared to establish causation.",
            "Limit analysis to premium customers and report a p-value.",
            "Investigate confounding and design, and report the association with its limits."
          ],
          "answer": 3,
          "explanation": "Observational regression does not rule out unobserved confounding."
        },
        {
          "question": "A residual-versus-fitted plot forms a U shape. What is a reasonable next hypothesis?",
          "options": [
            "The mean relationship may be nonlinear.",
            "The variance must be constant.",
            "A unit increase in x always causes a change in y.",
            "Training and test sizes must be different."
          ],
          "answer": 0,
          "explanation": "A systematic residual pattern indicates the fitted mean may omit structure."
        },
        {
          "question": "The support team needs a range for ticket counts on one future day. Which interval matches the request?",
          "options": [
            "Confidence interval for the slope",
            "Confidence interval for the mean response",
            "Prediction interval for a new observation",
            "The training minimum and maximum"
          ],
          "answer": 2,
          "explanation": "A prediction interval includes individual residual variation."
        },
        {
          "question": "A report renders only after running undocumented R console commands. Which check supports handoff?",
          "options": [
            "Include a screenshot of the final output.",
            "Render from a clean session with documented inputs, code, and environment.",
            "Automatically load the analyst’s global .RData.",
            "Change the seed until the plot matches."
          ],
          "answer": 1,
          "explanation": "A clean session exposes hidden dependencies."
        }
      ],
      "challenge": {
        "id": "c19-exam",
        "title": "Validate support-ticket forecasts",
        "difficulty": "Tantangan",
        "language": "r",
        "prompt": "<p>Fit <code>fit</code> as lm y ~ x on <code>train</code> only. Store the 95% prediction interval matrix for <code>test</code> in <code>pred</code> with fit, lwr and upr columns. Compute <code>test_mae</code> and <code>baseline_mae</code> on test using mean train y for the baseline. Store <code>coverage</code> as the fraction of test y inside the bounds, inclusive.</p>",
        "starter": "fit <- NULL\npred <- NULL\ntest_mae <- baseline_mae <- coverage <- NULL",
        "solution": "fit <- lm(y ~ x, data=train)\npred <- predict(fit,newdata=test,interval=\"prediction\",level=0.95)\ntest_mae <- mean(abs(test$y-pred[,\"fit\"]))\nbaseline_mae <- mean(abs(test$y-mean(train$y)))\ncoverage <- mean(test$y>=pred[,\"lwr\"] & test$y<=pred[,\"upr\"])",
        "setup": "train <- data.frame(x=0:6,y=c(2,4,5,8,9,11,14))\ntest <- data.frame(x=c(1,3,5,6),y=c(4,25,10,15))",
        "tests": "ref <- predict(lm(y~x,train),newdata=test,interval=\"prediction\",level=0.95)\nstopifnot(inherits(fit,\"lm\"), nobs(fit)==7, isTRUE(all.equal(unname(pred),unname(ref))), isTRUE(all.equal(test_mae,mean(abs(test$y-ref[,\"fit\"])))), isTRUE(all.equal(baseline_mae,mean(abs(test$y-mean(train$y))))), isTRUE(all.equal(coverage,mean(test$y>=ref[,\"lwr\"] & test$y<=ref[,\"upr\"]))), coverage<1)",
        "hint": "Use matrix column names to access point estimates and bounds.",
        "explanation": "Compare the model and baseline on the same observations without fitting either on test outcomes."
      }
    },
    "resources": [
      {
        "title": "R Core: Statistical models",
        "url": "https://cran.r-project.org/doc/manuals/r-release/R-intro.html#Statistical-models-in-R"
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
          2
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
        2,
        3
      ]
    }
  },
  {
    "id": "c20",
    "order": 20,
    "title": "Machine learning splits, baselines, and pipelines",
    "track": "Machine Learning",
    "level": "Menengah",

    "summary": "Build a defensible churn experiment that handles rare labels, missing values, and new categories.",
    "objectives": [
      "Choose a split aligned with feature availability and deployment.",
      "Fit and reuse preprocessing without leakage.",
      "Compare a mixed-feature pipeline with a simple baseline."
    ],
    "lessons": [
      {
        "title": "Choose the prediction time and split unit",
        "body": "<p>Start with who needs the score, when it runs, and what decision it informs. A Monday morning churn score cannot use tickets opened later that week. For future periods, hold out later data. For repeated customer snapshots where the goal is unseen customers, split by customer. Dropping the ID column alone does not prevent related rows from appearing on both sides.</p><pre><code>import numpy as np\nfrom sklearn.model_selection import train_test_split\nX = np.arange(40).reshape(20, 2)\ny = np.array([0]*16 + [1]*4)\ntrain, holdout, y_tr, y_ho = train_test_split(\n    X, y, test_size=0.5, random_state=19, stratify=y)\nprint((y_tr.mean(), y_ho.mean())) # (0.2, 0.2)\nassert not (set(train[:,0]) &amp; set(holdout[:,0]))</code></pre><p>Stratification helps preserve rare classes for independent rows. Both partitions need enough examples of each class. Use training to fit, validation to choose, and final test to evaluate after decisions are fixed. If you revise the model based on test feedback, obtain new independent evidence.</p>"
      },
      {
        "title": "Fit transformations on training and reuse them",
        "body": "<p>Imputation learns replacement values. Scaling learns a center and spread. Fit both on training rows only and apply them unchanged to evaluation rows, even under a distribution shift.</p><pre><code>import numpy as np\nfrom sklearn.preprocessing import StandardScaler\nscaler = StandardScaler().fit([[2.], [6.]])\nprint(scaler.transform([[2.], [6.]]).ravel()) # [-1, 1]\nprint(scaler.transform([[10.]]).ravel())     # [3]\n\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nmodel = Pipeline([(\"fill\",SimpleImputer(strategy=\"median\")),\n                  (\"scale\",StandardScaler()),\n                  (\"predictor\",LogisticRegression(max_iter=500))])\nmodel.fit([[1.], [2.], [np.nan], [9.], [10.]], [0,0,0,1,1])\nprint(model.named_steps[\"fill\"].statistics_) # [5.5]\nprint(model.predict([[1.], [10.]]).shape)    # (2,)</code></pre><p>A pipeline learns transformations in order and lets cross-validation refit each step inside each fold. Place the imputer before steps that require complete values. A pipeline cannot fix a feature built with future data before it reaches the pipeline.</p>"
      },
      {
        "title": "Mixed columns, unseen categories, and baseline performance",
        "body": "<p>Pass (name, transformer, list of columns) tuples to <code>ColumnTransformer</code>. Numeric data can use a nested impute-and-scale pipeline. Categorical features can use <code>OneHotEncoder(handle_unknown=\"ignore\")</code>. An unseen category becomes all zeros in its encoding block, so monitor the frequency of these rows.</p><pre><code>import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\n\nfit_rows = pd.DataFrame({\"spend\":[2.,4.,None,10.],\n                         \"plan\":[\"basic\",\"basic\",\"pro\",\"pro\"]})\nnew_rows = pd.DataFrame({\"spend\":[None], \"plan\":[\"partner\"]})\ny = [0,0,0,1]\namount = Pipeline([(\"fill\",SimpleImputer(strategy=\"median\")),\n                   (\"scale\",StandardScaler())])\nprep = ColumnTransformer([(\"amount\",amount,[\"spend\"]),\n    (\"plan\",OneHotEncoder(handle_unknown=\"ignore\"),[\"plan\"])])\nmodel = Pipeline([(\"prep\",prep),(\"classifier\",LogisticRegression(max_iter=500))])\nmodel.fit(fit_rows,y)\nbaseline = DummyClassifier(strategy=\"most_frequent\").fit(fit_rows,y)\nprint(model.predict(new_rows).shape) # (1,), including unseen plan\nprint(baseline.predict(new_rows))    # [0]</code></pre><p>Compare models on the same holdout rows. A majority classifier on 3% positives reaches 97% accuracy and catches no positive cases. For triage, examine precision and recall at operating capacity alongside a baseline.</p><h3>Independent practice</h3><p>List when each churn feature becomes available. Create a holdout containing an unseen category and a missing numeric value. Confirm the pipeline handles both using training statistics, then remove an example feature derived from future activity.</p>"
      }
    ],
    "labs": [
      {
        "id": "c20-l1",
        "title": "Split an imbalanced churn dataset",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>The rows are ordered by label and 20% are positive. Use <code>train_test_split</code> with test_size=0.25, random_state=42, and stratify=y. Save <code>X_train</code>, <code>X_test</code>, <code>y_train</code>, <code>y_test</code>, and the positive rates as tuple <code>prevalence</code> in train/test order. The first X column is a row ID for overlap checks, not a model feature.</p>",
        "starter": "from sklearn.model_selection import train_test_split\n# TODO",
        "solution": "from sklearn.model_selection import train_test_split\nX_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.25,random_state=42,stratify=y)\nprevalence=(y_train.mean(),y_test.mean())",
        "setup": "import numpy as np\nX=np.arange(80).reshape(40,2)\ny=np.array([0]*32+[1]*8)",
        "tests": "from sklearn.model_selection import train_test_split as _split\n_expected=_split(X,y,test_size=.25,random_state=42,stratify=y)\nassert all(np.array_equal(a,b) for a,b in zip((X_train,X_test,y_train,y_test),_expected))\nassert len(X_train)==30 and len(X_test)==10 and not set(X_train[:,0]) & set(X_test[:,0])\nassert isinstance(prevalence,tuple) and np.allclose(prevalence,[.2,.2])",
        "hint": "The mean of 0/1 labels is the positive-class rate.",
        "explanation": "Check the minority-class rate as well as row membership."
      },
      {
        "id": "c20-l2",
        "title": "Scale new rows using training statistics",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Fit StandardScaler <code>scaler</code> only on X_train. Save transformed X_train and X_test as <code>train_scaled</code> and <code>test_scaled</code>.</p>",
        "starter": "from sklearn.preprocessing import StandardScaler\n# TODO",
        "solution": "from sklearn.preprocessing import StandardScaler\nscaler = StandardScaler()\ntrain_scaled = scaler.fit_transform(X_train)\ntest_scaled = scaler.transform(X_test)",
        "setup": "import numpy as np\nX_train = np.array([[1.,10.],[3.,30.],[5.,50.]])\nX_test = np.array([[101.,1010.]])",
        "tests": "assert np.allclose(scaler.mean_,[3.,30.]), \"The mean must come from training only.\"\nassert int(scaler.n_samples_seen_)==3\nassert np.allclose(train_scaled.mean(axis=0),[0.,0.])\nassert np.allclose(test_scaled,(X_test-scaler.mean_)/scaler.scale_)",
        "hint": "Fit on training and transform on test.",
        "explanation": "A shifted test distribution remains visible after applying the original training parameters."
      },
      {
        "id": "c20-l3",
        "title": "Train a numeric classification pipeline",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Create Pipeline <code>model</code> with <code>imputer</code> (median SimpleImputer), <code>scaler</code> (StandardScaler), and <code>classifier</code> (LogisticRegression max_iter=500). Fit X_train/y_train and save X_test predictions as <code>pred</code>.</p>",
        "starter": "from sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n# TODO",
        "solution": "from sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nmodel = Pipeline([(\"imputer\",SimpleImputer(strategy=\"median\")),(\"scaler\",StandardScaler()),(\"classifier\",LogisticRegression(max_iter=500))])\nmodel.fit(X_train,y_train)\npred = model.predict(X_test)",
        "setup": "import numpy as np\nX_train = np.array([[0.,1.],[1.,np.nan],[2.,1.],[7.,8.],[8.,np.nan],[9.,8.]])\ny_train = np.array([0,0,0,1,1,1])\nX_test = np.array([[0.,np.nan],[9.,8.]])",
        "tests": "from sklearn.pipeline import Pipeline as _Pipeline\nassert isinstance(model,_Pipeline)\nassert list(model.named_steps)==[\"imputer\",\"scaler\",\"classifier\"]\nassert model.named_steps[\"imputer\"].strategy==\"median\"\nassert np.allclose(model.named_steps[\"imputer\"].statistics_,[4.5,4.5])\nassert int(model.named_steps[\"scaler\"].n_samples_seen_)==6\nassert np.array_equal(pred,np.array([0,1]))",
        "hint": "Each pipeline step is a (name, estimator) tuple.",
        "explanation": "One fit call learns all steps using the same training partition."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A churn score runs at 08:00 on Mondays. tickets_week counts tickets from Monday through Sunday of that same week. What makes the feature valid?",
          "options": [
            "Use the prior week or tickets observed by Monday 08:00.",
            "Impute tickets_week using the full dataset median.",
            "Place tickets_week in the scaling step.",
            "Set the same seed for all splits."
          ],
          "answer": 0,
          "explanation": "The original feature includes future events relative to scoring."
        },
        {
          "question": "Train has feature mean 10 and test has mean 40 after a shift. Which scaling policy supports an honest evaluation?",
          "options": [
            "Center each set with its own mean.",
            "Fit on their union.",
            "Apply training parameters to both and document the shift.",
            "Refit on test and label it the original final evaluation."
          ],
          "answer": 2,
          "explanation": "The test set should follow the same transform as unseen deployment rows."
        },
        {
          "question": "Each customer has repeated snapshots. The goal is scoring new customers. Which split matches that use?",
          "options": [
            "Random stratification by snapshot",
            "Partition by customer so no customer crosses sides.",
            "Drop customer ID then randomly split snapshots.",
            "Sort by customer ID and take alternating snapshots."
          ],
          "answer": 1,
          "explanation": "Related snapshots can share information after the identifier has been removed."
        },
        {
          "question": "Only 3% of cases are positive. What should a triage evaluation add beyond majority-class accuracy?",
          "options": [
            "Positive precision and recall at the operating capacity with a relevant baseline",
            "Training accuracy to gain a larger sample",
            "MAE on only the negative class",
            "A baseline refitted using final test labels"
          ],
          "answer": 0,
          "explanation": "Capacity and the number of positives found determine the value of triage."
        },
        {
          "question": "The team changes features after finding poor performance on one slice of the final test. How should it evaluate the revised model?",
          "options": [
            "Reuse the old test until the score stabilizes.",
            "Move the old test to training and report training results.",
            "Release without checking because the feature change is small.",
            "Treat the old test as part of selection and obtain fresh independent evidence."
          ],
          "answer": 3,
          "explanation": "Using a test result to change the model compromises test independence."
        }
      ],
      "challenge": {
        "id": "c20-exam",
        "title": "Score a previously unseen channel",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Build Pipeline <code>model</code> with <code>preprocess</code> (ColumnTransformer) and <code>classifier</code> (LogisticRegression max_iter=500). Branch <code>numeric</code> uses visits with nested pipeline steps <code>imputer</code> (median SimpleImputer) and <code>scaler</code> (StandardScaler). Branch <code>channel</code> uses channel with OneHotEncoder(handle_unknown=\"ignore\"). Fit on X_train/y_train only. Fit <code>baseline</code> as DummyClassifier(strategy=\"most_frequent\") on the same train rows. Save test predictions as <code>pred</code> and <code>baseline_pred</code>. Test includes an unseen channel and a missing visits value.</p>",
        "starter": "from sklearn.compose import ColumnTransformer\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n# TODO",
        "solution": "from sklearn.compose import ColumnTransformer\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nnumeric=Pipeline([(\"imputer\",SimpleImputer(strategy=\"median\")),(\"scaler\",StandardScaler())])\npreprocess=ColumnTransformer([(\"numeric\",numeric,[\"visits\"]),(\"channel\",OneHotEncoder(handle_unknown=\"ignore\"),[\"channel\"])])\nmodel=Pipeline([(\"preprocess\",preprocess),(\"classifier\",LogisticRegression(max_iter=500))]).fit(X_train,y_train)\nbaseline=DummyClassifier(strategy=\"most_frequent\").fit(X_train,y_train)\npred=model.predict(X_test)\nbaseline_pred=baseline.predict(X_test)",
        "setup": "import numpy as np\nimport pandas as pd\nX_train=pd.DataFrame({\"visits\":[1.,2.,np.nan,3.,4.,12.,14.,15.],\"channel\":[\"web\",\"web\",\"store\",\"web\",\"store\",\"web\",\"store\",\"store\"]})\ny_train=np.array([0,0,0,0,0,1,1,1])\nX_test=pd.DataFrame({\"visits\":[np.nan,15.],\"channel\":[\"partner\",\"store\"]})",
        "tests": "from sklearn.compose import ColumnTransformer as _CT\nfrom sklearn.pipeline import Pipeline as _Pipeline\nfrom sklearn.dummy import DummyClassifier as _Dummy\nassert isinstance(model,_Pipeline) and list(model.named_steps)==[\"preprocess\",\"classifier\"]\n_pre=model.named_steps[\"preprocess\"]\nassert isinstance(_pre,_CT)\n_num=_pre.named_transformers_[\"numeric\"]\n_enc=_pre.named_transformers_[\"channel\"]\nassert _num.named_steps[\"imputer\"].strategy==\"median\" and np.allclose(_num.named_steps[\"imputer\"].statistics_,[4.])\nassert int(_num.named_steps[\"scaler\"].n_samples_seen_)==len(X_train)\nassert _enc.handle_unknown==\"ignore\" and set(_enc.categories_[0])=={\"web\",\"store\"}\nassert isinstance(baseline,_Dummy) and baseline.strategy==\"most_frequent\"\nassert np.array_equal(pred,model.predict(X_test)) and np.array_equal(baseline_pred,[0,0])",
        "hint": "Pass a list of column names for each transformer, even for one column.",
        "explanation": "The evaluation probes unknown categories and missing values without allowing them into fitting."
      }
    },
    "resources": [
      {
        "title": "scikit-learn: Common pitfalls",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      },
      {
        "title": "scikit-learn: Pipelines",
        "url": "https://scikit-learn.org/stable/modules/compose.html"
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
          1
        ],
        [
          3
        ],
        [
          1
        ]
      ],
      "exam": [
        2,
        3
      ]
    }
  },
  {
    "id": "c21",
    "order": 21,
    "title": "Regression, classification, and decision costs",
    "track": "Machine Learning",
    "level": "Menengah",

    "summary": "Measure prediction errors and select a decision rule that fits a review team’s capacity.",
    "objectives": [
      "Calculate MAE, RMSE, precision, and recall.",
      "Interpret ranking, calibration, and threshold metrics.",
      "Choose a validation threshold subject to explicit costs and capacity."
    ],
    "lessons": [
      {
        "title": "Compare regression errors in the target unit",
        "body": "<p>MAE is the average magnitude of error. RMSE gives large errors more weight by squaring them before averaging and then taking the square root. Both use the target’s unit. If forecasts drive inventory purchases, specify whether large misses create nonlinear costs and audit those misses by product or period.</p><pre><code>import numpy as np\nobserved = np.array([10., 15., 20.])\nforecast = np.array([11., 15., 16.])\nerr = observed - forecast\nmae = np.mean(np.abs(err))\nrmse = np.sqrt(np.mean(err ** 2))\nprint(mae, rmse)  # 1.6667, 2.3805 approximately</code></pre><p>Compare models on the same evaluation rows. A model with lower MAE can have higher RMSE if it occasionally fails badly. If tail errors are costly, look at RMSE and then examine the actual distribution and costs. Percentage errors are problematic at zero or near-zero outcomes.</p>"
      },
      {
        "title": "Read confusion counts and handle undefined ratios",
        "body": "<p>For positive class 1, TP means an alert on a real positive, FP an alert on a negative, FN a missed positive, and TN a correctly unflagged negative. Precision answers “What fraction of alerts were right?” Recall answers “What fraction of actual positives were found?”</p><pre><code>import numpy as np\ny = np.asarray([1, 0, 1, 1, 0]) == 1\nalert = np.asarray([1, 1, 0, 1, 0]) == 1\ntp = int((y &amp; alert).sum())\nfp = int((~y &amp; alert).sum())\nfn = int((y &amp; ~alert).sum())\ntn = int((~y &amp; ~alert).sum())\nprecision = tp / (tp+fp) if tp+fp else None\nrecall = tp / (tp+fn) if tp+fn else None\nprint((tp, fp, fn, tn, precision, recall)) # (2, 1, 1, 1, 2/3, 2/3)</code></pre><p>If a model emits no alerts, precision has a zero denominator. If no actual positives exist, recall is undefined. Return None for an undefined ratio and retain the counts. With 1% fraud, all-negative predictions give 99% accuracy and 0% fraud recall. ROC-AUC evaluates ranking across thresholds. Identical rankings can produce different alert counts at a fixed numeric threshold and different probability calibration.</p>"
      },
      {
        "title": "Select a threshold with real operating constraints",
        "body": "<p>A score becomes an alert at <code>p &gt;= threshold</code>. Set the threshold on validation data. Fix it before final test. Decide the cost per false positive (FP) and false negative (FN), and filter out thresholds whose alert counts exceed capacity.</p><pre><code>import numpy as np\ntruth = np.asarray([0, 1, 0, 1]) == 1\np = np.array([.10, .45, .55, .80])\ncapacity = 2\nfeasible = []\nfor threshold in [.40, .50, .70]:\n    alert = p &gt;= threshold\n    count = int(alert.sum())\n    fp = int((alert &amp; ~truth).sum())\n    fn = int((~alert &amp; truth).sum())\n    if count &lt;= capacity:\n        feasible.append((3.5*fp + 12*fn, threshold, count))\nprint(feasible) # [(15.5, .50, 2), (12.0, .70, 1)]\nprint(min(feasible) if feasible else None) # (12.0, .70, 1)</code></pre><p>Tuple comparison orders first by cost and then by threshold, which handles ties predictably. If there is no feasible threshold, return an explicit missing decision. Keep fractional costs. For a fixed daily capacity, report precision and recall among the top K scores per day, which describes the alerts the team can review.</p><h3>Independent practice</h3><p>Create validation scores with ties and vary the cost of missed positives. Compare the selected threshold at two capacity limits and confirm that a score equal to the threshold is flagged.</p>"
      }
    ],
    "labs": [
      {
        "id": "c21-l1",
        "title": "Calculate MAE and RMSE",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>From <code>actual</code> and <code>predicted</code>, compute scalar <code>mae</code> and <code>rmse</code> using NumPy. Keep unrounded values.</p>",
        "starter": "import numpy as np\nmae = None\nrmse = None",
        "solution": "import numpy as np\nerror = actual-predicted\nmae = np.mean(np.abs(error))\nrmse = np.sqrt(np.mean(error**2))",
        "setup": "import numpy as np\nactual=np.array([10.,20.,30.,40.])\npredicted=np.array([12.,17.,33.,38.])",
        "tests": "assert np.isclose(mae,2.5)\nassert np.isclose(rmse,np.sqrt(6.5))\nassert rmse >= mae",
        "hint": "Square the residuals before averaging for RMSE.",
        "explanation": "RMSE puts greater weight on large errors."
      },
      {
        "id": "c21-l2",
        "title": "Confusion counts when there are no alerts",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Write <code>binary_report(y_true, y_pred)</code> for equally sized binary lists or arrays. Return a dict with <code>tp</code>, <code>fp</code>, <code>fn</code>, <code>tn</code>, <code>precision</code>, and <code>recall</code>. Use None when a metric denominator is zero, including empty input. Do not round.</p>",
        "starter": "def binary_report(y_true, y_pred):\n    pass",
        "solution": "def binary_report(y_true,y_pred):\n    truth=np.asarray(y_true)==1\n    pred=np.asarray(y_pred)==1\n    tp=int((truth & pred).sum())\n    fp=int((~truth & pred).sum())\n    fn=int((truth & ~pred).sum())\n    tn=int((~truth & ~pred).sum())\n    return {\"tp\":tp,\"fp\":fp,\"fn\":fn,\"tn\":tn,\"precision\":tp/(tp+fp) if tp+fp else None,\"recall\":tp/(tp+fn) if tp+fn else None}",
        "setup": "import numpy as np",
        "tests": "assert binary_report([0,0,1,1],[0,1,1,0])=={\"tp\":1,\"fp\":1,\"fn\":1,\"tn\":1,\"precision\":.5,\"recall\":.5}\nassert binary_report([0,1],[0,0])=={\"tp\":0,\"fp\":0,\"fn\":1,\"tn\":1,\"precision\":None,\"recall\":0}\nassert binary_report([0,0],[1,0])=={\"tp\":0,\"fp\":1,\"fn\":0,\"tn\":1,\"precision\":0,\"recall\":None}\nassert binary_report([],[])=={\"tp\":0,\"fp\":0,\"fn\":0,\"tn\":0,\"precision\":None,\"recall\":None}",
        "hint": "Count each combination with masks before dividing.",
        "explanation": "Zero and undefined communicate different outcomes."
      },
      {
        "id": "c21-l3",
        "title": "Score the cost of a threshold",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Write <code>cost_at_threshold(y, probability, threshold, fp_cost=2, fn_cost=10)</code>. Flag scores at or above threshold and return the total cost of false positives and false negatives. Inputs are equally sized lists or arrays.</p>",
        "starter": "def cost_at_threshold(y, probability, threshold, fp_cost=2, fn_cost=10):\n    pass",
        "solution": "def cost_at_threshold(y, probability, threshold, fp_cost=2, fn_cost=10):\n    truth = np.asarray(y)==1\n    pred = np.asarray(probability)>=threshold\n    fp = np.sum(pred & ~truth)\n    fn = np.sum(~pred & truth)\n    return fp*fp_cost+fn*fn_cost",
        "setup": "import numpy as np",
        "tests": "assert cost_at_threshold([0,0,1,1],[.1,.6,.4,.9],.5)==12\nassert cost_at_threshold([0,1],[.5,.5],.5)==2\nassert cost_at_threshold([0,1],[.9,.1],.5,3,7)==10\nassert cost_at_threshold([],[],.5)==0\nassert np.isclose(cost_at_threshold([0,1],[.9,.1],.5,1.5,3.25),4.75)",
        "hint": "Use >= at the boundary and preserve fractional costs.",
        "explanation": "Consistent alert rules make validation comparable to deployment."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "There are 40 actual fraud cases. A model flags 50 transactions, 30 of which are fraud. What are precision and recall?",
          "options": [
            "75% and 60%",
            "60% and 75%",
            "60% and 60%",
            "75% and 75%"
          ],
          "answer": 1,
          "explanation": "Precision is 30/50 and recall is 30/40."
        },
        {
          "question": "Model A has MAE 6 and RMSE 20. Model B has MAE 8 and RMSE 10 on the same validation rows. Extreme misses are costly. Which candidate merits further inspection?",
          "options": [
            "A, because MAE applies the strongest penalty to large errors.",
            "A, because the gap between MAE and RMSE should be zero.",
            "B, while checking the error tail and actual costs.",
            "B, because RMSE is an error percentage."
          ],
          "answer": 2,
          "explanation": "RMSE emphasizes large errors, but tail analysis establishes whether the misses drive business cost."
        },
        {
          "question": "With FP cost 2 and FN cost 10, A yields 8 FP and 1 FN. B yields 2 FP and 3 FN. Both meet capacity. Which is cheaper?",
          "options": [
            "A, 26 versus 34",
            "B, 14 versus 18",
            "B, because it has fewer false positives",
            "They tie because total error count is irrelevant."
          ],
          "answer": 0,
          "explanation": "A costs 8×2 + 1×10 = 26. B costs 2×2 + 3×10 = 34."
        },
        {
          "question": "Two models rank cases identically, but one gives higher estimated probabilities to low-risk cases. What can differ?",
          "options": [
            "ROC-AUC must improve for the model with higher scores.",
            "Calibration and alert count at a fixed numeric threshold",
            "Recall at every top-K must differ.",
            "Identical ranking guarantees identical probabilities."
          ],
          "answer": 1,
          "explanation": "Ranking fixes relative order, not the numerical probabilities or a fixed threshold decision."
        },
        {
          "question": "A team can review only 100 transactions per day and wants to find as much fraud as possible. What report fits that constraint?",
          "options": [
            "Accuracy at threshold 0.5",
            "RMSE of risk scores",
            "Daily precision and recall among the top 100 on validation",
            "ROC-AUC without examining the top 100"
          ],
          "answer": 2,
          "explanation": "Top-K metrics reflect the available daily review slots."
        }
      ],
      "challenge": {
        "id": "c21-exam",
        "title": "Choose a threshold within review capacity",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Write <code>choose_threshold(y, probability, candidates, capacity)</code> using validation data. Flag scores at or above each candidate threshold. Exclude candidates with alert counts above capacity. Cost is 2 × FP + 10 × FN. Choose the lowest cost, then the smallest threshold on a tie. Return a dict with <code>threshold</code>, <code>cost</code>, <code>alerts</code>, or None if nothing is feasible. y and probability are equally sized lists or arrays.</p>",
        "starter": "def choose_threshold(y, probability, candidates, capacity):\n    pass",
        "solution": "def choose_threshold(y, probability, candidates, capacity):\n    truth=np.asarray(y)==1\n    p=np.asarray(probability)\n    feasible=[]\n    for t in candidates:\n        alert=p>=t\n        n=int(alert.sum())\n        if n>capacity:\n            continue\n        fp=int((alert & ~truth).sum())\n        fn=int((~alert & truth).sum())\n        feasible.append((2*fp+10*fn,t,n))\n    if not feasible:\n        return None\n    cost,threshold,alerts=min(feasible)\n    return {\"threshold\":threshold,\"cost\":cost,\"alerts\":alerts}",
        "setup": "import numpy as np",
        "tests": "_y=[0,0,1,1]\n_p=[.1,.6,.4,.9]\nassert choose_threshold(_y,_p,[.7,.3,.5],3)=={\"threshold\":.3,\"cost\":2,\"alerts\":3}\nassert choose_threshold(_y,_p,[.3,.5,.7],1)=={\"threshold\":.7,\"cost\":10,\"alerts\":1}\nassert choose_threshold(_y,_p,[.3,.5,.7],0) is None\nassert choose_threshold([0,1],[.1,.6],[.7,.55,.6],1)=={\"threshold\":.55,\"cost\":0,\"alerts\":1}\nassert choose_threshold([],[],[],0) is None",
        "hint": "Compare feasible tuples by cost and threshold.",
        "explanation": "A decision rule must be affordable and executable at the review capacity."
      }
    },
    "resources": [
      {
        "title": "scikit-learn: Metrics and scoring",
        "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
      },
      {
        "title": "scikit-learn: Decision threshold",
        "url": "https://scikit-learn.org/stable/modules/classification_threshold.html"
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
          2,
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
          2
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
    "id": "c22",
    "order": 22,
    "title": "Cross-validation, tuning, and model interpretation",
    "track": "Machine Learning",
    "level": "Lanjut",

    "summary": "Select a model using repeatable validation and test whether apparent feature importance is stable.",
    "objectives": [
      "Evaluate an entire pipeline with a split suited to the data.",
      "Tune hyperparameters without using final test results.",
      "Inspect repeated permutation importance and validation slices."
    ],
    "lessons": [
      {
        "title": "Cross-validation evaluates a fitting procedure",
        "body": "<p>Cross-validation divides training into folds. Each fit must learn its own imputation and scaling from the fold’s training rows. Fitting the imputer before CV lets validation rows influence preprocessing, even if the final test remains untouched.</p><pre><code>from sklearn.datasets import make_classification\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.model_selection import StratifiedKFold, cross_val_score\nX, y = make_classification(n_samples=80,n_features=4,random_state=3)\nmodel = Pipeline([(\"scale\",StandardScaler()),\n                  (\"classifier\",LogisticRegression(max_iter=500))])\ncv = StratifiedKFold(n_splits=4,shuffle=True,random_state=9)\nscores = cross_val_score(model,X,y,cv=cv,scoring=\"accuracy\")\nprint(scores.shape, scores.mean()) # four scores and their mean</code></pre><p>Stratification preserves class proportions approximately. When repeated rows belong to a customer, random folds can still leak customer information. Use <code>GroupKFold</code> and pass <code>groups=customer_id</code> when fitting a search. Verify that group IDs do not overlap across folds and check label support. Inspect the score for each fold because a poor score in a new region can be hidden by the mean.</p>"
      },
      {
        "title": "Tune only on training folds",
        "body": "<p>A hyperparameter is chosen before fitting. <code>GridSearchCV</code> compares a finite list of values. For a pipeline, use the step name and two underscores, such as <code>classifier__C</code>. <code>refit=True</code> fits the winning configuration on all training rows. Choosing among many candidates makes the winning validation score optimistic as an independent performance estimate. Use untouched test data or an outer cross-validation loop to evaluate the full selection procedure.</p><pre><code>from sklearn.model_selection import GridSearchCV, GroupKFold\n\nimport numpy as np\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\ncustomer_id = np.repeat([\"a\",\"b\",\"c\",\"d\"], 4)\nactivity = np.tile([1.,2.,5.,8.],4)\nsessions = np.repeat([3.,5.,7.,9.],4)\nX = np.column_stack([activity,sessions])\ny = (activity >= 5).astype(int)\nX_new = np.array([[2.,6.],[8.,6.]])\nmodel = Pipeline([(\"scale\",StandardScaler()),\n                  (\"classifier\",LogisticRegression(max_iter=500))])\ncv = GroupKFold(n_splits=2)\nsearch = GridSearchCV(model, {\"classifier__C\":[.25, 2.]},\n                      cv=cv, scoring=\"average_precision\", refit=True)\nsearch.fit(X,y,groups=customer_id)\nchosen = search.best_estimator_\npositive_column = list(search.classes_).index(1)\nrisk = search.predict_proba(X_new)[:, positive_column]\nprint(risk.shape, bool(risk[1]&gt;risk[0])) # (2,) True\nfor tr,va in cv.split(X,y,groups=customer_id):\n    assert not (set(customer_id[tr]) &amp; set(customer_id[va]))</code></pre><p>Average precision summarizes positive-case ranking across thresholds and can help when positives are rare. ROC-AUC is another ranking metric, selectable with <code>scoring=\"roc_auc\"</code>. If you oversample, do so only inside each training fold. Keep evaluation prevalence representative, and check that each grouped fold contains examples of both classes.</p>"
      },
      {
        "title": "Measure how feature importance changes across repeats",
        "body": "<p>Permutation importance shuffles one validation feature and measures the drop in the chosen score. A small drop can mean the feature is redundant with another feature. It does not establish that the feature has no real effect. Inspect feature correlation, performance slices, and stability across validation data.</p><pre><code>import numpy as np\nfrom sklearn.inspection import permutation_importance\nfrom sklearn.linear_model import LogisticRegression\nX_train = np.array([[-3,0],[-2,1],[-1,0],[1,1],[2,0],[3,1]])\ny_train = (X_train[:,0] &gt; 0).astype(int)\nX_valid = np.array([[-4,1],[-2,0],[-1,1],[1,0],[2,1],[4,0]])\ny_valid = (X_valid[:,0] &gt; 0).astype(int)\nfitted_model = LogisticRegression(max_iter=500).fit(X_train,y_train)\nresult = permutation_importance(fitted_model,X_valid,y_valid,\n    scoring=\"accuracy\",n_repeats=6,random_state=11)\nmeans = result.importances_mean\nspread = result.importances_std\nstable = np.flatnonzero(means-2*spread &gt; 0).tolist()\n\nmeans = np.array([.20,.03,-.01])\nspread = np.array([.04,.03,.01])\nprint(np.flatnonzero(means-2*spread &gt; 0).tolist()) # [0]</code></pre><p>Mean minus two standard deviations is an inspection rule. Shuffles of the same validation dataset do not supply independent samples for a formal confidence interval. Analyze missed cases by region or cohort before changing the model.</p><h3>Independent practice</h3><p>Compare random snapshot folds and grouped customer folds on repeated-customer data. Count overlapping customer IDs, compare fold scores, and explain which split matches the deployment population.</p>"
      }
    ],
    "labs": [
      {
        "id": "c22-l1",
        "title": "Evaluate a pipeline across stratified folds",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Build <code>cv</code> as StratifiedKFold(n_splits=3, shuffle=True, random_state=17). Use cross_val_score on model, X, y with scoring=\"accuracy\". Save the array <code>scores</code> and scalar <code>mean_score</code>.</p>",
        "starter": "from sklearn.model_selection import StratifiedKFold, cross_val_score\n# TODO",
        "solution": "from sklearn.model_selection import StratifiedKFold, cross_val_score\ncv = StratifiedKFold(n_splits=3,shuffle=True,random_state=17)\nscores = cross_val_score(model,X,y,cv=cv,scoring=\"accuracy\")\nmean_score = scores.mean()",
        "setup": "import numpy as np\nfrom sklearn.datasets import make_classification\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nX,y=make_classification(n_samples=90,n_features=4,n_informative=3,n_redundant=0,class_sep=2,random_state=11)\nmodel=Pipeline([(\"scaler\",StandardScaler()),(\"classifier\",LogisticRegression(max_iter=500))])",
        "tests": "from sklearn.model_selection import StratifiedKFold as _SKF, cross_val_score as _cvs\nassert isinstance(cv,_SKF) and cv.n_splits==3 and cv.shuffle and cv.random_state==17\n_expected=_cvs(model,X,y,cv=_SKF(n_splits=3,shuffle=True,random_state=17),scoring=\"accuracy\")\nassert np.allclose(scores,_expected) and len(scores)==3\nassert np.isclose(mean_score,np.mean(scores))",
        "hint": "Pass the pipeline itself into cross_val_score.",
        "explanation": "Every fold should fit preprocessing using only its training rows."
      },
      {
        "id": "c22-l2",
        "title": "Tune regularization with grid search",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Create GridSearchCV <code>search</code> for the supplied model and cv with param_grid={\"classifier__C\":[0.1,1.0,10.0]}, scoring=\"roc_auc\", refit=True. Fit X/y and store <code>best_model</code> from best_estimator_.</p>",
        "starter": "from sklearn.model_selection import GridSearchCV\n# TODO",
        "solution": "from sklearn.model_selection import GridSearchCV\nsearch=GridSearchCV(model,{\"classifier__C\":[0.1,1.0,10.0]},scoring=\"roc_auc\",cv=cv,refit=True)\nsearch.fit(X,y)\nbest_model=search.best_estimator_",
        "setup": "import numpy as np\nfrom sklearn.datasets import make_classification\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import StratifiedKFold\nX,y=make_classification(n_samples=90,n_features=4,n_informative=3,n_redundant=0,random_state=4)\nmodel=Pipeline([(\"scaler\",StandardScaler()),(\"classifier\",LogisticRegression(max_iter=500))])\ncv=StratifiedKFold(n_splits=3,shuffle=True,random_state=17)",
        "tests": "from sklearn.model_selection import GridSearchCV as _GSCV\nassert isinstance(search,_GSCV) and search.scoring==\"roc_auc\" and search.refit is True\nassert search.param_grid=={\"classifier__C\":[0.1,1.0,10.0]}\nassert len(search.cv_results_[\"params\"])==3 and search.n_splits_==3\nassert best_model is search.best_estimator_\nassert int(best_model.named_steps[\"scaler\"].n_samples_seen_)==len(X)",
        "hint": "Use double underscores to reach an estimator parameter within a pipeline.",
        "explanation": "Refit trains the chosen configuration on the complete training partition."
      },
      {
        "id": "c22-l3",
        "title": "Inspect permutation importance stability",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Run permutation_importance on the already fitted estimator <code>fitted_model</code> and X_valid/y_valid with scoring=\"accuracy\", n_repeats=5, random_state=7. Save <code>result</code>, <code>importance</code> (mean per feature), <code>uncertainty</code> (standard deviation per feature), and <code>stable_features</code> (list of indices with mean minus 2×SD greater than zero). This is a descriptive inspection rule.</p>",
        "starter": "from sklearn.inspection import permutation_importance\n# TODO",
        "solution": "from sklearn.inspection import permutation_importance\nresult=permutation_importance(fitted_model,X_valid,y_valid,scoring=\"accuracy\",n_repeats=5,random_state=7)\nimportance=result.importances_mean\nuncertainty=result.importances_std\nstable_features=np.flatnonzero(importance-2*uncertainty>0).tolist()",
        "setup": "import numpy as np\nfrom sklearn.linear_model import LogisticRegression\nrng=np.random.default_rng(7)\nx0=np.tile(np.array([-3.,-2.,-1.,1.,2.,3.]),20)\nX_train=np.column_stack([x0,rng.normal(size=len(x0))])\ny_train=(x0>0).astype(int)\nfitted_model=LogisticRegression(C=10,max_iter=500).fit(X_train,y_train)\nX_valid=np.column_stack([x0,rng.normal(size=len(x0))])\ny_valid=(x0>0).astype(int)",
        "tests": "from sklearn.inspection import permutation_importance as _pi\n_reference=_pi(fitted_model,X_valid,y_valid,scoring=\"accuracy\",n_repeats=5,random_state=7)\nassert np.allclose(importance,_reference.importances_mean)\nassert np.allclose(uncertainty,_reference.importances_std)\nassert result.importances.shape==(2,5) and stable_features==[0]",
        "hint": "Use importances_mean, importances_std, and a condition on feature indices.",
        "explanation": "Repeat variation describes sensitivity to shuffling the same data."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "An imputer is fitted on all 12,000 training rows before cross-validation. The final test remains unopened. What risk remains?",
          "options": [
            "CV can be optimistic because its validation rows influenced imputation.",
            "There is no risk because the final test remains unopened.",
            "The fold training uses the final test labels.",
            "The issue goes away if the median is stable."
          ],
          "answer": 0,
          "explanation": "Cross-validation needs to reproduce the full fitting procedure within each fold."
        },
        {
          "question": "With 5% churn, a team oversamples before creating folds. What is a better design?",
          "options": [
            "Oversample both sides with separate seeds.",
            "Keep validation representative and resample only within each training fold.",
            "Shuffle the combined oversampled dataset again.",
            "Run CV only on examples removed from training."
          ],
          "answer": 1,
          "explanation": "Related or duplicated examples can cross the boundary if resampling happens first."
        },
        {
          "question": "Shuffling visits_7d barely changes validation score. visits_14d is highly correlated with it. What is plausible?",
          "options": [
            "Visit data have no useful information.",
            "visits_7d causes churn.",
            "The two features can substitute for each other, lowering individual importance.",
            "The model is calibrated because importance is small."
          ],
          "answer": 2,
          "explanation": "The correlated feature can preserve information after its counterpart is shuffled."
        },
        {
          "question": "A team tries 80 configurations and wants to report the best CV score as final performance. What evaluation supports that claim?",
          "options": [
            "Try more configurations until the best score stabilizes.",
            "Report the best CV score as independent by definition.",
            "Report the selected model’s training accuracy.",
            "Use an untouched test or an outer CV loop that evaluates selection."
          ],
          "answer": 3,
          "explanation": "The winning score was selected on those folds, so it is not an independent estimate."
        },
        {
          "question": "Two models have similar mean CV scores. One performs poorly on a fold containing a new region. What next?",
          "options": [
            "Drop the low-scoring fold.",
            "Inspect region coverage, labels, and split design, and report performance by region.",
            "Increase regularization and assume the issue is solved.",
            "Include the new region in training before evaluating that same fold."
          ],
          "answer": 1,
          "explanation": "Aggregate performance can hide a deployment-relevant failure."
        }
      ],
      "challenge": {
        "id": "c22-exam",
        "title": "Tune for customers the model has never seen",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Build Pipeline <code>model</code> with <code>scaler</code> StandardScaler and <code>classifier</code> LogisticRegression(max_iter=500). Create GridSearchCV <code>search</code> using C values [0.1,1.0], scoring=\"average_precision\", and GroupKFold(n_splits=3). Fit X_train/y_train with <code>groups=customer_train</code>. Save class-1 probabilities for X_test as <code>risk</code>.</p>",
        "starter": "from sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import GroupKFold, GridSearchCV\n# TODO",
        "solution": "from sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import GroupKFold, GridSearchCV\nmodel=Pipeline([(\"scaler\",StandardScaler()),(\"classifier\",LogisticRegression(max_iter=500))])\nsearch=GridSearchCV(model,{\"classifier__C\":[0.1,1.0]},scoring=\"average_precision\",cv=GroupKFold(n_splits=3))\nsearch.fit(X_train,y_train,groups=customer_train)\npositive_index=list(search.classes_).index(1)\nrisk=search.predict_proba(X_test)[:,positive_index]",
        "setup": "import numpy as np\ncustomer_train=np.repeat(np.arange(6),4)\nactivity=np.repeat([2.,4.,7.,3.,9.,1.],4)+np.tile([.1,.2,.4,.6],6)\nsupport=np.tile([1.,2.,3.,6.],6)\nX_train=np.column_stack([activity,support])\ny_train=(support>5).astype(int)\nX_test=np.array([[2.,1.],[9.,7.]])",
        "tests": "from sklearn.model_selection import GridSearchCV as _GSCV, GroupKFold as _GroupKFold\nassert isinstance(search,_GSCV) and isinstance(search.cv,_GroupKFold) and search.cv.n_splits==3\nassert search.param_grid=={\"classifier__C\":[0.1,1.0]} and search.scoring==\"average_precision\"\nassert int(search.best_estimator_.named_steps[\"scaler\"].n_samples_seen_)==len(X_train)\nfor _tr,_va in search.cv.split(X_train,y_train,groups=customer_train):\n    assert not set(customer_train[_tr]) & set(customer_train[_va])\nassert np.shape(risk)==(2,) and np.allclose(risk,search.predict_proba(X_test)[:,list(search.classes_).index(1)])",
        "hint": "Pass the customer groups into search.fit and use classes_ to locate class 1.",
        "explanation": "Grouped validation evaluates generalization to new customers rather than repeated snapshots."
      }
    },
    "resources": [
      {
        "title": "scikit-learn: Cross-validation",
        "url": "https://scikit-learn.org/stable/modules/cross_validation.html"
      },
      {
        "title": "scikit-learn: Hyperparameter search",
        "url": "https://scikit-learn.org/stable/modules/grid_search.html"
      },
      {
        "title": "scikit-learn: Permutation importance",
        "url": "https://scikit-learn.org/stable/modules/permutation_importance.html"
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
          2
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
        2
      ]
    }
  },
  {
    "id": "c23",
    "order": 23,
    "title": "Clustering, PCA, and time-aware validation",
    "track": "Machine Learning",
    "level": "Lanjut",

    "summary": "Explore unlabeled structure while keeping evaluation and features faithful to when information becomes available.",
    "objectives": [
      "Compare cluster profiles independent of label numbering.",
      "Transform held-out data using a training-only PCA.",
      "Implement chronological folds and rolling baselines with delayed labels."
    ],
    "lessons": [
      {
        "title": "Cluster observations and compare profiles",
        "body": "<p>K-means groups rows around centroids by minimizing squared distances. A large-scale feature can dominate the distances, so scale features when their units differ and both should matter. Use an explicit random_state and n_init to make the experiment repeatable. Cluster numbers are arbitrary and can switch between runs.</p><pre><code>import numpy as np\nfrom sklearn.cluster import KMeans\nX = np.array([[1,1],[1,2],[2,1],[8,8],[8,9],[9,8]])\nkm = KMeans(n_clusters=2,n_init=10,random_state=11)\nlabels = km.fit_predict(X)\nprint(len(set(labels))) # 2\nprint(labels[0]==labels[2], labels[0]!=labels[-1]) # True True\nprint(km.cluster_centers_.shape) # (2, 2)</code></pre><p>For comparisons across months, use consistent feature definitions and compare centroid profiles instead of numeric labels. Test stability across seeds, check group sizes, and verify whether acting on a segment is valuable. Outliers and correlated inputs can make the result less useful.</p>"
      },
      {
        "title": "Reduce dimensions without fitting on the test set",
        "body": "<p>PCA finds orthogonal directions that explain feature variation. Explained variance measures variation in inputs, not performance on a target. If PCA is part of a prediction pipeline, learn its directions and scaling on training folds only. A small-variance direction may be important for the target.</p><pre><code>import numpy as np\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.decomposition import PCA\ntrain = np.array([[1.,3.],[2.,6.],[3.,9.]])\nnew = np.array([[4.,12.],[5.,15.]])\nscale = StandardScaler().fit(train)\ntrain_scaled = scale.transform(train)\npca = PCA(n_components=1).fit(train_scaled)\nz_train = pca.transform(train_scaled)\nz_new = pca.transform(scale.transform(new))\nprint(z_train.shape, z_new.shape) # (3, 1) (2, 1)\nprint(round(pca.explained_variance_ratio_.sum(),4)) # 1.0</code></pre><p>The example has two perfectly collinear features. On other data one component may retain less variance. The sign of a principal component can flip while encoding the same direction. Compare the full model with and without PCA on identical validation rows.</p>"
      },
      {
        "title": "Respect chronology, label delays, and monitoring limits",
        "body": "<p>Sort data by time before building folds. If labels take time to arrive, use a cutoff based on when labels are available. For regular daily data, <code>TimeSeriesSplit</code> takes a gap in rows. Irregularly spaced events require checking timestamps directly.</p><pre><code>import numpy as np\nfrom sklearn.model_selection import TimeSeriesSplit\nrows = np.arange(12).reshape(-1,1)\ncv = TimeSeriesSplit(n_splits=2, test_size=3, gap=1)\nfolds = list(cv.split(rows))\nprint([len(tr) for tr,va in folds]) # [5, 8]\nprint([len(va) for tr,va in folds]) # [3, 3]\nprint([min(va)-max(tr)-1 for tr,va in folds]) # [1, 1]\n\n# Predict at i=4 with a two-position window and delay=1.\nvalues = [6,None,10,40,90]\ni, window, delay = 4, 2, 1\nend = max(0,i-delay)\nstart = max(0,end-window)\nusable = [v for v in values[start:end] if v is not None]\nprint(usable, sum(usable)/len(usable) if usable else None) # [10], 10.0</code></pre><p>Python slices exclude the right endpoint. With delay one, index i−1 is excluded. Skip missing values within the slice and return None when it has no valid values. Do not widen the window to replace a missing observation. For a model in use, a shift in scores warrants checking feature quality, affected slices, and operational guardrails. Accuracy cannot be confirmed until labels mature.</p><h3>Independent practice</h3><p>Build a 14-day series with missing values and delayed outcomes. Change a future value sharply and confirm earlier predictions stay fixed. Document why a one-row gap matches a one-day delay only when observations are daily.</p>"
      }
    ],
    "labs": [
      {
        "id": "c23-l1",
        "title": "Fit and inspect two clusters",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Fit KMeans on X with n_clusters=2, n_init=10, random_state=7. Save estimator <code>km</code> and <code>labels</code> returned by fit_predict. These features already use the same scale.</p>",
        "starter": "from sklearn.cluster import KMeans\n# TODO",
        "solution": "from sklearn.cluster import KMeans\nkm=KMeans(n_clusters=2,n_init=10,random_state=7)\nlabels=km.fit_predict(X)",
        "setup": "import numpy as np\nX=np.array([[0.,0.],[0.,1.],[1.,0.],[10.,10.],[10.,11.],[11.,10.]])",
        "tests": "from sklearn.cluster import KMeans as _KM\nassert isinstance(km,_KM) and km.n_clusters==2 and km.n_init==10 and km.random_state==7\nassert len(labels)==6 and len(set(labels))==2\nassert len(set(labels[:3]))==1 and len(set(labels[3:]))==1 and labels[0]!=labels[3]",
        "hint": "Check cluster membership without assuming that a group will get label 0.",
        "explanation": "Cluster numbers can swap without changing the partition."
      },
      {
        "id": "c23-l2",
        "title": "Apply PCA fitted only on training data",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Fit StandardScaler <code>scaler</code> on X_train, then fit <code>pca</code> PCA(n_components=1) on scaled training rows. Save <code>Z_train</code>, <code>Z_test</code>, and scalar <code>variance_kept</code> as the sum of explained_variance_ratio_.</p>",
        "starter": "from sklearn.preprocessing import StandardScaler\nfrom sklearn.decomposition import PCA\n# TODO",
        "solution": "from sklearn.preprocessing import StandardScaler\nfrom sklearn.decomposition import PCA\nscaler=StandardScaler().fit(X_train)\nscaled=scaler.transform(X_train)\npca=PCA(n_components=1).fit(scaled)\nZ_train=pca.transform(scaled)\nZ_test=pca.transform(scaler.transform(X_test))\nvariance_kept=pca.explained_variance_ratio_.sum()",
        "setup": "import numpy as np\nX_train=np.array([[1.,2.],[2.,4.],[3.,6.],[4.,8.]])\nX_test=np.array([[5.,10.],[6.,12.]])",
        "tests": "assert np.allclose(scaler.mean_,[2.5,5.]) and int(scaler.n_samples_seen_)==4\nassert pca.n_components==1 and pca.n_samples_==4\nassert Z_train.shape==(4,1) and Z_test.shape==(2,1)\nassert np.allclose(Z_test,pca.transform(scaler.transform(X_test)))\nassert np.isclose(variance_kept,1.0)",
        "hint": "Use transform, not fit, for test rows.",
        "explanation": "Scaling and PCA both have fitted parameters that must remain independent of test."
      },
      {
        "id": "c23-l3",
        "title": "Add a two-day gap to chronological folds",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>X is sorted and each row is a day. Create <code>cv</code> as TimeSeriesSplit(n_splits=3, test_size=3, gap=2). Save <code>folds</code> as a list of cv.split(X) results, plus lists <code>train_sizes</code>, <code>valid_sizes</code>, and <code>gap_sizes</code> counting positions between the last train and first validation index.</p>",
        "starter": "from sklearn.model_selection import TimeSeriesSplit\n# TODO",
        "solution": "from sklearn.model_selection import TimeSeriesSplit\ncv=TimeSeriesSplit(n_splits=3,test_size=3,gap=2)\nfolds=list(cv.split(X))\ntrain_sizes=[len(tr) for tr,va in folds]\nvalid_sizes=[len(va) for tr,va in folds]\ngap_sizes=[int(min(va)-max(tr)-1) for tr,va in folds]",
        "setup": "import numpy as np\nX=np.arange(36).reshape(18,2)",
        "tests": "from sklearn.model_selection import TimeSeriesSplit as _TSS\nassert isinstance(cv,_TSS) and cv.n_splits==3 and cv.test_size==3 and cv.gap==2\nassert len(folds)==3 and train_sizes==[7,10,13] and valid_sizes==[3,3,3] and gap_sizes==[2,2,2]\nfor tr,va in folds:\n    assert min(va)-max(tr)==3 and not set(tr)&set(va)",
        "hint": "Subtract one from the difference between the boundary indices.",
        "explanation": "A gap gives labels time to become observable before the validation period."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "Cluster 0 represents high spend in March and low spend in April. How should you compare the segments?",
          "options": [
            "Match by the numeric label.",
            "Compare centroid profiles using consistent features and match corresponding groups.",
            "Sort the numeric labels before fitting.",
            "Conclude the high-spend group shrank without checking membership."
          ],
          "answer": 1,
          "explanation": "Cluster numbering can change independently of the profiles."
        },
        {
          "question": "Two PCA components explain 90% of input variance, but churn recall falls. What supports a decision?",
          "options": [
            "Choose PCA because 90% variance means 90% accuracy.",
            "Choose PCA because the components are uncorrelated.",
            "Compare pipelines with and without PCA on the same validation rows.",
            "Fit PCA on train and test together to restore recall."
          ],
          "answer": 2,
          "explanation": "PCA optimizes input variance and may discard signal relevant to the target."
        },
        {
          "question": "A cancellation label becomes known seven days after a transaction. Validation begins June 1. Which training rows are eligible?",
          "options": [
            "All transactions through May 31, even if their labels arrive later.",
            "All transactions through June 1 if their features are complete.",
            "Rows whose labels are already available at the June 1 cutoff.",
            "Random rows from all dates because timestamp is a feature."
          ],
          "answer": 2,
          "explanation": "The cutoff must consider label availability, not just event time."
        },
        {
          "question": "A forecast runs before today’s sales. Its seven-day rolling mean includes today. What change prevents leakage?",
          "options": [
            "Shift by one period within each group and in date order before rolling.",
            "Use next week’s mean to fill today.",
            "Use a fourteen-day window to dilute leakage.",
            "Sort dates after computing the rolling feature."
          ],
          "answer": 0,
          "explanation": "The feature must exclude outcomes that are unknown when the forecast runs."
        },
        {
          "question": "Score distributions shift after a campaign, but new labels have not matured. What is a useful response?",
          "options": [
            "State that accuracy fell by a fixed amount based on scores alone.",
            "Increase the threshold without checking capacity or labels.",
            "Ignore the change until every label arrives.",
            "Check input quality and slice-level drift, monitor guardrails, and measure performance when labels mature."
          ],
          "answer": 3,
          "explanation": "Drift is a signal to investigate and does not quantify performance by itself."
        }
      ],
      "challenge": {
        "id": "c23-exam",
        "title": "Build a rolling baseline with delayed labels",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Write <code>previous_mean(values, window, label_delay=0)</code>. At index i, take at most window positions ending just before <code>i-label_delay</code>, with no negative indices. With delay 1, index i-1 is unavailable. Exclude None values inside the window without expanding it. Return None when no usable values remain. Return a list of the same length and do not mutate input. window is positive and delay is nonnegative.</p>",
        "starter": "def previous_mean(values, window, label_delay=0):\n    pass",
        "solution": "def previous_mean(values, window, label_delay=0):\n    result=[]\n    for i in range(len(values)):\n        end=max(0,i-label_delay)\n        start=max(0,end-window)\n        history=[value for value in values[start:end] if value is not None]\n        result.append(sum(history)/len(history) if history else None)\n    return result",
        "setup": "",
        "tests": "assert previous_mean([10,20,30,100],2)==[None,10.0,15.0,25.0]\nassert previous_mean([10,20,30,100],2,1)==[None,None,10.0,15.0]\nassert previous_mean([],3,2)==[]\nassert previous_mean([5],1,2)==[None]\n_input=[2,None,4,None,8]\nassert previous_mean(_input,1)==[None,2.0,None,4.0,None] and _input==[2,None,4,None,8]\nassert previous_mean([5,None,0,3],2,1)==[None,None,5.0,5.0]",
        "hint": "Compute the right endpoint first, then the left endpoint.",
        "explanation": "Event time and label availability time can differ. Use only information available at prediction time."
      }
    },
    "resources": [
      {
        "title": "scikit-learn: Clustering",
        "url": "https://scikit-learn.org/stable/modules/clustering.html"
      },
      {
        "title": "scikit-learn: PCA",
        "url": "https://scikit-learn.org/stable/modules/decomposition.html#pca"
      },
      {
        "title": "scikit-learn: Time series split",
        "url": "https://scikit-learn.org/stable/modules/cross_validation.html#time-series-split"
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
        ]
      ],
      "exam": [
        3
      ]
    }
  },
  {
    "id": "c24",
    "order": 24,
    "title": "Professional workflow, dashboards, and portfolio evidence",
    "track": "Karier",
    "level": "Lanjut",

    "summary": "Deliver a KPI that a teammate can reproduce, explain, and trace back to the source rows.",
    "objectives": [
      "Validate grain, IDs, and revenue types before reporting.",
      "Aggregate a KPI from its numerator and denominator.",
      "Build reproducible splits and communicate evidence with appropriate caveats."
    ],
    "lessons": [
      {
        "title": "Audit transaction keys and classify revenue values",
        "body": "<p>State the grain first. If rows represent order items, an order ID can repeat legitimately. A count of item rows does not measure the number of orders. To count orders, use distinct IDs under the same filter or aggregate to order grain first. If each row should be an order, duplicate IDs are an audit issue.</p><pre><code>rows = [{\"id\":\" A \", \"revenue\":12}, {\"id\":\"A\",\"revenue\":None},\n        {\"id\":\"B\",\"revenue\":-4}, {\"id\":\"C\",\"revenue\":True}]\nseen = set()\nduplicates = 0\nmissing = 0\nfor row in rows:\n    key = row[\"id\"].strip()\n    duplicates += int(key in seen)\n    seen.add(key)\n    missing += int(row[\"revenue\"] is None)\nprint(duplicates, missing) # 1, 1; raw missingness includes duplicate rows</code></pre><pre><code>raw = [{\"id\":\"B\",\"revenue\":3},{\"id\":\"B\",\"revenue\":None}]\nseen = set()\nduplicate_count = missing_count = 0\nfor row in raw:\n    key = row[\"id\"]\n    duplicate_count += int(key in seen)\n    seen.add(key)\n    missing_count += int(row[\"revenue\"] is None)\nprint(duplicate_count, missing_count) # 1 1</code></pre><p>An audit of the raw file can count missing amounts on every row. A report that keeps the first record per ID must classify amounts after deduplication. Decide which policy applies before writing the code. Strip surrounding spaces, reject empty or nonstring IDs, and retain valid refunds and recorded zeros.</p><pre><code>import math\n\ndef classify_amount(v):\n    if v is None:\n        return \"missing\"\n    if isinstance(v,bool) or not isinstance(v,(int,float)):\n        return \"invalid\"\n    if isinstance(v,float) and not math.isfinite(v):\n        return \"invalid\"\n    return \"valid\"\n\nprint([classify_amount(v) for v in [None,\"8\",False,float(\"inf\"),0,-4]])\n# missing, invalid, invalid, invalid, valid, valid</code></pre><p>Python bool is a subclass of int, so check bool explicitly. Quarantine records by reason and reconcile counts: source rows equal invalid IDs plus duplicate rows plus accepted unique IDs. Unique records can still have missing or invalid revenue.</p><pre><code>rows = [{\"id\":None,\"amount\":8},{\"id\":\" X \",\"amount\":-2},\n        {\"id\":\"X\",\"amount\":40},{\"id\":\"Y\",\"amount\":None}]\nseen, retained = set(), []\nbad_ids = repeats = 0\nfor row in rows:\n    key = row[\"id\"]\n    if not isinstance(key,str) or not key.strip():\n        bad_ids += 1\n        continue\n    key = key.strip()\n    if key in seen:\n        repeats += 1\n        continue\n    seen.add(key)\n    retained.append(row[\"amount\"])\nprint(bad_ids, repeats, retained) # 1 1 [-2, None]\nassert len(rows)==bad_ids+repeats+len(retained)</code></pre>"
      },
      {
        "title": "Define and explain a dashboard KPI",
        "body": "<p>Write the metric definition before building the chart. Record numerator, denominator, grain, filters, time window, and refresh. For conversion, sum conversions and visitors separately before dividing. An empty population has an undefined rate.</p><pre><code>groups = [{\"segment\":\"search\",\"visitors\":20,\"conversions\":8},\n          {\"segment\":\"direct\",\"visitors\":80,\"conversions\":12}]\nvisitors = sum(row[\"visitors\"] for row in groups)\nconversions = sum(row[\"conversions\"] for row in groups)\nrate = conversions / visitors if visitors else None\nprint((visitors,conversions,rate)) # (100, 20, 0.2)</code></pre><p>The mean of segment rates would weight a small segment equally with a large one. Use an identical scope for the totals. A decline after ad traffic increases may reflect the channel mix. Compare funnel rates within channel and period before attributing the decline to a specific change.</p>"
      },
      {
        "title": "Make an analysis reproducible from clean inputs",
        "body": "<p>A seed makes a shuffle repeatable for the same input order. If two extracts have the same IDs in different orders, canonicalize the list before shuffling. Use a local random generator to avoid changing global random state.</p><pre><code>import random\nids = [\"b\",\"d\",\"a\",\"b\",\"c\"]\ncanonical = sorted(set(ids))\nrng = random.Random(10)\nrng.shuffle(canonical)\nn_test = int(len(canonical)*.25)\ntest, train = canonical[:n_test], canonical[n_test:]\nassert len(test)==1 and len(train)==3\nassert not (set(test) &amp; set(train))\nassert ids == [\"b\",\"d\",\"a\",\"b\",\"c\"]</code></pre><p>Check an empty ID list and a reversed input. Document assumptions, data source, cleaning decisions, environment, and commands in a README. Write cleaning rules as code, measure their effect on record counts, then rerun from a clean session. Show results and reconciliation checks alongside the memo.</p><h3>Independent practice</h3><p>Ask a peer to reproduce one portfolio KPI using only your README and input files. Give them a file with a blank ID, an ID with whitespace, a duplicate, None, a string amount, a nonfinite amount, a bool, and a valid refund. Record how each record is accounted for.</p>"
      }
    ],
    "labs": [
      {
        "id": "c24-l1",
        "title": "Audit duplicate IDs and missing revenue",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Write <code>validate_orders(rows)</code>. Each dict has id and revenue. Return <code>{\"duplicate_ids\": n, \"missing_revenue\": m}</code>. Count every ID occurrence after its first and every None revenue, including on duplicate rows. Return two zeros for empty input.</p>",
        "starter": "def validate_orders(rows):\n    pass",
        "solution": "def validate_orders(rows):\n    seen=set()\n    duplicates=0\n    missing=0\n    for row in rows:\n        if row[\"id\"] in seen:\n            duplicates+=1\n        seen.add(row[\"id\"])\n        if row[\"revenue\"] is None:\n            missing+=1\n    return {\"duplicate_ids\":duplicates,\"missing_revenue\":missing}",
        "setup": "",
        "tests": "assert validate_orders([{\"id\":1,\"revenue\":10},{\"id\":1,\"revenue\":None},{\"id\":1,\"revenue\":0},{\"id\":2,\"revenue\":5}])=={\"duplicate_ids\":2,\"missing_revenue\":1}\nassert validate_orders([])=={\"duplicate_ids\":0,\"missing_revenue\":0}\nassert validate_orders([{\"id\":\"a\",\"revenue\":0}])=={\"duplicate_ids\":0,\"missing_revenue\":0}",
        "hint": "Use a set to record IDs and count None independently.",
        "explanation": "Repeated occurrences and missing amounts are separate audit dimensions."
      },
      {
        "id": "c24-l2",
        "title": "Aggregate conversion with the correct denominator",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>Write <code>conversion_report(groups)</code> for a list of dicts with segment, visitors, and conversions. Return total <code>visitors</code>, total <code>conversions</code>, and <code>rate</code> as total conversions divided by total visitors, or None for zero visitors.</p>",
        "starter": "def conversion_report(groups):\n    pass",
        "solution": "def conversion_report(groups):\n    visitors=sum(g[\"visitors\"] for g in groups)\n    conversions=sum(g[\"conversions\"] for g in groups)\n    return {\"visitors\":visitors,\"conversions\":conversions,\"rate\":conversions/visitors if visitors else None}",
        "setup": "",
        "tests": "_r=conversion_report([{\"segment\":\"A\",\"visitors\":10,\"conversions\":5},{\"segment\":\"B\",\"visitors\":90,\"conversions\":9}])\nassert _r[\"visitors\"]==100 and _r[\"conversions\"]==14 and abs(_r[\"rate\"]-.14)<1e-12\nassert conversion_report([])=={\"visitors\":0,\"conversions\":0,\"rate\":None}\nassert conversion_report([{\"segment\":\"X\",\"visitors\":0,\"conversions\":0}])[\"rate\"] is None",
        "hint": "Sum both counts before dividing.",
        "explanation": "Each visitor has the same weight in the overall rate."
      },
      {
        "id": "c24-l3",
        "title": "Make the ID split independent of export order",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Write <code>split_ids(ids, test_fraction=0.25, seed=42)</code> for string IDs. Deduplicate and sort, then shuffle with random.Random(seed). Take int(unique_count × test_fraction) entries at the front for test and the rest for train. Return a tuple (train_ids, test_ids) of lists. Do not mutate the input or global random state.</p>",
        "starter": "import random\ndef split_ids(ids, test_fraction=0.25, seed=42):\n    pass",
        "solution": "import random\ndef split_ids(ids, test_fraction=0.25, seed=42):\n    copied=sorted(set(ids))\n    random.Random(seed).shuffle(copied)\n    n_test=int(len(copied)*test_fraction)\n    return copied[n_test:],copied[:n_test]",
        "setup": "",
        "tests": "import random as _random\n_original=[\"C\",\"A\",\"B\",\"D\",\"A\",\"H\",\"G\",\"E\",\"F\",\"B\"]\n_copy=list(_original)\n_state=_random.getstate()\n_a=split_ids(_original,.25,42)\n_b=sorted(set(_original)); _random.Random(42).shuffle(_b)\nassert _a==(_b[2:],_b[:2])\nassert split_ids(list(reversed(_original)),.25,42)==_a and _original==_copy\nassert not set(_a[0])&set(_a[1]) and _random.getstate()==_state\nassert split_ids([],.25,1)==([],[])",
        "hint": "Canonicalize the IDs before shuffling.",
        "explanation": "A seed alone does not keep split membership stable when the input order changes."
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A dashboard uses COUNT(order_id) after joining order items. Some orders have multiple items. What correction measures orders?",
          "options": [
            "Count distinct order IDs within the intended filter or aggregate to order grain first.",
            "Drop orders that have more than one item.",
            "Count item_id and label the result orders.",
            "Sum order_id with a date filter."
          ],
          "answer": 0,
          "explanation": "Order IDs repeat at item grain. Match the metric to its intended grain and filters."
        },
        {
          "question": "Segment A has 5 conversions out of 10 visits. B has 9 out of 90. The dashboard shows 30% overall. What does the audit show?",
          "options": [
            "30% is correct because both segments are valid.",
            "Overall conversion is 14 from 100, or 14%.",
            "Overall conversion is 10% because B is larger.",
            "Overall conversion is 50% because A has the best rate."
          ],
          "answer": 1,
          "explanation": "Add the numerators and denominators before dividing."
        },
        {
          "question": "A notebook uses an undocumented manual rule to remove outliers and its output cannot be reproduced. What helps a teammate verify it?",
          "options": [
            "Save only the final chart.",
            "Commit the raw files and let the reviewer guess the steps.",
            "Encode the cleaning rule, record its rationale and effect, and rerun from clean inputs.",
            "Keep preprocessing in the notebook’s interactive state."
          ],
          "answer": 2,
          "explanation": "A reviewer needs to inspect the decision and reproduce its effect."
        },
        {
          "question": "Mobile conversion falls as ad traffic rises. What does the dashboard support?",
          "options": [
            "Ads caused the checkout to break.",
            "The checkout design should be reversed immediately.",
            "The dashboard reveals no useful pattern.",
            "The decline coincides with a change in traffic mix. Compare funnels by channel and period before claiming cause."
          ],
          "answer": 3,
          "explanation": "The data support investigating composition changes, not a causal claim."
        },
        {
          "question": "A reviewer opens the portfolio in a clean environment. Which evidence is easiest to verify?",
          "options": [
            "Run commands, data source, KPI definitions, measured results, and reconciliation checks",
            "A leaderboard screenshot and model name",
            "A video demo without data or method",
            "A notebook depending on objects saved in the analyst’s console"
          ],
          "answer": 0,
          "explanation": "A reproducible artifact connects the inputs, implementation, results, and checks."
        }
      ],
      "challenge": {
        "id": "c24-exam",
        "title": "Build an auditable revenue report with quarantine counts",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Write <code>summarize_orders(rows)</code> for rows with id and revenue. IDs must be nonempty strings after strip. Count and discard invalid IDs as <code>invalid_id</code>. Deduplicate by stripped ID, retaining the first record and counting the rest as <code>duplicate_rows</code>. Among unique records, count None as <code>missing_revenue</code>, and nonfinite or non-int/float amounts and bool values as <code>invalid_revenue</code>. Sum valid amounts, including zero and refunds, as <code>net_revenue</code>. Return those five fields and <code>unique_orders</code>, the count of distinct valid IDs. Do not change the input.</p>",
        "starter": "def summarize_orders(rows):\n    pass",
        "solution": "def summarize_orders(rows):\n    seen=set()\n    report={\"unique_orders\":0,\"duplicate_rows\":0,\"missing_revenue\":0,\"invalid_id\":0,\"invalid_revenue\":0,\"net_revenue\":0}\n    for row in rows:\n        key=row[\"id\"]\n        if not isinstance(key,str) or not key.strip():\n            report[\"invalid_id\"]+=1\n            continue\n        key=key.strip()\n        if key in seen:\n            report[\"duplicate_rows\"]+=1\n            continue\n        seen.add(key)\n        amount=row[\"revenue\"]\n        if amount is None:\n            report[\"missing_revenue\"]+=1\n        elif isinstance(amount,bool) or not isinstance(amount,(int,float)) or (isinstance(amount,float) and not math.isfinite(amount)):\n            report[\"invalid_revenue\"]+=1\n        else:\n            report[\"net_revenue\"]+=amount\n    report[\"unique_orders\"]=len(seen)\n    return report",
        "setup": "import math",
        "tests": "import copy\n_rows=[{\"id\":\" A \",\"revenue\":100},{\"id\":\"A\",\"revenue\":999},{\"id\":\"B\",\"revenue\":None},{\"id\":\"C\",\"revenue\":-20},{\"id\":\"B \",\"revenue\":40},{\"id\":\"  \",\"revenue\":8},{\"id\":None,\"revenue\":3},{\"id\":\"D\",\"revenue\":True},{\"id\":\"E\",\"revenue\":float(\"inf\")},{\"id\":\"F\",\"revenue\":\"1.5\"},{\"id\":\"G\",\"revenue\":0}]\n_original=copy.deepcopy(_rows)\nassert summarize_orders(_rows)=={\"unique_orders\":7,\"duplicate_rows\":2,\"missing_revenue\":1,\"invalid_id\":2,\"invalid_revenue\":3,\"net_revenue\":80}\nassert _rows==_original\nassert summarize_orders([])=={\"unique_orders\":0,\"duplicate_rows\":0,\"missing_revenue\":0,\"invalid_id\":0,\"invalid_revenue\":0,\"net_revenue\":0}\nassert summarize_orders([{\"id\":\"x\",\"revenue\":False},{\"id\":\"x\",\"revenue\":8}])=={\"unique_orders\":1,\"duplicate_rows\":1,\"missing_revenue\":0,\"invalid_id\":0,\"invalid_revenue\":1,\"net_revenue\":0}",
        "hint": "Normalize and validate IDs, then deduplicate, then classify the retained revenue values.",
        "explanation": "Separate quarantine reasons make transaction counts and revenue auditable."
      }
    },
    "resources": [
      {
        "title": "Git: Pro Git book",
        "url": "https://git-scm.com/book/en/v2"
      },
      {
        "title": "Python: random documentation",
        "url": "https://docs.python.org/3/library/random.html"
      },
      {
        "title": "scikit-learn: Common pitfalls",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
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
        ]
      ],
      "exam": [
        1
      ]
    }
  }
];
