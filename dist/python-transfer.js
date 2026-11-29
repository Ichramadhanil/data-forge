// Beginner scripts are rerun in a fresh namespace with supplied data.
// The second fixture uses the same lesson contract as the visible fixture.
const variants = {
  'b01-l2': [[
    'raw_units = "9"\nraw_price = "4.75"',
    'assert type(units) is int and units == 9, "Convert the supplied unit text."\nassert type(price) is float and price == 4.75, "Convert the supplied price text."\nassert label == "Units: 9", "Build the label from the converted count."',
  ]],
  'b01-l3': [[
    'quantity = 4\nunit_price = 2.5\nfee = 2.0\ncredit = 1.0',
    'assert (subtotal, total, average_cost) == (10.0, 11.0, 2.75), "Recalculate each value from the updated quantities and fees."',
  ]],
  'b01-exam': [[
    'raw_count = "3"\nraw_price = "8.5"\ndelivery_fee = 4.0',
    'assert type(count) is int and type(price) is float\nassert (count, price, subtotal, total, receipt) == (3, 8.5, 25.5, 29.5, "Total: 29.5"), "Use the supplied text and delivery fee instead of fixed numbers."',
  ]],
  'b02-l1': [[
    'available = 8\nrequested = 9\nis_open = True',
    'assert enough_stock is False and can_dispatch is False, "Opening the site does not make insufficient stock eligible."',
  ],[
    'available = 8\nrequested = 8\nis_open = True',
    'assert enough_stock is True and can_dispatch is True, "Equal stock is allowed when the site is open."',
  ]],
  'b02-l2': [[
    'days = 6\nlimit = 5',
    'assert status == "late", "Compare the supplied days and limit."',
  ]],
  'b02-l3': [[
    'temperatures = []',
    'assert (count, first, latest) == (0, None, None), "Check count before indexing the empty list."',
  ]],
  'b02-exam': [[
    'delivery_minutes = []\nlimit = 30',
    'assert (count, latest, over_limit, status) == (0, None, False, "no data"), "An empty list has no last delivery."',
  ],[
    'delivery_minutes = [32, 0, 25]\nlimit = 25',
    'assert (count, latest, over_limit, status) == (3, 25, False, "on time"), "The latest reading at the limit is on time."',
  ]],
  'b03-l1': [[
    'shelf_codes = ["C1", "C1", "B7"]',
    'assert labels == ["Shelf C1", "Shelf C1", "Shelf B7"], "Use one label per input row, in order."\nassert shelf_codes == ["C1", "C1", "B7"], "Leave the source list unchanged."',
  ]],
  'b03-l2': [[
    'delivery_minutes = [3, 20, 0, 3]',
    'assert total_minutes == 26, "Sum each duration without dropping repeats."\nassert delivery_minutes == [3, 20, 0, 3], "Leave the source list unchanged."',
  ]],
  'b03-l3': [[
    'scores = [2, 4, 7, 4, 0]\ntarget = 4',
    'assert passing_scores == [4, 7, 4], "Use the supplied inclusive target and preserve input order."\nassert scores == [2, 4, 7, 4, 0], "Leave the source list unchanged."',
  ]],
  'b03-exam': [[
    'shipment_sizes = [7, 2, 7, 4, 9]\nminimum_size = 7',
    'assert (large_sizes, total_large_size) == ([7, 7, 9], 23), "Filter at the updated inclusive boundary, then total the selected rows."\nassert shipment_sizes == [7, 2, 7, 4, 9], "Leave the source list unchanged."',
  ],[
    'shipment_sizes = [1, 2]\nminimum_size = 7',
    'assert (large_sizes, total_large_size) == ([], 0), "No qualifying rows should leave an empty list and zero total."',
  ]],
  'b04-l1': [[
    'stock = {"item_code": "T27", "units": 0}',
    'assert (item_code, units) == ("T27", 0), "Read the row as supplied, including zero units."\nassert stock == {"item_code": "T27", "units": 0}, "Leave the stock record unchanged."',
  ]],
  'b04-l2': [[
    'tickets = [{"ticket_id":"A","state":"closed"},{"ticket_id":"B","state":"open"},{"ticket_id":"B","state":"open"}]',
    'assert open_ticket_ids == ["B", "B"], "Keep both qualifying records in source order."',
  ]],
  'b04-l3': [[
    'device_ids = ["D4", "D2", "D4"]',
    'assert unique_device_ids == {"D4", "D2"} and unique_device_count == 2, "Recompute the set and its count from the new scans."',
  ]],
  'b04-exam': [[
    'updates = [{"package_id":"P7","status":"cancelled"},{"package_id":"P6","status":"delivered"},{"package_id":"P6","status":"delivered"},{"package_id":"P9","status":"in_transit"}]',
    'assert delivered_ids == {"P6"} and delivered_count == 1, "Deduplicate qualifying records and exclude the other statuses."',
  ]],
};
const stdout = {'b01-l1':'Orders loaded','b01-exam':'Total: 52.5'};
export const pythonPracticeCheck = id=>({variants:variants[id]??[],stdout:stdout[id]});
