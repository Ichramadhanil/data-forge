export const beginnerC = [
  {
    id: 'b05',
    order: 0.5,
    title: 'Write functions that return useful results',
    track: 'Fondasi',
    level: 'Pemula',

    summary: 'Practice small Python functions, dictionary results, and ratios that handle zero denominators.',
    objectives: [
      'Define and call a function with two or more parameters.',
      'Return a dictionary and read its named results.',
      'Distinguish a measured zero from an unavailable ratio.'
    ],
    lessons: [
      {
        title: 'Define, call, and return',
        body: `<p>A function gives a calculation a name so you can use it with different inputs. Write <code>def</code>, the name, the parameter names in parentheses, and a colon. Indent the body four spaces. In <code>line_value(2, 5)</code>, the call assigns 2 to <code>units</code> and 5 to <code>price</code> inside the function.</p>
<pre><code>def line_value(units, price):
    result = units * price
    return result

charge = line_value(2, 5)
print(charge)  # 10</code></pre>
<p>Trace the call: enter with <code>units=2</code> and <code>price=5</code>, calculate <code>result=10</code>, then return 10 to the caller. The caller can store or reuse that value. <code>print()</code> displays text on screen. A function that prints and reaches the end without a <code>return</code> gives its caller <code>None</code>, Python's value for no result.</p>
<pre><code>def show_value(units, price):
    print(units * price)

saved = show_value(2, 5)  # displays 10
print(saved)             # displays None</code></pre>
<details><summary>Predict before checking</summary><p>What does <code>line_value(3, 4)</code> return? What happens if you assign <code>show_value(3, 4)</code> to a variable?</p><p>The first returns 12. The second displays 12 and stores None in the variable.</p></details>`
      },
      {
        title: 'Return several named results in a dictionary',
        body: `<p>Return a dictionary when the caller needs more than one named result. A dictionary uses curly braces. Each key identifies one value. The key can be a string like <code>"fee"</code>, while the value comes from a calculation.</p>
<pre><code>def ticket_summary(tickets, price):
    total = tickets * price
    return {"tickets": tickets, "fee": total}

result = ticket_summary(3, 7)
print(result)         # {'tickets': 3, 'fee': 21}
print(result["fee"])  # 21</code></pre>
<p>In the return statement, <code>"tickets"</code> is a string key and <code>tickets</code> is the parameter holding 3. The caller retrieves a value with <code>result["tickets"]</code>. Use the key spellings requested by a task so the next step can read the output.</p>
<details><summary>Predict before checking</summary><p>What does <code>ticket_summary(0, 7)</code> return?</p><p><code>{"tickets": 0, "fee": 0}</code>. The calculation has an input and a defined result even when the count is zero.</p></details>`
      },
      {
        title: 'Guard each ratio with its own denominator',
        body: `<p>A ratio divides a numerator by a denominator. In Python, dividing by zero raises an error. Check the denominator first and return <code>None</code> if the ratio is unavailable. A numerator of zero can still produce a defined ratio when the denominator is positive.</p>
<p>First denominator: the number of stops. Average minutes per stop uses total minutes divided by stops.</p>
<pre><code>def minutes_per_stop(total_minutes, stops):
    if stops == 0:
        return None
    return total_minutes / stops

print(minutes_per_stop(18, 3))  # 6.0
print(minutes_per_stop(0, 2))   # 0.0
print(minutes_per_stop(0, 0))   # None</code></pre>
<p>Second denominator: the amount billed. Refund share uses refunded money divided by billed money. Check the billed amount even if the report already checked a count for another metric.</p>
<pre><code>def refund_share(refunded, billed):
    if billed == 0:
        return None
    return refunded / billed

print(refund_share(5, 20))  # 0.25
print(refund_share(0, 20))  # 0.0
print(refund_share(0, 0))   # None</code></pre>
<p>To return two ratios together, calculate each with its own guard, assign each result to a separate variable, then include both in one dictionary. You can test a result for missingness with <code>is None</code>. A route with two stops and zero billed has a valid stop count and no billed-amount denominator.</p>
<pre><code># Reuse the two functions defined above.
def route_report(total_minutes, stops, refunded, billed):
    minutes = minutes_per_stop(total_minutes, stops)
    share = refund_share(refunded, billed)
    return {"minutes_per_stop": minutes, "refund_share": share}

print(route_report(10, 2, 0, 0))  # {'minutes_per_stop': 5.0, 'refund_share': None}</code></pre>
<p>For a profit margin, use profit (revenue minus cost) as the numerator and revenue as the denominator. The same zero-denominator rule applies.</p>
<details><summary>Predict before checking</summary><p>A free pilot trip takes zero minutes across two recorded stops and bills zero. What are minutes per stop and refund share?</p><p>Minutes per stop is 0.0 because the stop count is 2. Refund share is None because the billed amount is zero.</p></details>`
      }
    ],
    labs: [
      {
        id: 'b05-l1',
        title: 'Return a shipment charge',
        difficulty: 'Dasar',
        language: 'python',
        prompt: '<p>Define <code>shipment_cost(count, rate)</code>. Return count multiplied by rate. For example, count 4 and rate 3 give 12. The caller will use the returned value.</p>',
        starter: 'def shipment_cost(count, rate):\n    # Calculate and return the charge.\n    pass',
        solution: 'def shipment_cost(count, rate):\n    return count * rate',
        setup: '',
        tests: 'assert shipment_cost(4, 3) == 12\nassert shipment_cost(0, 4) == 0\nassert shipment_cost(3, 1.5) == 4.5',
        expectedSQL: '',
        hint: 'Use the parameter names in the body and send the result back with return.',
        explanation: 'The caller receives the calculated number and can reuse it without reading console output.'
      },
      {
        id: 'b05-l2',
        title: 'Return a session summary',
        difficulty: 'Menengah',
        language: 'python',
        prompt: '<p>Define <code>session_summary(minutes, break_minutes)</code>. Return a dictionary with <code>minutes</code>, <code>break_minutes</code>, and <code>focus_minutes</code>. Focus minutes equal total minutes minus break minutes. Inputs are nonnegative, and break minutes never exceed total minutes.</p>',
        starter: 'def session_summary(minutes, break_minutes):\n    # Calculate focus time and return all three values.\n    return {}',
        solution: 'def session_summary(minutes, break_minutes):\n    focus_minutes = minutes - break_minutes\n    return {"minutes": minutes, "break_minutes": break_minutes, "focus_minutes": focus_minutes}',
        setup: '',
        tests: 'assert session_summary(50, 8) == {"minutes": 50, "break_minutes": 8, "focus_minutes": 42}\nassert session_summary(0, 0) == {"minutes": 0, "break_minutes": 0, "focus_minutes": 0}\nassert session_summary(10, 10)["focus_minutes"] == 0',
        expectedSQL: '',
        hint: 'Use a string key for each named result and a parameter or calculation for its value.',
        explanation: 'A dictionary makes it clear which value is total time, break time, or focus time.'
      },
      {
        id: 'b05-l3',
        title: 'Handle a day with no tickets',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p>Define <code>average_wait(total_minutes, tickets)</code>. Return total_minutes divided by tickets when tickets is nonzero. Return <code>None</code> when tickets is zero. A recorded wait of zero across a positive number of tickets gives a ratio of zero.</p>',
        starter: 'def average_wait(total_minutes, tickets):\n    # Check the denominator before dividing.\n    pass',
        solution: 'def average_wait(total_minutes, tickets):\n    if tickets == 0:\n        return None\n    return total_minutes / tickets',
        setup: '',
        tests: 'assert average_wait(21, 3) == 7\nassert average_wait(0, 2) == 0\nassert average_wait(0, 0) is None\nassert average_wait(5, 2) == 2.5',
        expectedSQL: '',
        hint: 'Check tickets, because it is the denominator.',
        explanation: 'A day with no observations has no measured mean. A measured mean can still be zero.'
      }
    ],
    exam: {
      questions: [
        {
          question: 'The definition is def fee(units, rate): return units * rate. In fee(3, 8), which values does the function receive?',
          options: ['units=3 and rate=8', 'units=8 and rate=3', 'units=24 and rate=8', 'units=3 and rate=24'],
          answer: 0,
          explanation: 'Positional arguments fill parameters in order.'
        },
        {
          question: 'A function runs print(12) and has no return statement. What happens when value = that_function() runs?',
          options: ['It displays 12 and assigns 12.', 'It displays 12 and assigns None.', 'It displays None and assigns 12.', 'It assigns 12 without displaying anything.'],
          answer: 1,
          explanation: 'Printing displays a value. The function ends without returning a usable result, so the caller receives None.'
        },
        {
          question: 'A function returns {"tickets": 3, "minutes": 21}. If it is saved as result, what expression retrieves the 21?',
          options: ['result[21]', 'result["tickets"]', 'result["minutes"]', 'result[1]'],
          answer: 2,
          explanation: 'Dictionary lookup uses the key name. Here the value of the minutes key is 21.'
        },
        {
          question: 'A dashboard computes average wait as total waiting minutes divided by ticket count. Three tickets had zero waiting minutes in total. What should the function return?',
          options: ['None because total minutes is zero', '3 because there are three tickets', 'An error because one input is zero', '0 because the ticket count is positive'],
          answer: 3,
          explanation: 'Zero divided by a positive count is a defined zero.'
        },
        {
          question: 'A route has four deliveries and zero billed revenue. Which values should a report show for revenue per delivery and refund share (refunds divided by revenue)?',
          options: ['0 and None', 'None and 0', '0 and 0', 'None and None'],
          answer: 0,
          explanation: 'Delivery count is positive. The revenue denominator is zero, so only refund share is undefined.'
        }
      ],
      challenge: {
        id: 'b05-exam',
        title: 'Return delivery metrics with independent guards',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p>Write <code>delivery_metrics(deliveries, revenue, cost)</code>. Return a dictionary with <code>profit</code> (revenue minus cost), <code>average_revenue</code> (revenue divided by deliveries), and <code>margin</code> (profit divided by revenue). Use <code>None</code> for each ratio whose own denominator is zero. Keep results unrounded. Inputs are nonnegative numbers and deliveries is a count.</p>',
        starter: 'def delivery_metrics(deliveries, revenue, cost):\n    # Calculate profit, then check the two denominators separately.\n    return {}',
        solution: 'def delivery_metrics(deliveries, revenue, cost):\n    profit = revenue - cost\n    average_revenue = None\n    if deliveries != 0:\n        average_revenue = revenue / deliveries\n    margin = None\n    if revenue != 0:\n        margin = profit / revenue\n    return {"profit": profit, "average_revenue": average_revenue, "margin": margin}',
        setup: '',
        tests: 'assert delivery_metrics(3, 60, 45) == {"profit": 15, "average_revenue": 20, "margin": 0.25}\nassert delivery_metrics(4, 0, 8) == {"profit": -8, "average_revenue": 0, "margin": None}\nassert delivery_metrics(0, 0, 0) == {"profit": 0, "average_revenue": None, "margin": None}\nassert delivery_metrics(0, 20, 10) == {"profit": 10, "average_revenue": None, "margin": 0.5}\nassert delivery_metrics(2, 30, 30)["margin"] == 0',
        expectedSQL: '',
        hint: 'Use the delivery count for the first ratio and revenue for the second. Return all results together.',
        explanation: 'The same input can have a defined average and an undefined margin, or vice versa. Each metric needs its own check.'
      }
    },
    resources: [
      { title: 'Python tutorial: Defining functions', url: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions' },
      { title: 'Python tutorial: Dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries' }
    ],
    alignment: {
      labs: [[1], [1, 2], [1, 3]],
      questions: [[1], [1], [2], [3], [3]],
      exam: [1, 2, 3]
    }
  }
];
