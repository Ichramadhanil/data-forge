export const engineeringModules = [
{
 id:'load-schedule', track:'engineering', level:'Foundation', title:'Read a load list and size a synthetic demand case',
 skills:['FEED electrical design','Electrical load calculations','Three-phase load schedule','Connected vs. coincident demand'],
 lessons:[
 ['Distinguish power quantities','Real power P is measured in kW. Apparent power S is measured in kVA, with P = S × power factor for the simplified sinusoidal case. If motor data is mechanical output, divide by efficiency to obtain input kW before applying PF.',
 'A motor delivers 9 kW mechanical output at efficiency 0.90. Input is 10 kW. At PF 0.8, apparent load is 12.5 kVA.',
 ['A motor delivers 8 kW at 80% efficiency. Enter electrical input in kW.',10,'8 / 0.8 = 10.'],
 ['A load has 36 kW electrical input at PF 0.9. Enter kVA.',40,'36 / 0.9 = 40.']],
 ['Calculate design current','For a balanced three-phase load, I = 1,000 × S_kVA / (√3 × V_LL). For the exercises only, use √3 ≈ 1.732 and round current to one decimal. Line-to-line voltage belongs in this formula.',
 'At 400 V line-to-line, 13.856 kVA gives 20.0 A. Units follow VA / V.',
 ['At 400 V, apparent load 20.784 kVA. Enter amps.',30,'20,784 / (1.732 × 400) = 30.0.'],
 ['At 400 V and 27.712 kVA, enter current in A.',40,'27,712 / 692.8 = 40.0.']],
 ['State the simultaneous-load basis','Keep connected load and operating scenarios separate. Use documented operating modes for duty/standby loads and reconcile to equipment tags. For this simplified worksheet only, add apparent ratings for simultaneous loads to build a conservative total.',
 'Duty 12 kVA, standby 12 kVA and controls 3 kVA: connected 27 and normal coincident 15 when the motors are interlocked.',
 ['A and B are 9 kVA duty/standby and lighting is 3 kVA. Normal coincident demand?',12,'One motor and lighting: 9 + 3.'],
 ['Duty and standby motors are 15 kVA each, plus 6 kVA of always-on demand. Enter connected total.',36,'Connected load lists both motors: 15 + 15 + 6.']]
 ],
 assessment:[['Which voltage is used for balanced three-phase current here?', ['Line-to-neutral','Line-to-line','Any nominal voltage'],1,'The formula explicitly uses line-to-line voltage.',1],['Mechanical nameplate output is used as though it were electrical input. What does the model miss?', ['Efficiency losses','The spreadsheet date','The load tag'],0,'Input is higher when efficiency is below one.',0]],
 lab:['Spreadsheet load schedule','Prepare a training-only load schedule for a synthetic pilot line with duty and standby loads.',['Convert output power to input power and then kVA at the specified PF. Keep tags and operating modes.','Sum connected load and duty-only scenario separately. Compute balanced current at 400 V.','Record which assumptions need vendor confirmation before a real design review.'],['Each motor: 12.5 kVA input apparent power.','Connected total = 30 kVA, normal scenario = 17.5 kVA.','Normal apparent current ≈ 25.3 A.','Tags, mode assumptions and unverified inputs are documented.'],{'load-list.csv':'tag,power_kW,power_basis,efficiency,pf,mode\nM01,9,output,0.9,0.8,duty\nM02,9,output,0.9,0.8,standby\nU01,5,input,1,1,always'}]
},
{
 id:'sld-cables', track:'engineering', level:'Advanced', title:'Single-line diagrams and cable option screening',
 skills:['Single-line diagrams','Training cable sizing','Ampacity and voltage-drop checks','Front-end electrical package review'],
 lessons:[
 ['Represent a network on one line','A single-line diagram shows source, protective device, bus, feeders and load tags with a line for each branch. Give drawing revision, nominal voltage and equipment identifiers. Cross-check load IDs and ratings against the load list.',
 'Label a synthetic drawing source → main protection → Bus-A → branch protection → motor M01. M01 in the load list must point to the same branch and revision.',
 ['What permits SLD-to-load-list reconciliation?', ['Matching equipment IDs and drawing revision','A larger drawing canvas','Identical colors'],0,'Stable tags link physical branches to the calculation.'],
 ['A load list adds M03 but the drawing has no corresponding branch. What should the reviewer do?', ['Issue a discrepancy and reconcile before release','Assume it is included','Remove revision numbers'],0,'Both documents describe the same reviewed design basis.']],
 ['Screen against corrected ampacity','Use only the supplied simulated table in this case. Apply supplied ambient and grouping factors to nominal ampacity. For initial screening, require design current ≤ protective rating ≤ corrected ampacity. Real coordination needs fault levels and applicable checks.',
 'Nominal 50 A × 0.8 × 0.9 = 36 A corrected. A 32 A device passes the thermal screen with 28 A design current.',
 ['Nominal ampacity 60, ambient 0.8, grouping 0.75. Enter corrected amps.',36,'60 × 0.8 × 0.75 = 36.'],
 ['Nominal 80 A corrected by 0.75 and 0.8. Enter corrected ampacity in A.',48,'80 × 0.75 × 0.8 = 48.']],
 ['Check drop and document open design items','For the practice case, the supplied coefficient in mV/(A·m) already reflects the circuit configuration. ΔV = coefficient × current × one-way length / 1,000. Divide by nominal voltage for percent drop. Review the actual protection and fault checks separately.',
 'A coefficient of 4, current 25 A and length 50 m gives 5 V or 1.25% of 400 V. It passes a simulated 2% drop gate.',
 ['Coefficient 5, current 20 A and length 60 m. Enter drop in volts.',6,'5 × 20 × 60 / 1,000 = 6.'],
 ['Coefficient 4, design current 30 and length 75 m. Enter drop in volts.',9,'4 × 30 × 75 / 1,000 = 9.']]
 ],
 assessment:[['Design current 28 A, device 32 A, corrected ampacity 30 A. What happens in this screen?', ['Passes because load is below ampacity','Fails because device rating exceeds corrected ampacity','Passes because the device exceeds current'],1,'The protective rating must also fit the thermal screen.',1],['Drop is 12 V on 400 V. What is the percent drop?',3,'12 / 400 × 100 = 3%.',2]],
 lab:['Diagram editor + spreadsheet','Produce a simulated front-end design package. Draw the SLD and select the first candidate passing both supplied screening gates.',['Use source at 400 V, design current 28 A, 32 A device, 80 m one-way run, factor 0.8 × 0.9, and 2% drop limit.','Calculate corrected ampacity and drop for both options. Trace the chosen feeder tag onto the SLD.','List open checks including actual installation derating, fault duty, protection coordination and applicable code review.'],['Option A corrected = 28.8 A and voltage drop = 11.2 V, so fails both gates.','Option B corrected = 43.2 A and drop = 6.72 V or 1.68%, so passes this simulation.','SLD revision and load tags match the workbook.','Document the open design checks and engineering sign-off needed for real equipment.'],{'training-cables.csv':'option,nominal_A,drop_mV_per_A_m\nA,40,5\nB,60,3'}]
},
{
 id:'esp32', track:'engineering', level:'Advanced', title:'ESP32 serial telemetry and threshold alerts',
 skills:['ESP32 firmware','UART framing and serial data parsing','Display of six engine parameters','Threshold alerts, hysteresis and stale data'],
 lessons:[
 ['Read complete bounded frames','UART peers agree on serial settings such as baud, parity and stop bits. A line delimiter frames each sample. Accumulate bytes up to a bounded size, parse only after a newline, and reject malformed or extra fields. Treat incomplete frames independently of sensor values. After parsing, use std::isfinite in C++ to reject NaN and infinity before accepting a sample.',
 'A synthetic payload has six comma-separated numbers: rpm, temperature, oil pressure, voltage, current and frequency. A partial line is held for the next read, then discarded if it exceeds the bound.',
 ['A six-field protocol receives a complete line with five fields. What action is correct?', ['Use the first five and fill zero','Reject this frame and record a parse error','Repeat the fifth value'],1,'Missing fields indicate an invalid frame.'],
 ['Two frame fragments arrive with the second ending in a newline. What should the parser evaluate?', ['Each UART read separately','The concatenated bounded frame','The second fragment only'],1,'Framing comes from the delimiter, not read boundaries.']],
 ['Separate display, alarms and sensor health','Display the last valid values with units and a validity/stale flag. Store the last valid update timestamp and compare present time to an allowed gap. Hysteresis has separate activation and reset boundaries to avoid rapid toggling.',
 'Alert turns on at temp >= 95 and clears at temp <= 90. Samples 96, 93 and 90 give on, on, off.',
 ['From off, readings 96 and then 92. Is the alarm on after 92?', ['Off','On'],1,'92 does not reach the clear threshold.'],
 ['Alarm starts on and receives 90 then 93. What is final state?', ['Off','On'],0,'Clear at 90. 93 is below the reactivation threshold.']],
 ['Test failures with a simulator','Feed normal, boundary, malformed, oversized and late frames into the parser. Separate read-only display and alert logic from hardware control. In firmware, a bounded loop gives other work a chance to run. Expose a parse error count and last valid sample age.',
 'At elapsed 1,400 ms, last valid 1,000 ms and stale ceiling 300 ms, sample age is 400 ms and the display must mark it stale.',
 ['Now 9,000 ms, last good 8,650 ms. Enter sample age in ms.',350,'9,000 − 8,650 = 350.'],
 ['Now 2,500 ms, last valid frame at 2,150 ms. Enter sample age.',350,'2,500 − 2,150 = 350.']]
 ],
 assessment:[['What should an invalid frame do to the last valid reading?', ['Replace it with zero','Preserve it and reflect stale/parse status','Change the last-good timestamp'],1,'The invalid frame is evidence about health, not a new measurement.',2],['Why use separate clear and activate thresholds?', ['Avoid alarm chatter near the boundary','Make serial bytes shorter','Calibrate the sensor automatically'],0,'Hysteresis prevents toggling on small movements.',1]],
 lab:['ESP32 Arduino simulator or C++ host test','Implement and test the monitor for synthetic, read-only engine frames. Test on the host first, then adapt the byte loop to HardwareSerial in a simulator.',['Use a bounded line buffer and split six fields. Reject nonnumeric values, wrong field counts and frame overflow.','Display six named values with units. Track last-good timestamp and apply activation 95 and clear 90.','Replay the fixture with a 300 ms stale ceiling. Demonstrate an extra frame split across reads.'],['Valid updates at 1,000, 1,100 and 1,500 ms. Invalid 1,200 ms frame does not update last-good.','Temperature 96 starts an alert, 93 keeps it, 90 clears it.','At 1,450 ms the last-good age is 350 ms and the display is stale.','Reject extra or malformed fields without blocking display updates.'],{'frames.txt':'# ms | rpm,temp_C,oil_kPa,volts,amps,hz\n1000|1500,96,280,24,3,50\n1100|1510,93,275,24,3,50\n1200|bad\n1500|1490,90,270,24,3,50\n','arduino-starter.ino':'// Use Serial Monitor to inject synthetic frames on an ESP32 simulator.\nvoid setup() { Serial.begin(115200); }\nvoid loop() {\n  while (Serial.available()) {\n    const char ch = Serial.read();\n    // TODO: Accumulate a bounded line and parse on newline.\n  }\n  // TODO: Render the last valid data or mark it stale.\n}\n'}]
},
{
 id:'frame-design', track:'engineering', level:'Senior', title:'Mechanical frame design review and verification',
 skills:['Mechanical frame layout','Clearance and serviceability','Load-path documentation','Verification and interface control'],
 lessons:[
 ['Capture the interface envelope','Map mounting locations, display visibility and electronics footprint. Include cable bend/route allowances, vibration environment, inspection, ventilation and maintenance access. Dimension the layout from a stable datum.',
 'An enclosure is 100 mm wide, needs 15 mm clearance each side and 20 mm extra at its connector. Place the connector allowance along the correct axis.',
 ['Width 140 mm and side clearance 10 mm each. Enter required span in mm.',160,'140 + 2 × 10 = 160.'],
 ['Module width 120 mm and both side clearances are 12 mm. Enter required width.',144,'120 + 24 = 144.']],
 ['Sketch the static load path','For a simplified static exercise, mass × gravity gives weight. Use g=9.81 m/s². Under symmetric, static assumptions two supports take half each. Flag eccentricity, dynamic loads and uncertain material/joint properties for further analysis.',
 'A balanced weight of 100 N on two identical, symmetric supports gives 50 N per support under the stated model.',
 ['80 N total, symmetric pair. Enter load per support in N.',40,'80 / 2 = 40.'],
 ['120 N total, two symmetric supports. Enter force per support in N.',60,'120 / 2 = 60.']],
 ['Review against testable constraints','Use a requirements-to-verification matrix. For each requirement list evidence: dimension inspection, connector insertion trial, anchoring review and serviceability check. Separate uncertainties that block prototype acceptance from ones that can be deferred.',
 'A frame drawing gives 45 mm extraction clearance and the component needs 60 mm. Record a 15 mm gap, revise layout and inspect the new condition.',
 ['Required clearance 58 and available 50. Enter shortfall in mm.',8,'58 − 50 = 8.'],
 ['A connector needs 65 mm of extraction clearance and only 45 mm is available. Enter shortfall in mm.',20,'65 − 45 = 20.']]
 ],
 assessment:[['What invalidates the equal support split?', ['An off-center load or asymmetric support','A different drawing font','Changing millimeters to centimeters'],0,'The force split depends on the load and support geometry.',1],['Which check verifies connector serviceability?', ['A measured removal trial against the required clearance','A render of the exterior only','A larger BOM table'],0,'The actual extraction path must clear the layout.',2]],
 lab:['CAD or dimensioned drawing','Create an educational monitor-frame design review with an interface matrix and a dimensioned concept.',['Draw a stable datum and the component envelope. Check width and connector removal clearance.','Mark the static load path and calculate symmetric reactions using the assumed total weight.','Record verification cases and identify vibration, fastener and mounting uncertainties needing professional review for real equipment.'],['Width envelope 144 mm fits 150 mm with 6 mm remaining.','Connector clearance is 20 mm short in the baseline; revised layout reaches at least 65 mm.','Static symmetric reactions are 60 N each for the assumed 120 N load.','Verification matrix shows disposition, evidence and owner for each requirement.'],{'interfaces.csv':'requirement,value,unit\nmodule_width,120,mm\nclearance_per_side,12,mm\navailable_width,150,mm\nconnector_required,65,mm\nconnector_available,45,mm\nsynthetic_load,120,N'}]
}
];
