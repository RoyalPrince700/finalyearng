/**
 * Public catalogue of final year project topics.
 *
 * To add a topic, append an object to PROJECT_TOPICS:
 * slug, title, field ("science" | "arts" | "commercial" | "agriculture" | "law" | "health" | "engineering" | "pharmacy" | "environmental"), faculty, department,
 * summary (160 characters or fewer), description (two paragraphs), focus
 * (three concrete tasks), and keywords.
 * Each title is a standalone page at /project-topics/{slug-of-the-title}.
 * A production build regenerates sitemap.xml and a static HTML page per URL.
 */
import { AGRICULTURE_TOPICS } from "./agricultureTopics.js";
import { ENGINEERING_TOPICS } from "./engineeringTopics.js";
import { ENVIRONMENTAL_TOPICS } from "./environmentalTopics.js";
import { HEALTH_PROJECT_TOPICS } from "./healthProjectTopics.js";
import { PHARMACY_TOPICS } from "./pharmacyTopics.js";
import { LAW_TOPICS } from "./lawTopics.js";
import { topicStudy } from "./topicStudy.js";
import {
  INDEX_ROBOTS,
  LOGO_ALT,
  LOGO_URL,
  SITE_NAME,
  SITE_URL,
} from "./site.js";

export const TOPIC_INDEX_PATH = "/final-year-project-topics";

export const TOPIC_PAGE_SIZE = 24;

export const TOPICS_UPDATED = "2026-12-03";

export const TOPICS_UPDATED_LABEL = "3 December 2026";

export const TOPIC_FIELDS = [
  {
    slug: "science",
    name: "Science",
    faculty: "Faculty of Science",
    description:
      "Science final year project topics for Nigerian universities, with the faculty, department and a short description of what each study involves.",
    intro:
      "These topics sit in the Faculty of Science. Departments cover computing, life sciences, physical sciences and the environment. Each study is scoped so a student can collect data, run a model or build a small system in one academic session.",
    keywords:
      "science final year project topics, faculty of science, computer science project topic, microbiology project topic, Nigerian university, FinalYearNG",
  },
  {
    slug: "arts",
    name: "Arts",
    faculty: "Faculty of Arts",
    description:
      "Arts final year project topics in literature, history, language, theatre, music and design, each with the department and a short description.",
    intro:
      "These topics sit in the Faculty of Arts. They use texts, recordings, interviews or a designed artefact: evidence an art, literature or language project can actually gather before the session ends.",
    keywords:
      "arts final year project topics, art project topics, faculty of arts, English project topic, theatre arts, Nigerian university, FinalYearNG",
  },
  {
    slug: "commercial",
    name: "Commercial",
    faculty: "Faculty of Management Sciences",
    description:
      "Commercial final year project topics in accounting, finance, marketing, economics and administration, with faculty, department and a short description.",
    intro:
      "These topics are for commercial and management degrees. Most sit in the Faculty of Management Sciences. Economics is tagged under the Faculty of Social Sciences, where many Nigerian universities place that department. Each study points at a shop, market, office or route a student can reach.",
    keywords:
      "commercial final year project topics, accounting project topic, business administration, faculty of management sciences, Nigerian university, FinalYearNG",
  },
  {
    slug: "agriculture",
    name: "Agriculture",
    faculty: "Faculty of Agriculture",
    description:
      "Agriculture final year project topics in farm management, extension, agronomy, animal production, crop protection, forestry, food science, soil science and fisheries, each with the department and a short description.",
    intro:
      "These topics sit in the Faculty of Agriculture. The departments are the ones taught in that faculty. Each study uses one farm, pond, market, plot or bench the student can reach in a season, and the student chooses the town.",
    keywords:
      "agriculture final year project topics, faculty of agriculture, agronomy project topic, agricultural economics, animal production, soil science, Nigerian university, FinalYearNG",
  },
  {
    slug: "law",
    name: "Law",
    faculty: "Faculty of Law",
    description:
      "Law final year project topics in business law, Islamic law, jurisprudence and international law, private and property law, and public law, each with the department and a short description.",
    intro:
      "These topics use the five departments in the Faculty of Law. Each study stays with one statute, one set of cases, or one registry a student can read in a session, and the question is one that department already teaches.",
    keywords:
      "law final year project topics, faculty of law, business law, Islamic law, public law, private and property law, Nigerian university, FinalYearNG",
  },
  {
    slug: "health",
    name: "Health",
    faculty: "College of Health Sciences",
    description:
      "Health final year project topics for the College of Health Sciences, with the faculty, department and a short description of each study.",
    intro:
      "These topics follow a College of Health Sciences: Basic Medical Sciences, Basic Clinical Sciences and Clinical Sciences. Each study uses one register, clinic, school or bench a student can finish in a session, after the department grants ethics clearance. The student chooses the town.",
    keywords:
      "health final year project topics, college of health sciences, nursing project topic, medical laboratory science, anatomy, physiology, Nigerian university, FinalYearNG",
  },
  {
    slug: "engineering",
    name: "Engineering",
    faculty: "Faculty of Engineering and Technology",
    description:
      "Engineering final year project topics in agricultural, biomedical, chemical, civil, computer, electrical, food, materials, mechanical and water resources engineering, each with the department and a short description.",
    intro:
      "These topics use the ten departments in the Faculty of Engineering and Technology. Each study is a test, a design the student builds, or a measurement on one road, ward, workshop or stream, finished in one session. The student chooses the town.",
    keywords:
      "engineering final year project topics, faculty of engineering, civil engineering project topic, mechanical engineering, electrical engineering, Nigerian university, FinalYearNG",
  },
  {
    slug: "pharmacy",
    name: "Pharmacy",
    faculty: "Faculty of Pharmaceutical Sciences",
    description:
      "Pharmacy final year project topics in clinical pharmacy, pharmaceutical chemistry, microbiology, pharmaceutics, pharmacognosy and pharmacology, with the department and a short description.",
    intro:
      "These topics follow the six departments in the Faculty of Pharmaceutical Sciences. Each study uses one clinic, shop, pack or teaching-laboratory method a student can finish in a session. The student chooses the town.",
    keywords:
      "pharmacy final year project topics, faculty of pharmaceutical sciences, clinical pharmacy, pharmaceutics, pharmacognosy, pharmaceutical chemistry, Nigerian university, FinalYearNG",
  },
  {
    slug: "environmental",
    name: "Environmental",
    faculty: "Faculty of Environmental Sciences",
    description:
      "Environmental sciences final year project topics in architecture, estate management, quantity surveying, surveying and geoinformatics, and urban and regional planning, each with the department and a short description.",
    intro:
      "These topics use five departments in a faculty of environmental sciences: architecture, estate management, quantity surveying, surveying and geoinformatics, and urban and regional planning. Each study measures one building, street, estate or plan. The student chooses the town.",
    keywords:
      "environmental sciences final year project topics, architecture project topic, estate management, quantity surveying, surveying and geoinformatics, urban and regional planning, FinalYearNG",
  },
];

export const CATALOGUE_TITLE =
  "Final Year Project Topics in Nigeria | FinalYearNG";

export const CATALOGUE_DESCRIPTION =
  "Undergraduate project topics for Nigerian universities. Browse final year project topics in science, arts, commercial, agriculture, law, health, engineering, pharmacy and environmental fields. Each entry lists the faculty, department and a short description of the study.";

export const CATALOGUE_KEYWORDS =
  "final year project topics in Nigeria, undergraduate project topics, Nigerian university project topics, science project topics, arts project topics, commercial project topics, agriculture project topics, law project topics, health science project topics, engineering project topics, pharmacy project topics, environmental sciences project topics, faculty, department, FinalYearNG";

export const CATALOGUE_INTRO =
  "Browse researchable final year project topics for Nigerian universities, across more than 90 departments. Open any title for an abstract, aim and objectives, a method, and a Chapter 1 outline. Use that outline as a starting point, then confirm the topic with your supervisor.";

export const CATALOGUE_FAQS = [
  {
    question: "How do I choose a good final year project topic?",
    answer:
      "Choose a question your department already recognises, and one you can finish with the access, time and tools you have. Open the title and read the Chapter 1 outline before you commit. A single site, material, text or dataset gives you something concrete to defend, and your supervisor still has to accept the topic.",
  },
  {
    question: "Are these topics approved for Nigerian universities?",
    answer:
      "They are research starting points for Nigerian universities, not a senate-approved list. Your department and your supervisor decide what you may register. Match the faculty and department on the page to your own faculty list, and change the place, population or material so the project is yours.",
  },
  {
    question: "What do the faculty and department labels mean?",
    answer:
      "Each topic is tagged with the faculty and department it fits in a typical Nigerian university. Names differ by school. Use the department label, then confirm the faculty your own university uses for that department.",
  },
  {
    question: "Can I develop a topic in FinalYearNG?",
    answer:
      "Open a topic and continue in chat. The assistant can help you draft a problem statement, objectives and a method. You remain the author: cite sources you have read, and report only work you carried out.",
  },
];

export const PROJECT_TOPICS = [
  {
    slug: "intrusion-detection-for-campus-networks",
    title:
      "Design of a Lightweight Intrusion Detection Model for University Campus Networks",
    field: "science",
    faculty: "Faculty of Science",
    department: "Computer Science",
    summary:
      "A computer science project that flags unusual traffic on a university network with a small model the student can explain.",
    description: [
      "Campus networks carry registration portals, learning sites and a great deal of student traffic that is rarely watched in any detail. This project designs a lightweight intrusion detection model that flags unusual flows without a commercial appliance or a huge labelled dataset.",
      "The workable version stays small: capture or simulate traffic in a lab, train a simple classifier, and report precision and false alarms in language a supervisor can follow. The contribution is the evaluation on a campus-like network.",
    ],
    focus: [
      "Collect or simulate normal and suspicious traffic from a small network",
      "Train a simple classifier and record false alarms alongside true detections",
      "Describe what a university ICT unit could run with the hardware it already has",
    ],
    keywords:
      "intrusion detection, campus network, computer science final year project, network security, Nigerian university, FinalYearNG",
  },
  {
    slug: "antibiotic-resistance-of-e-coli-in-borehole-water",
    title:
      "Antibiotic Resistance of Escherichia coli Isolated from Borehole Water",
    field: "science",
    faculty: "Faculty of Science",
    department: "Microbiology",
    summary:
      "A microbiology study of whether household borehole water carries E. coli that resists antibiotics used in local clinics.",
    description: [
      "Many households drink borehole water and also meet antibiotics in routine care. This project isolates Escherichia coli from borehole samples in one community and tests those isolates against antibiotics that clinics in the area commonly dispense.",
      "The student needs access to a teaching-lab bench, sterile sampling bottles and a standard disc-diffusion method. The result is a local resistance pattern, with a clear statement of what the sample size can and cannot claim.",
    ],
    focus: [
      "Sample borehole water from an agreed set of households",
      "Isolate E. coli and run disc-diffusion tests against a short antibiotic panel",
      "Report the resistance pattern and the limits of the sample",
    ],
    keywords:
      "antibiotic resistance, Escherichia coli, borehole water, microbiology final year project, water quality, FinalYearNG",
  },
  {
    slug: "drying-methods-and-nutrient-content-of-moringa-leaves",
    title:
      "Effect of Drying Method on Vitamin C and Phenolics in Moringa oleifera Leaves",
    field: "science",
    faculty: "Faculty of Science",
    department: "Biochemistry",
    summary:
      "Compares sun-drying, shade-drying and oven-drying to see what each does to vitamin C and phenolics in moringa leaves.",
    description: [
      "Moringa leaves are dried at home and sold as a supplement, and the drying step changes what is left in the leaf. This project compares sun-drying, shade-drying and a laboratory oven on vitamin C and total phenolic content from one batch of leaves.",
      "Using a single batch keeps the comparison fair. The write-up should name the assay, the number of replicates and the storage time before analysis, so a reader can see whether the differences come from the drying method.",
    ],
    focus: [
      "Dry matched leaf samples by sun, shade and oven",
      "Assay vitamin C and total phenolics with a stated method and replicates",
      "Compare the three methods and name the one that retains more of each compound",
    ],
    keywords:
      "moringa, vitamin C, phenolics, drying method, biochemistry final year project, FinalYearNG",
  },
  {
    slug: "palm-kernel-shell-carbon-for-lead-removal",
    title:
      "Lead Removal from Wastewater Using Activated Carbon from Palm Kernel Shell",
    field: "science",
    faculty: "Faculty of Science",
    department: "Chemistry",
    summary:
      "Tests palm kernel shell, a common agricultural waste, as a low-cost carbon adsorbent for lead in simulated wastewater.",
    description: [
      "Palm kernel shell is abundant around oil-palm processing and is often burnt or dumped. This project prepares activated carbon from the shell and measures how much lead it removes from a simulated wastewater solution.",
      "The experiment should vary contact time and initial lead concentration, then report removal as a percentage with the preparation steps written so another student can repeat them. It is a laboratory study of a local material, not a claim about a full treatment plant.",
    ],
    focus: [
      "Prepare activated carbon from palm kernel shell and record the preparation steps",
      "Measure lead removal across contact time and initial concentration",
      "Report the conditions that removed the most lead in this lab setup",
    ],
    keywords:
      "activated carbon, palm kernel shell, lead removal, chemistry final year project, wastewater, FinalYearNG",
  },
  {
    slug: "harmattan-dust-and-off-grid-solar-output",
    title:
      "Effect of Harmattan Dust on the Output of a Small Off-Grid Solar PV System",
    field: "science",
    faculty: "Faculty of Science",
    department: "Physics",
    summary:
      "Measures how Harmattan dust reduces the output of a small solar installation and how much cleaning restores.",
    description: [
      "Harmattan dust settles on panels across the north and the middle belt, and output falls while the weather still looks bright. This project logs the output of a small off-grid photovoltaic setup through a dusty period and after a simple cleaning.",
      "A single small array is enough. Record irradiance if a meter is available, panel temperature, and power before and after cleaning, so the drop can be separated from ordinary cloud and heat.",
    ],
    focus: [
      "Log power output of a small array through Harmattan days",
      "Clean the panels on a set schedule and record the recovery",
      "Separate dust loss from cloud and temperature as far as the instruments allow",
    ],
    keywords:
      "Harmattan dust, solar PV, off-grid power, physics final year project, panel cleaning, FinalYearNG",
  },
  {
    slug: "measles-transmission-model-with-vaccination-coverage",
    title:
      "A Compartmental Model of Measles Transmission under Uneven Vaccination Coverage",
    field: "science",
    faculty: "Faculty of Science",
    department: "Mathematics",
    summary:
      "Uses a compartmental model to show how gaps in measles vaccination change the size of an outbreak.",
    description: [
      "Measles still spreads where vaccination coverage is uneven. This project builds a compartmental model and varies coverage to show how the size of an outbreak changes when a share of children remain unvaccinated.",
      "Parameters should come from published surveillance and demographic figures, cited in full, rather than from numbers invented for a neat graph. The student explains the assumptions, runs the scenarios and says which result depends most on the coverage figure.",
    ],
    focus: [
      "Set up a compartmental measles model and list every assumption",
      "Use published coverage and demographic figures, with citations",
      "Compare outbreak size across two or three coverage scenarios",
    ],
    keywords:
      "measles model, vaccination coverage, compartmental model, mathematics final year project, epidemiology, FinalYearNG",
  },
  {
    slug: "chromolaena-odorata-extract-and-maize-germination",
    title: "Effect of Chromolaena odorata Leaf Extract on Maize Germination",
    field: "science",
    faculty: "Faculty of Science",
    department: "Plant Science",
    summary:
      "Tests whether leaf extracts of Siam weed suppress maize germination and early seedling growth.",
    description: [
      "Chromolaena odorata, often called Siam weed or Awolowo, grows beside farms across southern Nigeria. This project tests whether water extracts of its leaves change how maize germinates and how seedlings look in the first days.",
      "A Petri-dish or small-pot layout with a water control and two extract strengths is enough. Count germination, measure shoot length and report the number of seeds, so the result is a comparison rather than a story about one tray.",
    ],
    focus: [
      "Prepare leaf extracts at two strengths and keep a water control",
      "Sow a stated number of maize seeds per treatment",
      "Record germination and early shoot length",
    ],
    keywords:
      "Chromolaena odorata, Siam weed, maize germination, plant science final year project, allelopathy, FinalYearNG",
  },
  {
    slug: "groundwater-potential-using-electrical-resistivity",
    title:
      "Groundwater Potential Mapping with Electrical Resistivity in a Basement Complex",
    field: "science",
    faculty: "Faculty of Science",
    department: "Geology",
    summary:
      "Uses vertical electrical sounding to suggest where a community borehole is more likely to reach groundwater.",
    description: [
      "Communities on basement rock often drill dry holes because fractures, not a wide aquifer, hold the water. This project runs vertical electrical sounding along an agreed traverse and interprets which points look more promising for a borehole.",
      "The student needs a resistivity meter, permission to lay cables, and a supervisor who can check the curve matching. The product is a short map or table of recommended points, with the electrode spacing and the interpretation written out.",
    ],
    focus: [
      "Run vertical electrical sounding at stations the community has approved",
      "Interpret the curves for weathered and fractured zones",
      "Recommend drilling points and state the uncertainty in the reading",
    ],
    keywords:
      "groundwater, electrical resistivity, vertical electrical sounding, geology final year project, basement complex, FinalYearNG",
  },
  {
    slug: "seasonal-arima-forecast-of-monthly-rainfall",
    title: "Forecasting Monthly Rainfall with a Seasonal ARIMA Model",
    field: "science",
    faculty: "Faculty of Science",
    department: "Statistics",
    summary:
      "Builds and checks a seasonal time-series model of monthly rainfall for one Nigerian weather station.",
    description: [
      "Farmers and campus works departments plan around the rainy season, and a forecast is only useful if someone has checked it against years the model did not see. This project fits a seasonal ARIMA model to monthly rainfall from one station.",
      "Use a published or agency series, hold back the latest months, and report the error on that hold-out period. The chapter should show the series plot, the chosen orders and why a seasonal term belongs in the model.",
    ],
    focus: [
      "Assemble a monthly rainfall series for one station and cite the source",
      "Fit a seasonal ARIMA model and justify the orders",
      "Score the forecast on months that were held out of the fit",
    ],
    keywords:
      "seasonal ARIMA, rainfall forecast, time series, statistics final year project, Nigerian weather, FinalYearNG",
  },
  {
    slug: "pet-bottle-waste-flows-in-a-university-hostel",
    title:
      "Plastic Bottle Waste and Informal Recycling Flows in a University Hostel",
    field: "science",
    faculty: "Faculty of Science",
    department: "Environmental Science",
    summary:
      "Quantifies PET bottle waste from a student hostel and traces who collects, sorts and sells it.",
    description: [
      "Hostel bins fill with water and soft-drink bottles, and an informal trade already moves that plastic. This project weighs or counts PET bottles from one hostel over a set number of days, then follows who picks them up and where they are sold.",
      "A short waste audit plus interviews with collectors is enough. The student should say how the days were chosen, how bottles were counted, and what the collectors themselves report about price and destination.",
    ],
    focus: [
      "Audit PET bottles from one hostel over an agreed number of days",
      "Interview collectors or buyers who already handle that waste",
      "Map the path from hostel bin to the first point of sale",
    ],
    keywords:
      "PET bottles, hostel waste, informal recycling, environmental science final year project, plastic waste, FinalYearNG",
  },
  {
    slug: "phishing-sms-aimed-at-nigerian-bank-customers",
    title: "Classifying Phishing SMS Messages That Imitate Nigerian Banks",
    field: "science",
    faculty: "Faculty of Science",
    department: "Computer Science",
    summary:
      "Sorts bank-style text messages into likely alerts and likely phishing, using the wording alone.",
    description: [
      "Customers receive text messages that copy the wording of a bank debit alert, and one tap can open a fake page. This project builds a small classifier that labels a message as a likely phishing text or a likely genuine alert from the words in the message.",
      "The dataset is message text with phone numbers, account numbers and names removed. Messages people agree to donate can sit beside publicly described phishing examples. Report accuracy and false alarms, and show which wording the model treats as a warning. The model has to be one the student can explain.",
    ],
    focus: [
      "Assemble a labelled set of bank-style messages with personal details removed",
      "Train a simple text classifier and record both misses and false alarms",
      "Show which wording the model treats as a warning sign",
    ],
    keywords:
      "phishing SMS, Nigerian banks, text classification, computer science final year project, message filtering, FinalYearNG",
  },
  {
    slug: "coliform-load-in-sachet-water-sold-on-campus",
    title: "Coliform Load in Sachet Water Sold around a University Campus",
    field: "science",
    faculty: "Faculty of Science",
    department: "Microbiology",
    summary:
      "Tests sachet water sold at a campus gate for coliform bacteria, using brands students actually buy.",
    description: [
      "Sachet water is what many students drink between lectures, and the seal, the hawker’s hands and the time in the sun all sit between the factory and the cup. This project tests sachet water bought around one campus for total coliforms.",
      "A teaching-laboratory most-probable-number or membrane-filtration method is enough. Buy on more than one day, write down the NAFDAC number on the sachet, and keep a sealed control. The claim covers the sachets purchased in this round of sampling, with the number of samples stated.",
    ],
    focus: [
      "Buy sachet water from agreed sale points around one campus, on more than one day",
      "Test for coliforms with a stated laboratory method and replicates",
      "Report the counts beside brand, sale point and how the sachet was stored",
    ],
    keywords:
      "sachet water, coliform, NAFDAC, microbiology final year project, campus, drinking water, FinalYearNG",
  },
  {
    slug: "mosquito-breeding-sites-around-student-hostels",
    title: "Mosquito Breeding Sites and Larval Species around Student Hostels",
    field: "science",
    faculty: "Faculty of Science",
    department: "Zoology",
    summary:
      "Surveys drains, tyres and containers around student hostels and identifies the mosquito larvae found there.",
    description: [
      "Malaria is still a campus illness, and the larvae are often in a blocked drain or a forgotten container a few metres from the hostel door. This project surveys an agreed set of sites around one group of hostels, identifies the larvae, and records which containers hold which groups.",
      "A dipper, a hand lens and a standard identification key are enough. Visit the same sites more than once, so a single rainstorm does not decide the result. Departments named Animal and Environmental Biology can run the same study. The report stops at identification and site type.",
    ],
    focus: [
      "Map drains, tyres and water containers around an agreed group of hostels",
      "Sample larvae more than once and identify them with a stated key",
      "Report which site types held larvae, and which larval groups were present",
    ],
    keywords:
      "mosquito larvae, malaria, student hostel, zoology final year project, breeding sites, FinalYearNG",
  },
  {
    slug: "biodiesel-yield-from-campus-waste-cooking-oil",
    title:
      "Biodiesel Yield from Waste Cooking Oil Collected from Campus Kitchens",
    field: "science",
    faculty: "Faculty of Science",
    department: "Industrial Chemistry",
    summary:
      "Turns waste cooking oil from campus kitchens into biodiesel and compares the mass yield of two runs.",
    description: [
      "Campus kitchens pour used frying oil away, while fuel for generators stays expensive. This project collects waste cooking oil from kitchens that agree to give it, and prepares biodiesel from that oil in a supervised laboratory, comparing the mass yield of two preparation runs.",
      "The write-up names the catalyst, the conditions of each run, the washing steps and the number of repeats, so another student can follow them under the same laboratory rules. Yield is the mass of product against the mass of oil. The comparison is for this collected stock of oil.",
    ],
    focus: [
      "Collect waste cooking oil from campus kitchens that agree to provide it",
      "Prepare biodiesel in two supervised laboratory runs and record each condition",
      "Report mass yield and the steps needed to repeat the runs",
    ],
    keywords:
      "biodiesel, waste cooking oil, campus kitchen, industrial chemistry final year project, fuel, FinalYearNG",
  },
  {
    slug: "heavy-metals-in-roadside-leafy-vegetables",
    title: "Lead and Cadmium in Leafy Vegetables Sold at a Roadside Market",
    field: "science",
    faculty: "Faculty of Science",
    department: "Biochemistry",
    summary:
      "Measures lead and cadmium in leafy vegetables bought from stalls beside one busy road junction.",
    description: [
      "Leafy vegetables sold beside a major junction sit in exhaust and dust, and some are watered from sources the buyer never sees. This project measures lead and cadmium in a stated set of leafy vegetables bought from one roadside market.",
      "The work needs a laboratory that can run the metal assay the supervisor names. Buy from more than one stall, record the vegetable and the stall, and report concentrations with the detection limit of the method. The figures describe those stalls on the days of purchase.",
    ],
    focus: [
      "Buy leafy vegetables from several stalls in one roadside market",
      "Assay lead and cadmium with the method the laboratory uses",
      "Report concentrations beside the detection limit and the number of samples",
    ],
    keywords:
      "lead, cadmium, leafy vegetables, roadside market, biochemistry final year project, heavy metals, FinalYearNG",
  },
  {
    slug: "iodine-content-of-salt-sold-in-open-measures",
    title: "Iodine Content of Table Salt Sold in Open Measures in One Market",
    field: "science",
    faculty: "Faculty of Science",
    department: "Chemistry",
    summary:
      "Checks the iodine in salt scooped from open basins in one market, against any figure on a sealed pack.",
    description: [
      "Households are meant to buy iodised salt, and a large share of what they use is scooped from an open basin. This project measures the iodine in salt sold that way in one market, and sets the result beside any figure printed on a sealed pack when the same salt can be identified.",
      "The assay is the titration the chemistry laboratory already runs, named in the method. Take samples on more than one market day, note how the basin was covered, and report the spread of results. The claim covers the samples from that market.",
    ],
    focus: [
      "Sample salt sold in open measures from an agreed set of stalls",
      "Assay iodine with the laboratory’s stated method, on more than one day",
      "Compare the results with any iodine figure on sealed packs of the same salt",
    ],
    keywords:
      "iodised salt, open measure, market salt, chemistry final year project, iodine, FinalYearNG",
  },
  {
    slug: "generator-noise-levels-on-a-university-campus",
    title: "Sound Levels around a Bank of Generators on a University Campus",
    field: "science",
    faculty: "Faculty of Science",
    department: "Physics",
    summary:
      "Maps sound levels around a campus generator shed by hour and sets them beside a published guideline.",
    description: [
      "When the grid drops, a bank of generators keeps the campus running, and the rooms nearest the shed take the noise. This project measures sound around one generator installation with a sound level meter, at set distances and set hours, on days the generators are running and on a stretch when they are off.",
      "The method names the meter and the weighting it uses. Readings go in a table a supervisor can check. The comparison is with a published noise guideline the student cites, for this site and these hours.",
    ],
    focus: [
      "Measure sound levels at set distances from one generator installation",
      "Repeat the readings at set hours, including a period when the generators are off",
      "Set the readings beside a published noise guideline and cite it",
    ],
    keywords:
      "generator noise, sound level meter, campus power, physics final year project, acoustics, FinalYearNG",
  },
  {
    slug: "waiting-time-at-a-university-health-centre",
    title: "Waiting Time at a University Health Centre by Day and Hour",
    field: "science",
    faculty: "Faculty of Science",
    department: "Statistics",
    summary:
      "Times how long students wait to be seen at a university health centre, broken down by weekday and hour.",
    description: [
      "A long queue at the health centre costs a lecture, and the length of the wait is rarely written down. This project times how long arriving students wait before they are called, across a set of weekdays and hours at one university health centre.",
      "Permission from the centre comes first. Record arrival and call-up only, with no name and no complaint. Summarise the wait by day and by hour, and state how many visits the table rests on. The description is of this centre on the study days.",
    ],
    focus: [
      "Agree observation days and hours with the university health centre",
      "Record arrival time and call-up time, without names or complaints",
      "Summarise waiting time by weekday and hour, with the number of visits",
    ],
    keywords:
      "waiting time, university health centre, queue, statistics final year project, students, FinalYearNG",
  },
  {
    slug: "food-waste-from-a-campus-cafeteria",
    title: "Food Waste from a Campus Cafeteria and Where the Leftovers Go",
    field: "science",
    faculty: "Faculty of Science",
    department: "Environmental Science",
    summary:
      "Weighs leftover food from one campus cafeteria over several days and records where the waste is taken.",
    description: [
      "A campus cafeteria cooks for a queue that follows the lecture timetable, and what is left is both a cost and a waste stream. This project weighs leftover food from one cafeteria over an agreed run of days and asks, with permission, where those leftovers are taken.",
      "Separate plate waste from kitchen waste if the staff allow it, and name the dishes that make up most of the weight. A short account from the people who carry the waste out is enough to name the first destination. The figures belong to that cafeteria and those days.",
    ],
    focus: [
      "Weigh leftover food from one cafeteria over an agreed set of days",
      "Separate plate waste from kitchen waste where the staff allow it",
      "Record the first place the leftovers are taken, from staff who agree to say",
    ],
    keywords:
      "food waste, campus cafeteria, plate waste, environmental science final year project, leftovers, FinalYearNG",
  },
  {
    slug: "residual-cyanide-in-locally-processed-garri",
    title:
      "Residual Cyanide in Garri from Two Local Cassava Processing Methods",
    field: "science",
    faculty: "Faculty of Science",
    department: "Plant Science",
    summary:
      "Compares residual cyanide in garri from two cassava methods used by processors a student can visit.",
    description: [
      "Cassava is eaten widely as garri, and the cyanide left in it depends on how long the processor ferments and presses. This project compares residual cyanide in garri from two local methods, using processors the student can visit and a laboratory assay the supervisor names.",
      "Record fermentation and pressing time in the processors’ own words, match the cassava type if they know it, and run the assay with replicates. The result compares the batches sampled. It describes those two methods as they were practised on the visits.",
    ],
    focus: [
      "Visit two processors and record how long each ferments and presses",
      "Assay residual cyanide in the garri with a stated laboratory method",
      "Compare the two methods on the batches actually sampled",
    ],
    keywords:
      "garri, cassava, residual cyanide, plant science final year project, fermentation, FinalYearNG",
  },
  {
    slug: "code-switching-in-nigerian-campus-fiction",
    title:
      "Code-Switching and Character Voice in Selected Nigerian Campus Fiction",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "English and Literary Studies",
    summary:
      "Examines how switching between English and Nigerian languages builds character voice in campus novels.",
    description: [
      "Campus novels often move between English and a Nigerian language when a character is joking, pleading or ranking someone. This project reads a small set of campus novels and describes what code-switching does to voice in those scenes.",
      "Two or three books, chosen with the supervisor, are enough. Quote the switches, name the languages, and group the scenes by what the character is doing. The essay is a close reading, grounded in passages the student can point to in a defence.",
    ],
    focus: [
      "Select two or three campus novels and agree the list with a supervisor",
      "Mark scenes where a character switches language",
      "Explain what the switch does to status, humour or intimacy in each group of scenes",
    ],
    keywords:
      "code-switching, campus fiction, Nigerian novel, English final year project, character voice, FinalYearNG",
  },
  {
    slug: "market-women-and-colonial-taxation-in-western-nigeria",
    title:
      "Market Women’s Associations and Colonial Taxation in Western Nigeria, 1930–1960",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "History and International Studies",
    summary:
      "A historical study of how market women’s associations responded to colonial tax demands in western Nigeria.",
    description: [
      "Market women’s associations were already organised when colonial tax demands reached them. This project reads published histories, newspapers and official reports from 1930 to 1960 and describes how associations in western Nigeria responded.",
      "The study uses sources a student can obtain: books, digitised newspapers and published reports. It should distinguish what a source states from what the student infers, and it should name the markets or towns the sources actually cover.",
    ],
    focus: [
      "Build a source list of published histories, newspapers and official reports",
      "Trace how associations are described when tax is demanded",
      "Limit the claim to the towns and years the sources support",
    ],
    keywords:
      "market women, colonial taxation, western Nigeria, history final year project, women’s associations, FinalYearNG",
  },
  {
    slug: "tone-and-meaning-in-igbo-text-messages",
    title:
      "Tone, Spelling and Meaning in Igbo Text Messages among Undergraduates",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Linguistics",
    summary:
      "Looks at how undergraduates write tone and meaning in Igbo chats when the keyboard drops tone marks.",
    description: [
      "Igbo tone can change a meaning, and phone keyboards rarely mark it. This project collects Igbo text messages from undergraduates who agree to share them, and describes how writers spell tone, vowels and emphasis.",
      "Consent matters: messages should be anonymised, and the student should keep only chats the writers have released. Group the spelling choices and test, with a few readers, which ones stay clear and which ones collide.",
    ],
    focus: [
      "Collect anonymised Igbo chats from students who have agreed",
      "Classify how tone and vowels are written without tone marks",
      "Check with readers which spellings stay unambiguous",
    ],
    keywords:
      "Igbo, tone, text messages, linguistics final year project, spelling, undergraduates, FinalYearNG",
  },
  {
    slug: "applied-theatre-for-sexual-health-education",
    title:
      "Applied Theatre as a Tool for Sexual Health Education in a Secondary School",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Theatre Arts",
    summary:
      "Designs a short applied-theatre piece for sexual health education and records how students respond.",
    description: [
      "A talk in the assembly hall is easy to ignore. This project writes and stages a short applied-theatre piece on sexual health for one secondary school, then records what students say in a guided discussion afterwards.",
      "The school’s permission, a teacher present, and an age-appropriate script are part of the method, not an afterthought. The report describes the piece, the discussion questions and the responses, without turning students into named examples.",
    ],
    focus: [
      "Write a short piece with the school’s permission and a teacher involved",
      "Perform it for one class or club",
      "Record anonymised responses from a guided discussion",
    ],
    keywords:
      "applied theatre, sexual health education, secondary school, theatre arts final year project, FinalYearNG",
  },
  {
    slug: "campus-radio-framing-of-tuition-protests",
    title: "How Campus Radio Frames Tuition Protests: A Content Analysis",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Communication and Language Arts",
    summary:
      "Analyses how one campus radio station’s news and talk shows frame student protests over tuition.",
    description: [
      "When fees rise, campus radio is often the first place students hear the story told back to them. This project analyses a set period of news and talk on one campus station and describes how tuition protests are framed.",
      "Record or archive the programmes, build a simple coding sheet (who speaks, what cause is named, what outcome is imagined) and apply it to every item in the sample. The claim stays with that station and those weeks.",
    ],
    focus: [
      "Archive news and talk items from one campus station over a set period",
      "Code who speaks and how the protest is explained",
      "Report the dominant frames and the items that do not fit them",
    ],
    keywords:
      "campus radio, tuition protest, content analysis, communication final year project, framing, FinalYearNG",
  },
  {
    slug: "ubuntu-and-individual-rights-in-national-service",
    title: "Ubuntu, Individual Rights and Compulsory National Service",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Philosophy",
    summary:
      "A philosophical essay on whether communal duty can justify compulsory national service while individual rights stand.",
    description: [
      "Compulsory national service asks a graduate to give a year on the claim that the community needs it. This essay sets that claim beside the idea of ubuntu and beside a right to plan one’s own next year, and it argues for a position the student can defend.",
      "The project is an argument, so the method is the selection of texts and the structure of the case. Use a small set of philosophical sources, state the objection you take seriously, and end on a conclusion that follows from the reasons you have actually given.",
    ],
    focus: [
      "State the communal-duty claim and the individual-right claim in your own words",
      "Read a short set of sources on ubuntu and on rights, and cite them",
      "Argue a conclusion that answers the objection you think is strongest",
    ],
    keywords:
      "ubuntu, individual rights, national service, philosophy final year project, NYSC, FinalYearNG",
  },
  {
    slug: "prosperity-preaching-and-youth-employment-expectations",
    title:
      "Prosperity Preaching and Youth Expectations of Employment in an Urban Church",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Religious Studies",
    summary:
      "Studies how prosperity messages shape what young members of one urban church expect about jobs and effort.",
    description: [
      "Prosperity preaching links faith, giving and a visible change in circumstances. This project listens to a set of sermons in one urban church and interviews young members about what they expect work and effort to produce.",
      "Permission from the church leadership, and consent from each interviewee, define the sample. Separate what the sermons say from what the young members say they heard. The study describes one congregation.",
    ],
    focus: [
      "Analyse a set number of sermons from one church, with permission",
      "Interview young members who consent, using the same short guide",
      "Compare the sermons’ claims with what members say they expect from work",
    ],
    keywords:
      "prosperity preaching, youth employment, urban church, religious studies final year project, FinalYearNG",
  },
  {
    slug: "adire-motifs-in-contemporary-campus-fashion",
    title: "Adire Motifs as a Source for Contemporary Campus Fashion Design",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Fine and Applied Arts",
    summary:
      "Develops textile designs that adapt classic adire motifs for clothing students would wear on campus.",
    description: [
      "Adire motifs carry names and histories, and they also have a graphic strength that works on cloth a student would wear to class. This project studies a set of classic motifs and develops original textile designs for campus clothing.",
      "The submission is the design process: source sketches, the motifs chosen, the repeats, and a small set of finished samples or digital prints. Credit the traditional motif and show what you changed.",
    ],
    focus: [
      "Document a set of adire motifs and their traditional names",
      "Develop original repeats intended for campus clothing",
      "Produce samples and explain what was kept and what was changed",
    ],
    keywords:
      "adire, textile design, campus fashion, fine and applied arts final year project, motifs, FinalYearNG",
  },
  {
    slug: "highlife-guitar-patterns-in-victor-olaiya-recordings",
    title: "Highlife Guitar Patterns in the Recordings of Victor Olaiya",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Music",
    summary:
      "Transcribes guitar patterns from selected Victor Olaiya recordings and notes gestures later jùjú kept.",
    description: [
      "Victor Olaiya’s highlife recordings are a practical place to hear how a guitar part locks with the rhythm section. This project transcribes the guitar patterns from a small set of his recordings and describes the gestures that later jùjú styles still use.",
      "Pick tracks the student can listen to repeatedly, write the patterns in staff or tablature, and name the recordings with enough detail that a reader can find them. The analysis stays with what is audible on those tracks.",
    ],
    focus: [
      "Choose a small set of Victor Olaiya recordings and cite each one",
      "Transcribe the guitar patterns",
      "Describe which gestures remain audible in later jùjú examples you also cite",
    ],
    keywords:
      "highlife, Victor Olaiya, guitar transcription, music final year project, juju, FinalYearNG",
  },
  {
    slug: "listening-strategies-of-nigerian-french-undergraduates",
    title:
      "Listening Strategies Nigerian French Undergraduates Use on DELF-Style Tasks",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "French",
    summary:
      "Identifies the strategies French undergraduates use when listening tasks move faster than classroom dictation.",
    description: [
      "Listening is where many French undergraduates lose marks, because the audio does not pause the way a lecturer does. This project gives a small group of students DELF-style listening tasks and asks them to report the strategies they used.",
      "A think-aloud or a short questionnaire immediately after each task captures the strategy while it is still fresh. Report which strategies the group actually named, and how those line up with the items they got right.",
    ],
    focus: [
      "Set DELF-style listening items for a small group of French students",
      "Collect the strategies they report straight after each task",
      "Compare reported strategies with performance on the items",
    ],
    keywords:
      "French listening, DELF, learning strategies, French final year project, undergraduates, FinalYearNG",
  },
  {
    slug: "domestic-workers-in-contemporary-nigerian-novels",
    title: "The Domestic Worker in Selected Contemporary Nigerian Novels",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "English and Literary Studies",
    summary:
      "A close reading of how recent Nigerian novels present domestic workers, their speech and their place in the house.",
    description: [
      "The house-help is a familiar figure in recent Nigerian fiction, and the novel’s attitude often shows in who is allowed to speak. This project reads a small set of contemporary Nigerian novels and describes how domestic workers appear: their speech, their rooms, and the work the plot gives them.",
      "Two or three novels, agreed with the supervisor, are enough. Quote the scenes, group them, and keep the claim inside those books. The essay is a close reading a student can defend by turning to the page.",
    ],
    focus: [
      "Agree a list of two or three contemporary Nigerian novels with a supervisor",
      "Mark scenes that present a domestic worker’s speech, space or labour",
      "Explain the pattern those scenes share, and the scene that breaks it",
    ],
    keywords:
      "domestic worker, Nigerian novel, close reading, English final year project, house help, FinalYearNG",
  },
  {
    slug: "nigeria-public-statements-on-apartheid",
    title: "Nigeria’s Public Statements on Apartheid, 1970–1994",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "History and International Studies",
    summary:
      "Reads published Nigerian speeches and newspaper reports on apartheid, and stays inside what those sources say.",
    description: [
      "Opposition to apartheid was a standing theme of Nigerian foreign policy, and the speeches and newspaper reports can still be obtained. This project reads a defined set of published speeches and contemporary newspaper reports from 1970 to 1994 and describes the arguments Nigerian officials used in public.",
      "The sources are ones a student can get: published speech collections, library or digitised newspapers, and secondary histories used as background and cited as such. The write-up separates what a source says from what the student infers, and it names every speech and paper the conclusion rests on.",
    ],
    focus: [
      "Build a source list of published speeches and newspaper reports from 1970 to 1994",
      "Group the arguments those sources attribute to Nigerian officials",
      "Limit the conclusion to the speeches and reports on that list",
    ],
    keywords:
      "apartheid, Nigerian foreign policy, speeches, history final year project, newspapers, FinalYearNG",
  },
  {
    slug: "address-terms-among-undergraduates",
    title: "Address Terms and Respect among Undergraduates on One Campus",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Linguistics",
    summary:
      "Describes the names undergraduates use for lecturers, seniors and friends, and what speakers say those words do.",
    description: [
      "A student can call one person “sir”, another “aunty” and a third “bro” in the same afternoon, and each choice is doing social work. This project records, with consent, how undergraduates on one campus address lecturers, older students and friends, then asks speakers what those terms are for.",
      "A short observation guide and a small set of interviews are enough. Write the terms down as they were said, note the setting, and group them by who was addressed. The description covers the speakers who took part, in the settings that were actually observed.",
    ],
    focus: [
      "Observe address terms in agreed campus settings, with permission where a setting requires it",
      "Interview speakers who consent about why they chose a term",
      "Group the terms by who is addressed and what the speakers say the term does",
    ],
    keywords:
      "address terms, respect, undergraduates, linguistics final year project, campus speech, FinalYearNG",
  },
  {
    slug: "costume-colour-and-status-in-a-short-scene",
    title: "Costume Colour and the Reading of Status in a Short Original Scene",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Theatre Arts",
    summary:
      "Designs two colour versions of a costume for one short scene and records how an audience reads status.",
    description: [
      "An audience often decides who has authority in a scene before a line is finished, and costume colour is part of that decision. This project writes a short original scene, stages it in two costume-colour versions, and asks a student audience who they think holds status.",
      "The lines and the blocking stay the same across both showings, so the change the audience reports can be tied to colour. Record the responses without names. The account is of that scene and that audience.",
    ],
    focus: [
      "Write a short original scene and design two colour versions of the costumes",
      "Perform both versions with the blocking and the lines held steady",
      "Record how a student audience reads status in each version",
    ],
    keywords:
      "costume colour, status, original scene, theatre arts final year project, audience, FinalYearNG",
  },
  {
    slug: "newspaper-editorials-on-the-student-loan-scheme",
    title: "How Nigerian Newspaper Editorials Frame the Student Loan Scheme",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Communication and Language Arts",
    summary:
      "Analyses how selected newspaper editorials explain the student loan scheme, who it is for and who repays.",
    description: [
      "The student loan scheme, currently run as NELFUND, is one of the few national policies that lands directly on undergraduates, and it will still be in the papers as cohorts repay. This project analyses editorials from a small set of Nigerian newspapers over an agreed period and describes how they frame the scheme.",
      "Editorials are public, so the sample can include every editorial those papers ran in those months. A coding sheet (problem named, person quoted, remedy proposed) applied to each item is the method. The claim stays with those papers and that period.",
    ],
    focus: [
      "Collect editorials on the student loan scheme from an agreed set of newspapers",
      "Code the problem, the people quoted and the remedy each editorial proposes",
      "Report the frames that dominate, and the editorials that sit outside them",
    ],
    keywords:
      "student loan, NELFUND, newspaper editorial, communication final year project, framing, FinalYearNG",
  },
  {
    slug: "merit-connection-and-desert-in-first-job-hiring",
    title:
      "Merit, Connection and Desert in Arguments about a Graduate’s First Job",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Philosophy",
    summary:
      "A philosophical essay on what a fair first job should track when hiring also runs on personal connection.",
    description: [
      "Graduates talk about results and about “connection” as if both explain who is hired. This essay asks what a fair first job would rest on, sets merit beside the use of personal connection, and argues for a conclusion the student can defend.",
      "The method is the choice of texts and the shape of the argument. Use a short set of philosophical sources on desert and fairness, state the objection that connection is simply how a scarce job gets filled, and end on a conclusion that follows from the reasons you have given.",
    ],
    focus: [
      "State the merit claim and the connection claim in your own words",
      "Read a short set of sources on desert and fairness, and cite them",
      "Argue a conclusion that meets the strongest objection you can put",
    ],
    keywords:
      "merit, connection, desert, philosophy final year project, first job, fairness, FinalYearNG",
  },
  {
    slug: "mosque-sermons-on-debt-and-interest",
    title: "Debt and Interest in Friday Sermons at One Campus Mosque",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Religious Studies",
    summary:
      "Studies how Friday sermons at one campus mosque talk about borrowing, interest and the duty to repay.",
    description: [
      "Students borrow for fees, food and phones, and a Friday sermon is one place that borrowing is given a religious frame. This project listens to a set of Friday sermons at one campus mosque, with the imam’s permission, and describes what they say about debt, interest and repayment.",
      "A stated number of sermons is the sample. Keep the sermon’s wording separate from what worshippers, interviewed with consent, say they understood. The study describes that mosque over those Fridays.",
    ],
    focus: [
      "Agree a set of Friday sermons with the leadership of one campus mosque",
      "Record what each sermon says about debt, interest and repayment",
      "Interview worshippers who consent and set their account beside the sermons",
    ],
    keywords:
      "Friday sermon, debt, interest, religious studies final year project, campus mosque, FinalYearNG",
  },
  {
    slug: "hand-painted-lettering-in-a-motor-park",
    title:
      "Hand-Painted Lettering in One Motor Park as a Source for Poster Design",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Fine and Applied Arts",
    summary:
      "Documents hand-painted lettering in one motor park and develops original posters from its visual habits.",
    description: [
      "Motor parks still run on hand-painted boards: route names, phone numbers and warnings, lettered by signwriters whose styles are recognisable once you look. This project documents the lettering in one motor park and develops a short series of original posters that take those visual habits seriously.",
      "Photograph only what the park and the signwriters allow, note colours, letter shapes and layout, and credit the people whose boards you studied. The submission is the documentation plus the posters, with a short account of what comes from the park and what is the student’s own.",
    ],
    focus: [
      "Document lettering styles in one motor park, with permission to photograph",
      "Describe colour, letter shape and layout in a form a designer can use",
      "Produce original posters and state what comes from the park and what is new",
    ],
    keywords:
      "hand-painted lettering, motor park, signwriting, fine and applied arts final year project, posters, FinalYearNG",
  },
  {
    slug: "call-and-response-in-a-campus-gospel-choir",
    title: "Call-and-Response Patterns in a Campus Gospel Choir",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "Music",
    summary:
      "Transcribes call-and-response from one campus gospel choir and describes the cue that brings the reply in.",
    description: [
      "Campus gospel choirs teach parts by ear, and the response often arrives before a visitor can see who started it. This project records rehearsals of one choir, with the choir’s permission, transcribes a set of call-and-response passages, and describes the cue that brings the response in.",
      "A small number of songs, listened to until the parts are stable, is enough. Write the patterns in staff or a clear oral notation, name the songs, and keep the analysis on what is audible in the recordings the choir has allowed.",
    ],
    focus: [
      "Record an agreed set of rehearsals with the choir’s permission",
      "Transcribe the call and the response in a stated number of songs",
      "Describe the musical cue that brings the response in",
    ],
    keywords:
      "call and response, gospel choir, transcription, music final year project, campus, FinalYearNG",
  },
  {
    slug: "passe-compose-and-imparfait-in-student-scripts",
    title:
      "Passé Composé and Imparfait in Anonymised French Examination Scripts",
    field: "arts",
    faculty: "Faculty of Arts",
    department: "French",
    summary:
      "Classifies past-tense choices in anonymised French scripts and reports which contrast students miss.",
    description: [
      "French papers keep asking for a past tense, and the marks often turn on the choice between passé composé and imparfait. This project classifies that choice in anonymised scripts from one course, using scripts the department agrees to release with names removed.",
      "Set the categories before reading the whole pile, then count each one. Quote short examples with nothing that would identify a student. The frequencies describe that course and that sitting.",
    ],
    focus: [
      "Obtain anonymised scripts from one French course, with department permission",
      "Classify each past-tense choice against categories set out in advance",
      "Report which contrasts appear most often, with short anonymous examples",
    ],
    keywords:
      "passé composé, imparfait, French examination, French final year project, error analysis, FinalYearNG",
  },
  {
    slug: "inventory-control-and-pharmacy-profitability",
    title:
      "Inventory Control Practices and Profitability of Small Retail Pharmacies",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Accounting",
    summary:
      "Relates stock records, expiry losses and reorder habits to profit in small retail pharmacies.",
    description: [
      "A small pharmacy can look busy and still lose money in expired stock and missing records. This project studies inventory practice in a handful of retail pharmacies: how stock is recorded, how often expired items are written off, and how profit for a recent period compares.",
      "Owners have to agree to share figures. Use the same short checklist in each shop, and present the comparison without publishing data an owner asked you to keep private. The finding is about practices in those shops.",
    ],
    focus: [
      "Agree a checklist covering stock records, expiry and reordering",
      "Apply it in several small pharmacies whose owners consent",
      "Relate those practices to the profit figures the owners are willing to show",
    ],
    keywords:
      "inventory control, retail pharmacy, profitability, accounting final year project, expiry, FinalYearNG",
  },
  {
    slug: "mobile-money-charges-and-market-trader-transfers",
    title: "Mobile-Money Charges and Transfer Use among Market Traders",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Banking and Finance",
    summary:
      "Asks how transfer fees change how often traders in one market move money by phone instead of cash.",
    description: [
      "Traders know the fee on a transfer, and many still prefer cash when the amount is small. This project surveys traders in one market on how often they transfer, what they think the charge is, and when they refuse a transfer and take cash.",
      "A single market keeps the fieldwork possible. Ask for ranges rather than for a trader’s full turnover, and report the fee thresholds people name in their own words alongside the count of who transfers daily.",
    ],
    focus: [
      "Survey traders in one named market, with a short questionnaire",
      "Record how often they transfer and what fee they believe they pay",
      "Describe the amounts at which they switch back to cash",
    ],
    keywords:
      "mobile money, transfer charges, market traders, banking and finance final year project, FinalYearNG",
  },
  {
    slug: "record-keeping-and-student-owned-campus-businesses",
    title: "Record Keeping and Survival of Student-Owned Businesses on Campus",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Business Administration",
    summary:
      "Studies whether undergraduates who sell on campus keep records, and whether that habit tracks with staying open.",
    description: [
      "Students sell food, thrift clothing, airtime and printouts from hostels, often with the accounts in their heads. This project interviews student owners about what they write down, and whether the business is still operating at the end of the semester.",
      "Define “record” before the interviews: a book, a phone note, or nothing. Follow up with the same owners later in the semester so “still open” is observed, not remembered from the first conversation.",
    ],
    focus: [
      "List student-owned businesses on one campus and interview those who consent",
      "Classify the records they keep",
      "Check later in the semester which of those businesses are still selling",
    ],
    keywords:
      "record keeping, student business, campus enterprise, business administration final year project, FinalYearNG",
  },
  {
    slug: "social-media-response-time-and-repeat-purchase",
    title:
      "Social Media Response Time and Repeat Purchase among Online Fashion Sellers",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Marketing",
    summary:
      "Measures how quickly fashion sellers reply on social media and whether buyers say they come back.",
    description: [
      "Online fashion sellers live in the comment and the inbox. This project times how long a set of sellers take to reply to a normal product question, then asks recent buyers whether they have bought from that seller more than once.",
      "Use the same question for every seller, record the clock time, and keep buyer comments anonymous. The link you can honestly claim is between the response times you measured and what those buyers report.",
    ],
    focus: [
      "Send the same product question to a set of fashion sellers and time the reply",
      "Ask recent buyers, anonymously, whether they have purchased again",
      "Compare reply time with what buyers report about returning",
    ],
    keywords:
      "social media, response time, repeat purchase, marketing final year project, fashion sellers, FinalYearNG",
  },
  {
    slug: "fuel-price-changes-and-campus-shuttle-fares",
    title: "Fuel Price Changes and Fares on a Campus-to-City Shuttle Route",
    field: "commercial",
    faculty: "Faculty of Social Sciences",
    department: "Economics",
    summary:
      "Tracks how shuttle fares on one campus route move when fuel prices change, and who absorbs the difference.",
    description: [
      "When fuel prices move, campus shuttle fares do not always move by the same amount or on the same day. This project records fuel prices and the fare on one campus-to-city route over a run of weeks, and asks drivers or operators who absorbs the gap.",
      "One route is the study. Keep a dated log of the fare charged and the fuel price that week, then use the interviews to explain the weeks when the fare stayed put.",
    ],
    focus: [
      "Log fuel price and the fare on one shuttle route over several weeks",
      "Interview drivers or operators about who bears a price increase",
      "Describe the weeks when the fare moved and the weeks when it did not",
    ],
    keywords:
      "fuel price, shuttle fare, campus transport, economics final year project, transport cost, FinalYearNG",
  },
  {
    slug: "freedom-of-information-requests-and-ministry-response",
    title:
      "Freedom of Information Requests and Response Time in a State Ministry",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Public Administration",
    summary:
      "Reviews how a state ministry handles freedom-of-information requests: acknowledgements, delays and what is released.",
    description: [
      "The Freedom of Information Act sets a clock on public bodies, and practice inside a ministry can look different from the text of the Act. This project files or reviews a small number of requests to one state ministry and records what comes back, and when.",
      "Keep copies of every acknowledgement and reply. Describe the trail for each request. The conclusion is about that ministry’s handling during the study, written with the documents attached for a supervisor to see.",
    ],
    focus: [
      "Identify one state ministry and the kinds of records you will request",
      "Log the date of each request, acknowledgement and reply",
      "Describe what was released, what was refused and how long each step took",
    ],
    keywords:
      "Freedom of Information Act, state ministry, response time, public administration final year project, FinalYearNG",
  },
  {
    slug: "constraints-on-student-poultry-startups",
    title:
      "Feed Cost, Power and Market Access as Constraints on Student Poultry Startups",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Entrepreneurship",
    summary:
      "Documents the constraints that stop small student poultry projects from getting past the first flock.",
    description: [
      "Student poultry projects often stall on feed prices, power for brooding and a place to sell birds that are ready all at once. This project follows a few student-owned or student-run flocks and records those three constraints in numbers the owners will share.",
      "Visit more than once so feed purchases, outages and sales are observed across the cycle. The report lists which constraint the owners rank first, next to the costs and losses they could document.",
    ],
    focus: [
      "Follow a few student poultry projects from stocking toward sale",
      "Record feed cost, power interruptions and where birds were sold",
      "Report the constraint owners rank as the one that limits a second flock",
    ],
    keywords:
      "student entrepreneurship, poultry, feed cost, power supply, market access, final year project, FinalYearNG",
  },
  {
    slug: "casualisation-and-job-satisfaction-of-supermarket-attendants",
    title: "Casualisation and Job Satisfaction among Supermarket Attendants",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Human Resource Management",
    summary:
      "Surveys supermarket attendants on contract status, pay regularity and how satisfied they are with the job.",
    description: [
      "Supermarket attendants are often on casual terms: no fixed letter, pay that arrives late, and a roster that changes. This project surveys attendants in a small number of supermarkets on contract status, pay regularity and job satisfaction.",
      "Ask the same questions in each store, keep responses anonymous, and get permission to approach staff. Report satisfaction beside the contract facts people stated, so the reader can see the pattern in this sample.",
    ],
    focus: [
      "Survey attendants in several supermarkets, with store permission",
      "Record contract status and whether pay arrives on an agreed day",
      "Summarise job satisfaction against those conditions",
    ],
    keywords:
      "casualisation, job satisfaction, supermarket attendants, human resource management final year project, FinalYearNG",
  },
  {
    slug: "why-small-businesses-do-not-buy-fire-insurance",
    title:
      "Why Small Business Owners in a Commercial Area Do Not Buy Fire Insurance",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Insurance",
    summary:
      "Explores awareness, trust and price as reasons shop owners in one commercial area skip fire cover.",
    description: [
      "A fire in a line of shops can wipe out stock that was bought on credit. This project interviews shop owners in one commercial area about fire insurance: whether they know a product exists, what they think it costs, and why they have or have not bought it.",
      "Separate owners who have never been offered a policy from owners who refused one. Quote the reasons in categories (price, trust, paperwork, “it will not happen”) and count how many owners fall in each.",
    ],
    focus: [
      "Interview shop owners in one commercial area",
      "Record awareness, quoted or believed price, and purchase",
      "Group the reasons owners give for not buying fire cover",
    ],
    keywords:
      "fire insurance, small business, commercial area, insurance final year project, risk, FinalYearNG",
  },
  {
    slug: "presumptive-tax-awareness-among-food-vendors",
    title: "Awareness of Presumptive Tax among Informal Food Vendors",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Taxation",
    summary:
      "Finds out what informal food vendors know about presumptive tax and what they report actually paying.",
    description: [
      "Presumptive tax is meant to reach businesses that do not keep full accounts, including food vendors. This project asks vendors in one area what they have heard about the tax, who has collected money from them, and what they believe they paid.",
      "Vendors may mix tax, tickets and union dues into one payment. The questionnaire should let them describe the payment in their own words before you code it. The result is a picture of awareness and reported payment in that area.",
    ],
    focus: [
      "Interview informal food vendors in one market or street",
      "Ask what they have heard about presumptive tax and who collects from them",
      "Separate amounts they describe as tax from tickets and dues",
    ],
    keywords:
      "presumptive tax, food vendors, informal sector, taxation final year project, tax awareness, FinalYearNG",
  },
  {
    slug: "phone-ledgers-and-cash-balance-in-provision-shops",
    title: "Phone Ledgers and the Cash Balance in Small Provision Shops",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Accounting",
    summary:
      "Checks whether the cash in small provision shops matches the paper book or phone note the owner keeps.",
    description: [
      "A provision shop can sell all day and still not know whether the cash in the drawer matches what was written down. This project visits a handful of small provision shops, records whether the owner keeps a paper book or a phone note, and compares that record with a cash count the owner agrees to.",
      "Use the same checklist in each shop, on a day the owner chooses. Present the comparison without figures an owner asked to keep private. The finding is about the kind of record and whether it matched the cash that day.",
    ],
    focus: [
      "Agree a checklist of the records a provision shop might keep",
      "Apply it in several shops and compare the record with a cash count the owner allows",
      "Report how often the record matched the cash, by the kind of record kept",
    ],
    keywords:
      "phone ledger, provision shop, cash balance, accounting final year project, bookkeeping, FinalYearNG",
  },
  {
    slug: "failed-transfers-and-how-market-traders-finish-a-sale",
    title: "Failed Transfers and How Market Traders Finish a Sale",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Banking and Finance",
    summary:
      "Records what traders in one market do when a transfer or a POS payment fails before the sale is done.",
    description: [
      "A transfer that spins and fails is now a normal part of a market day, and the goods still have to be paid for. This project watches and asks traders in one market what they do when a transfer or a point-of-sale payment fails: cash, a second account, a later payment, or a cancelled sale.",
      "One market keeps the fieldwork inside a session. Stay with stalls whose traders consent, write down the failed attempts you see, and ask about the ones that happen when you are away. Report the ways traders finish the sale, and how often each way appeared in the cases you logged.",
    ],
    focus: [
      "Log failed transfer and point-of-sale attempts at stalls whose traders consent",
      "Record how each affected sale was finished or abandoned",
      "Summarise the ways the sale was settled and how often each one was used",
    ],
    keywords:
      "failed transfer, POS, market traders, banking and finance final year project, payment, FinalYearNG",
  },
  {
    slug: "generator-fuel-cost-in-frozen-food-shops",
    title: "Generator Fuel as a Share of Weekly Cost in Frozen-Food Shops",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Business Administration",
    summary:
      "Measures what share of a week’s cost goes to generator fuel in shops that sell frozen chicken and fish.",
    description: [
      "A frozen-food shop loses its stock when the freezer goes off, so the generator runs whether or not the day was busy. This project records, in a few small shops whose owners agree, how much of one week’s cost is generator fuel, set beside the other costs the owners will show.",
      "Ask for a recent week. Note litres or naira, the hours the generator ran, and whether any stock was lost. The comparison is among the shops that opened their figures, for the weeks they described.",
    ],
    focus: [
      "Visit small frozen-food shops whose owners agree to share a recent week",
      "Record generator fuel beside the other weekly costs they will show",
      "State fuel as a share of that week’s cost, and note any stock lost when power failed",
    ],
    keywords:
      "generator fuel, frozen food, weekly cost, business administration final year project, power, FinalYearNG",
  },
  {
    slug: "referral-rewards-among-neighbourhood-hairdressers",
    title:
      "Referral Rewards and New Customers among Neighbourhood Hairdressers",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Marketing",
    summary:
      "Studies the bring-a-friend reward in neighbourhood salons and whether owners can point to customers it brought.",
    description: [
      "Many neighbourhood hairdressers reduce the price for a customer who brings someone new, and the offer usually lives in conversation. This project interviews salon owners in one area about the reward they give, and asks them, and customers who consent, whether they can point to a visit that came through it.",
      "Use the same questions in each salon. Keep an offer the owner describes separate from a customer the owner can name as having arrived that way. The result is an account of how the reward works in the salons that took part.",
    ],
    focus: [
      "Interview hairdressers in one neighbourhood about the referral reward they offer",
      "Ask customers who consent whether they have come, or brought someone, because of it",
      "Separate rewards owners describe from arrivals they can point to",
    ],
    keywords:
      "referral reward, hairdresser, new customers, marketing final year project, neighbourhood salon, FinalYearNG",
  },
  {
    slug: "cooking-gas-prices-and-household-fuel-switching",
    title: "Cooking-Gas Prices and Household Fuel Switching on One Street",
    field: "commercial",
    faculty: "Faculty of Social Sciences",
    department: "Economics",
    summary:
      "Logs cooking-gas prices and asks households on one street when they move to charcoal or kerosene.",
    description: [
      "When the price of cooking gas rises, households do not all stay with gas, and they do not all change fuel on the same day. This project logs the local price of cooking gas over a run of weeks and asks households on one street which fuel they cook with, and the price at which they last changed.",
      "One street, or one set of compounds, keeps the interviews possible. Write down the price you saw as well as the price people remember, and keep those as two different figures. The account is of how these households described their cooking fuel while the log was running.",
    ],
    focus: [
      "Log the local price of cooking gas over an agreed run of weeks",
      "Ask households on one street which cooking fuel they use",
      "Record the price at which they say they last switched, kept separate from the price you saw",
    ],
    keywords:
      "cooking gas, fuel switching, charcoal, economics final year project, household energy, FinalYearNG",
  },
  {
    slug: "market-stall-allocation-in-a-local-government",
    title: "How One Local Government Allocates Vacant Market Stalls",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Public Administration",
    summary:
      "Sets the written steps for giving out market stalls in one local government beside what traders say happens.",
    description: [
      "A vacant stall in a local-government market is valuable, and the way it is given out shows how that office works day to day. This project reads the written steps one local government uses and interviews traders and, where an officer agrees, the office that runs the market.",
      "Keep copies of any notice, form or receipt a trader will share. Set what the paper says beside what traders report. Leave out the name of anyone who asked not to be identified. The description is of allocation in that market during the study.",
    ],
    focus: [
      "Collect the written steps, notices and forms one local government uses for stalls",
      "Interview traders who consent about how a stall was obtained",
      "Describe where the paper trail and the traders’ accounts meet, and where they part",
    ],
    keywords:
      "market stall, local government, allocation, public administration final year project, traders, FinalYearNG",
  },
  {
    slug: "delayed-thrift-bales-and-student-seller-cash-flow",
    title: "Delayed Thrift Bales and the Cash Flow of Student Clothing Sellers",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Entrepreneurship",
    summary:
      "Follows student thrift sellers through one semester and records what a late bale does to their cash.",
    description: [
      "Student thrift sellers often pay for a bale before it arrives, and a delay leaves them with neither clothes nor the money to buy a different stock. This project follows a few student clothing sellers across one semester and records what they paid, when the bale came, and how they covered the weeks in between.",
      "Define a bale, a delay and a sale before the first interview. Visit more than once, so later dates can be checked against what a seller said earlier. The report sets the constraint they rank first beside the amounts and dates they were willing to show.",
    ],
    focus: [
      "Follow a few student thrift sellers from payment toward sale",
      "Record the cost, the arrival date and any week with nothing to sell",
      "Describe how each seller covered the gap, using figures they agree to share",
    ],
    keywords:
      "thrift bale, student seller, cash flow, entrepreneurship final year project, okirika, FinalYearNG",
  },
  {
    slug: "biometric-attendance-and-cashier-lateness",
    title:
      "Biometric Attendance and Reported Lateness among Supermarket Cashiers",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Human Resource Management",
    summary:
      "Asks cashiers how a fingerprint clock has changed lateness, excuses and disputes about hours worked.",
    description: [
      "Supermarkets increasingly clock staff in with a fingerprint, and a dispute about who came late moves from memory to a machine. This project interviews cashiers in a small number of supermarkets that use biometric attendance, and asks how lateness, excuses and arguments about hours have changed since the clock arrived.",
      "Permission from the store, and answers with no names attached, are part of the method. Ask what the rule was before, what the machine records now, and what happens when the machine rejects a finger. The findings belong to the cashiers who answered, in the stores that allowed the interviews.",
    ],
    focus: [
      "Identify supermarkets that use biometric clock-in and obtain permission",
      "Interview cashiers, without names, about lateness before and after the clock",
      "Record what staff say happens when the machine fails or a record is disputed",
    ],
    keywords:
      "biometric attendance, lateness, supermarket cashier, human resource management final year project, FinalYearNG",
  },
  {
    slug: "third-party-insurance-among-commercial-tricycle-riders",
    title:
      "What Commercial Tricycle Riders Know about Third-Party Motor Insurance",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Insurance",
    summary:
      "Asks tricycle riders in one park what third-party cover pays for, what it costs and who can show a paper.",
    description: [
      "Third-party motor cover is required on the road, and riders often talk about the paper as a fee they pay to be left alone. This project interviews commercial tricycle riders in one park about what they think the policy pays for, what they paid, and whether they can show a current document.",
      "Sort riders who can show a current paper, riders who once held one, and riders who have never bought one. Ask which incident they believe the policy would pay. The groups and the counts describe this park.",
    ],
    focus: [
      "Interview commercial tricycle riders in one park, with their consent",
      "Record who can show a current third-party paper, and what they say they paid",
      "Group what riders believe the policy covers, and count each group",
    ],
    keywords:
      "third-party insurance, tricycle, keke, insurance final year project, motor cover, FinalYearNG",
  },
  {
    slug: "local-government-levies-named-by-lockup-shop-owners",
    title: "Local-Government Levies Named by Lock-up Shop Owners",
    field: "commercial",
    faculty: "Faculty of Management Sciences",
    department: "Taxation",
    summary:
      "Lists the levies lock-up shop owners in one local government can name, and which ones they can match to a receipt.",
    description: [
      "Shop owners often say they pay many taxes, and a single week can mix a local-government levy, a state charge, a union due and a ticket. This project asks owners of lock-up shops in one local government which payments they make, who collects each one, and which of them they can match to a receipt.",
      "Let owners describe the payment before you code it. A receipt shown on the spot is a different record from a payment remembered without paper. The result is a list of named payments, and the share that came with a document, in that group of shops.",
    ],
    focus: [
      "Interview lock-up shop owners in one local government area",
      "Record each payment they name, who collects it, and whether a receipt exists",
      "Separate payments matched to a document from payments described from memory",
    ],
    keywords:
      "local government levy, lock-up shop, receipt, taxation final year project, multiple levies, FinalYearNG",
  },
  ...AGRICULTURE_TOPICS,
  ...ENGINEERING_TOPICS,
  ...LAW_TOPICS,
  ...HEALTH_PROJECT_TOPICS,
  ...PHARMACY_TOPICS,
  ...ENVIRONMENTAL_TOPICS,
];

const fieldBySlug = Object.fromEntries(
  TOPIC_FIELDS.map((field) => [field.slug, field]),
);

const assertCatalogue = () => {
  const slugs = new Set();
  for (const topic of PROJECT_TOPICS) {
    if (slugs.has(topic.slug))
      throw new Error(`Duplicate topic slug: ${topic.slug}`);
    slugs.add(topic.slug);
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topic.slug) ||
      topic.slug === "field"
    ) {
      throw new Error(`Invalid topic slug: ${topic.slug}`);
    }
    if (!fieldBySlug[topic.field])
      throw new Error(`Unknown field for ${topic.slug}`);
    if (!topic.summary || topic.summary.length > 160) {
      throw new Error(
        `Summary must be 1–160 characters (${topic.summary?.length || 0}): ${topic.slug}`,
      );
    }
    if (!Array.isArray(topic.description) || topic.description.length < 2) {
      throw new Error(`Topic needs two description paragraphs: ${topic.slug}`);
    }
    if (!Array.isArray(topic.focus) || topic.focus.length < 3) {
      throw new Error(`Topic needs three focus items: ${topic.slug}`);
    }
  }
};

assertCatalogue();

const topicCountByField = {};
for (const topic of PROJECT_TOPICS) {
  topicCountByField[topic.field] = (topicCountByField[topic.field] || 0) + 1;
}

export const fieldTopicCount = (fieldSlug) => topicCountByField[fieldSlug] || 0;

export const getField = (slug) => fieldBySlug[slug] || null;

export const getTopic = (slug) =>
  PROJECT_TOPICS.find((topic) => topic.slug === slug) || null;

/** Public URL slug: the title, so a pasted project title matches the path. */
export const slugifyTitle = (title) =>
  String(title || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const pathSlugByLegacy = new Map();
const topicByPathSlug = new Map();

for (const topic of PROJECT_TOPICS) {
  const pathSlug = slugifyTitle(topic.title);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathSlug)) {
    throw new Error(`Invalid topic path slug: ${topic.slug}`);
  }
  if (topicByPathSlug.has(pathSlug)) {
    throw new Error(`Duplicate topic path slug: ${pathSlug}`);
  }
  topicByPathSlug.set(pathSlug, topic);
  pathSlugByLegacy.set(topic.slug, pathSlug);
}

export const TOPIC_PAGE_PREFIX = "/project-topics";

export const isTopicPathSlug = (slug) => topicByPathSlug.has(slug);

export const getTopicByPath = (slug) => topicByPathSlug.get(slug) || null;

export const topicsByField = (fieldSlug) =>
  PROJECT_TOPICS.filter((topic) => topic.field === fieldSlug);

export const trendingTopicsByField = (count = 3) =>
  TOPIC_FIELDS.map((field) => ({
    field,
    topics: topicsByField(field.slug).slice(0, count),
  })).filter((group) => group.topics.length > 0);

export const fieldPath = (field) => `${TOPIC_INDEX_PATH}/field/${field.slug}`;

export const topicPath = (topic) =>
  `${TOPIC_PAGE_PREFIX}/${pathSlugByLegacy.get(topic.slug)}`;

export const getDepartments = (fieldSlug) => {
  const source = fieldSlug ? topicsByField(fieldSlug) : PROJECT_TOPICS;
  return [...new Set(source.map((topic) => topic.department))].sort((a, b) =>
    a.localeCompare(b),
  );
};

export const topicPrompt = (topic) =>
  `I want to work on this final year project topic.\n\nTitle: ${topic.title}\nFaculty: ${topic.faculty}\nDepartment: ${topic.department}\n\n${topic.summary}\n\nStart by explaining why this topic works for a ${topic.department} student, then give a problem statement, three objectives, and a method that can be finished in one academic session. Ask me what I should decide next.`;

export const topicFit = (topic, user) => {
  const department = String(user?.department || "").trim();
  const faculty = String(user?.faculty || "").trim();
  const namedDepartment =
    department && !/^(not provided|not specified)$/i.test(department)
      ? department
      : "";
  const namedFaculty =
    faculty && !/^(not provided|not specified)$/i.test(faculty) ? faculty : "";
  const sameDepartment =
    namedDepartment &&
    namedDepartment.toLowerCase() === topic.department.toLowerCase();
  const sameFaculty =
    namedFaculty && namedFaculty.toLowerCase() === topic.faculty.toLowerCase();

  if (sameDepartment) {
    return `This fits your department, ${namedDepartment}. The work stays inside one academic session, and the method is one a ${topic.department} supervisor can recognise.`;
  }
  if (namedDepartment && sameFaculty) {
    return `This is a ${topic.department} project in ${topic.faculty}, the same faculty on your profile. Your department is ${namedDepartment}, so register it only if your supervisor accepts that crossover.`;
  }
  if (namedDepartment) {
    return `This is written for ${topic.department} students in ${topic.faculty}. Your profile lists ${namedDepartment}. Use it when that department will accept the work.`;
  }
  return `This is written for ${topic.department} students in ${topic.faculty}. It uses one site, material or dataset, so it can be finished in one academic session.`;
};

export const relatedTopics = (topic, count = 3) => {
  const sameDepartment = PROJECT_TOPICS.filter(
    (item) => item.slug !== topic.slug && item.department === topic.department,
  );
  const sameField = PROJECT_TOPICS.filter(
    (item) =>
      item.slug !== topic.slug &&
      item.field === topic.field &&
      item.department !== topic.department,
  );
  return [...sameDepartment, ...sameField].slice(0, count);
};

export const searchTopics = ({ q = "", field, department } = {}) => {
  const query = q.trim().toLowerCase();
  return PROJECT_TOPICS.filter((topic) => {
    if (field && topic.field !== field) return false;
    if (department && topic.department !== department) return false;
    if (!query) return true;
    const fieldName = fieldBySlug[topic.field]?.name || "";
    const haystack = [
      topic.title,
      topic.summary,
      topic.faculty,
      topic.department,
      fieldName,
      topic.keywords,
      ...topic.description,
      ...topic.focus,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
};

const seededRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const seededShuffle = (items, seed) => {
  const copy = [...items];
  const random = seededRandom(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** Stable mix for the hub: not grouped by department, and the same on every load. */
export const mixTopics = (topics) => {
  const copy = seededShuffle(topics, 0xa11c0de);
  for (let i = 1; i < copy.length; i += 1) {
    const previous = copy[i - 1];
    const above = copy[i - 2];
    const clashes = (topic) =>
      topic.department === previous.department ||
      (above && topic.department === above.department);
    if (!clashes(copy[i])) continue;
    const swapAt = copy.findIndex(
      (topic, index) => index > i && !clashes(topic),
    );
    if (swapAt !== -1) [copy[i], copy[swapAt]] = [copy[swapAt], copy[i]];
  }
  return copy;
};

/** One topic from each field, in catalogue order, taken from an already mixed list. */
export const pickFeaturedTopics = (orderedTopics) =>
  TOPIC_FIELDS.map((field) =>
    orderedTopics.find((topic) => topic.field === field.slug),
  ).filter(Boolean);

export const parseListingState = (searchParams) => {
  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams || "");
  const q = (params.get("q") || "").trim();
  const department = (params.get("department") || "").trim();
  const rawPage = params.get("page");
  const pageNumber = rawPage ? Number(rawPage) : 1;
  const pageIsValid = rawPage
    ? Number.isInteger(pageNumber) &&
      pageNumber >= 1 &&
      String(pageNumber) === rawPage
    : true;
  return {
    q,
    department,
    page: pageIsValid ? pageNumber : 1,
    pageIsValid,
    filtered: Boolean(q || department),
    rawPage,
  };
};

export const catalogueView = (fieldSlug, searchParams) => {
  const state = parseListingState(searchParams);
  const field = fieldSlug ? getField(fieldSlug) : null;
  const matched = searchTopics({
    q: state.q,
    field: field?.slug,
    department: state.department,
  });
  const hub = !field && !state.filtered;
  const ordered = hub ? mixTopics(matched) : matched;
  const totalPages = Math.max(1, Math.ceil(ordered.length / TOPIC_PAGE_SIZE));
  const page = Math.min(state.pageIsValid ? state.page : 1, totalPages);
  const start = (page - 1) * TOPIC_PAGE_SIZE;
  return {
    state,
    field,
    hub,
    categories: hub
      ? TOPIC_FIELDS.map((item) => ({
          slug: item.slug,
          name: item.name,
          faculty: item.faculty,
          count: fieldTopicCount(item.slug),
        }))
      : [],
    featured: hub && page === 1 ? pickFeaturedTopics(ordered) : [],
    topics: ordered.slice(start, start + TOPIC_PAGE_SIZE),
    total: ordered.length,
    page,
    totalPages,
  };
};

export const pageHref = (field, page, state) => {
  const params = new URLSearchParams();
  if (state?.q) params.set("q", state.q);
  if (state?.department) params.set("department", state.department);
  if (page > 1) params.set("page", String(page));
  const base = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const query = params.toString();
  return query ? `${base}?${query}` : base;
};

const absolute = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;

export const breadcrumbsForIndex = () => [
  { name: "Home", path: "/" },
  { name: "Final year project topics", path: TOPIC_INDEX_PATH },
];

export const breadcrumbsForField = (field) => [
  ...breadcrumbsForIndex(),
  { name: `${field.name} topics`, path: fieldPath(field) },
];

export const breadcrumbsForTopic = (topic) => {
  const field = getField(topic.field);
  return [
    ...breadcrumbsForIndex(),
    { name: `${field.name} topics`, path: fieldPath(field) },
    { name: topic.title, path: topicPath(topic) },
  ];
};

export const breadcrumbJsonLd = (crumbs) => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: absolute(crumb.path),
  })),
});

const publisher = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    width: 1200,
    height: 295,
    name: LOGO_ALT,
    caption: LOGO_ALT,
  },
};

export const catalogueJsonLd = ({
  field,
  topics,
  includeFaq = false,
  page = 1,
}) => {
  const basePath = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const path = page > 1 ? `${basePath}?page=${page}` : basePath;
  const crumbs = (
    field ? breadcrumbsForField(field) : breadcrumbsForIndex()
  ).map((crumb) => ({ ...crumb }));
  if (page > 1) {
    const current = crumbs[crumbs.length - 1];
    crumbs[crumbs.length - 1] = {
      ...current,
      name: `${current.name} — page ${page}`,
      path,
    };
  }
  const name = field
    ? `${field.name} final year project topics`
    : "Final year project topics in Nigeria";
  const pageName = page > 1 ? `${name} — page ${page}` : name;
  const description = field ? field.description : CATALOGUE_DESCRIPTION;
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${absolute(path)}#collection`,
      url: absolute(path),
      name: pageName,
      description,
      inLanguage: "en",
      dateModified: TOPICS_UPDATED,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: {
        "@type": "Thing",
        name: field ? field.faculty : "Undergraduate project topics in Nigeria",
      },
    },
    {
      "@type": "ItemList",
      "@id": `${absolute(path)}#list`,
      numberOfItems: topics.length,
      itemListElement: topics.map((topic, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absolute(topicPath(topic)),
        name: topic.title,
      })),
    },
    breadcrumbJsonLd(crumbs),
  ];

  if (includeFaq) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${absolute(TOPIC_INDEX_PATH)}#faq`,
      mainEntity: CATALOGUE_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
};

export const topicPageSeo = (topic) => ({
  index: true,
  robots: INDEX_ROBOTS,
  title: `${topic.title} | ${SITE_NAME}`,
  description: topic.summary,
  keywords: topic.keywords,
  canonical: absolute(topicPath(topic)),
  ogType: "article",
  published: TOPICS_UPDATED,
  modified: TOPICS_UPDATED,
  prev: null,
  next: null,
});

export const topicJsonLd = (topic) => {
  const field = getField(topic.field);
  const path = topicPath(topic);
  const study = topicStudy(topic);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        "@id": `${absolute(path)}#topic`,
        url: absolute(path),
        name: topic.title,
        headline: topic.title,
        description: topic.summary,
        abstract: study.background.concat(study.aim).join(" "),
        inLanguage: "en",
        dateModified: TOPICS_UPDATED,
        learningResourceType: "Final year project topic",
        educationalLevel: "Undergraduate",
        isAccessibleForFree: true,
        keywords: topic.keywords,
        teaches: study.objectives.join(" "),
        provider: publisher,
        isPartOf: { "@id": `${absolute(TOPIC_INDEX_PATH)}#collection` },
        about: [
          { "@type": "Thing", name: topic.department },
          { "@type": "Thing", name: topic.faculty },
          { "@type": "Thing", name: field.name },
        ],
      },
      breadcrumbJsonLd(breadcrumbsForTopic(topic)),
    ],
  };
};

const missingSeo = () => ({
  index: false,
  robots: "noindex, nofollow",
  title: `Topic not found | ${SITE_NAME}`,
  description:
    "That final year project topic is not in the FinalYearNG catalogue.",
  keywords: CATALOGUE_KEYWORDS,
  canonical: absolute(TOPIC_INDEX_PATH),
  ogType: "website",
  prev: null,
  next: null,
});

const listingSeo = (field, params) => {
  const state = parseListingState(params);
  const basePath = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const total = field
    ? topicsByField(field.slug).length
    : PROJECT_TOPICS.length;
  const totalPages = Math.max(1, Math.ceil(total / TOPIC_PAGE_SIZE));
  const pagingApplies = !state.filtered;
  const pageOutOfRange =
    pagingApplies && (!state.pageIsValid || state.page > totalPages);
  const indexable = !state.filtered && !pageOutOfRange && state.pageIsValid;
  const canonicalPath =
    indexable && pagingApplies && state.page > 1
      ? `${basePath}?page=${state.page}`
      : basePath;
  const pageLabel = state.page > 1 ? ` — Page ${state.page}` : "";
  const title = state.q
    ? `Search: ${state.q.slice(0, 40)} | ${SITE_NAME}`
    : field
      ? `${field.name} Final Year Project Topics${pageLabel} | ${SITE_NAME}`
      : state.page > 1
        ? `Final Year Project Topics in Nigeria${pageLabel} | ${SITE_NAME}`
        : CATALOGUE_TITLE;
  const description = state.q
    ? `Final year project topics matching “${state.q.slice(0, 80)}”.`
    : field
      ? state.page > 1
        ? `${field.description} Page ${state.page}.`
        : field.description
      : state.page > 1
        ? `Page ${state.page} of undergraduate project topics for Nigerian universities. Each final year project topic lists the faculty, department and a short description of the study.`
        : CATALOGUE_DESCRIPTION;

  return {
    index: indexable,
    robots: indexable ? INDEX_ROBOTS : "noindex, follow",
    title,
    description,
    keywords: field ? field.keywords : CATALOGUE_KEYWORDS,
    canonical: absolute(canonicalPath),
    ogType: "website",
    published: TOPICS_UPDATED,
    modified: TOPICS_UPDATED,
    prev:
      indexable && pagingApplies && state.page > 1
        ? absolute(
            state.page === 2 ? basePath : `${basePath}?page=${state.page - 1}`,
          )
        : null,
    next:
      indexable && pagingApplies && state.page < totalPages
        ? absolute(`${basePath}?page=${state.page + 1}`)
        : null,
  };
};

export const resolveTopicSeo = (pathname, searchParams) => {
  const path =
    !pathname || pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  const standaloneMatch = path.match(/^\/project-topics\/([^/]+)$/);
  if (standaloneMatch) {
    const topic = getTopicByPath(decodeURIComponent(standaloneMatch[1]));
    if (!topic) return null;
    return topicPageSeo(topic);
  }

  if (path !== TOPIC_INDEX_PATH && !path.startsWith(`${TOPIC_INDEX_PATH}/`))
    return null;

  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams || "");

  if (path === TOPIC_INDEX_PATH) return listingSeo(null, params);

  const fieldMatch = path.match(
    /^\/final-year-project-topics\/field\/([^/]+)$/,
  );
  if (fieldMatch) {
    const field = getField(decodeURIComponent(fieldMatch[1]));
    if (!field) return missingSeo();
    return listingSeo(field, params);
  }

  const topicMatch = path.match(/^\/final-year-project-topics\/([^/]+)$/);
  if (!topicMatch) return missingSeo();

  const topic = getTopic(decodeURIComponent(topicMatch[1]));
  if (!topic) return missingSeo();

  return {
    ...topicPageSeo(topic),
    index: false,
    robots: "noindex, follow",
  };
};
