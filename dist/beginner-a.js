export const beginnerA = [
  {
    "id": "b01",
    "order": -3,
    "title": "Start here: your first Python program",
    "track": "Fondasi",
    "level": "Pemula",

    "summary": "Run one line of Python, read its output, and build up to a small calculation using variables.",
    "objectives": [
      "Run code and distinguish what you type from what Python prints.",
      "Store values in variables and distinguish strings, integers, and decimals.",
      "Combine numeric operations to calculate a transaction total."
    ],
    "lessons": [
      {
        "title": "Run one line and read the output",
        "body": "<p>Open a hands-on editor. Type the code below, then select <strong>Run</strong>. The first run may take a moment while the browser loads Python. Code belongs in the editor. The result appears in the output area.</p><pre><code>print(\"Ready to learn\")</code></pre><p><strong>Expected output</strong></p><pre><code>Ready to learn</code></pre><ol><li><code>print</code> asks Python to display a value.</li><li>The parentheses enclose what you want to display.</li><li>Quotes mark text. Python displays the words without the quotation marks.</li></ol><p>Python reads these lines from top to bottom. You can change the words in quotes and run again.</p><pre><code>print(\"Loading sales\")\nprint(\"Sales loaded\")</code></pre><p><strong>Expected output</strong></p><pre><code>Loading sales\nSales loaded</code></pre><p>If you omit a closing quote or parenthesis, Python reports a syntax error. Check the line named in the error, repair the punctuation, and run again. In a graded lab, <strong>Check answer</strong> also verifies the values named in the instructions.</p>"
      },
      {
        "title": "Store values and choose the right type",
        "body": "<p>A variable is a name you give to a value. On the left of <code>=</code> is the name. Python evaluates the right side and stores its value under that name. Use underscores to separate words in names such as <code>item_count</code>. Write the variable name without quotes when you want its value.</p><pre><code>store_name = \"North kiosk\"\nitem_count = 4\nprint(store_name)\nprint(item_count)\nprint(\"item_count\")</code></pre><p><strong>Expected output</strong></p><pre><code>North kiosk\n4\nitem_count</code></pre><p><code>4</code> is an integer (<code>int</code>), <code>2.5</code> is a floating-point number (<code>float</code>), and <code>\"4\"</code> is a string (<code>str</code>). A CSV import may provide numbers as strings. Use <code>int</code> for whole-number text, <code>float</code> for decimal text, and <code>str</code> to make a text label from a numeric value.</p><pre><code>raw_count = \"4\"\ncount = int(raw_count)\nraw_price = \"2.5\"\nprice = float(raw_price)\nprint(raw_count + \"1\")\nprint(count + 1)\nprint(\"Price: \" + str(price))</code></pre><p><strong>Expected output</strong></p><pre><code>41\n5\nPrice: 2.5</code></pre><p><code>+</code> joins two strings or adds two numbers. Joining a string and a number directly causes a <code>TypeError</code>. Choose the conversion that matches your intention.</p><p>Use <code>float(\"3.75\")</code> for decimal text. <code>int(\"3.75\")</code> raises an error because the text is not a whole number. Applying <code>int</code> to the numeric value <code>3.75</code> drops its fractional part and gives 3.</p>"
      },
      {
        "title": "Calculate in steps and check the units",
        "body": "<p>Use <code>+</code> to add, <code>-</code> to subtract, <code>*</code> to multiply, and <code>/</code> to divide. Python evaluates multiplication and division before addition and subtraction. Parentheses can group an expression when you want a different order. In Python, <code>/</code> produces a float, even when the result is a whole number.</p><pre><code>print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(12 / 3)</code></pre><p><strong>Expected output</strong></p><pre><code>14\n20\n4.0</code></pre><p>Work out a small receipt in steps. Suppose a customer buys four packs at 2.50 each, pays a 1.50 fee, and uses a 0.50 credit. First calculate the value of the packs, then apply the fee and credit. Dividing the final bill by pack count gives the amount per pack.</p><pre><code>packs = 4\nprice_per_pack = 2.5\nfee = 1.5\ncredit = 0.5\nsubtotal = packs * price_per_pack\nbill = subtotal + fee - credit\nper_pack = bill / packs\nprint(subtotal)\nprint(bill)\nprint(per_pack)</code></pre><p><strong>Expected output</strong></p><pre><code>10.0\n11.0\n2.75</code></pre><p>Before running, predict the output by calculating 4 × 2.50 first. Use a nonzero denominator when dividing. If there are zero packs, the per-pack figure is undefined. You will learn how to check that case in the next chapter.</p>"
      }
    ],
    "labs": [
      {
        "id": "b01-l1",
        "title": "Display a status message",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Store the exact text <code>Orders loaded</code> in a variable named <code>message</code>. Then use <code>print(message)</code> and check that the output shows the two words without quotes. The grader checks the stored value.</p>",
        "starter": "# Store the text in message, then print it.\n",
        "solution": "message = \"Orders loaded\"\nprint(message)",
        "tests": "assert \"message\" in globals(), \"Create a variable named message.\"\nassert message == \"Orders loaded\", \"Use the exact text Orders loaded.\"",
        "hint": "Put quotes around the text on the right of =. Use the variable name without quotes inside print().",
        "explanation": "The quotes delimit a string in code. They do not appear in the printed value.",
        "setup": "",
        "expectedSQL": ""
      },
      {
        "id": "b01-l2",
        "title": "Convert imported values",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>The input provides <code>raw_units</code> and <code>raw_price</code> as text. Store the whole count in <code>units</code> as an int and the decimal price in <code>price</code> as a float. Store <code>label</code> as the text <code>Units: 6</code>, using the converted count. Print the label.</p>",
        "starter": "# Convert the inputs and build the label.\n",
        "solution": "units = int(raw_units)\nprice = float(raw_price)\nlabel = \"Units: \" + str(units)\nprint(label)",
        "tests": "assert \"units\" in globals() and \"price\" in globals() and \"label\" in globals(), \"Create units, price, and label.\"\nassert type(units) is int and units == 6, \"units should be the integer 6.\"\nassert type(price) is float and price == 3.25, \"price should be the float 3.25.\"\nassert label == \"Units: 6\", \"Join the label prefix with the count as text.\"",
        "hint": "Use int(raw_units), float(raw_price), and str(units) for the text label.",
        "explanation": "Keep numerical values numeric until you need a display label.",
        "setup": "raw_units = \"6\"\nraw_price = \"3.25\"",
        "expectedSQL": ""
      },
      {
        "id": "b01-l3",
        "title": "Calculate a small invoice",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>The input provides a <code>quantity</code>, <code>unit_price</code>, a flat <code>fee</code>, and a flat <code>credit</code>. Calculate <code>subtotal</code> as quantity × unit_price and <code>total</code> as subtotal plus fee minus credit. Calculate <code>average_cost</code> as total divided by quantity. The quantity is positive. Print total.</p>",
        "starter": "# Compute subtotal, total, and average_cost in that order.\n",
        "solution": "subtotal = quantity * unit_price\ntotal = subtotal + fee - credit\naverage_cost = total / quantity\nprint(total)",
        "tests": "assert \"subtotal\" in globals() and \"total\" in globals() and \"average_cost\" in globals(), \"Create subtotal, total, and average_cost.\"\nassert subtotal == 22.5, \"The subtotal uses quantity times unit price.\"\nassert total == 25.0, \"Add the flat fee and subtract the flat credit.\"\nassert average_cost == 5.0, \"Divide the total by the quantity.\"",
        "hint": "A flat fee and credit apply once to the transaction. Calculate the product first.",
        "explanation": "Separating the subtotal and total makes it easier to find a missing fee or credit.",
        "setup": "quantity = 5\nunit_price = 4.5\nfee = 3.0\ncredit = 0.5",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "What appears in the output after running print(\"Stock loaded\")?",
          "options": [
            "Stock loaded",
            "\"Stock loaded\"",
            "print(\"Stock loaded\")",
            "Nothing. print only stores a value."
          ],
          "answer": 0,
          "explanation": "The quoted content is a string. print displays the text without quotation marks."
        },
        {
          "question": "After units = 6, what does print(\"units\") display?",
          "options": [
            "6",
            "\"6\"",
            "units",
            "An error because units is numeric"
          ],
          "answer": 2,
          "explanation": "Quotation marks make \"units\" literal text. print(units) would display the stored number."
        },
        {
          "question": "A file provides count_text = \"8\". Which expression returns the number 10?",
          "options": [
            "count_text + \"2\"",
            "int(count_text) + 2",
            "str(count_text) + \"2\"",
            "int(\"2\") + 10"
          ],
          "answer": 1,
          "explanation": "Convert the input to an integer before adding. Joining the strings would produce \"82\"."
        },
        {
          "question": "A price arrives as the text \"3.75\". Which conversion preserves the decimal?",
          "options": [
            "int(\"3.75\")",
            "str(\"3.75\")",
            "int(3.75)",
            "float(\"3.75\")"
          ],
          "answer": 3,
          "explanation": "float converts decimal text to a numeric value. int(\"3.75\") raises an error and int(3.75) drops the fraction."
        },
        {
          "question": "A store sells 3 packs at 4 each and adds a flat fee of 2. Which expression calculates the correct total?",
          "options": [
            "3 * (4 + 2)",
            "(3 + 4) * 2",
            "3 * 4 + 2",
            "(3 + 2) * 4"
          ],
          "answer": 2,
          "explanation": "The price applies to each pack, while the flat fee applies once. The total is 14."
        }
      ],
      "challenge": {
        "id": "b01-exam",
        "title": "Turn imported text into a receipt",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Use the provided <code>raw_count</code>, <code>raw_price</code>, and <code>delivery_fee</code>. Convert the count to an int named <code>count</code> and price to a float named <code>price</code>. Store the count times price in <code>subtotal</code>, then add delivery_fee and store the result in <code>total</code>. Set <code>receipt</code> to <code>\"Total: \"</code> plus the total converted to text. Print receipt.</p>",
        "starter": "# Convert the input fields, calculate the bill, and build the receipt.\n",
        "solution": "count = int(raw_count)\nprice = float(raw_price)\nsubtotal = count * price\ntotal = subtotal + delivery_fee\nreceipt = \"Total: \" + str(total)\nprint(receipt)",
        "tests": "assert \"count\" in globals() and \"price\" in globals() and \"subtotal\" in globals() and \"total\" in globals() and \"receipt\" in globals(), \"Create count, price, subtotal, total, and receipt.\"\nassert type(count) is int and count == 4, \"The count is an integer.\"\nassert type(price) is float and price == 12.5, \"The price is a float.\"\nassert subtotal == 50.0 and total == 52.5, \"Multiply first and then add delivery.\"\nassert receipt == \"Total: 52.5\", \"Check the prefix and the numeric value converted to text.\"",
        "hint": "Convert before multiplying. Convert the final total to text only when building the receipt.",
        "explanation": "The assessment combines input conversion, arithmetic, assignment, and readable output.",
        "setup": "raw_count = \"4\"\nraw_price = \"12.5\"\ndelivery_fee = 2.5",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python tutorial: using Python as a calculator",
        "url": "https://docs.python.org/3/tutorial/introduction.html"
      }
    ],
    "alignment": {
      "labs": [
        [
          1,
          2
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
          1
        ],
        [
          1,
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
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "b02",
    "order": -2,
    "title": "Make decisions with conditions and lists",
    "track": "Fondasi",
    "level": "Pemula",

    "summary": "Compare values, run one of two branches, and safely retrieve an item from a list.",
    "objectives": [
      "Build Boolean comparisons and combine them with and, or, and not.",
      "Use indented if, elif, and else branches to label data.",
      "Read list positions and handle an empty list before indexing."
    ],
    "lessons": [
      {
        "title": "Compare values and predict True or False",
        "body": "<p>A comparison asks a question and returns the Boolean value <code>True</code> or <code>False</code>. Use <code>==</code> for equality and <code>!=</code> for inequality. A single <code>=</code> assigns a value. Use <code>&gt;</code> or <code>&lt;</code> for strict comparisons and <code>&gt;=</code> or <code>&lt;=</code> when the boundary counts.</p><pre><code>stock = 10\nprint(stock == 10)\nprint(stock &gt; 10)\nprint(stock &gt;= 10)\nprint(stock != 10)</code></pre><p><strong>Expected output</strong></p><pre><code>True\nFalse\nTrue\nFalse</code></pre><p><code>and</code> needs both conditions to be true. <code>or</code> needs at least one. <code>not</code> reverses a Boolean. An alert for an open store with fewer than three items checks both conditions.</p><pre><code>is_open = True\nstock = 2\nalert = is_open and stock &lt; 3\nprint(alert)\nprint(stock == 0 or stock == 2)\nprint(not alert)</code></pre><p><strong>Expected output</strong></p><pre><code>True\nTrue\nFalse</code></pre><p>Change stock to 3. The first result becomes False because a strict limit excludes the boundary. Use real Boolean values for flags. The text <code>\"False\"</code> is a string, not the Boolean <code>False</code>.</p>"
      },
      {
        "title": "Use if and else to select an action",
        "body": "<p>Write <code>if</code> followed by a condition and a colon. Indent the lines that should run when the condition is true. Use four spaces. <code>else:</code> at the same indentation as <code>if</code> introduces the fallback. Lines aligned with the <code>if</code> again run after the branch.</p><pre><code>balance = 20\nif balance &gt;= 20:\n    label = \"ready\"\nelse:\n    label = \"review\"\nprint(label)</code></pre><p><strong>Expected output</strong></p><pre><code>ready</code></pre><p>Try 19 and predict <code>review</code>. At 20, the first branch runs because <code>&gt;=</code> is inclusive. You can use <code>elif</code> for another condition. Python checks conditions from top to bottom and runs the first matching branch.</p><pre><code>minutes_late = 16\nif minutes_late &gt;= 30:\n    severity = \"high\"\nelif minutes_late &gt;= 15:\n    severity = \"medium\"\nelse:\n    severity = \"low\"\nprint(severity)</code></pre><p><strong>Expected output</strong></p><pre><code>medium</code></pre><p>Put the higher threshold first. If <code>&gt;= 15</code> came first, a value of 35 would get the wrong label. Assign the result in every branch so it is available after the conditional.</p>"
      },
      {
        "title": "Read a list without indexing an empty one",
        "body": "<p>A list is a sequence of values in square brackets. Positions start at zero. <code>values[0]</code> retrieves the first value, <code>values[1]</code> the second, and <code>values[-1]</code> the last. <code>len(values)</code> returns the number of entries. Duplicate entries remain separate list elements.</p><pre><code>values = [18, 21, 21]\nprint(len(values))\nprint(values[0])\nprint(values[1])\nprint(values[-1])</code></pre><p><strong>Expected output</strong></p><pre><code>3\n18\n21\n21</code></pre><p>An empty list <code>[]</code> has no first or last element. Accessing either raises <code>IndexError</code>. Check the length first. Use <code>None</code> to mean that a value is unavailable, distinct from a real reading of zero.</p><pre><code>delivery_times = []\ncount = len(delivery_times)\nif count &gt; 0:\n    latest = delivery_times[-1]\nelse:\n    latest = None\nprint(count)\nprint(latest)</code></pre><p><strong>Expected output</strong></p><pre><code>0\nNone</code></pre><p>Change the list to <code>[0]</code>. The count is 1 and the latest value is 0. To add a rule for the latest value, compare it inside the nonempty branch. That way you only apply a numeric comparison when a numeric value exists.</p><p>You can place a second <code>if</code> inside the <code>else</code> that handles an available reading. Indent it one level within the branch. Indent the lines it controls one more level. In this warehouse example, the second <code>if</code> classifies only an existing weight.</p><pre><code>weights = [2, 5]\ncount = len(weights)\nif count == 0:\n    latest = None\n    heavy = False\n    label = \"no data\"\nelse:\n    latest = weights[-1]\n    heavy = latest &gt;= 5\n    if heavy:\n        label = \"heavy\"\n    else:\n        label = \"standard\"\nprint(latest)\nprint(heavy)\nprint(label)</code></pre><p><strong>Expected output</strong></p><pre><code>5\nTrue\nheavy</code></pre><p>Change <code>weights</code> to <code>[0]</code> to see 0, False, and standard. With <code>[]</code>, expect None, False, and no data. The second branch never tries to compare None with a number.</p>"
      }
    ],
    "labs": [
      {
        "id": "b02-l1",
        "title": "Check a threshold and a status flag",
        "difficulty": "Dasar",
        "language": "python",
        "prompt": "<p>Use the provided <code>available</code>, <code>requested</code>, and <code>is_open</code>. Store <code>enough_stock</code> as the Boolean result of checking whether available is at least requested. Store <code>can_dispatch</code> as true only if stock is sufficient and the warehouse is open.</p>",
        "starter": "# Calculate enough_stock and can_dispatch.\n",
        "solution": "enough_stock = available >= requested\ncan_dispatch = enough_stock and is_open\nprint(enough_stock)\nprint(can_dispatch)",
        "tests": "assert \"enough_stock\" in globals() and \"can_dispatch\" in globals(), \"Create enough_stock and can_dispatch.\"\nassert enough_stock is True, \"A request equal to available stock is allowed.\"\nassert can_dispatch is False, \"Both conditions must be true.\"",
        "hint": "An inclusive threshold uses >=. Use and for two required conditions.",
        "explanation": "The stock check is True at the boundary. Dispatch is False because the warehouse is closed.",
        "setup": "available = 8\nrequested = 8\nis_open = False",
        "expectedSQL": ""
      },
      {
        "id": "b02-l2",
        "title": "Label a delivery using if and else",
        "difficulty": "Menengah",
        "language": "python",
        "prompt": "<p>The input gives <code>days</code> and <code>limit</code>. Set <code>status</code> to <code>\"late\"</code> if days is greater than limit. Otherwise set it to <code>\"on time\"</code>. Print status.</p>",
        "starter": "# Write an if/else block and store the result in status.\n",
        "solution": "if days > limit:\n    status = \"late\"\nelse:\n    status = \"on time\"\nprint(status)",
        "tests": "assert \"status\" in globals(), \"Create a variable named status.\"\nassert status == \"on time\", \"At the limit, the delivery is on time.\"",
        "hint": "Use a strict comparison. Indent each assignment under its branch.",
        "explanation": "A delivery at the limit is still on time. The late branch starts above the limit.",
        "setup": "days = 4\nlimit = 4",
        "expectedSQL": ""
      },
      {
        "id": "b02-l3",
        "title": "Read the first and latest values safely",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Use the provided list <code>temperatures</code>. Store <code>count</code> as its length. If there are entries, set <code>first</code> to the first value and <code>latest</code> to the last value. Otherwise set both to None. Print the three results. After checking, try the same code with an empty list in a separate run to see how it behaves.</p>",
        "starter": "# Calculate count and check it before reading list positions.\n",
        "solution": "count = len(temperatures)\nif count > 0:\n    first = temperatures[0]\n    latest = temperatures[-1]\nelse:\n    first = None\n    latest = None\nprint(count)\nprint(first)\nprint(latest)",
        "tests": "assert \"count\" in globals() and \"first\" in globals() and \"latest\" in globals(), \"Create count, first, and latest.\"\nassert count == 3 and first == 0 and latest == 15, \"Check len, index 0, and index -1.\"",
        "hint": "Use len for the number of values. The first position is 0 and the last is -1.",
        "explanation": "Zero can be a real first reading. None is reserved for the empty-list case.",
        "setup": "temperatures = [0, 12, 15]",
        "expectedSQL": ""
      }
    ],
    "exam": {
      "questions": [
        {
          "question": "A flag should include a shipment whose weight is exactly 10. Which condition includes the boundary?",
          "options": [
            "weight > 10",
            "weight >= 10",
            "weight != 10",
            "weight < 10"
          ],
          "answer": 1,
          "explanation": "The >= operator includes values equal to 10."
        },
        {
          "question": "A dispatch needs both enough stock and an open warehouse. Stock is sufficient but the warehouse is closed. What does enough_stock and is_open return?",
          "options": [
            "True",
            "0 as a string",
            "False",
            "It raises an error"
          ],
          "answer": 2,
          "explanation": "and requires both conditions. A false warehouse flag makes the expression False."
        },
        {
          "question": "A delivery is labeled late only if days > 4. For days = 4, which branch should run?",
          "options": [
            "The else branch because 4 is not greater than 4",
            "The if branch because 4 equals the limit",
            "Both branches",
            "Neither branch"
          ],
          "answer": 0,
          "explanation": "A strict comparison excludes equality. The else branch handles the remaining case."
        },
        {
          "question": "Given sales = [0, 8, 12], what are len(sales) and sales[-1]?",
          "options": [
            "2 and 8",
            "3 and 0",
            "12 and 3",
            "3 and 12"
          ],
          "answer": 3,
          "explanation": "There are three entries. Index -1 selects the last entry."
        },
        {
          "question": "A sensor list is empty. Which step avoids IndexError and distinguishes no reading from zero?",
          "options": [
            "Read readings[-1] immediately.",
            "Set the latest reading to 0 without checking.",
            "Check len(readings) first and use None when it is zero.",
            "Read readings[0] because every list starts at index 0."
          ],
          "answer": 2,
          "explanation": "An empty list has no valid index. None marks an unavailable reading."
        }
      ],
      "challenge": {
        "id": "b02-exam",
        "title": "Classify the latest delivery time",
        "difficulty": "Tantangan",
        "language": "python",
        "prompt": "<p>Use the list <code>delivery_minutes</code> and the numeric <code>limit</code>. Store its length in <code>count</code>. If it is empty, set <code>latest</code> to None, <code>over_limit</code> to False, and <code>status</code> to <code>\"no data\"</code>. Otherwise store the last value in latest, compare it with the limit using <code>&gt;</code>, and store the Boolean in over_limit. Set status to <code>\"late\"</code> if over_limit is true, otherwise <code>\"on time\"</code>. Print status.</p>",
        "starter": "# Count the readings and choose the correct branch.\n",
        "solution": "count = len(delivery_minutes)\nif count == 0:\n    latest = None\n    over_limit = False\n    status = \"no data\"\nelse:\n    latest = delivery_minutes[-1]\n    over_limit = latest > limit\n    if over_limit:\n        status = \"late\"\n    else:\n        status = \"on time\"\nprint(status)",
        "tests": "assert \"count\" in globals() and \"latest\" in globals() and \"over_limit\" in globals() and \"status\" in globals(), \"Create count, latest, over_limit, and status.\"\nassert count == 3 and latest == 35, \"Count every entry and read the last reading.\"\nassert over_limit is True and status == \"late\", \"A reading of 35 is over the limit of 30.\"",
        "hint": "Check the list length before indexing. Compare the last value only inside the branch with data.",
        "explanation": "A length guard separates missing readings from valid values and keeps the numeric comparison safe.",
        "setup": "delivery_minutes = [16, 0, 35]\nlimit = 30",
        "expectedSQL": ""
      }
    },
    "resources": [
      {
        "title": "Python tutorial: if statements and comparisons",
        "url": "https://docs.python.org/3/tutorial/controlflow.html"
      },
      {
        "title": "Python tutorial: lists",
        "url": "https://docs.python.org/3/tutorial/introduction.html#lists"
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
          2,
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
          1,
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
        1,
        2,
        3
      ]
    }
  }
];
