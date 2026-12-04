/**
 * Final year project topics for the Faculty of Engineering and Technology.
 * Each study is a build, a workshop test, or a measurement a student can
 * finish in one session. The student chooses the town.
 */
export const ENGINEERING_TOPICS = [
  {
    slug: "maize-sheller-efficiency-and-grain-damage",
    title: "Shelling Efficiency and Grain Damage of a Maize Sheller",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Runs a maize sheller on a weighed lot and records the share shelled, the share broken, and the time taken.",
    description: [
      "A sheller is judged by how much grain it frees and how much it cracks. This project feeds a weighed lot of dried maize through a sheller in the department workshop, or a machine a processor will allow, and separates shelled grain, unshelled cobs, and broken grain.",
      "Record the time and the moisture of the lot. Efficiency is shelled grain over grain available, and damage is broken grain over shelled grain. The figures belong to that machine and that lot.",
    ],
    focus: [
      "Shell a weighed lot of maize and record the time",
      "Separate whole grain, broken grain, and grain left on the cob",
      "Report shelling efficiency and the broken-grain share",
    ],
    keywords:
      "maize sheller, shelling efficiency, grain damage, agricultural engineering final year project, FinalYearNG",
  },
  {
    slug: "cassava-grater-throughput-and-pulp-loss",
    title: "Throughput and Pulp Loss of a Cassava Grater",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Times a cassava grater on a weighed batch and records pulp collected against roots put in.",
    description: [
      "Graters at gari processors around one town lose pulp beside the machine, and that loss is part of the performance. This project weighs peeled cassava, runs it through a grater, and weighs the pulp collected and the pulp left on the machine and the floor.",
      "Throughput is pulp mass per minute. Loss is the share that did not reach the collection bowl. Name the grater and the moisture of the roots. The result is for that batch.",
    ],
    focus: [
      "Weigh peeled cassava before grating",
      "Time the run and weigh pulp collected and pulp spilled",
      "Report throughput and the loss share",
    ],
    keywords:
      "cassava grater, throughput, pulp loss, agricultural engineering final year project, gari, FinalYearNG",
  },
  {
    slug: "solar-cabinet-dryer-versus-open-sun-for-maize",
    title: "Solar Cabinet Drying and Open-Sun Drying of Maize",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Dries matched maize samples in a solar cabinet and on an open tray and records moisture against time.",
    description: [
      "Open-sun drying is still how many households dry grain, and a simple cabinet can change the rate and the exposure to dust. This project dries matched samples of wet maize in a solar cabinet and on an open tray beside it, and tracks moisture through the day.",
      "Record cabinet air temperature and ambient temperature if sensors are available. The comparison is the drying curve of those two samples on those days.",
    ],
    focus: [
      "Dry matched maize samples in a solar cabinet and in the open",
      "Record moisture at stated intervals",
      "Note air temperature inside the cabinet and outside",
    ],
    keywords:
      "solar dryer, maize, drying curve, agricultural engineering final year project, open sun, FinalYearNG",
  },
  {
    slug: "drip-kit-uniformity-on-a-vegetable-bed",
    title: "Emission Uniformity of a Drip Kit on a Vegetable Bed",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Catches the discharge from emitters on one drip line and computes how evenly the kit waters a bed.",
    description: [
      "A drip kit only saves water if the emitters along the line deliver similar volumes. This project lays one kit on a vegetable bed, runs it at the head the supplier states, and catches the discharge from emitters at the start, middle, and end of the line.",
      "Uniformity is computed from those catches by the coefficient the department teaches. Pressure at the start of the line should be noted. The figure is for that kit and that layout.",
    ],
    focus: [
      "Run one drip kit on a vegetable bed at a stated head",
      "Catch emitter discharge at the start, middle, and end of the line",
      "Compute the emission uniformity",
    ],
    keywords:
      "drip irrigation, emission uniformity, agricultural engineering final year project, vegetable bed, FinalYearNG",
  },
  {
    slug: "biogas-volume-from-poultry-manure",
    title: "Biogas Volume from Poultry Manure in a Batch Digester",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Loads a lab-scale digester with poultry manure and records the gas volume collected over a stated number of days.",
    description: [
      "Poultry farms around one town produce manure that is often dumped, and a small digester shows whether that manure will produce gas under local conditions. This project loads a lab-scale batch digester with a stated mix of poultry manure and water and collects the gas over a stated number of days.",
      "Record daily volume and digester temperature. A flame test can show that the gas burns, without claiming a methane percentage unless the lab analyses it. The yield is for that loading.",
    ],
    focus: [
      "Load a batch digester with a stated manure-to-water mix",
      "Record daily gas volume and digester temperature",
      "Report the total volume collected over the trial",
    ],
    keywords:
      "biogas, poultry manure, digester, agricultural engineering final year project, FinalYearNG",
  },
  {
    slug: "field-capacity-of-a-small-rotary-tiller",
    title: "Field Capacity and Fuel Use of a Small Rotary Tiller",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Times a small rotary tiller over a measured plot and records the area covered per hour and the fuel used.",
    description: [
      "Field capacity tells a farmer what area a tiller will finish in a day, and fuel is the cash cost of that work. This project marks a plot, tills it with a small rotary tiller at a stated gear, and records the time, the working width, and the fuel added to restore the tank.",
      "Effective capacity is area over time, after subtracting stops. State the soil moisture. The result is for that machine on that plot.",
    ],
    focus: [
      "Till a measured plot with a small rotary tiller",
      "Record working time, width, and stops",
      "Report field capacity and fuel used per hectare",
    ],
    keywords:
      "rotary tiller, field capacity, fuel use, agricultural engineering final year project, FinalYearNG",
  },
  {
    slug: "groundnut-sheller-cleaning-efficiency",
    title: "Cleaning Efficiency of a Groundnut Sheller",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Shells a weighed lot of groundnut and records whole kernels, broken kernels, and shell left among the kernels.",
    description: [
      "A groundnut sheller is useful only if the kernels come out whole and free of shell. This project runs a weighed lot through a sheller and separates whole kernels, broken kernels, unshelled pods, and shell mixed into the kernel outlet.",
      "Shelling efficiency and cleaning efficiency are reported from those fractions, with the definitions written out. Moisture of the pods is recorded. The result is for that machine and that lot.",
    ],
    focus: [
      "Shell a weighed lot of groundnut pods",
      "Separate whole kernels, broken kernels, unshelled pods, and free shell",
      "Report shelling efficiency and cleaning efficiency",
    ],
    keywords:
      "groundnut sheller, cleaning efficiency, agricultural engineering final year project, FinalYearNG",
  },
  {
    slug: "knapsack-sprayer-discharge-and-swath",
    title: "Discharge and Swath of a Knapsack Sprayer",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Measures the litres per minute and the sprayed width of a knapsack sprayer at a stated pumping rate.",
    description: [
      "Farmers often walk a sprayer without knowing how many litres it puts on a hectare. This project fills a knapsack sprayer with water, collects the nozzle discharge for a stated time, and measures the swath on a dry surface at a stated nozzle height and walking pace.",
      "From discharge and swath, compute the application rate in litres per hectare at that pace. The calibration is for that sprayer and that nozzle.",
    ],
    focus: [
      "Collect nozzle discharge from a knapsack sprayer for a stated time",
      "Measure swath width at a stated height and pace",
      "Compute the application rate in litres per hectare",
    ],
    keywords:
      "knapsack sprayer, discharge, swath, agricultural engineering final year project, calibration, FinalYearNG",
  },
  {
    slug: "winnowing-efficiency-for-threshed-rice",
    title: "Winnowing Efficiency for Threshed Rice",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Feeds a weighed mix of rice grain and chaff through a winnower and records grain lost with the chaff.",
    description: [
      "After threshing, rice still needs cleaning, and grain thrown out with the chaff is a direct loss. This project mixes a weighed mass of grain and chaff, passes it through a winnower or a fan cleaner, and separates grain in the clean outlet, chaff in the reject, and grain that left with the chaff.",
      "Cleaning efficiency and grain loss are computed from those fractions. Fan speed or the gear used is stated. The result is for that machine and that mix.",
    ],
    focus: [
      "Prepare a weighed mix of rice grain and chaff",
      "Run it through a winnower at a stated setting",
      "Report cleaning efficiency and grain lost with the chaff",
    ],
    keywords:
      "winnower, rice, cleaning efficiency, agricultural engineering final year project, chaff, FinalYearNG",
  },
  {
    slug: "small-rice-mill-breakage",
    title: "Broken Grain from a Small Rice Mill",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Agricultural and Biosystems Engineering",
    summary:
      "Samples paddy and milled rice at one small mill in a rice-growing area and records the share of broken grains and the paddy moisture.",
    description: [
      "Broken rice sells for less, and small mills in a rice-growing belt often break a large share of the grain. This project takes paired samples of paddy going into one mill and milled rice coming out, and counts whole and broken grains.",
      "Moisture of the paddy is measured, because dry paddy breaks more readily. The mill type and the clearance the operator names are recorded. The breakage belongs to that mill on that day.",
    ],
    focus: [
      "Sample paddy and milled rice at one small mill in a rice-growing area",
      "Count whole and broken grains in the milled sample",
      "Record paddy moisture and the mill type",
    ],
    keywords:
      "rice mill, broken grain, agricultural engineering final year project, moisture, FinalYearNG",
  },
  {
    slug: "oxygen-concentrator-output-on-a-ward",
    title: "Measured Output of Oxygen Concentrators on a Ward",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Reads the outlet flow of oxygen concentrators on one ward and compares it with the flow set on the machine.",
    description: [
      "A concentrator set to a flow may not deliver that flow once the sieve beds age. This project, with the ward permission, reads the outlet of concentrators that are not attached to a patient, using a flow meter, and compares the reading with the set point.",
      "Record the machine age if the label shows it, and whether an alarm is sounding. The comparison is of machines on that ward. It does not change anyone oxygen.",
    ],
    focus: [
      "Measure outlet flow of concentrators that are not in use on a patient",
      "Compare the measured flow with the set point",
      "Note machine age and any alarm showing",
    ],
    keywords:
      "oxygen concentrator, flow meter, biomedical engineering final year project, ward equipment, FinalYearNG",
  },
  {
    slug: "phototherapy-lamp-irradiance-in-a-newborn-unit",
    title: "Irradiance of Phototherapy Lamps in a Newborn Unit",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Measures the irradiance of phototherapy lamps at the mattress height and compares lamps in one newborn unit.",
    description: [
      "A phototherapy lamp that has faded no longer treats jaundice at the level the unit expects. This project measures irradiance at mattress height under each lamp in one newborn unit, with the unit permission, using the meter the department or the unit provides.",
      "The measurement is of the lamp, with no baby in the cot. Distance from lamp to meter is stated. The readings rank the lamps in that unit.",
    ],
    focus: [
      "Measure irradiance under each phototherapy lamp at mattress height",
      "Keep the meter at a stated distance, with the cot empty",
      "Compare the lamps in that unit",
    ],
    keywords:
      "phototherapy, irradiance, biomedical engineering final year project, newborn unit, FinalYearNG",
  },
  {
    slug: "drip-rate-monitor-for-an-infusion-set",
    title: "A Drop Counter for an Intravenous Infusion Set",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Builds a drop counter for an infusion set and checks its count against drops counted by eye.",
    description: [
      "Ward staff still count drops by eye when a pump is not available. This project builds a sensor and counter that sits on the drip chamber of an infusion set and displays drops per minute.",
      "The test uses water in the workshop, not a patient. A stated number of drops is counted by eye and by the device. The error is the difference between those two counts.",
    ],
    focus: [
      "Build a drop sensor and counter for an infusion drip chamber",
      "Run water through the set in the workshop",
      "Compare the device count with a manual count",
    ],
    keywords:
      "infusion set, drop counter, biomedical engineering final year project, drip rate, FinalYearNG",
  },
  {
    slug: "two-blood-pressure-devices-on-adult-volunteers",
    title: "Agreement of Two Blood-Pressure Devices on Adult Volunteers",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Compares readings from two blood-pressure devices on adult volunteers who have given consent.",
    description: [
      "Home and clinic devices do not always agree, and the size of that gap is an engineering question. This project takes paired readings with two named devices on adult volunteers, after the department ethics process and written consent.",
      "The same arm, cuff size, and rest time are used. The result is the difference between devices. It is not a diagnosis, and volunteers are told so.",
    ],
    focus: [
      "Obtain ethics clearance and consent from adult volunteers",
      "Take paired readings with two named devices under the same conditions",
      "Report the difference between the devices",
    ],
    keywords:
      "blood pressure device, agreement, biomedical engineering final year project, volunteers, FinalYearNG",
  },
  {
    slug: "pulse-rate-from-a-finger-sensor-versus-a-clinic-meter",
    title: "Pulse Rate from a Finger Sensor against a Clinic Pulse Oximeter",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Builds a finger pulse sensor and compares its rate with a clinic pulse oximeter on adult volunteers.",
    description: [
      "A photoplethysmograph on a finger can show pulse rate, and the useful test is against a meter the clinic already trusts. This project builds a finger sensor and display, then compares its rate with a pulse oximeter.",
      "Adult volunteers give consent through the department process. Readings are taken at rest. The error is reported in beats per minute. The device is not offered as a clinical instrument.",
    ],
    focus: [
      "Build a finger pulse sensor and a rate display",
      "Compare it with a pulse oximeter on consenting adults at rest",
      "Report the difference in beats per minute",
    ],
    keywords:
      "pulse oximeter, photoplethysmograph, biomedical engineering final year project, heart rate, FinalYearNG",
  },
  {
    slug: "ramp-slope-and-door-width-in-one-hospital-block",
    title: "Ramp Slope and Door Width in One Hospital Block",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Measures ramp slope, door clear width, and corridor width in one hospital block and sets them against the sizes a wheelchair needs.",
    description: [
      "A wheelchair user meets the building before meeting the clinic. This project measures ramp gradient, door clear width, and corridor width in one block of a hospital, with management permission.",
      "Each measurement is set against the dimension the department takes from the access code it teaches. The result is a list of passes and failures for that block, not a redesign.",
    ],
    focus: [
      "Measure ramp gradient, door clear width, and corridor width in one block",
      "Compare each reading with the access dimension the department uses",
      "List the points that pass and the points that fail",
    ],
    keywords:
      "wheelchair access, ramp slope, door width, biomedical engineering final year project, hospital, FinalYearNG",
  },
  {
    slug: "autoclave-time-and-temperature-record",
    title: "Time and Temperature Record of an Autoclave Cycle",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Logs temperature through one autoclave cycle and records how long the chamber stays at the set point.",
    description: [
      "Sterilisation depends on temperature and time together, and a gauge at the end of a cycle does not show whether the hold was long enough. This project logs chamber temperature through cycles of one autoclave in a laboratory that allows the test.",
      "Report the time spent at or above the set point, and the time taken to get there. The log describes that autoclave. It does not by itself prove a load is sterile.",
    ],
    focus: [
      "Log chamber temperature through autoclave cycles",
      "Record time to reach the set point and time held there",
      "Compare the hold with the cycle the laboratory intends",
    ],
    keywords:
      "autoclave, temperature log, biomedical engineering final year project, sterilisation, FinalYearNG",
  },
  {
    slug: "suction-machine-flow-and-vacuum",
    title: "Flow and Vacuum of Suction Machines",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Measures the vacuum and the air flow of suction machines in one unit and compares them with the nameplate.",
    description: [
      "A suction machine that cannot hold a vacuum fails in theatre and on the ward. This project measures maximum vacuum and air flow of machines in one unit, with the unit permission, using the gauges the department provides.",
      "Readings are taken on machines that are free, not on a patient. Each reading is set beside the nameplate value. The list shows which machines still meet the plate.",
    ],
    focus: [
      "Measure vacuum and air flow of suction machines that are not in use",
      "Record the nameplate values",
      "Compare measured vacuum with the plate",
    ],
    keywords:
      "suction machine, vacuum, biomedical engineering final year project, medical equipment, FinalYearNG",
  },
  {
    slug: "noise-level-in-a-hospital-ward",
    title: "Noise Level in a Hospital Ward through a Day",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Logs sound level in one ward at stated hours and notes the sources that coincide with the peaks.",
    description: [
      "Ward noise disturbs sleep, and the peaks usually have a source that can be named. This project logs A-weighted sound level in one ward at stated hours across a day, with the ward permission.",
      "When the level jumps, note whether the source is an alarm, a trolley, a conversation, or a generator. The trace describes that ward on that day.",
    ],
    focus: [
      "Log sound level in one ward at stated hours",
      "Note the source of each peak",
      "Report the range and the loudest sources",
    ],
    keywords:
      "ward noise, sound level, biomedical engineering final year project, hospital, FinalYearNG",
  },
  {
    slug: "temperature-swing-of-an-infant-incubator",
    title: "Temperature Swing of an Infant Incubator",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Biomedical Engineering",
    summary:
      "Logs air temperature inside an empty incubator set to one point and records how far the reading swings.",
    description: [
      "An incubator is meant to hold a set air temperature, and a swing of several degrees is a maintenance fault. This project logs air temperature inside an empty incubator in a unit that allows the test, at one set point, over a stated number of hours.",
      "No baby is in the device. The probe position is stated. The result is the swing above and below the set point for that incubator.",
    ],
    focus: [
      "Log air temperature in an empty incubator at one set point",
      "State the probe position",
      "Report the swing above and below the set point",
    ],
    keywords:
      "infant incubator, temperature swing, biomedical engineering final year project, FinalYearNG",
  },
  {
    slug: "biodiesel-yield-from-waste-frying-oil",
    title: "Biodiesel Yield from Waste Frying Oil",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Converts waste frying oil to biodiesel by the laboratory method and records yield, density, and viscosity.",
    description: [
      "Waste frying oil from kitchens is a feedstock for biodiesel, and the yield depends on how degraded the oil is. This project transesterifies a stated batch of waste oil by the method the chemical engineering laboratory uses, under supervision, and records the mass of biodiesel recovered.",
      "Density and viscosity of the product are measured at a stated temperature and set beside diesel measured the same way. The write-up names the method. It does not publish a home recipe.",
    ],
    focus: [
      "Convert a batch of waste frying oil by the laboratory method",
      "Record the mass yield of biodiesel",
      "Measure density and viscosity of the product and of diesel",
    ],
    keywords:
      "biodiesel, waste frying oil, chemical engineering final year project, viscosity, FinalYearNG",
  },
  {
    slug: "alum-dose-and-turbidity-removal",
    title: "Alum Dose and Turbidity Removal from a Surface Water",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Runs jar tests on one surface water and records the alum dose that leaves the lowest turbidity.",
    description: [
      "The alum dose that clears one river water will not clear another, so the dose has to be found by a jar test. This project runs jar tests on water from one source at graded alum doses and measures turbidity after a stated settling time.",
      "pH before and after dosing is recorded. The best dose is the one that leaves the lowest turbidity in this test. It is a result for that water on that day.",
    ],
    focus: [
      "Run jar tests at graded alum doses on one surface water",
      "Measure turbidity after a stated settling time",
      "Record pH and name the dose with the lowest turbidity",
    ],
    keywords:
      "alum, jar test, turbidity, chemical engineering final year project, coagulation, FinalYearNG",
  },
  {
    slug: "ethanol-yield-from-fermented-cassava-peel",
    title: "Ethanol Yield from Fermented Cassava Peel",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Ferments a cassava-peel mash by the laboratory method and records the ethanol recovered by distillation.",
    description: [
      "Cassava peel is piled at gari plants, and the starch in it can be fermented. This project prepares a peel mash by the method the laboratory uses, ferments it for a stated time, and distils the wash.",
      "Ethanol in the distillate is read with a hydrometer or the assay the lab has. Mass of ethanol is reported against mass of peel. The work stays in the laboratory, under supervision.",
    ],
    focus: [
      "Prepare and ferment cassava peel by the laboratory method",
      "Distil the wash and measure the ethanol recovered",
      "Report ethanol mass against peel mass",
    ],
    keywords:
      "cassava peel, ethanol, fermentation, chemical engineering final year project, distillation, FinalYearNG",
  },
  {
    slug: "briquettes-from-rice-husk-and-sawdust",
    title: "Briquettes from Rice Husk and from Sawdust",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Presses briquettes from rice husk and from sawdust and compares density, durability, and time to boil a stated mass of water.",
    description: [
      "Rice husk from mills in a rice-growing area and sawdust from workshops are both burned as waste. This project binds each into briquettes at a stated pressure, with the binder the laboratory uses, and compares density and the share that survives a drop test.",
      "A water-boiling comparison on a stated stove shows which briquette delivers useful heat. The result is for those two materials and that press.",
    ],
    focus: [
      "Press rice-husk and sawdust briquettes at a stated pressure",
      "Measure density and the share that survives a drop",
      "Compare time to boil a stated mass of water",
    ],
    keywords:
      "briquette, rice husk, sawdust, chemical engineering final year project, durability, FinalYearNG",
  },
  {
    slug: "corrosion-of-mild-steel-in-cassava-effluent",
    title: "Corrosion of Mild Steel in Cassava Processing Effluent",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Immerses mild-steel coupons in cassava effluent and in tap water and records the mass lost over a stated time.",
    description: [
      "Cassava effluent is acidic and attacks the mild steel of machines and tanks at a processing site. This project immerses weighed mild-steel coupons in effluent from one processor and in tap water, for a stated number of days.",
      "Mass loss is converted to a corrosion rate with the coupon area and the immersion time. pH of the effluent is recorded. The rate is for that effluent and that steel.",
    ],
    focus: [
      "Immerse weighed mild-steel coupons in cassava effluent and in tap water",
      "Record pH of the effluent",
      "Compute the corrosion rate from mass loss, area, and time",
    ],
    keywords:
      "mild steel, cassava effluent, corrosion rate, chemical engineering final year project, FinalYearNG",
  },
  {
    slug: "palm-kernel-shell-carbon-and-dye-colour",
    title: "Dye Colour Removal on Carbon from Palm Kernel Shell",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Prepares carbon from palm kernel shell and measures how much dye colour it removes at graded contact times.",
    description: [
      "Palm kernel shell is a local waste that can be turned into a carbon adsorbent. This project prepares carbon from the shell by the laboratory method and contacts it with a dye solution of stated starting colour.",
      "Colour remaining is read at graded times. Removal is reported as a percentage. The result is for that carbon, that dye, and that dose. It is a beaker study.",
    ],
    focus: [
      "Prepare carbon from palm kernel shell by the laboratory method",
      "Contact it with a dye solution for graded times",
      "Report the colour removed at each time",
    ],
    keywords:
      "palm kernel shell, activated carbon, dye removal, chemical engineering final year project, FinalYearNG",
  },
  {
    slug: "soap-from-palm-kernel-oil",
    title: "Soap Yield and Lather from Palm Kernel Oil",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Saponifies palm kernel oil by the laboratory method and records soap yield and the lather of a stated solution.",
    description: [
      "Palm kernel oil is a local soap stock, and the yield and the lather are what a small producer can measure. This project saponifies a stated mass of palm kernel oil by the method the laboratory uses, under supervision, and weighs the dried soap.",
      "Lather is compared with a market soap in a stated shake test. Free alkali is checked with the method the lab has, if it has one. The result is for that oil and that method.",
    ],
    focus: [
      "Saponify a stated mass of palm kernel oil in the laboratory",
      "Weigh the dried soap and report the yield",
      "Compare lather with a market soap in a stated test",
    ],
    keywords:
      "palm kernel oil, soap, saponification, chemical engineering final year project, FinalYearNG",
  },
  {
    slug: "acid-and-saponification-values-of-market-shea-butter",
    title: "Acid Value and Saponification Value of Market Shea Butter",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Measures acid value and saponification value of shea butter from two markets.",
    description: [
      "Shea butter sold in one town markets varies with how it was extracted and stored, and acid value is a direct sign of hydrolysis. This project buys shea butter from two markets and titrates acid value and saponification value by the methods the laboratory uses.",
      "Replicates are stated. The values describe those samples. They are not a standard for all shea butter in the city.",
    ],
    focus: [
      "Collect shea butter from two markets",
      "Determine acid value and saponification value in replicate",
      "Compare the two sources",
    ],
    keywords:
      "shea butter, acid value, saponification value, chemical engineering final year project, FinalYearNG",
  },
  {
    slug: "sachet-plastic-pyrolysis-oil-yield",
    title: "Oil Yield from Laboratory Pyrolysis of Waste Sachet Plastic",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Heats a small batch of waste sachet plastic in a laboratory retort and records the oil mass recovered.",
    description: [
      "Sachets are a large part of plastic waste in one town, and a closed laboratory retort can show how much liquid a small batch yields. This project pyrolyses a weighed batch in the department rig, under supervision, at the temperature programme the laboratory sets.",
      "Oil mass, char mass, and gas by difference are reported. The oil is not burned in an engine in this project. The yield is for that plastic and that rig.",
    ],
    focus: [
      "Pyrolyse a weighed batch of waste sachet plastic in the laboratory rig",
      "Collect and weigh the oil and the char",
      "Report oil yield as a share of the plastic fed",
    ],
    keywords:
      "pyrolysis, sachet plastic, oil yield, chemical engineering final year project, FinalYearNG",
  },
  {
    slug: "soybean-oil-yield-by-solvent-extraction",
    title: "Soybean Oil Yield by Solvent Extraction",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Chemical Engineering",
    summary:
      "Extracts oil from a milled soybean sample with the laboratory solvent and records oil mass against seed mass.",
    description: [
      "Solvent extraction is the reference for how much oil a seed contains, and soybean is now a cash crop on farms across Nigeria. This project mills a weighed soybean sample and extracts the oil by the solvent and the time the laboratory uses, under supervision.",
      "Oil is recovered and weighed after the solvent is removed by the lab method. Yield is oil mass over seed mass. The result is for that seed lot.",
    ],
    focus: [
      "Mill a weighed soybean sample",
      "Extract the oil with the laboratory solvent and time",
      "Report oil yield on a seed-mass basis",
    ],
    keywords:
      "soybean oil, solvent extraction, chemical engineering final year project, yield, FinalYearNG",
  },
  {
    slug: "strength-of-cement-stabilised-laterite-blocks",
    title: "Compressive Strength of Cement-Stabilised Laterite Blocks",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Moulds laterite blocks at two cement contents and records compressive strength after a stated cure.",
    description: [
      "Laterite is the soil under much, and a little cement can turn it into a block if the strength is measured. This project moulds blocks from one laterite at two stated cement contents, cures them for a stated period, and crushes them.",
      "Moisture at moulding and the compacting method are recorded. Strength is reported in the units the department uses. The values belong to that soil and those cement contents.",
    ],
    focus: [
      "Mould laterite blocks at two cement contents",
      "Cure them for a stated period",
      "Record compressive strength",
    ],
    keywords:
      "laterite block, cement stabilisation, compressive strength, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "strength-of-commercial-sandcrete-blocks",
    title: "Strength and Water Absorption of Commercial Sandcrete Blocks",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Crushes sandcrete blocks bought from makers in one town and records strength and water absorption.",
    description: [
      "Blocks on building sites in one town come from many small makers, and strength is not written on the block. This project buys blocks of one nominal size from several makers, measures them, and tests compressive strength and water absorption.",
      "Results are set against the NIS requirement the department uses. The batch from each maker is named. The figures describe those batches.",
    ],
    focus: [
      "Buy sandcrete blocks from several makers in one town",
      "Test compressive strength and water absorption",
      "Set the results against the NIS requirement the department uses",
    ],
    keywords:
      "sandcrete block, compressive strength, water absorption, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "concrete-with-quarry-dust-in-place-of-sand",
    title: "Concrete with Quarry Dust in Place of Part of the Sand",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Casts concrete cubes in which quarry dust replaces part of the sand and records slump and compressive strength.",
    description: [
      "Quarry dust is cheaper than river sand in many sites, and the strength has to be checked before the replacement is accepted. This project casts cubes at a stated mix with no quarry dust and with one or two stated replacements of the sand.",
      "Slump is recorded at mixing. Cubes are cured the same way and crushed at a stated age. The comparison is among those mixes.",
    ],
    focus: [
      "Cast concrete cubes with sand only and with stated shares of quarry dust",
      "Record slump at mixing",
      "Crush the cubes at a stated age and compare strength",
    ],
    keywords:
      "quarry dust, concrete cube, slump, civil engineering final year project, sand replacement, FinalYearNG",
  },
  {
    slug: "water-curing-and-air-curing-of-concrete-cubes",
    title: "Water Curing and Air Curing of Concrete Cubes",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Cures concrete from one batch in water and in air and compares compressive strength at a stated age.",
    description: [
      "Many site cubes are left in the sun after casting, and the strength then falls short of cubes cured in water. This project casts cubes from one batch and splits them between water curing and air curing in the shade.",
      "Both sets are crushed at the same age. The gap is the effect of curing for that mix and that weather. Temperature over the curing days is noted if a thermometer is at hand.",
    ],
    focus: [
      "Cast cubes from one concrete batch",
      "Cure one set in water and one set in air",
      "Compare compressive strength at a stated age",
    ],
    keywords:
      "concrete curing, compressive strength, civil engineering final year project, cubes, FinalYearNG",
  },
  {
    slug: "atterberg-limits-of-a-road-subgrade-soil",
    title: "Atterberg Limits and Particle Size of a Road Subgrade",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Tests the subgrade soil of one road stretch for liquid limit, plastic limit, and particle size.",
    description: [
      "A road fails from the soil under it as often as from the surface. This project takes subgrade samples along one stretch of road and runs liquid limit, plastic limit, and a sieve analysis.",
      "Plasticity index is reported, and the soil is described with the classification the department teaches. The description is of that stretch.",
    ],
    focus: [
      "Sample subgrade soil along one road stretch",
      "Determine liquid limit, plastic limit, and particle size",
      "Classify the soil by the system the department teaches",
    ],
    keywords:
      "subgrade, Atterberg limits, particle size, civil engineering final year project, road, FinalYearNG",
  },
  {
    slug: "peak-hour-traffic-on-one-road",
    title: "Peak-Hour Traffic Volume on One Road",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Counts vehicles by class on one road through a morning and an evening peak.",
    description: [
      "A junction design starts from a count, not from a guess. This project counts vehicles by class on one road in one town through a stated morning peak and a stated evening peak, in both directions if the section is two-way.",
      "Passenger cars, motorcycles, tricycles, buses, and trucks are separate classes. The peak hour and the peak direction are reported for those sessions.",
    ],
    focus: [
      "Count vehicles by class on one road through two peaks",
      "Keep directions separate",
      "Report the peak hour volume and the peak direction",
    ],
    keywords:
      "traffic count, peak hour, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "capacity-of-a-flooding-roadside-drain",
    title: "Capacity of a Roadside Drain That Floods",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Measures a roadside drain that floods and estimates its capacity from the section, the slope, and a stated roughness.",
    description: [
      "A drain that overtops in ordinary rain is often too small or too flat for the road it serves. This project surveys one flooding drain in one town: cross-section, longitudinal slope, and the points where silt has reduced the section.",
      "Capacity is estimated with the flow formula the department teaches and a stated roughness. The estimate is compared with the fact that the drain has flooded. It is a check on that drain, not a city model.",
    ],
    focus: [
      "Survey the section and slope of one flooding roadside drain",
      "Note where silt has reduced the section",
      "Estimate capacity with the formula and roughness the department uses",
    ],
    keywords:
      "roadside drain, hydraulic capacity, civil engineering final year project, flooding, FinalYearNG",
  },
  {
    slug: "silt-content-of-block-making-sand",
    title: "Silt Content of Sand Sold for Block Making",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Runs a silt test and a sieve analysis on sand from sellers who supply block makers in one town.",
    description: [
      "Sand with too much silt makes weak blocks, and the sand sold to block makers is rarely tested. This project takes sand from several sellers, runs the field silt test the department uses, and follows with a sieve analysis.",
      "Fineness and silt are reported for each seller. The samples are those bags or heaps. They are not every heap in the city.",
    ],
    focus: [
      "Collect sand from sellers who supply block makers",
      "Run a silt test and a sieve analysis",
      "Compare silt and grading across the sellers",
    ],
    keywords:
      "silt content, block-making sand, sieve analysis, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "concrete-strength-at-two-water-cement-ratios",
    title: "Concrete Strength at Two Water-Cement Ratios",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Casts cubes at two water-cement ratios with the same cement and aggregates and compares strength and slump.",
    description: [
      "Extra water makes a mix easier to place and weaker to crush, and site mixes often add water by eye. This project keeps cement and aggregates the same and casts cubes at two stated water-cement ratios.",
      "Slump is recorded. Cubes are cured together and crushed at one age. The strength gap is the effect of water for that mix.",
    ],
    focus: [
      "Cast cubes at two stated water-cement ratios",
      "Record slump for each mix",
      "Compare compressive strength at one age",
    ],
    keywords:
      "water-cement ratio, concrete strength, slump, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "market-rebar-diameter-against-the-nominal-size",
    title: "Diameter and Unit Mass of Market Reinforcement Bars",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Civil Engineering",
    summary:
      "Measures the diameter and mass per metre of reinforcement bars sold as stated sizes in one town markets.",
    description: [
      "Bars sold as 12 mm are sometimes smaller, and the steel area in a beam depends on the real diameter. This project buys or measures bars offered as stated nominal sizes and records diameter at several points and mass per metre.",
      "The measured diameter and unit mass are set against the nominal size. The samples are from the sellers visited. A tensile test can be added if the laboratory machine is free.",
    ],
    focus: [
      "Measure diameter and mass per metre of bars sold at stated sizes",
      "Take several diameter readings along each bar",
      "Compare the measurements with the nominal size",
    ],
    keywords:
      "reinforcement bar, diameter, unit mass, civil engineering final year project, FinalYearNG",
  },
  {
    slug: "rfid-lecture-attendance-prototype",
    title: "An RFID Prototype for Lecture Attendance",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds an RFID reader that logs a card identity and a time, and records the read range and the misses.",
    description: [
      "Attendance by RFID fails when the read range is short or the reader misses a card. This project builds a reader and a log that stores card identity and time, then tests it with a stated number of cards.",
      "Read range is measured, and missed reads are counted out of the trials. The prototype logs cards in the lab. It is not installed as the department attendance system.",
    ],
    focus: [
      "Build an RFID reader that logs card identity and time",
      "Measure the distance at which a card still reads",
      "Count missed reads in a stated number of trials",
    ],
    keywords:
      "RFID, attendance, computer engineering final year project, read range, FinalYearNG",
  },
  {
    slug: "soil-moisture-sensor-and-an-irrigation-valve",
    title: "A Soil-Moisture Sensor That Opens an Irrigation Valve",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a controller that opens a valve when a soil-moisture sensor falls below a set point, and checks it on a pot.",
    description: [
      "A moisture sensor and a valve are the core of an automatic irrigation controller. This project reads a soil sensor on a microcontroller, compares it with a set point, and drives a valve or a pump relay.",
      "The test is a pot in the lab: the soil is dried, the valve must open, and after watering the valve must close. False opens and missed opens are counted. It is a bench prototype.",
    ],
    focus: [
      "Read a soil-moisture sensor on a microcontroller",
      "Drive a valve or pump relay from a set point",
      "Count correct and missed actions as a pot dries and is watered",
    ],
    keywords:
      "soil moisture, irrigation valve, microcontroller, computer engineering final year project, FinalYearNG",
  },
  {
    slug: "gsm-alert-for-a-tank-water-level",
    title: "A GSM Alert for Low Water in a Tank",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a tank-level sensor that sends an SMS when the water falls below a mark, and counts messages that arrive.",
    description: [
      "Overhead tanks in hostels run dry with no warning. This project senses level with a float or an ultrasonic module and sends an SMS through a GSM module when the level crosses a mark.",
      "A stated number of trials records how many messages arrive and how long they take. The test uses a drum in the lab. Network failure is recorded as a missed alert, not hidden.",
    ],
    focus: [
      "Sense tank level and send an SMS at a stated mark",
      "Repeat the trial a stated number of times",
      "Count messages received and the delay",
    ],
    keywords:
      "GSM, water level, SMS alert, computer engineering final year project, tank, FinalYearNG",
  },
  {
    slug: "line-follower-and-its-track-error",
    title: "Track Error of a Line-Following Robot",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a line-following robot and records the time and the number of times it leaves a stated track.",
    description: [
      "A line follower is a small control system, and the result that matters is how often it loses the line. This project builds a two-sensor or three-sensor robot and runs it on a stated track.",
      "Time to complete the track and the number of departures are recorded over repeated runs. Sensor spacing and motor supply are stated so the trial can be repeated.",
    ],
    focus: [
      "Build a line-following robot and state the sensor layout",
      "Run it repeatedly on one track",
      "Record completion time and the number of times it leaves the line",
    ],
    keywords:
      "line follower, robot, track error, computer engineering final year project, FinalYearNG",
  },
  {
    slug: "wifi-throughput-at-three-distances-from-an-access-point",
    title: "Wi-Fi Throughput at Three Distances from an Access Point",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Measures throughput and signal level at three distances from one campus access point.",
    description: [
      "A campus access point that is strong beside the aerial can be unusable at the back of the room. This project measures signal level and a file-transfer or speed-test throughput at three stated distances from one access point, at a quiet hour.",
      "The same laptop and the same test are used at each point. Walls between the point and the aerial are noted. The figures describe that access point at that hour.",
    ],
    focus: [
      "Measure signal level and throughput at three distances from one access point",
      "Use the same device and the same test",
      "Note walls between the device and the aerial",
    ],
    keywords:
      "Wi-Fi, throughput, access point, computer engineering final year project, campus, FinalYearNG",
  },
  {
    slug: "solar-charge-controller-voltage-regulation",
    title: "Voltage Regulation of a Built Solar Charge Controller",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a charge controller for a small panel and a 12-volt battery and records battery voltage through a charge and a load.",
    description: [
      "A charge controller has to stop charging near a set voltage and reconnect the load above a low-voltage cut-off. This project builds that controller for a small panel and a 12-volt battery and logs battery voltage while charging and while a stated load is connected.",
      "The voltages at which it stops charging and disconnects the load are compared with the set points. The test is on the bench.",
    ],
    focus: [
      "Build a charge controller for a small panel and a 12-volt battery",
      "Log battery voltage through charging and through a stated load",
      "Compare cutoff voltages with the set points",
    ],
    keywords:
      "charge controller, solar panel, battery voltage, computer engineering final year project, FinalYearNG",
  },
  {
    slug: "fingerprint-lock-false-reject-count",
    title: "False Rejects of a Fingerprint Door-Lock Prototype",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Enrols adult volunteers on a fingerprint lock and counts failed reads of people who were enrolled.",
    description: [
      "A fingerprint lock that rejects the owner is not usable. This project builds or configures a lock prototype, enrols adult volunteers who consent, and asks each person to attempt entry a stated number of times.",
      "False rejects are failed reads of an enrolled finger. A few attempts by people who were not enrolled show whether the lock opens for a stranger. The rates belong to that sensor and those volunteers.",
    ],
    focus: [
      "Enrol consenting adults on a fingerprint lock prototype",
      "Count failed reads of enrolled fingers",
      "Record whether an unenrolled finger opens the lock",
    ],
    keywords:
      "fingerprint lock, false reject, computer engineering final year project, access control, FinalYearNG",
  },
  {
    slug: "traffic-light-controller-with-a-stated-timing",
    title: "Timing Error of a Built Traffic-Light Controller",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a traffic-light sequence with stated green times and records how far the measured times drift from the design.",
    description: [
      "A junction controller is a timed state machine, and the design times are only useful if the hardware holds them. This project programs a controller for a two-road junction with stated green, amber, and red times, and drives lamps or LEDs.",
      "Each phase is timed with a stopwatch over repeated cycles. The error is measured time minus design time. The result is for that controller.",
    ],
    focus: [
      "Build a two-road traffic-light controller with stated phase times",
      "Time each phase over repeated cycles",
      "Report the error against the design times",
    ],
    keywords:
      "traffic light, microcontroller, timing error, computer engineering final year project, FinalYearNG",
  },
  {
    slug: "current-draw-of-a-sensor-node",
    title: "Current Draw of a Sensor Node Asleep and Awake",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Measures the current a microcontroller and a sensor draw while asleep and while taking a reading.",
    description: [
      "A battery-powered sensor node lives or dies by the current it draws between readings. This project measures the current of a stated board and sensor in sleep and during a reading, with a meter that can read the small sleep current.",
      "From the two currents and a stated reading interval, the project estimates charge used per day. The estimate is for that board and that interval.",
    ],
    focus: [
      "Measure sleep current and active current of a sensor node",
      "State the reading interval",
      "Estimate charge used per day",
    ],
    keywords:
      "sensor node, sleep current, computer engineering final year project, battery, FinalYearNG",
  },
  {
    slug: "timed-handwashing-tap-for-a-clinic-entrance",
    title: "A Timed Tap for Handwashing at a Clinic Entrance",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Computer Engineering",
    summary:
      "Builds a sensor tap that runs for a stated number of seconds and counts how often it starts and stops correctly.",
    description: [
      "A clinic entrance needs a tap that runs long enough to wash and then stops, without a hand on the handle. This project uses a proximity sensor and a solenoid valve to open for a stated number of seconds.",
      "Trials count correct starts, missed starts, and failures to close. The test is on a bench basin. It is a prototype, not an installation in a clinic.",
    ],
    focus: [
      "Open a solenoid valve from a proximity sensor for a stated time",
      "Repeat trials on a bench basin",
      "Count missed starts and failures to close",
    ],
    keywords:
      "handwashing tap, solenoid valve, computer engineering final year project, proximity sensor, FinalYearNG",
  },
  {
    slug: "pv-module-output-after-harmattan-dust-cleaning",
    title: "Output of a PV Module before and after Dust Cleaning",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Records the current-voltage curve of a dusty photovoltaic module and the curve after the module is cleaned.",
    description: [
      "Harmattan dust cuts the current a module can deliver, and the loss is visible on a current-voltage curve. This project traces the curve of one module while it is dusty and again after a stated cleaning, under as similar a sky as the hour allows.",
      "Irradiance is recorded if a meter is available. Short-circuit current, open-circuit voltage, and maximum power are compared. The change is for that module and that cleaning.",
    ],
    focus: [
      "Trace the current-voltage curve of a dusty module",
      "Clean the module and trace the curve again",
      "Compare short-circuit current and maximum power",
    ],
    keywords:
      "photovoltaic module, Harmattan dust, current-voltage curve, electrical engineering final year project, FinalYearNG",
  },
  {
    slug: "earthing-resistance-of-a-laboratory-building",
    title: "Earthing Resistance of a Laboratory Building",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures the earth resistance of a laboratory electrode and compares it with the limit the department teaches.",
    description: [
      "A laboratory earth that has dried out or corroded no longer does the job the installation assumes. This project measures the resistance of the earth electrode at one laboratory with the tester and the method the department uses.",
      "The reading is set against the limit taught in the course. Soil condition on the day, wet or dry, is noted. The result is for that electrode.",
    ],
    focus: [
      "Measure earth resistance at one laboratory with the department method",
      "Note whether the soil is wet or dry",
      "Compare the reading with the limit the department teaches",
    ],
    keywords:
      "earthing resistance, earth electrode, electrical engineering final year project, laboratory, FinalYearNG",
  },
  {
    slug: "voltage-along-a-hostel-feeder",
    title: "Voltage along a Hostel Feeder at a Peak Hour",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures supply voltage at the source end of a hostel feeder and at rooms far from that end during a peak hour.",
    description: [
      "Rooms at the far end of a hostel feeder often see a lower voltage than rooms beside the intake, especially when many loads are on. This project measures voltage at the intake and at stated rooms along one feeder during a peak hour.",
      "The same meter is used. Loads that are visibly on, such as heaters and pumps, are noted. The profile is for that feeder at that hour.",
    ],
    focus: [
      "Measure voltage at the intake and at rooms along one hostel feeder",
      "Take the readings during a peak hour with one meter",
      "Report the drop from the intake to the farthest room",
    ],
    keywords:
      "voltage drop, hostel feeder, electrical engineering final year project, peak hour, FinalYearNG",
  },
  {
    slug: "efficiency-of-a-small-inverter",
    title: "Efficiency of a Small Inverter at a Stated Load",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures battery input power and AC output power of a small inverter and reports the efficiency.",
    description: [
      "An inverter wastes part of the battery energy as heat, and the waste shows up when input and output are measured together. This project runs a small inverter on a battery with a stated AC load and records DC voltage, DC current, AC voltage, and AC current.",
      "Efficiency is AC power over DC power at that load. Waveform notes, if an oscilloscope is free, are extra. The figure is for that inverter and that load.",
    ],
    focus: [
      "Run a small inverter from a battery into a stated AC load",
      "Measure DC input power and AC output power",
      "Report efficiency at that load",
    ],
    keywords:
      "inverter efficiency, battery, electrical engineering final year project, AC load, FinalYearNG",
  },
  {
    slug: "workshop-load-and-power-factor",
    title: "Load and Power Factor of a Workshop",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures real power, apparent power, and power factor of a workshop while its usual machines are running.",
    description: [
      "Workshops full of motors often run at a poor power factor, and the first number a correction design needs is the measured factor. This project reads power and power factor at the workshop intake while the usual machines are on.",
      "Machines that are running are listed. If a single large motor can be started alone, its own factor is recorded too. The reading is for that workshop at that time.",
    ],
    focus: [
      "Measure power and power factor at a workshop intake",
      "List the machines running during the reading",
      "Record the factor of one large motor if it can be run alone",
    ],
    keywords:
      "power factor, workshop load, electrical engineering final year project, motors, FinalYearNG",
  },
  {
    slug: "regulation-of-a-built-voltage-stabiliser",
    title: "Regulation of a Built Voltage Stabiliser",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Builds a voltage stabiliser and records output voltage as the input is varied over the range the laboratory can supply.",
    description: [
      "Supply voltage in the area moves through the day, and a stabiliser is meant to hold the output. This project builds a stabiliser for a stated load and records output voltage at the input voltages the laboratory can provide, with a variac if one is available.",
      "Regulation is the change in output over that input range. The load is stated. The result is for that circuit.",
    ],
    focus: [
      "Build a stabiliser and connect a stated load",
      "Vary the input over the range the laboratory can supply",
      "Record output voltage and the regulation",
    ],
    keywords:
      "voltage stabiliser, regulation, electrical engineering final year project, FinalYearNG",
  },
  {
    slug: "energy-use-of-led-and-fluorescent-lamps",
    title: "Power and Illuminance of LED and Fluorescent Lamps",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Compares the power draw and the desk illuminance of LED lamps and fluorescent lamps lighting the same bench.",
    description: [
      "Hostels still mix fluorescent fittings and LED lamps, and the useful comparison is lux on the desk per watt drawn. This project lights one bench with each type in turn and measures power and illuminance at a stated point.",
      "Mounting height is the same. The comparison is lux and watts for those fittings, not a whole-building energy audit.",
    ],
    focus: [
      "Light one bench with LED lamps and with fluorescent lamps in turn",
      "Measure power draw and illuminance at a stated point",
      "Keep the mounting height the same",
    ],
    keywords:
      "LED, fluorescent, illuminance, electrical engineering final year project, lighting, FinalYearNG",
  },
  {
    slug: "battery-voltage-on-a-small-solar-charger",
    title: "Battery Voltage through a Day on a Small Solar Charger",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Logs panel current and battery voltage from morning to evening for a small panel, a controller, and a battery.",
    description: [
      "A small solar charger is only as good as the voltage the battery actually reaches. This project connects a stated panel, controller, and battery and logs panel current and battery voltage from morning to evening on one clear or stated day.",
      "Load on the battery, if any, is stated. The trace shows whether the battery reached a full-charge voltage that day.",
    ],
    focus: [
      "Connect a small panel, a controller, and a battery",
      "Log panel current and battery voltage through one day",
      "Note whether the battery reached the controller full-charge voltage",
    ],
    keywords:
      "solar charger, battery voltage, electrical engineering final year project, charge controller, FinalYearNG",
  },
  {
    slug: "starting-current-of-a-pump-motor",
    title: "Starting Current and Running Current of a Pump Motor",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures the current a water-pump motor draws at start and once it is running.",
    description: [
      "A pump motor pulls a short current well above its running current, and that peak sizes the breaker and the cable. This project measures starting current and running current of one pump with a clamp meter that can catch the peak.",
      "Supply voltage at the moment of start is recorded. The two currents are set beside the nameplate. The result is for that motor.",
    ],
    focus: [
      "Measure starting current and running current of one pump motor",
      "Record supply voltage at start",
      "Compare both currents with the nameplate",
    ],
    keywords:
      "pump motor, starting current, electrical engineering final year project, nameplate, FinalYearNG",
  },
  {
    slug: "illuminance-under-a-lamp-and-at-the-bench-edge",
    title: "Illuminance under a Laboratory Lamp and at the Bench Edge",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Electrical and Electronics Engineering",
    summary:
      "Measures illuminance directly under a laboratory lamp and at the edge of the bench it is meant to light.",
    description: [
      "A lamp can meet a lighting level under its centre and miss it at the edge of the same bench. This project measures illuminance on the working plane directly under one laboratory fitting and at the edges of the bench.",
      "Lamp type, mounting height, and the time of day are stated so daylight can be separated by a lights-off reading. The map is for that bench.",
    ],
    focus: [
      "Measure illuminance under a fitting and at the bench edges",
      "Take a lights-off reading to note daylight",
      "State lamp type and mounting height",
    ],
    keywords:
      "illuminance, laboratory lighting, electrical engineering final year project, lux, FinalYearNG",
  },
  {
    slug: "drying-curve-of-pepper-in-a-tray-dryer",
    title: "Drying Curve of Pepper in a Tray Dryer",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Dries ripe pepper in a tray dryer at a stated air temperature and records moisture against time.",
    description: [
      "Pepper is dried for storage across savanna farmland, and the drying curve sets the time a tray dryer needs. This project loads a stated mass of ripe pepper into a tray dryer at one air temperature and weighs the tray at stated intervals until the moisture change flattens.",
      "Air temperature and, if a meter exists, air speed are recorded. Moisture is computed from the mass loss and an oven moisture of the fresh pepper. The curve is for that temperature and that load.",
    ],
    focus: [
      "Dry a stated mass of pepper at one air temperature",
      "Record tray mass at stated intervals",
      "Plot moisture against time",
    ],
    keywords:
      "tray dryer, pepper, drying curve, food engineering final year project, moisture, FinalYearNG",
  },
  {
    slug: "particle-size-of-milled-maize",
    title: "Particle Size of Maize from a Plate Mill",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Sieves maize flour from a plate mill at two gap settings and reports the share passing each sieve.",
    description: [
      "The gap of a plate mill changes the flour a cook gets, and the change is a sieve result. This project mills one maize lot at two stated gaps and sieves each flour through a stated stack.",
      "The share retained on each sieve is reported. Throughput, mass per minute, is recorded as well. The comparison is between the two gaps on that mill.",
    ],
    focus: [
      "Mill one maize lot at two plate gaps",
      "Sieve each flour through a stated stack",
      "Report the share on each sieve and the throughput",
    ],
    keywords:
      "plate mill, maize flour, particle size, food engineering final year project, sieve, FinalYearNG",
  },
  {
    slug: "heat-penetration-in-a-bottled-pepper-mix",
    title: "Heat Penetration in a Bottled Pepper Mix",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Records the centre temperature of a bottled pepper mix heated in water and the time taken to reach a stated temperature.",
    description: [
      "A bottle is not safe to store just because the water around it is hot. The centre has to get there. This project fills bottles with a pepper mix, heats them in water at a stated temperature, and logs the centre temperature with a probe.",
      "Time to a stated centre temperature is the result, for that bottle size and that bath. The project does not claim a commercial sterilisation process.",
    ],
    focus: [
      "Heat bottled pepper mix in water at a stated bath temperature",
      "Log temperature at the centre of a bottle",
      "Record the time to reach a stated centre temperature",
    ],
    keywords:
      "heat penetration, pepper mix, bottling, food engineering final year project, FinalYearNG",
  },
  {
    slug: "groundnut-oil-yield-at-two-press-pressures",
    title: "Groundnut Oil Yield at Two Press Pressures",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Presses one lot of prepared groundnut at two pressures and records oil mass against seed mass.",
    description: [
      "A screw press or a hydraulic press leaves oil in the cake, and a higher pressure does not always repay the extra effort. This project prepares one groundnut lot the same way and presses matched samples at two stated pressures.",
      "Oil yield is oil mass over seed mass. Cake mass is recorded so the balance can be checked. The comparison is between those two pressures.",
    ],
    focus: [
      "Prepare one groundnut lot and split it into matched samples",
      "Press at two stated pressures",
      "Report oil yield and cake mass",
    ],
    keywords:
      "groundnut oil, press, oil yield, food engineering final year project, FinalYearNG",
  },
  {
    slug: "moisture-and-swelling-of-garri-from-two-processors",
    title: "Moisture and Swelling of Garri from Two Processors",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Compares moisture content and swelling index of garri bought from two processors.",
    description: [
      "Garri that is not dry enough cakes and moulds, and swelling is what a buyer notices in the bowl. This project buys garri from two processors and measures moisture by the oven method and swelling by a stated volume test.",
      "Particle size is noted, because fine and coarse garri swell differently. The figures describe those two batches.",
    ],
    focus: [
      "Buy garri from two processors",
      "Measure moisture by the oven method",
      "Measure swelling by a stated test and note particle size",
    ],
    keywords:
      "garri, moisture, swelling index, food engineering final year project, FinalYearNG",
  },
  {
    slug: "blanching-and-colour-of-dried-okra",
    title: "Colour of Dried Okra with and without Blanching",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Dries blanched and unblanched okra under the same conditions and compares colour and moisture.",
    description: [
      "Dried okra darkens, and a short blanch is used to limit that change. This project splits one lot of okra, blanches one half for a stated time, and dries both halves together.",
      "Moisture at the end is measured so colour is not confused with dryness. Colour is scored visually or with a meter if the lab has one. The comparison is between the two halves of that lot.",
    ],
    focus: [
      "Blanch half of one okra lot for a stated time",
      "Dry blanched and unblanched halves together",
      "Compare colour and final moisture",
    ],
    keywords:
      "okra, blanching, drying, colour, food engineering final year project, FinalYearNG",
  },
  {
    slug: "hammer-mill-throughput-on-cassava-chips",
    title: "Throughput of a Hammer Mill on Dried Cassava Chips",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Mills dried cassava chips through two screen sizes and records flour mass per minute and the share that passes.",
    description: [
      "Screen size on a hammer mill sets both the fineness and the rate. This project mills a weighed mass of dried cassava chips through two stated screens and records time, flour collected, and material that did not pass.",
      "Moisture of the chips is measured, because wet chips smear and cut the rate. Throughput is flour mass per minute for each screen.",
    ],
    focus: [
      "Mill dried cassava chips through two screen sizes",
      "Record time, flour collected, and material retained",
      "Report throughput and the moisture of the chips",
    ],
    keywords:
      "hammer mill, cassava chips, throughput, food engineering final year project, screen size, FinalYearNG",
  },
  {
    slug: "viscosity-of-ogi-at-three-solid-contents",
    title: "Flow of Ogi at Three Solid Contents",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Prepares ogi at three solid contents and records how long a stated volume takes to flow through a funnel or a viscometer.",
    description: [
      "Ogi is pumped and poured, and the flow changes sharply as it gets thicker. This project prepares one ogi batch at three stated solid contents and measures flow time with the viscometer the lab has, or with a stated funnel if it does not.",
      "Temperature of the paste is recorded. The three flow times show how solids change handling for that batch.",
    ],
    focus: [
      "Prepare ogi at three stated solid contents",
      "Measure flow time at a stated temperature",
      "Compare the three concentrations",
    ],
    keywords:
      "ogi, viscosity, solid content, food engineering final year project, flow, FinalYearNG",
  },
  {
    slug: "bulk-density-and-angle-of-repose-of-garri",
    title: "Bulk Density and Angle of Repose of Garri",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Measures bulk density and angle of repose of fine and coarse garri for hopper design.",
    description: [
      "A hopper for garri sticks or floods depending on bulk density and the angle the garri heap makes. This project measures bulk density in a stated container and the angle of repose of fine garri and of coarse garri.",
      "Moisture of each sample is recorded. The two numbers are what a hopper slope can be checked against. They describe those samples.",
    ],
    focus: [
      "Measure bulk density of fine and coarse garri",
      "Measure the angle of repose of each",
      "Record moisture so the two samples can be compared fairly",
    ],
    keywords:
      "garri, bulk density, angle of repose, food engineering final year project, hopper, FinalYearNG",
  },
  {
    slug: "air-temperature-map-of-a-cabinet-dryer",
    title: "Air Temperature across the Trays of a Cabinet Dryer",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Food Engineering",
    summary:
      "Maps air temperature on the trays of a cabinet dryer at one set point and records the spread from tray to tray.",
    description: [
      "A cabinet dryer with a hot corner and a cool corner does not dry a load evenly. This project places sensors or takes readings on each tray of a cabinet dryer set to one temperature, with trays empty and then with a stated wet load.",
      "The spread from the hottest tray to the coolest is the result. Fan setting is stated. The map is for that dryer.",
    ],
    focus: [
      "Read air temperature on each tray of a cabinet dryer",
      "Repeat with the trays empty and with a stated wet load",
      "Report the spread from the hottest tray to the coolest",
    ],
    keywords:
      "cabinet dryer, temperature uniformity, food engineering final year project, trays, FinalYearNG",
  },
  {
    slug: "quench-medium-and-hardness-of-medium-carbon-steel",
    title: "Quench Medium and Hardness of a Medium-Carbon Steel",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Quenches medium-carbon steel in water, in oil, and in air and compares the hardness.",
    description: [
      "The cooling rate after austenitising decides the hardness of a medium-carbon steel. This project heats samples from one bar to a stated temperature, holds them for a stated time, and quenches one in water, one in oil, and one in still air.",
      "Hardness is read on the scale the laboratory uses, with several indents per sample. The comparison is among the three cooling paths for that steel.",
    ],
    focus: [
      "Heat samples from one steel bar to a stated temperature",
      "Quench in water, in oil, and in air",
      "Compare hardness on the laboratory scale",
    ],
    keywords:
      "quenching, medium-carbon steel, hardness, materials engineering final year project, FinalYearNG",
  },
  {
    slug: "plant-extract-as-a-corrosion-inhibitor-on-mild-steel",
    title: "A Plant Extract as a Corrosion Inhibitor for Mild Steel",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Compares the mass lost by mild steel in acid with and without a stated plant extract.",
    description: [
      "Plant extracts are tested as cheap inhibitors where acid cleans steel. This project immerses weighed mild-steel coupons in a stated acid and in the same acid with a stated concentration of one plant extract, for a stated time.",
      "Mass loss is converted to a corrosion rate, and inhibition efficiency is the reduction relative to the acid alone. The extract and the concentration are named. The result is for that test.",
    ],
    focus: [
      "Immerse mild-steel coupons in acid with and without a plant extract",
      "Compute corrosion rate from mass loss",
      "Report inhibition efficiency for the stated concentration",
    ],
    keywords:
      "corrosion inhibitor, plant extract, mild steel, materials engineering final year project, FinalYearNG",
  },
  {
    slug: "firing-temperature-and-shrinkage-of-a-local-clay",
    title: "Firing Temperature and Shrinkage of a Local Clay",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Fires bars of one local clay at two temperatures and records linear shrinkage, water absorption, and strength.",
    description: [
      "A local clay only becomes a useful ceramic if firing shrinkage and strength are known. This project forms bars from one clay deposit, dries them, and fires sets at two stated temperatures.",
      "Linear shrinkage, water absorption, and a simple strength or hardness reading are recorded. The comparison is between the two firing temperatures for that clay.",
    ],
    focus: [
      "Form and dry bars from one local clay",
      "Fire sets at two stated temperatures",
      "Record shrinkage, water absorption, and strength",
    ],
    keywords:
      "clay, firing temperature, shrinkage, materials engineering final year project, ceramics, FinalYearNG",
  },
  {
    slug: "tensile-strength-of-welds-made-with-two-electrodes",
    title: "Tensile Strength of Welds Made with Two Electrodes",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Welds mild-steel plates with two electrode sizes and compares the tensile strength of the joints.",
    description: [
      "Electrode size and current change the joint a welder gets from the same steel. This project welds mild-steel plates with two stated electrodes, at currents in the range marked on each packet, and machines tensile specimens from the joints.",
      "Strength is compared with unwelded plate from the same sheet if specimens remain. Visual defects are noted before the test. The result is for those joints.",
    ],
    focus: [
      "Weld mild-steel plates with two electrode sizes",
      "Prepare tensile specimens from the joints",
      "Compare joint strength, and note visible defects",
    ],
    keywords:
      "weld, electrode, tensile strength, materials engineering final year project, mild steel, FinalYearNG",
  },
  {
    slug: "hardness-of-sand-cast-recycled-aluminium",
    title: "Hardness of Sand-Cast Recycled Aluminium",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Melts scrap aluminium, sand-casts a bar, and compares its hardness with a wrought piece from the same scrap type.",
    description: [
      "Cooking pots and other scrap are recast in small foundries, and the casting is softer or more porous than the original sheet. This project melts one type of scrap, pours a sand mould, and reads hardness on the casting and on a piece of the scrap that was not melted.",
      "Pouring temperature is stated if a thermocouple is available. Visible pores are noted. The comparison is for that scrap and that mould.",
    ],
    focus: [
      "Melt one type of aluminium scrap and pour a sand mould",
      "Measure hardness of the casting and of unmelted scrap",
      "Note visible porosity",
    ],
    keywords:
      "recycled aluminium, sand casting, hardness, materials engineering final year project, FinalYearNG",
  },
  {
    slug: "annealing-and-hardness-of-cold-worked-sheet",
    title: "Annealing and Hardness of Cold-Worked Sheet",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Anneals cold-worked metal sheet at two temperatures and compares hardness with the sheet as received.",
    description: [
      "Cold-worked sheet from the market is hard, and annealing softens it for forming. This project cuts coupons from one sheet, anneals sets at two stated temperatures for a stated time, and cools them the same way.",
      "Hardness of the annealed coupons is compared with the sheet as received. The drop in hardness is the result for that sheet and those temperatures.",
    ],
    focus: [
      "Cut coupons from one cold-worked sheet",
      "Anneal sets at two stated temperatures",
      "Compare hardness with the sheet as received",
    ],
    keywords:
      "annealing, cold work, hardness, materials engineering final year project, sheet metal, FinalYearNG",
  },
  {
    slug: "wear-loss-of-mild-steel-at-two-hardness-levels",
    title: "Wear Loss of Mild Steel at Two Hardness Levels",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Abrades as-received mild steel and a hardened piece of the same steel and compares the mass lost.",
    description: [
      "A harder surface should lose less metal against the same abrasive, and the difference can be weighed. This project runs as-received mild steel and a quench-hardened piece of the same bar against the same abrasive for the same distance or the same number of strokes.",
      "Hardness of each piece is measured before the wear test. Mass loss is the wear result. The comparison is between those two conditions.",
    ],
    focus: [
      "Prepare as-received and quench-hardened mild steel from one bar",
      "Measure hardness, then abrade both for the same distance",
      "Compare mass loss",
    ],
    keywords:
      "wear, mild steel, hardness, materials engineering final year project, abrasion, FinalYearNG",
  },
  {
    slug: "porosity-of-a-sand-cast-aluminium-bar",
    title: "Porosity of a Sand-Cast Aluminium Bar",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Casts an aluminium bar in sand and estimates porosity from its density against the density of the metal.",
    description: [
      "Gas and shrinkage leave pores in a sand casting, and the pores show up as a density below that of sound metal. This project casts a bar, machines or cuts a specimen, and measures its mass and volume.",
      "Porosity is estimated from the difference between specimen density and the density of the alloy, or of a wrought piece of the same metal. A cut face is photographed or sketched where pores are visible.",
    ],
    focus: [
      "Sand-cast an aluminium bar",
      "Measure mass and volume of a specimen",
      "Estimate porosity against the density of sound metal",
    ],
    keywords:
      "porosity, sand casting, aluminium, materials engineering final year project, density, FinalYearNG",
  },
  {
    slug: "tempering-temperature-and-hardness-of-quenched-steel",
    title: "Tempering Temperature and Hardness of Quenched Steel",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Quenches steel coupons and tempers sets at two temperatures, then compares hardness.",
    description: [
      "A quench makes medium-carbon steel hard and brittle, and tempering trades some hardness for toughness. This project quenches coupons from one bar together, then tempers sets at two stated temperatures for the same time.",
      "Hardness after the quench and after each temper is recorded. The drop from the as-quenched hardness is the result for those tempering temperatures.",
    ],
    focus: [
      "Quench coupons from one steel bar",
      "Temper sets at two stated temperatures",
      "Compare hardness after quenching and after each temper",
    ],
    keywords:
      "tempering, quenching, hardness, materials engineering final year project, steel, FinalYearNG",
  },
  {
    slug: "fired-laterite-brick-strength-and-water-absorption",
    title: "Strength and Water Absorption of Fired Laterite Bricks",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Materials and Metallurgical Engineering",
    summary:
      "Fires laterite bricks at two temperatures and records compressive strength and water absorption.",
    description: [
      "Fired laterite is a different product from a cement-stabilised block, and the firing temperature changes both strength and how much water the brick soaks up. This project moulds bricks from one laterite, fires sets at two stated temperatures, and tests strength and absorption.",
      "Shrinkage on firing is recorded. The comparison is between the two temperatures for that soil.",
    ],
    focus: [
      "Mould laterite bricks from one soil and fire them at two temperatures",
      "Measure firing shrinkage",
      "Test compressive strength and water absorption",
    ],
    keywords:
      "laterite brick, firing, water absorption, materials engineering final year project, FinalYearNG",
  },
  {
    slug: "fuel-use-of-a-generator-at-two-loads",
    title: "Fuel Use of a Small Generator at Two Loads",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Runs a small generator at two electrical loads and records fuel used per hour and per kilowatt-hour.",
    description: [
      "A generator costs what it burns, and the burn rate depends on the load. This project runs one small generator at two stated loads, measures fuel used over a stated time, and reads electrical output with a meter.",
      "Fuel per hour and fuel per kilowatt-hour are both reported. The test is in the workshop, with the usual ventilation. The figures belong to that generator and those loads.",
    ],
    focus: [
      "Run one generator at two stated electrical loads",
      "Measure fuel used over a stated time",
      "Report fuel per hour and per kilowatt-hour",
    ],
    keywords:
      "generator, fuel consumption, mechanical engineering final year project, load, FinalYearNG",
  },
  {
    slug: "water-boiling-test-of-two-charcoal-stoves",
    title: "Water-Boiling Test of Two Charcoal Stoves",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Boils a stated mass of water on an improved charcoal stove and on a traditional stove and records fuel burned and time.",
    description: [
      "An improved charcoal stove is supposed to boil water with less fuel. This project runs a stated water-boiling procedure on an improved stove and on a traditional stove, with the same pot, the same water mass, and charcoal from the same bag.",
      "Time to boil and fuel burned are recorded, and a simple efficiency can be computed from the heat that entered the water. The comparison is between those two stoves.",
    ],
    focus: [
      "Boil a stated mass of water on two charcoal stoves",
      "Use the same pot and the same charcoal",
      "Record time to boil and fuel burned",
    ],
    keywords:
      "charcoal stove, water boiling test, mechanical engineering final year project, fuel, FinalYearNG",
  },
  {
    slug: "pump-discharge-at-two-delivery-heads",
    title: "Discharge of a Centrifugal Pump at Two Heads",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Measures the discharge of a centrifugal pump at two delivery heads and records power if the motor current is readable.",
    description: [
      "Pump discharge falls as the delivery head rises, and the curve is the performance a designer uses. This project runs one centrifugal pump at two stated heads, or two valve settings, and measures discharge by a timed collection or a flow meter.",
      "Suction and delivery pressures are recorded. Motor current, if it can be read safely, gives an estimate of power. The two points belong to that pump.",
    ],
    focus: [
      "Run a centrifugal pump at two delivery heads",
      "Measure discharge and the pressures",
      "Record motor current where it can be read safely",
    ],
    keywords:
      "centrifugal pump, discharge, head, mechanical engineering final year project, FinalYearNG",
  },
  {
    slug: "tensile-strength-of-market-mild-steel-rod",
    title: "Tensile Strength of Mild-Steel Rod from the Market",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Pulls mild-steel rod sold under a stated grade and records yield and ultimate strength.",
    description: [
      "Rod sold as a stated grade is not always that grade. This project machines tensile specimens from mild-steel rod bought in one town and tests them on the laboratory machine.",
      "Yield and ultimate strength are reported and set beside the range the seller grade implies, using the values the department handbook gives. The result is for those bars.",
    ],
    focus: [
      "Prepare tensile specimens from market mild-steel rod",
      "Record yield and ultimate strength",
      "Set the results beside the range for the stated grade",
    ],
    keywords:
      "tensile test, mild steel, mechanical engineering final year project, yield strength, FinalYearNG",
  },
  {
    slug: "temperature-drop-along-a-bare-and-an-insulated-pipe",
    title: "Temperature Drop along a Bare Pipe and an Insulated Pipe",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Sends hot water through a bare pipe and an insulated pipe of the same length and records the temperature drop.",
    description: [
      "Bare hot-water pipe loses heat to the room, and a short insulated length shows how much of that loss a wrap stops. This project runs water from one hot source through two pipes of equal length, one bare and one insulated, at a similar flow.",
      "Inlet and outlet temperatures and the flow rate are recorded. The difference in temperature drop is the result for that insulation and that flow.",
    ],
    focus: [
      "Run hot water through a bare pipe and an insulated pipe of equal length",
      "Measure inlet and outlet temperature and the flow",
      "Compare the temperature drop",
    ],
    keywords:
      "pipe insulation, temperature drop, mechanical engineering final year project, heat loss, FinalYearNG",
  },
  {
    slug: "throughput-of-a-screw-conveyor-for-garri",
    title: "Throughput of a Screw Conveyor Carrying Garri",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Runs a screw conveyor with garri at two speeds and records the mass delivered per minute.",
    description: [
      "A screw conveyor for garri is sized from the mass it actually moves, not from the formula alone. This project runs a laboratory or fabricated screw at two stated speeds with garri and weighs the delivery over a stated time.",
      "Bulk density of the garri is measured so the volumetric rate can be compared with the mass rate. Flooding or backup in the trough is noted. The rates belong to that screw and that garri.",
    ],
    focus: [
      "Run a screw conveyor with garri at two speeds",
      "Weigh the mass delivered in a stated time",
      "Measure bulk density and note any backup",
    ],
    keywords:
      "screw conveyor, garri, throughput, mechanical engineering final year project, FinalYearNG",
  },
  {
    slug: "daily-yield-of-a-basin-solar-still",
    title: "Daily Water Yield of a Basin Solar Still",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Builds a basin solar still of stated area and records the distilled water collected over stated days.",
    description: [
      "A basin still uses the sun to evaporate dirty water and condense it on a cover. This project builds a still of stated basin area, fills it with a stated depth of water, and collects distillate over stated days.",
      "Ambient temperature and a note of cloud each day go with the yield. Yield is reported in litres per square metre per day. The figures are for that still and those days.",
    ],
    focus: [
      "Build a basin solar still of stated area",
      "Collect distillate over stated days",
      "Report yield per square metre and the weather each day",
    ],
    keywords:
      "solar still, distillate, mechanical engineering final year project, water yield, FinalYearNG",
  },
  {
    slug: "pull-down-time-of-a-small-refrigerator",
    title: "Pull-Down Time of a Small Refrigerator",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Records how long a small refrigerator takes to reach a stated cabinet temperature from warm, at two ambient readings.",
    description: [
      "Pull-down time shows the refrigeration capacity against the cabinet and the room. This project starts a small refrigerator from a warm cabinet and logs cabinet temperature until a stated set point, on two occasions with different ambient temperatures.",
      "Door openings are avoided during the test. Power draw is recorded if a meter is available. The times belong to that cabinet and those two rooms.",
    ],
    focus: [
      "Log cabinet temperature from warm down to a stated set point",
      "Repeat at two ambient temperatures",
      "Record power draw if a meter is available",
    ],
    keywords:
      "refrigerator, pull-down time, mechanical engineering final year project, cabinet temperature, FinalYearNG",
  },
  {
    slug: "discharge-of-a-hand-operated-piston-pump",
    title: "Discharge of a Hand-Operated Piston Pump",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Measures the water a hand piston pump delivers per stroke and per minute at a stated suction lift.",
    description: [
      "A hand pump for a shallow well is rated by the volume per stroke and by how that volume falls as the lift increases. This project runs one piston pump at a stated suction lift and collects the discharge over a stated number of strokes.",
      "Strokes per minute are counted so a per-minute rate can be reported as well. Leaks at the gland are noted. The rates are for that pump and that lift.",
    ],
    focus: [
      "Run a hand piston pump at a stated suction lift",
      "Collect discharge over a stated number of strokes",
      "Report volume per stroke and per minute",
    ],
    keywords:
      "piston pump, hand pump, discharge, mechanical engineering final year project, suction lift, FinalYearNG",
  },
  {
    slug: "brake-power-of-a-small-petrol-engine",
    title: "Brake Power of a Small Petrol Engine at Two Speeds",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Mechanical Engineering",
    summary:
      "Measures brake power of a small petrol engine at two speeds with the workshop brake and records fuel used.",
    description: [
      "Brake power is the output a small engine can actually deliver at the shaft. This project runs one engine against the rope brake or Prony brake in the workshop at two stated speeds.",
      "Torque comes from the brake load and the arm, and power from torque and speed. Fuel used during each run is recorded so a specific consumption can be stated. The test follows the workshop safety rules.",
    ],
    focus: [
      "Load a small petrol engine with the workshop brake at two speeds",
      "Compute torque and brake power",
      "Record fuel used during each run",
    ],
    keywords:
      "brake power, petrol engine, mechanical engineering final year project, specific fuel consumption, FinalYearNG",
  },
  {
    slug: "borehole-water-quality-in-one-community",
    title: "Quality of Borehole Water in One Community",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Tests borehole water from one community for pH, turbidity, conductivity, and a microbial check if the laboratory can run it.",
    description: [
      "Households drink borehole water, and a short laboratory panel shows what that water is like. This project samples boreholes in one community and measures pH, turbidity, and electrical conductivity.",
      "A coliform or plate test is added only if the laboratory can run it. Results are set against the drinking-water limits the department uses. The panel describes those boreholes.",
    ],
    focus: [
      "Sample boreholes in one community",
      "Measure pH, turbidity, and conductivity",
      "Add a microbial test if the laboratory can run it, and compare with the limits taught",
    ],
    keywords:
      "borehole water, turbidity, water quality, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "turbidity-removal-by-a-biosand-filter",
    title: "Turbidity Removal by a Biosand Filter",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Builds a biosand filter and records turbidity of the raw water and of the filtered water over stated days.",
    description: [
      "A biosand filter is a household treatment a student can build and measure. This project packs a filter of stated sand depths, feeds it turbid water from one source, and measures turbidity of the inflow and the outflow.",
      "Flow rate is recorded. Readings over several days show whether removal improves as the surface layer develops. The result is for that filter and that water.",
    ],
    focus: [
      "Build a biosand filter with stated sand depths",
      "Measure inflow and outflow turbidity over stated days",
      "Record the flow rate",
    ],
    keywords:
      "biosand filter, turbidity removal, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "rooftop-rainwater-volume-from-one-roof",
    title: "Rainwater Collected from One Roof",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Measures rainwater collected from one roof and compares it with roof area times the rainfall depth.",
    description: [
      "A roof can supply a tank, and the volume collected is less than area times rainfall because of gutters that overflow and first flush that is thrown away. This project measures the plan area of one roof, records rainfall, and measures the volume that reaches a tank over stated storms.",
      "The ratio of volume collected to area times rainfall is the catchment efficiency for those storms. Gutter leaks are noted.",
    ],
    focus: [
      "Measure the plan area of one roof and the rainfall over stated storms",
      "Measure the volume that reaches the tank",
      "Report collection as a share of area times rainfall",
    ],
    keywords:
      "rainwater harvesting, roof catchment, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "dissolved-oxygen-and-bod-of-a-drain-to-river",
    title: "Dissolved Oxygen and BOD of a Drain That Enters a river",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Measures dissolved oxygen and five-day BOD in one drain and in a river near where the drain joins.",
    description: [
      "Drains carry oxygen demand into a river, and the size of that demand is a five-day BOD. This project samples one drain and the river near the junction, measures dissolved oxygen on site, and incubates BOD by the laboratory method.",
      "Two visits, if the calendar allows, show whether the values were a single dirty hour. The results describe those points.",
    ],
    focus: [
      "Sample one drain and a river near the junction",
      "Measure dissolved oxygen on site",
      "Run five-day BOD by the laboratory method",
    ],
    keywords:
      "BOD, dissolved oxygen, a river, water resources engineering final year project, drain, FinalYearNG",
  },
  {
    slug: "solid-waste-composition-at-one-hostel",
    title: "Composition of Solid Waste from One Hostel",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Sorts a stated mass of hostel waste into organics, plastics, paper, and other materials and reports each share.",
    description: [
      "A waste plan starts from what is actually thrown away. This project collects waste from one hostel over stated days, weighs it, and sorts it into organics, plastics, paper, glass and metal, and a remainder.",
      "Each fraction is weighed. The shares describe that hostel over those days. Hazardous items are left for the hostel cleaners and are not opened.",
    ],
    focus: [
      "Collect and weigh waste from one hostel over stated days",
      "Sort it into organics, plastics, paper, glass and metal, and a remainder",
      "Report the share of each fraction by mass",
    ],
    keywords:
      "solid waste, composition, hostel, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "irrigation-water-ph-and-conductivity-at-a-fadama",
    title: "pH and Conductivity of Irrigation Water at a Fadama",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Tests irrigation water at one fadama for pH, electrical conductivity, and turbidity, and sets the readings against irrigation-water classes.",
    description: [
      "Dry-season vegetables on fadama land are watered from a stream or a wash-bore, and salty water shows up as a high conductivity. This project samples the source at one fadama through the dry season and measures pH, conductivity, and turbidity.",
      "Readings are set against the irrigation-water classes the department teaches. The result describes that source. It is not a full ion analysis.",
    ],
    focus: [
      "Sample irrigation water at one fadama",
      "Measure pH, conductivity, and turbidity",
      "Set the readings against the irrigation classes the department teaches",
    ],
    keywords:
      "irrigation water, conductivity, fadama, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "suspended-sediment-in-river",
    title: "Suspended Sediment in a River after Rain and on a Dry Day",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Measures suspended solids in a river on a dry day and after a rain at the same point.",
    description: [
      "The a river carries more sediment after rain, and that load matters for a reservoir and for a treatment plant. This project samples one point on a dry day and again after a rain and measures suspended solids.",
      "River level or a note of the rain is recorded with each sample. The two concentrations show the change at that point. They are not a sediment rating curve.",
    ],
    focus: [
      "Sample one point on a river on a dry day and after rain",
      "Measure suspended solids",
      "Record river level or the rain that fell",
    ],
    keywords:
      "suspended sediment, a river, water resources engineering final year project, solids, FinalYearNG",
  },
  {
    slug: "rainfall-and-runoff-from-a-paved-courtyard",
    title: "Rainfall and Runoff from a Paved Courtyard",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Measures rainfall on a paved courtyard and the volume that runs off, and compares the volume with a rational-method estimate.",
    description: [
      "A paved courtyard sheds most of the rain that falls on it, and the runoff is what a drain at the outlet has to carry. This project measures the area, records rainfall for stated storms, and measures the volume leaving the outlet.",
      "The measured volume is compared with rainfall times area times a stated runoff coefficient. The check is for that courtyard and those storms.",
    ],
    focus: [
      "Measure the area of one paved courtyard",
      "Record rainfall and outlet volume for stated storms",
      "Compare the volume with a rational-method estimate",
    ],
    keywords:
      "rainfall, runoff, rational method, water resources engineering final year project, courtyard, FinalYearNG",
  },
  {
    slug: "recovery-of-a-hand-dug-well-after-pumping",
    title: "Water-Level Recovery of a Hand-Dug Well after Pumping",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Pumps a stated volume from a hand-dug well and records how the water level recovers.",
    description: [
      "A hand-dug well that recovers slowly cannot supply a household through the dry season. This project measures the rest water level of one well, removes a stated volume, and records the level at stated times until it steadies.",
      "The well diameter is measured so the volume removed can be checked against the drop. Recovery time is the result for that well on that day.",
    ],
    focus: [
      "Measure the rest water level and the diameter of one hand-dug well",
      "Remove a stated volume",
      "Record the level until it recovers",
    ],
    keywords:
      "hand-dug well, recovery, water level, water resources engineering final year project, FinalYearNG",
  },
  {
    slug: "leachate-ph-and-conductivity-beside-a-dumpsite",
    title: "pH and Conductivity of Leachate beside a Dumpsite",
    field: "engineering",
    faculty: "Faculty of Engineering and Technology",
    department: "Water Resources and Environmental Engineering",
    summary:
      "Tests standing leachate at a dumpsite and water from a nearby well for pH and conductivity.",
    description: [
      "Leachate from an open dump can raise the conductivity of a well nearby. This project samples standing leachate at one dumpsite and, if a well is close and the owner agrees, samples that well.",
      "pH and conductivity are measured. A well farther from the dump is included if one is available, so the near well has a comparison. The readings describe those points. They are not a full chemical analysis.",
    ],
    focus: [
      "Sample leachate at one dumpsite and a nearby well if access is given",
      "Measure pH and conductivity",
      "Include a farther well when one is available",
    ],
    keywords:
      "leachate, dumpsite, conductivity, water resources engineering final year project, well, FinalYearNG",
  },
];
