const question = (question, options, answer, explanation) => ({ question, options, answer, explanation });

export const beginnerB = [
  {
    id: 'b03',
    order: -1,
    title: 'Loop over a list, add a total, and keep matches',
    track: 'Fondasi',
    level: 'Pemula',

    summary: 'Read a list one item at a time. Practice three patterns that appear throughout data work: collect, total, and filter.',
    objectives: [
      'Trace which value a loop variable holds on each pass.',
      'Initialize and update a running total in the right places.',
      'Keep list items that satisfy a condition, including a value exactly on the boundary.',
    ],
    lessons: [
      {
        title: '1. Read one list item at a time',
        body: `<p>Suppose a warehouse gives you a list of aisle names. In <code>for aisle in aisles:</code>, Python takes the first item from <code>aisles</code> and temporarily calls it <code>aisle</code>. It runs the indented lines, then repeats with the next item. Use four spaces before each line that should repeat.</p>
<pre><code>aisles = ["A", "B", "C"]
labels = []

for aisle in aisles:
    label = "Aisle " + aisle
    labels.append(label)

print(labels)
# ['Aisle A', 'Aisle B', 'Aisle C']</code></pre>
<p>On the first pass, <code>aisle</code> holds <code>"A"</code>. The <code>+</code> joins two strings to make <code>"Aisle A"</code>, including the space in <code>"Aisle "</code>. The <code>.append()</code> method adds that one value to the end of <code>labels</code>. The list grows from <code>[]</code> to <code>["Aisle A"]</code> to three labels. The source list stays the same.</p>
<p>Predict what happens if <code>aisles = []</code>. There are zero passes, so the final print shows <code>[]</code>. Moving the print inside the loop would instead print the growing list once per pass.</p>`,
      },
      {
        title: '2. Keep a running total',
        body: `<p>A running total remembers what you have counted so far. Set it to zero before the loop. Add each current value inside the loop. Read the finished total after the loop.</p>
<pre><code>boxes_per_cart = [4, 2, 7]
total_boxes = 0

for boxes in boxes_per_cart:
    total_boxes = total_boxes + boxes

print(total_boxes)
# 13</code></pre>
<p>Trace the changes: start at 0, add 4 to get 4, add 2 to get 6, then add 7 to get 13. The right-hand side uses the previous total. <code>total_boxes += boxes</code> means the same thing here. If you set the total to zero inside the loop, each pass would discard the earlier values. If the source list is empty, the total stays zero.</p>`,
      },
      {
        title: '3. Use if to keep only matching values',
        body: `<p>Put an <code>if</code> inside the loop when only some items should count. A loop line has no indentation here, its <code>if</code> has four spaces, and the lines inside the <code>if</code> have eight spaces. Use <code>&gt;=</code> for “at least” and <code>&gt;</code> for “more than.”</p>
<pre><code>waits = [4, 10, 15, 2]
long_waits = []
total_long_wait = 0

for wait in waits:
    if wait &gt;= 10:
        long_waits.append(wait)
        total_long_wait += wait

print(long_waits)       # [10, 15]
print(total_long_wait)  # 25</code></pre>
<p>The loop visits all four items. The condition is false for 4 and 2, so those passes skip both updates. Ten is included because “at least 10” includes 10. If every wait is below 10, the output list stays empty and the total stays zero. Check one item below, exactly at, and above the boundary whenever you build a filter.</p>`,
      },
    ],
    labs: [
      {
        id: 'b03-l1',
        title: 'Make a label for each shelf',
        difficulty: 'Dasar',
        language: 'python',
        prompt: '<p><code>shelf_codes</code> contains shelf codes. Use the loop to add <code>"Shelf "</code> before each code and append each new label to <code>labels</code>. Keep the source order. For example, the code <code>"R7"</code> becomes <code>"Shelf R7"</code>.</p>',
        starter: 'labels = []\nfor code in shelf_codes:\n    # Replace pass with one line that appends a label.\n    pass\nprint(labels)',
        solution: 'labels = []\nfor code in shelf_codes:\n    labels.append("Shelf " + code)\nprint(labels)',
        setup: 'shelf_codes = ["K2", "A5", "K2"]',
        tests: 'assert labels == ["Shelf K2", "Shelf A5", "Shelf K2"], "Add one label per shelf code, including repeated codes."\nassert shelf_codes == ["K2", "A5", "K2"], "Leave the source list unchanged."',
        expectedSQL: '',
        hint: 'Inside the loop, code is already one string. Build "Shelf " + code and pass that value to labels.append().',
        explanation: 'Each pass appends one new label, so the result has the same order and length as the source.',
      },
      {
        id: 'b03-l2',
        title: 'Add up delivery times',
        difficulty: 'Menengah',
        language: 'python',
        prompt: '<p><code>delivery_minutes</code> contains one duration per delivery. Use the loop to add every duration to <code>total_minutes</code>. A delivery with zero minutes contributes zero.</p>',
        starter: 'total_minutes = 0\nfor minutes in delivery_minutes:\n    # Replace pass with the update to the running total.\n    pass\nprint(total_minutes)',
        solution: 'total_minutes = 0\nfor minutes in delivery_minutes:\n    total_minutes += minutes\nprint(total_minutes)',
        setup: 'delivery_minutes = [12, 0, 9, 6]',
        tests: 'assert total_minutes == 27, "The total should include each delivery duration."\nassert delivery_minutes == [12, 0, 9, 6], "Leave the source list unchanged."',
        expectedSQL: '',
        hint: 'Keep the total you already have and add the current minutes to it.',
        explanation: 'The total changes from 0 to 12, stays at 12 on the zero, then becomes 21 and 27.',
      },
      {
        id: 'b03-l3',
        title: 'Keep scores that meet a target',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p>Read <code>scores</code> in order. Append each score that is at least <code>target</code> to <code>passing_scores</code>. Keep repeated passing scores. Do not change the input list.</p>',
        starter: 'passing_scores = []\nfor score in scores:\n    # Add an if statement, then append only inside that block.\n    pass\nprint(passing_scores)',
        solution: 'passing_scores = []\nfor score in scores:\n    if score >= target:\n        passing_scores.append(score)\nprint(passing_scores)',
        setup: 'scores = [5, 8, 7, 10, 8, 2]\ntarget = 8',
        tests: 'assert passing_scores == [8, 10, 8], "Include scores at the target and preserve their order."\nassert scores == [5, 8, 7, 10, 8, 2], "Leave the source list unchanged."',
        expectedSQL: '',
        hint: 'Use score >= target. Indent the append line one level further than the if.',
        explanation: 'Both scores of 8 qualify because the boundary is inclusive. Each qualifying occurrence is appended.',
      },
    ],
    exam: {
      questions: [
        question('A loop begins with for color in ["blue", "green"]:. What value does color hold on the second pass?', ['"blue"', '"green"', '["blue", "green"]', '2'], 1, 'The loop takes one item per pass in list order.'),
        question('An empty result list receives append("B") and then append("A"). What is the final list?', ['["A", "B"]', '["A"]', '["B", "A"]', '[]'], 2, 'Append adds to the end and leaves earlier values in place.'),
        question('Start total at zero before looping over [2, 5, 1]. Add the current number each time. What is the total immediately after the second pass?', ['7', '5', '2', '8'], 0, 'The first pass adds 2 and the second adds 5. The last 1 is added later.'),
        question('Which placement preserves every contribution to a running total?', ['Set the total to zero after the loop', 'Set the total to zero at the start of every pass', 'Replace the total with the current value on each pass', 'Set the total to zero once before the loop, then add inside the loop'], 3, 'The total starts once and then keeps the contributions from previous passes.'),
        question('A loop keeps values that are at least 6. What remains from [4, 6, 9, 5]?', ['[9]', '[6, 9]', '[4, 5]', '[4, 6, 9, 5]'], 1, 'At least 6 means value >= 6, so both 6 and 9 pass.'),
      ],
      challenge: {
        id: 'b03-exam',
        title: 'Practical check: select and total large shipments',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p><code>shipment_sizes</code> lists package counts. In a single loop, add counts that are at least <code>minimum_size</code> to <code>large_sizes</code>, keeping their input order. Add those same counts to <code>total_large_size</code>. Smaller shipments do not affect either result.</p>',
        starter: 'large_sizes = []\ntotal_large_size = 0\nfor size in shipment_sizes:\n    # Use one condition to decide when both updates happen.\n    pass\nprint(large_sizes)\nprint(total_large_size)',
        solution: 'large_sizes = []\ntotal_large_size = 0\nfor size in shipment_sizes:\n    if size >= minimum_size:\n        large_sizes.append(size)\n        total_large_size += size\nprint(large_sizes)\nprint(total_large_size)',
        setup: 'shipment_sizes = [9, 4, 14, 8, 9, 0]\nminimum_size = 9',
        tests: 'assert large_sizes == [9, 14, 9], "Keep qualifying shipment sizes in source order."\nassert total_large_size == 32, "Add only the qualifying sizes."\nassert shipment_sizes == [9, 4, 14, 8, 9, 0], "Leave shipment_sizes unchanged."',
        expectedSQL: '',
        hint: 'Place both the append and the total update inside the same if block.',
        explanation: 'The two 9s and the 14 are eligible. They remain in source order and their total is 32.',
      },
    },
    alignment: {
      labs: [[1], [2], [1, 3]],
      questions: [[1], [1], [2], [2], [3]],
      exam: [1, 2, 3],
    },
    resources: [
      { title: 'Python tutorial: for statements', url: 'https://docs.python.org/3/tutorial/controlflow.html#for-statements' },
      { title: 'Python tutorial: if statements', url: 'https://docs.python.org/3/tutorial/controlflow.html#if-statements' },
    ],
  },
  {
    id: 'b04',
    order: 0,
    title: 'Read records and count unique IDs',
    track: 'Fondasi',
    level: 'Pemula',

    summary: 'Read named fields, loop through a list of records, and count each qualifying ID once.',
    objectives: [
      'Read a dictionary field by its key.',
      'Loop through a list of dictionaries and select records by a field.',
      'Start with an empty set, add qualifying IDs, and trace the distinct count.',
    ],
    lessons: [
      {
        title: '1. A dictionary gives names to the fields of one record',
        body: `<p>A single parcel has an ID, a state, and a weight. A dictionary stores those values under named <strong>keys</strong>. Curly braces enclose the record, and a colon separates each key from its value. Read a field with square brackets around the quoted key.</p>
<pre><code>parcel = {"parcel_id": "P17", "state": "ready", "weight": 3}

parcel_id = parcel["parcel_id"]
state = parcel["state"]
print(parcel_id)  # P17
print(state)      # ready</code></pre>
<p>In <code>parcel["state"]</code>, the text <code>"state"</code> is the key and <code>"ready"</code> is the value. Use the exact key. For example, <code>parcel["status"]</code> would raise a <code>KeyError</code> because this record has a key called <code>"state"</code>. The examples in this chapter supply all the named fields.</p>`,
      },
      {
        title: '2. A list of dictionaries is a collection of records',
        body: `<p>Each item in the list below is one parcel record. The outside square brackets make a list. The braces inside make separate dictionaries. In the loop, <code>parcel</code> is one dictionary at a time, so you can read that dictionary's fields using the key names.</p>
<pre><code>parcels = [
    {"parcel_id": "P1", "state": "ready"},
    {"parcel_id": "P2", "state": "held"},
    {"parcel_id": "P1", "state": "ready"},
]
ready_ids = []

for parcel in parcels:
    if parcel["state"] == "ready":
        ready_ids.append(parcel["parcel_id"])

print(ready_ids)
# ['P1', 'P1']</code></pre>
<p>The first record adds P1. The second fails the condition. The third adds P1 again, because a list keeps every appended value. Use <code>==</code> to test equality. A single <code>=</code> assigns a value. When an ID should count only once, keep it in a set instead of appending to a list.</p>`,
      },
      {
        title: '3. Add qualifying IDs to a set and count them',
        body: `<p>A set stores each distinct value once. Start an empty set with <code>set()</code>. Empty braces <code>{}</code> make an empty dictionary. Use <code>.add()</code> to put one value into the set, and <code>len()</code> to count the distinct values.</p>
<pre><code>scans = [
    {"badge_id": "B2", "result": "admitted"},
    {"badge_id": "B2", "result": "admitted"},
    {"badge_id": "B9", "result": "blocked"},
    {"badge_id": "B5", "result": "admitted"},
]
admitted_ids = set()

for scan in scans:
    if scan["result"] == "admitted":
        admitted_ids.add(scan["badge_id"])

admitted_count = len(admitted_ids)
print(admitted_count)  # 2</code></pre>
<p>Trace the set: start empty, add B2, see B2 again with no change, skip B9, then add B5. There are three qualifying scans but two distinct qualifying badges. Filter the record before adding the ID. With no matching records, the set stays empty and the count is zero. A set does not promise display order, so check the count or which IDs are present.</p>`,
      },
    ],
    labs: [
      {
        id: 'b04-l1',
        title: 'Read two fields from a stock record',
        difficulty: 'Dasar',
        language: 'python',
        prompt: '<p><code>stock</code> is one dictionary with fields <code>item_code</code> and <code>units</code>. Read the fields into variables called <code>item_code</code> and <code>units</code>. Leave <code>stock</code> unchanged.</p>',
        starter: '# Replace None with a dictionary field lookup on each line.\nitem_code = None\nunits = None\nprint(item_code)\nprint(units)',
        solution: 'item_code = stock["item_code"]\nunits = stock["units"]\nprint(item_code)\nprint(units)',
        setup: 'stock = {"item_code": "M14", "units": 6}',
        tests: 'assert item_code == "M14", "Read the item_code field."\nassert units == 6, "Read the units field as its original number."\nassert stock == {"item_code": "M14", "units": 6}, "Leave the record unchanged."',
        expectedSQL: '',
        hint: 'Write stock["item_code"] to read the field named item_code.',
        explanation: 'The variable item_code receives the string value and units receives the integer value.',
      },
      {
        id: 'b04-l2',
        title: 'Collect codes from open tickets',
        difficulty: 'Menengah',
        language: 'python',
        prompt: '<p>Each dictionary in <code>tickets</code> has <code>ticket_id</code> and <code>state</code>. Append <code>ticket_id</code> to <code>open_ticket_ids</code> when <code>state</code> equals <code>"open"</code>. Keep all matching rows in order, including any repeated ID.</p>',
        starter: 'open_ticket_ids = []\nfor ticket in tickets:\n    if ticket["state"] == "open":\n        # Replace pass with the append for this ticket ID.\n        pass\nprint(open_ticket_ids)',
        solution: 'open_ticket_ids = []\nfor ticket in tickets:\n    if ticket["state"] == "open":\n        open_ticket_ids.append(ticket["ticket_id"])\nprint(open_ticket_ids)',
        setup: 'tickets = [{"ticket_id": "T7", "state": "open"}, {"ticket_id": "T2", "state": "closed"}, {"ticket_id": "T7", "state": "open"}, {"ticket_id": "T4", "state": "open"}]',
        tests: 'assert open_ticket_ids == ["T7", "T7", "T4"], "Keep open ticket IDs in row order, including repeats."',
        expectedSQL: '',
        hint: 'Inside the if, read the current dictionary with ticket["ticket_id"] and append that value.',
        explanation: 'Each open row supplies one ticket ID. Because the result is a list, T7 is stored twice.',
      },
      {
        id: 'b04-l3',
        title: 'Count distinct device IDs',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p><code>device_ids</code> contains one ID per device scan. Make <code>unique_device_ids</code> an empty set and add each scanned ID. After the loop, store the number of distinct IDs in <code>unique_device_count</code>.</p>',
        starter: '# Replace None with an empty set.\nunique_device_ids = None\nfor device_id in device_ids:\n    # Replace pass with a line that adds the current ID.\n    pass\n# Replace None with the count of distinct IDs.\nunique_device_count = None\nprint(unique_device_count)',
        solution: 'unique_device_ids = set()\nfor device_id in device_ids:\n    unique_device_ids.add(device_id)\nunique_device_count = len(unique_device_ids)\nprint(unique_device_count)',
        setup: 'device_ids = ["D3", "D8", "D3", "D8", "D1"]',
        tests: 'assert unique_device_ids == {"D3", "D8", "D1"}, "Use a set with each scanned ID once."\nassert unique_device_count == 3, "Count the set after the loop."',
        expectedSQL: '',
        hint: 'Use set() to start, .add(device_id) inside the loop, and len() after the loop.',
        explanation: 'Repeated scans of D3 and D8 leave the set unchanged. D1 brings the distinct count to three.',
      },
    ],
    exam: {
      questions: [
        question('A record is {"code": "Q4", "state": "held"}. What does record["code"] return?', ['"code"', '"held"', '"Q4"', 'The whole dictionary'], 2, 'The key code selects its stored value Q4.'),
        question('When you loop over a list of dictionaries, what does the loop variable contain on each pass?', ['One dictionary from the list', 'All dictionaries at once', 'Only the key names from every dictionary', 'The number of dictionaries'], 0, 'The current item is one record, so its fields can be read by key.'),
        question('You append the ID of each ready record to a list. There are two ready rows with ID A and one held row with ID B. What is the list?', ['["A", "B"]', '["A"]', '["B"]', '["A", "A"]'], 3, 'The filter excludes B, and append keeps both qualifying rows for A.'),
        question('Which expression creates an empty set so you can call .add()?', ['[]', 'set()', '{}', '0'], 1, 'set() creates an empty set. Braces without values create an empty dictionary.'),
        question('Starting with an empty set, you add "A", then "A", then "B". What does len() return for the set?', ['1', '3', '2', '0'], 2, 'The second addition of A changes nothing. The set holds two distinct values.'),
      ],
      challenge: {
        id: 'b04-exam',
        title: 'Practical check: count distinct delivered packages',
        difficulty: 'Tantangan',
        language: 'python',
        prompt: '<p><code>updates</code> contains tracking records. Each dictionary has a <code>package_id</code> and <code>status</code>. Add the ID to the set <code>delivered_ids</code> only if the status is <code>"delivered"</code>. Then store the number of distinct delivered packages in <code>delivered_count</code>. Repeated delivery updates count once.</p>',
        starter: 'delivered_ids = set()\nfor update in updates:\n    # Check the status, then add the matching package ID.\n    pass\n# Replace None with the count of the set.\ndelivered_count = None\nprint(delivered_count)',
        solution: 'delivered_ids = set()\nfor update in updates:\n    if update["status"] == "delivered":\n        delivered_ids.add(update["package_id"])\ndelivered_count = len(delivered_ids)\nprint(delivered_count)',
        setup: 'updates = [{"package_id": "P8", "status": "in_transit"}, {"package_id": "P2", "status": "delivered"}, {"package_id": "P2", "status": "delivered"}, {"package_id": "P3", "status": "cancelled"}, {"package_id": "P8", "status": "delivered"}]',
        tests: 'assert delivered_ids == {"P2", "P8"}, "Add only IDs on delivered records."\nassert delivered_count == 2, "Count each delivered package once."',
        expectedSQL: '',
        hint: 'Check update["status"] first. Inside that if block, add update["package_id"] to the set.',
        explanation: 'P2 is delivered twice in the log but appears once in the set. The later delivered P8 record qualifies. P3 does not.',
      },
    },
    alignment: {
      labs: [[1], [1, 2], [3]],
      questions: [[1], [2], [2], [3], [3]],
      exam: [1, 2, 3],
    },
    resources: [
      { title: 'Python tutorial: dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries' },
      { title: 'Python tutorial: sets', url: 'https://docs.python.org/3/tutorial/datastructures.html#sets' },
    ],
  },
];
