/**
 * Public catalogue of final year project topics.
 *
 * To add a topic, append an object to PROJECT_TOPICS:
 * slug, title, field ("science" | "arts" | "commercial"), faculty, department,
 * summary (160 characters or fewer), description (two paragraphs), focus
 * (three concrete tasks), and keywords.
 * A production build regenerates sitemap.xml and a static HTML page per URL.
 */
import { INDEX_ROBOTS, LOGO_ALT, LOGO_URL, SITE_NAME, SITE_URL } from './site.js';

export const TOPIC_INDEX_PATH = '/final-year-project-topics';

export const TOPIC_PAGE_SIZE = 24;

export const FIELD_INDEX_LIMIT = 12;

export const TOPICS_UPDATED = '2026-12-03';

export const TOPICS_UPDATED_LABEL = '3 December 2026';

export const TOPIC_FIELDS = [
  {
    slug: 'science',
    name: 'Science',
    faculty: 'Faculty of Science',
    description:
      'Science final year project topics for Nigerian universities, with the faculty, department and a short description of what each study involves.',
    intro:
      'These topics sit in the Faculty of Science. Departments cover computing, life sciences, physical sciences and the environment. Each study is scoped so a student can collect data, run a model or build a small system in one academic session.',
    keywords:
      'science final year project topics, faculty of science, computer science project topic, microbiology project topic, Nigerian university, FinalYearNG',
  },
  {
    slug: 'arts',
    name: 'Arts',
    faculty: 'Faculty of Arts',
    description:
      'Arts final year project topics in literature, history, language, theatre, music and design, each with the department and a short description.',
    intro:
      'These topics sit in the Faculty of Arts. They use texts, recordings, interviews or a designed artefact: evidence an art, literature or language project can actually gather before the session ends.',
    keywords:
      'arts final year project topics, art project topics, faculty of arts, English project topic, theatre arts, Nigerian university, FinalYearNG',
  },
  {
    slug: 'commercial',
    name: 'Commercial',
    faculty: 'Faculty of Management Sciences',
    description:
      'Commercial final year project topics in accounting, finance, marketing, economics and administration, with faculty, department and a short description.',
    intro:
      'These topics are for commercial and management degrees. Most sit in the Faculty of Management Sciences. Economics is tagged under the Faculty of Social Sciences, where many Nigerian universities place that department. Each study points at a shop, market, office or route a student can reach.',
    keywords:
      'commercial final year project topics, accounting project topic, business administration, faculty of management sciences, Nigerian university, FinalYearNG',
  },
];

export const CATALOGUE_TITLE = 'Final Year Project Topics for Nigerian Universities | FinalYearNG';

export const CATALOGUE_DESCRIPTION =
  'Browse final year project topics in science, arts and commercial fields. Each entry lists the faculty, department and a short description of the study.';

export const CATALOGUE_KEYWORDS =
  'final year project topics, Nigerian university project topics, science project topics, arts project topics, commercial project topics, faculty, department, FinalYearNG';

export const CATALOGUE_INTRO =
  'A final year project topic needs a faculty, a department and a study you can finish. This catalogue lists topics across science, arts and commercial fields. Search by keyword, or open a field and read the short description before you take a title to your supervisor.';

export const CATALOGUE_FAQS = [
  {
    question: 'How do I choose a final year project topic?',
    answer:
      'Choose a question your department already recognises, and one you can finish with the access, time and tools you have. A single site, material, text or dataset gives you something concrete to defend at the end of the session.',
  },
  {
    question: 'Are these topics approved by my university?',
    answer:
      'They are starting points published by FinalYearNG. Your department’s approved areas and your supervisor decide what you may register. Change the place, population or material so the project is yours.',
  },
  {
    question: 'What do the faculty and department labels mean?',
    answer:
      'Each topic is tagged with the faculty and department it fits in a typical Nigerian university. Names differ by school. Use the department label, then confirm the faculty your own university uses for that department.',
  },
  {
    question: 'Can I develop a topic in FinalYearNG?',
    answer:
      'Open a topic and continue in chat. The assistant can help you draft a problem statement, objectives and a method. You remain the author: cite sources you have read, and report only work you carried out.',
  },
];

export const PROJECT_TOPICS = [
  {
    slug: 'intrusion-detection-for-campus-networks',
    title: 'Design of a Lightweight Intrusion Detection Model for University Campus Networks',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Computer Science',
    summary:
      'A computer science project that flags unusual traffic on a university network with a small model the student can explain.',
    description: [
      'Campus networks carry registration portals, learning sites and a great deal of student traffic that is rarely watched in any detail. This project designs a lightweight intrusion detection model that flags unusual flows without a commercial appliance or a huge labelled dataset.',
      'The workable version stays small: capture or simulate traffic in a lab, train a simple classifier, and report precision and false alarms in language a supervisor can follow. The contribution is the evaluation on a campus-like network.',
    ],
    focus: [
      'Collect or simulate normal and suspicious traffic from a small network',
      'Train a simple classifier and record false alarms alongside true detections',
      'Describe what a university ICT unit could run with the hardware it already has',
    ],
    keywords:
      'intrusion detection, campus network, computer science final year project, network security, Nigerian university, FinalYearNG',
  },
  {
    slug: 'antibiotic-resistance-of-e-coli-in-borehole-water',
    title: 'Antibiotic Resistance of Escherichia coli Isolated from Borehole Water',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Microbiology',
    summary:
      'A microbiology study of whether household borehole water carries E. coli that resists antibiotics used in local clinics.',
    description: [
      'Many households drink borehole water and also meet antibiotics in routine care. This project isolates Escherichia coli from borehole samples in one community and tests those isolates against antibiotics that clinics in the area commonly dispense.',
      'The student needs access to a teaching-lab bench, sterile sampling bottles and a standard disc-diffusion method. The result is a local resistance pattern, with a clear statement of what the sample size can and cannot claim.',
    ],
    focus: [
      'Sample borehole water from an agreed set of households',
      'Isolate E. coli and run disc-diffusion tests against a short antibiotic panel',
      'Report the resistance pattern and the limits of the sample',
    ],
    keywords:
      'antibiotic resistance, Escherichia coli, borehole water, microbiology final year project, water quality, FinalYearNG',
  },
  {
    slug: 'drying-methods-and-nutrient-content-of-moringa-leaves',
    title: 'Effect of Drying Method on Vitamin C and Phenolics in Moringa oleifera Leaves',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Biochemistry',
    summary:
      'Compares sun-drying, shade-drying and oven-drying to see what each does to vitamin C and phenolics in moringa leaves.',
    description: [
      'Moringa leaves are dried at home and sold as a supplement, and the drying step changes what is left in the leaf. This project compares sun-drying, shade-drying and a laboratory oven on vitamin C and total phenolic content from one batch of leaves.',
      'Using a single batch keeps the comparison fair. The write-up should name the assay, the number of replicates and the storage time before analysis, so a reader can see whether the differences come from the drying method.',
    ],
    focus: [
      'Dry matched leaf samples by sun, shade and oven',
      'Assay vitamin C and total phenolics with a stated method and replicates',
      'Compare the three methods and name the one that retains more of each compound',
    ],
    keywords:
      'moringa, vitamin C, phenolics, drying method, biochemistry final year project, FinalYearNG',
  },
  {
    slug: 'palm-kernel-shell-carbon-for-lead-removal',
    title: 'Lead Removal from Wastewater Using Activated Carbon from Palm Kernel Shell',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Chemistry',
    summary:
      'Tests palm kernel shell, a common agricultural waste, as a low-cost carbon adsorbent for lead in simulated wastewater.',
    description: [
      'Palm kernel shell is abundant around oil-palm processing and is often burnt or dumped. This project prepares activated carbon from the shell and measures how much lead it removes from a simulated wastewater solution.',
      'The experiment should vary contact time and initial lead concentration, then report removal as a percentage with the preparation steps written so another student can repeat them. It is a laboratory study of a local material, not a claim about a full treatment plant.',
    ],
    focus: [
      'Prepare activated carbon from palm kernel shell and record the preparation steps',
      'Measure lead removal across contact time and initial concentration',
      'Report the conditions that removed the most lead in this lab setup',
    ],
    keywords:
      'activated carbon, palm kernel shell, lead removal, chemistry final year project, wastewater, FinalYearNG',
  },
  {
    slug: 'harmattan-dust-and-off-grid-solar-output',
    title: 'Effect of Harmattan Dust on the Output of a Small Off-Grid Solar PV System',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Physics',
    summary:
      'Measures how Harmattan dust reduces the output of a small solar installation and how much cleaning restores.',
    description: [
      'Harmattan dust settles on panels across the north and the middle belt, and output falls while the weather still looks bright. This project logs the output of a small off-grid photovoltaic setup through a dusty period and after a simple cleaning.',
      'A single small array is enough. Record irradiance if a meter is available, panel temperature, and power before and after cleaning, so the drop can be separated from ordinary cloud and heat.',
    ],
    focus: [
      'Log power output of a small array through Harmattan days',
      'Clean the panels on a set schedule and record the recovery',
      'Separate dust loss from cloud and temperature as far as the instruments allow',
    ],
    keywords:
      'Harmattan dust, solar PV, off-grid power, physics final year project, panel cleaning, FinalYearNG',
  },
  {
    slug: 'measles-transmission-model-with-vaccination-coverage',
    title: 'A Compartmental Model of Measles Transmission under Uneven Vaccination Coverage',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Mathematics',
    summary:
      'Uses a compartmental model to show how gaps in measles vaccination change the size of an outbreak.',
    description: [
      'Measles still spreads where vaccination coverage is uneven. This project builds a compartmental model and varies coverage to show how the size of an outbreak changes when a share of children remain unvaccinated.',
      'Parameters should come from published surveillance and demographic figures, cited in full, rather than from numbers invented for a neat graph. The student explains the assumptions, runs the scenarios and says which result depends most on the coverage figure.',
    ],
    focus: [
      'Set up a compartmental measles model and list every assumption',
      'Use published coverage and demographic figures, with citations',
      'Compare outbreak size across two or three coverage scenarios',
    ],
    keywords:
      'measles model, vaccination coverage, compartmental model, mathematics final year project, epidemiology, FinalYearNG',
  },
  {
    slug: 'chromolaena-odorata-extract-and-maize-germination',
    title: 'Effect of Chromolaena odorata Leaf Extract on Maize Germination',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Plant Science',
    summary:
      'Tests whether leaf extracts of Siam weed suppress maize germination and early seedling growth.',
    description: [
      'Chromolaena odorata, often called Siam weed or Awolowo, grows beside farms across southern Nigeria. This project tests whether water extracts of its leaves change how maize germinates and how seedlings look in the first days.',
      'A Petri-dish or small-pot layout with a water control and two extract strengths is enough. Count germination, measure shoot length and report the number of seeds, so the result is a comparison rather than a story about one tray.',
    ],
    focus: [
      'Prepare leaf extracts at two strengths and keep a water control',
      'Sow a stated number of maize seeds per treatment',
      'Record germination and early shoot length',
    ],
    keywords:
      'Chromolaena odorata, Siam weed, maize germination, plant science final year project, allelopathy, FinalYearNG',
  },
  {
    slug: 'groundwater-potential-using-electrical-resistivity',
    title: 'Groundwater Potential Mapping with Electrical Resistivity in a Basement Complex',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Geology',
    summary:
      'Uses vertical electrical sounding to suggest where a community borehole is more likely to reach groundwater.',
    description: [
      'Communities on basement rock often drill dry holes because fractures, not a wide aquifer, hold the water. This project runs vertical electrical sounding along an agreed traverse and interprets which points look more promising for a borehole.',
      'The student needs a resistivity meter, permission to lay cables, and a supervisor who can check the curve matching. The product is a short map or table of recommended points, with the electrode spacing and the interpretation written out.',
    ],
    focus: [
      'Run vertical electrical sounding at stations the community has approved',
      'Interpret the curves for weathered and fractured zones',
      'Recommend drilling points and state the uncertainty in the reading',
    ],
    keywords:
      'groundwater, electrical resistivity, vertical electrical sounding, geology final year project, basement complex, FinalYearNG',
  },
  {
    slug: 'seasonal-arima-forecast-of-monthly-rainfall',
    title: 'Forecasting Monthly Rainfall with a Seasonal ARIMA Model',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Statistics',
    summary:
      'Builds and checks a seasonal time-series model of monthly rainfall for one Nigerian weather station.',
    description: [
      'Farmers and campus works departments plan around the rainy season, and a forecast is only useful if someone has checked it against years the model did not see. This project fits a seasonal ARIMA model to monthly rainfall from one station.',
      'Use a published or agency series, hold back the latest months, and report the error on that hold-out period. The chapter should show the series plot, the chosen orders and why a seasonal term belongs in the model.',
    ],
    focus: [
      'Assemble a monthly rainfall series for one station and cite the source',
      'Fit a seasonal ARIMA model and justify the orders',
      'Score the forecast on months that were held out of the fit',
    ],
    keywords:
      'seasonal ARIMA, rainfall forecast, time series, statistics final year project, Nigerian weather, FinalYearNG',
  },
  {
    slug: 'pet-bottle-waste-flows-in-a-university-hostel',
    title: 'Plastic Bottle Waste and Informal Recycling Flows in a University Hostel',
    field: 'science',
    faculty: 'Faculty of Science',
    department: 'Environmental Science',
    summary:
      'Quantifies PET bottle waste from a student hostel and traces who collects, sorts and sells it.',
    description: [
      'Hostel bins fill with water and soft-drink bottles, and an informal trade already moves that plastic. This project weighs or counts PET bottles from one hostel over a set number of days, then follows who picks them up and where they are sold.',
      'A short waste audit plus interviews with collectors is enough. The student should say how the days were chosen, how bottles were counted, and what the collectors themselves report about price and destination.',
    ],
    focus: [
      'Audit PET bottles from one hostel over an agreed number of days',
      'Interview collectors or buyers who already handle that waste',
      'Map the path from hostel bin to the first point of sale',
    ],
    keywords:
      'PET bottles, hostel waste, informal recycling, environmental science final year project, plastic waste, FinalYearNG',
  },
  {
    slug: 'code-switching-in-nigerian-campus-fiction',
    title: 'Code-Switching and Character Voice in Selected Nigerian Campus Fiction',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'English and Literary Studies',
    summary:
      'Examines how switching between English and Nigerian languages builds character voice in campus novels.',
    description: [
      'Campus novels often move between English and a Nigerian language when a character is joking, pleading or ranking someone. This project reads a small set of campus novels and describes what code-switching does to voice in those scenes.',
      'Two or three books, chosen with the supervisor, are enough. Quote the switches, name the languages, and group the scenes by what the character is doing. The essay is a close reading, grounded in passages the student can point to in a defence.',
    ],
    focus: [
      'Select two or three campus novels and agree the list with a supervisor',
      'Mark scenes where a character switches language',
      'Explain what the switch does to status, humour or intimacy in each group of scenes',
    ],
    keywords:
      'code-switching, campus fiction, Nigerian novel, English final year project, character voice, FinalYearNG',
  },
  {
    slug: 'market-women-and-colonial-taxation-in-western-nigeria',
    title: 'Market Women’s Associations and Colonial Taxation in Western Nigeria, 1930–1960',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'History and International Studies',
    summary:
      'A historical study of how market women’s associations responded to colonial tax demands in western Nigeria.',
    description: [
      'Market women’s associations were already organised when colonial tax demands reached them. This project reads published histories, newspapers and official reports from 1930 to 1960 and describes how associations in western Nigeria responded.',
      'The study uses sources a student can obtain: books, digitised newspapers and published reports. It should distinguish what a source states from what the student infers, and it should name the markets or towns the sources actually cover.',
    ],
    focus: [
      'Build a source list of published histories, newspapers and official reports',
      'Trace how associations are described when tax is demanded',
      'Limit the claim to the towns and years the sources support',
    ],
    keywords:
      'market women, colonial taxation, western Nigeria, history final year project, women’s associations, FinalYearNG',
  },
  {
    slug: 'tone-and-meaning-in-igbo-text-messages',
    title: 'Tone, Spelling and Meaning in Igbo Text Messages among Undergraduates',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Linguistics',
    summary:
      'Looks at how undergraduates write tone and meaning in Igbo chats when the keyboard drops tone marks.',
    description: [
      'Igbo tone can change a meaning, and phone keyboards rarely mark it. This project collects Igbo text messages from undergraduates who agree to share them, and describes how writers spell tone, vowels and emphasis.',
      'Consent matters: messages should be anonymised, and the student should keep only chats the writers have released. Group the spelling choices and test, with a few readers, which ones stay clear and which ones collide.',
    ],
    focus: [
      'Collect anonymised Igbo chats from students who have agreed',
      'Classify how tone and vowels are written without tone marks',
      'Check with readers which spellings stay unambiguous',
    ],
    keywords:
      'Igbo, tone, text messages, linguistics final year project, spelling, undergraduates, FinalYearNG',
  },
  {
    slug: 'applied-theatre-for-sexual-health-education',
    title: 'Applied Theatre as a Tool for Sexual Health Education in a Secondary School',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Theatre Arts',
    summary:
      'Designs a short applied-theatre piece for sexual health education and records how students respond.',
    description: [
      'A talk in the assembly hall is easy to ignore. This project writes and stages a short applied-theatre piece on sexual health for one secondary school, then records what students say in a guided discussion afterwards.',
      'The school’s permission, a teacher present, and an age-appropriate script are part of the method, not an afterthought. The report describes the piece, the discussion questions and the responses, without turning students into named examples.',
    ],
    focus: [
      'Write a short piece with the school’s permission and a teacher involved',
      'Perform it for one class or club',
      'Record anonymised responses from a guided discussion',
    ],
    keywords:
      'applied theatre, sexual health education, secondary school, theatre arts final year project, FinalYearNG',
  },
  {
    slug: 'campus-radio-framing-of-tuition-protests',
    title: 'How Campus Radio Frames Tuition Protests: A Content Analysis',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Communication and Language Arts',
    summary:
      'Analyses how one campus radio station’s news and talk shows frame student protests over tuition.',
    description: [
      'When fees rise, campus radio is often the first place students hear the story told back to them. This project analyses a set period of news and talk on one campus station and describes how tuition protests are framed.',
      'Record or archive the programmes, build a simple coding sheet (who speaks, what cause is named, what outcome is imagined) and apply it to every item in the sample. The claim stays with that station and those weeks.',
    ],
    focus: [
      'Archive news and talk items from one campus station over a set period',
      'Code who speaks and how the protest is explained',
      'Report the dominant frames and the items that do not fit them',
    ],
    keywords:
      'campus radio, tuition protest, content analysis, communication final year project, framing, FinalYearNG',
  },
  {
    slug: 'ubuntu-and-individual-rights-in-national-service',
    title: 'Ubuntu, Individual Rights and Compulsory National Service',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Philosophy',
    summary:
      'A philosophical essay on whether communal duty can justify compulsory national service while individual rights stand.',
    description: [
      'Compulsory national service asks a graduate to give a year on the claim that the community needs it. This essay sets that claim beside the idea of ubuntu and beside a right to plan one’s own next year, and it argues for a position the student can defend.',
      'The project is an argument, so the method is the selection of texts and the structure of the case. Use a small set of philosophical sources, state the objection you take seriously, and end on a conclusion that follows from the reasons you have actually given.',
    ],
    focus: [
      'State the communal-duty claim and the individual-right claim in your own words',
      'Read a short set of sources on ubuntu and on rights, and cite them',
      'Argue a conclusion that answers the objection you think is strongest',
    ],
    keywords:
      'ubuntu, individual rights, national service, philosophy final year project, NYSC, FinalYearNG',
  },
  {
    slug: 'prosperity-preaching-and-youth-employment-expectations',
    title: 'Prosperity Preaching and Youth Expectations of Employment in an Urban Church',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Religious Studies',
    summary:
      'Studies how prosperity messages shape what young members of one urban church expect about jobs and effort.',
    description: [
      'Prosperity preaching links faith, giving and a visible change in circumstances. This project listens to a set of sermons in one urban church and interviews young members about what they expect work and effort to produce.',
      'Permission from the church leadership, and consent from each interviewee, define the sample. Separate what the sermons say from what the young members say they heard. The study describes one congregation.',
    ],
    focus: [
      'Analyse a set number of sermons from one church, with permission',
      'Interview young members who consent, using the same short guide',
      'Compare the sermons’ claims with what members say they expect from work',
    ],
    keywords:
      'prosperity preaching, youth employment, urban church, religious studies final year project, FinalYearNG',
  },
  {
    slug: 'adire-motifs-in-contemporary-campus-fashion',
    title: 'Adire Motifs as a Source for Contemporary Campus Fashion Design',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Fine and Applied Arts',
    summary:
      'Develops textile designs that adapt classic adire motifs for clothing students would wear on campus.',
    description: [
      'Adire motifs carry names and histories, and they also have a graphic strength that works on cloth a student would wear to class. This project studies a set of classic motifs and develops original textile designs for campus clothing.',
      'The submission is the design process: source sketches, the motifs chosen, the repeats, and a small set of finished samples or digital prints. Credit the traditional motif and show what you changed.',
    ],
    focus: [
      'Document a set of adire motifs and their traditional names',
      'Develop original repeats intended for campus clothing',
      'Produce samples and explain what was kept and what was changed',
    ],
    keywords:
      'adire, textile design, campus fashion, fine and applied arts final year project, motifs, FinalYearNG',
  },
  {
    slug: 'highlife-guitar-patterns-in-victor-olaiya-recordings',
    title: 'Highlife Guitar Patterns in the Recordings of Victor Olaiya',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'Music',
    summary:
      'Transcribes guitar patterns from selected Victor Olaiya recordings and notes gestures later jùjú kept.',
    description: [
      'Victor Olaiya’s highlife recordings are a practical place to hear how a guitar part locks with the rhythm section. This project transcribes the guitar patterns from a small set of his recordings and describes the gestures that later jùjú styles still use.',
      'Pick tracks the student can listen to repeatedly, write the patterns in staff or tablature, and name the recordings with enough detail that a reader can find them. The analysis stays with what is audible on those tracks.',
    ],
    focus: [
      'Choose a small set of Victor Olaiya recordings and cite each one',
      'Transcribe the guitar patterns',
      'Describe which gestures remain audible in later jùjú examples you also cite',
    ],
    keywords:
      'highlife, Victor Olaiya, guitar transcription, music final year project, juju, FinalYearNG',
  },
  {
    slug: 'listening-strategies-of-nigerian-french-undergraduates',
    title: 'Listening Strategies Nigerian French Undergraduates Use on DELF-Style Tasks',
    field: 'arts',
    faculty: 'Faculty of Arts',
    department: 'French',
    summary:
      'Identifies the strategies French undergraduates use when listening tasks move faster than classroom dictation.',
    description: [
      'Listening is where many French undergraduates lose marks, because the audio does not pause the way a lecturer does. This project gives a small group of students DELF-style listening tasks and asks them to report the strategies they used.',
      'A think-aloud or a short questionnaire immediately after each task captures the strategy while it is still fresh. Report which strategies the group actually named, and how those line up with the items they got right.',
    ],
    focus: [
      'Set DELF-style listening items for a small group of French students',
      'Collect the strategies they report straight after each task',
      'Compare reported strategies with performance on the items',
    ],
    keywords:
      'French listening, DELF, learning strategies, French final year project, undergraduates, FinalYearNG',
  },
  {
    slug: 'inventory-control-and-pharmacy-profitability',
    title: 'Inventory Control Practices and Profitability of Small Retail Pharmacies',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Accounting',
    summary:
      'Relates stock records, expiry losses and reorder habits to profit in small retail pharmacies.',
    description: [
      'A small pharmacy can look busy and still lose money in expired stock and missing records. This project studies inventory practice in a handful of retail pharmacies: how stock is recorded, how often expired items are written off, and how profit for a recent period compares.',
      'Owners have to agree to share figures. Use the same short checklist in each shop, and present the comparison without publishing data an owner asked you to keep private. The finding is about practices in those shops.',
    ],
    focus: [
      'Agree a checklist covering stock records, expiry and reordering',
      'Apply it in several small pharmacies whose owners consent',
      'Relate those practices to the profit figures the owners are willing to show',
    ],
    keywords:
      'inventory control, retail pharmacy, profitability, accounting final year project, expiry, FinalYearNG',
  },
  {
    slug: 'mobile-money-charges-and-market-trader-transfers',
    title: 'Mobile-Money Charges and Transfer Use among Market Traders',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Banking and Finance',
    summary:
      'Asks how transfer fees change how often traders in one market move money by phone instead of cash.',
    description: [
      'Traders know the fee on a transfer, and many still prefer cash when the amount is small. This project surveys traders in one market on how often they transfer, what they think the charge is, and when they refuse a transfer and take cash.',
      'A single market keeps the fieldwork possible. Ask for ranges rather than for a trader’s full turnover, and report the fee thresholds people name in their own words alongside the count of who transfers daily.',
    ],
    focus: [
      'Survey traders in one named market, with a short questionnaire',
      'Record how often they transfer and what fee they believe they pay',
      'Describe the amounts at which they switch back to cash',
    ],
    keywords:
      'mobile money, transfer charges, market traders, banking and finance final year project, FinalYearNG',
  },
  {
    slug: 'record-keeping-and-student-owned-campus-businesses',
    title: 'Record Keeping and Survival of Student-Owned Businesses on Campus',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Business Administration',
    summary:
      'Studies whether undergraduates who sell on campus keep records, and whether that habit tracks with staying open.',
    description: [
      'Students sell food, thrift clothing, airtime and printouts from hostels, often with the accounts in their heads. This project interviews student owners about what they write down, and whether the business is still operating at the end of the semester.',
      'Define “record” before the interviews: a book, a phone note, or nothing. Follow up with the same owners later in the semester so “still open” is observed, not remembered from the first conversation.',
    ],
    focus: [
      'List student-owned businesses on one campus and interview those who consent',
      'Classify the records they keep',
      'Check later in the semester which of those businesses are still selling',
    ],
    keywords:
      'record keeping, student business, campus enterprise, business administration final year project, FinalYearNG',
  },
  {
    slug: 'social-media-response-time-and-repeat-purchase',
    title: 'Social Media Response Time and Repeat Purchase among Online Fashion Sellers',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Marketing',
    summary:
      'Measures how quickly fashion sellers reply on social media and whether buyers say they come back.',
    description: [
      'Online fashion sellers live in the comment and the inbox. This project times how long a set of sellers take to reply to a normal product question, then asks recent buyers whether they have bought from that seller more than once.',
      'Use the same question for every seller, record the clock time, and keep buyer comments anonymous. The link you can honestly claim is between the response times you measured and what those buyers report.',
    ],
    focus: [
      'Send the same product question to a set of fashion sellers and time the reply',
      'Ask recent buyers, anonymously, whether they have purchased again',
      'Compare reply time with what buyers report about returning',
    ],
    keywords:
      'social media, response time, repeat purchase, marketing final year project, fashion sellers, FinalYearNG',
  },
  {
    slug: 'fuel-price-changes-and-campus-shuttle-fares',
    title: 'Fuel Price Changes and Fares on a Campus-to-City Shuttle Route',
    field: 'commercial',
    faculty: 'Faculty of Social Sciences',
    department: 'Economics',
    summary:
      'Tracks how shuttle fares on one campus route move when fuel prices change, and who absorbs the difference.',
    description: [
      'When fuel prices move, campus shuttle fares do not always move by the same amount or on the same day. This project records fuel prices and the fare on one campus-to-city route over a run of weeks, and asks drivers or operators who absorbs the gap.',
      'One route is the study. Keep a dated log of the fare charged and the fuel price that week, then use the interviews to explain the weeks when the fare stayed put.',
    ],
    focus: [
      'Log fuel price and the fare on one shuttle route over several weeks',
      'Interview drivers or operators about who bears a price increase',
      'Describe the weeks when the fare moved and the weeks when it did not',
    ],
    keywords:
      'fuel price, shuttle fare, campus transport, economics final year project, transport cost, FinalYearNG',
  },
  {
    slug: 'freedom-of-information-requests-and-ministry-response',
    title: 'Freedom of Information Requests and Response Time in a State Ministry',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Public Administration',
    summary:
      'Reviews how a state ministry handles freedom-of-information requests: acknowledgements, delays and what is released.',
    description: [
      'The Freedom of Information Act sets a clock on public bodies, and practice inside a ministry can look different from the text of the Act. This project files or reviews a small number of requests to one state ministry and records what comes back, and when.',
      'Keep copies of every acknowledgement and reply. Describe the trail for each request. The conclusion is about that ministry’s handling during the study, written with the documents attached for a supervisor to see.',
    ],
    focus: [
      'Identify one state ministry and the kinds of records you will request',
      'Log the date of each request, acknowledgement and reply',
      'Describe what was released, what was refused and how long each step took',
    ],
    keywords:
      'Freedom of Information Act, state ministry, response time, public administration final year project, FinalYearNG',
  },
  {
    slug: 'constraints-on-student-poultry-startups',
    title: 'Feed Cost, Power and Market Access as Constraints on Student Poultry Startups',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Entrepreneurship',
    summary:
      'Documents the constraints that stop small student poultry projects from getting past the first flock.',
    description: [
      'Student poultry projects often stall on feed prices, power for brooding and a place to sell birds that are ready all at once. This project follows a few student-owned or student-run flocks and records those three constraints in numbers the owners will share.',
      'Visit more than once so feed purchases, outages and sales are observed across the cycle. The report lists which constraint the owners rank first, next to the costs and losses they could document.',
    ],
    focus: [
      'Follow a few student poultry projects from stocking toward sale',
      'Record feed cost, power interruptions and where birds were sold',
      'Report the constraint owners rank as the one that limits a second flock',
    ],
    keywords:
      'student entrepreneurship, poultry, feed cost, power supply, market access, final year project, FinalYearNG',
  },
  {
    slug: 'casualisation-and-job-satisfaction-of-supermarket-attendants',
    title: 'Casualisation and Job Satisfaction among Supermarket Attendants',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Human Resource Management',
    summary:
      'Surveys supermarket attendants on contract status, pay regularity and how satisfied they are with the job.',
    description: [
      'Supermarket attendants are often on casual terms: no fixed letter, pay that arrives late, and a roster that changes. This project surveys attendants in a small number of supermarkets on contract status, pay regularity and job satisfaction.',
      'Ask the same questions in each store, keep responses anonymous, and get permission to approach staff. Report satisfaction beside the contract facts people stated, so the reader can see the pattern in this sample.',
    ],
    focus: [
      'Survey attendants in several supermarkets, with store permission',
      'Record contract status and whether pay arrives on an agreed day',
      'Summarise job satisfaction against those conditions',
    ],
    keywords:
      'casualisation, job satisfaction, supermarket attendants, human resource management final year project, FinalYearNG',
  },
  {
    slug: 'why-small-businesses-do-not-buy-fire-insurance',
    title: 'Why Small Business Owners in a Commercial Area Do Not Buy Fire Insurance',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Insurance',
    summary:
      'Explores awareness, trust and price as reasons shop owners in one commercial area skip fire cover.',
    description: [
      'A fire in a line of shops can wipe out stock that was bought on credit. This project interviews shop owners in one commercial area about fire insurance: whether they know a product exists, what they think it costs, and why they have or have not bought it.',
      'Separate owners who have never been offered a policy from owners who refused one. Quote the reasons in categories (price, trust, paperwork, “it will not happen”) and count how many owners fall in each.',
    ],
    focus: [
      'Interview shop owners in one commercial area',
      'Record awareness, quoted or believed price, and purchase',
      'Group the reasons owners give for not buying fire cover',
    ],
    keywords:
      'fire insurance, small business, commercial area, insurance final year project, risk, FinalYearNG',
  },
  {
    slug: 'presumptive-tax-awareness-among-food-vendors',
    title: 'Awareness of Presumptive Tax among Informal Food Vendors',
    field: 'commercial',
    faculty: 'Faculty of Management Sciences',
    department: 'Taxation',
    summary:
      'Finds out what informal food vendors know about presumptive tax and what they report actually paying.',
    description: [
      'Presumptive tax is meant to reach businesses that do not keep full accounts, including food vendors. This project asks vendors in one area what they have heard about the tax, who has collected money from them, and what they believe they paid.',
      'Vendors may mix tax, tickets and union dues into one payment. The questionnaire should let them describe the payment in their own words before you code it. The result is a picture of awareness and reported payment in that area.',
    ],
    focus: [
      'Interview informal food vendors in one market or street',
      'Ask what they have heard about presumptive tax and who collects from them',
      'Separate amounts they describe as tax from tickets and dues',
    ],
    keywords:
      'presumptive tax, food vendors, informal sector, taxation final year project, tax awareness, FinalYearNG',
  },
];

const fieldBySlug = Object.fromEntries(TOPIC_FIELDS.map((field) => [field.slug, field]));

const assertCatalogue = () => {
  const slugs = new Set();
  for (const topic of PROJECT_TOPICS) {
    if (slugs.has(topic.slug)) throw new Error(`Duplicate topic slug: ${topic.slug}`);
    slugs.add(topic.slug);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topic.slug) || topic.slug === 'field') {
      throw new Error(`Invalid topic slug: ${topic.slug}`);
    }
    if (!fieldBySlug[topic.field]) throw new Error(`Unknown field for ${topic.slug}`);
    if (!topic.summary || topic.summary.length > 160) {
      throw new Error(`Summary must be 1–160 characters (${topic.summary?.length || 0}): ${topic.slug}`);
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

export const getField = (slug) => fieldBySlug[slug] || null;

export const getTopic = (slug) => PROJECT_TOPICS.find((topic) => topic.slug === slug) || null;

export const topicsByField = (fieldSlug) => PROJECT_TOPICS.filter((topic) => topic.field === fieldSlug);

export const fieldPath = (field) => `${TOPIC_INDEX_PATH}/field/${field.slug}`;

export const topicPath = (topic) => `${TOPIC_INDEX_PATH}/${topic.slug}`;

export const getDepartments = (fieldSlug) => {
  const source = fieldSlug ? topicsByField(fieldSlug) : PROJECT_TOPICS;
  return [...new Set(source.map((topic) => topic.department))].sort((a, b) => a.localeCompare(b));
};

export const topicPrompt = (topic) =>
  `I want to work on this final year project topic.\n\nTitle: ${topic.title}\nFaculty: ${topic.faculty}\nDepartment: ${topic.department}\n\n${topic.summary}\n\nStart by explaining why this topic works for a ${topic.department} student, then give a problem statement, three objectives, and a method that can be finished in one academic session. Ask me what I should decide next.`;

export const topicFit = (topic, user) => {
  const department = String(user?.department || '').trim();
  const faculty = String(user?.faculty || '').trim();
  const namedDepartment = department && !/^(not provided|not specified)$/i.test(department) ? department : '';
  const namedFaculty = faculty && !/^(not provided|not specified)$/i.test(faculty) ? faculty : '';
  const sameDepartment = namedDepartment && namedDepartment.toLowerCase() === topic.department.toLowerCase();
  const sameFaculty = namedFaculty && namedFaculty.toLowerCase() === topic.faculty.toLowerCase();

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
    (item) => item.slug !== topic.slug && item.field === topic.field && item.department !== topic.department,
  );
  return [...sameDepartment, ...sameField].slice(0, count);
};

export const searchTopics = ({ q = '', field, department } = {}) => {
  const query = q.trim().toLowerCase();
  return PROJECT_TOPICS.filter((topic) => {
    if (field && topic.field !== field) return false;
    if (department && topic.department !== department) return false;
    if (!query) return true;
    const fieldName = fieldBySlug[topic.field]?.name || '';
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
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
};

export const indexGroups = () =>
  TOPIC_FIELDS.map((field) => {
    const topics = topicsByField(field.slug);
    const truncated = topics.length > FIELD_INDEX_LIMIT;
    return {
      field,
      topics: truncated ? topics.slice(0, 6) : topics,
      truncated,
      total: topics.length,
    };
  });

export const parseListingState = (searchParams) => {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  const q = (params.get('q') || '').trim();
  const department = (params.get('department') || '').trim();
  const rawPage = params.get('page');
  const pageNumber = rawPage ? Number(rawPage) : 1;
  const pageIsValid = rawPage
    ? Number.isInteger(pageNumber) && pageNumber >= 1 && String(pageNumber) === rawPage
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
  const matched = searchTopics({ q: state.q, field: field?.slug, department: state.department });
  const grouped = !field && !state.filtered;

  if (grouped) {
    return {
      state,
      field: null,
      grouped: true,
      groups: indexGroups(),
      topics: matched,
      total: matched.length,
      page: 1,
      totalPages: 1,
    };
  }

  const totalPages = Math.max(1, Math.ceil(matched.length / TOPIC_PAGE_SIZE));
  const page = Math.min(state.pageIsValid ? state.page : 1, totalPages);
  const start = (page - 1) * TOPIC_PAGE_SIZE;
  return {
    state,
    field,
    grouped: false,
    groups: [],
    topics: matched.slice(start, start + TOPIC_PAGE_SIZE),
    total: matched.length,
    page,
    totalPages,
  };
};

export const pageHref = (field, page, state) => {
  const params = new URLSearchParams();
  if (state?.q) params.set('q', state.q);
  if (state?.department) params.set('department', state.department);
  if (page > 1) params.set('page', String(page));
  const base = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const query = params.toString();
  return query ? `${base}?${query}` : base;
};

const absolute = (path) => `${SITE_URL}${path === '/' ? '/' : path}`;

export const breadcrumbsForIndex = () => [
  { name: 'Home', path: '/' },
  { name: 'Final year project topics', path: TOPIC_INDEX_PATH },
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
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    item: absolute(crumb.path),
  })),
});

const publisher = {
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    width: 1200,
    height: 295,
    name: LOGO_ALT,
    caption: LOGO_ALT,
  },
};

export const catalogueJsonLd = ({ field, topics, includeFaq = false }) => {
  const path = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const crumbs = field ? breadcrumbsForField(field) : breadcrumbsForIndex();
  const name = field ? `${field.name} final year project topics` : 'Final year project topics';
  const description = field ? field.description : CATALOGUE_DESCRIPTION;
  const graph = [
    {
      '@type': 'CollectionPage',
      '@id': `${absolute(path)}#collection`,
      url: absolute(path),
      name,
      description,
      inLanguage: 'en',
      dateModified: TOPICS_UPDATED,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: {
        '@type': 'Thing',
        name: field ? field.faculty : 'Undergraduate final year projects',
      },
    },
    {
      '@type': 'ItemList',
      '@id': `${absolute(path)}#list`,
      numberOfItems: topics.length,
      itemListElement: topics.map((topic, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absolute(topicPath(topic)),
        name: topic.title,
      })),
    },
    breadcrumbJsonLd(crumbs),
  ];

  if (includeFaq) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${absolute(TOPIC_INDEX_PATH)}#faq`,
      mainEntity: CATALOGUE_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
};

export const topicJsonLd = (topic) => {
  const field = getField(topic.field);
  const path = topicPath(topic);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${absolute(path)}#topic`,
        url: absolute(path),
        name: topic.title,
        headline: topic.title,
        description: topic.summary,
        abstract: topic.description.join(' '),
        inLanguage: 'en',
        dateModified: TOPICS_UPDATED,
        learningResourceType: 'Final year project topic',
        educationalLevel: 'Undergraduate',
        isAccessibleForFree: true,
        keywords: topic.keywords,
        teaches: topic.focus.join(' '),
        provider: publisher,
        isPartOf: { '@id': `${absolute(TOPIC_INDEX_PATH)}#collection` },
        about: [
          { '@type': 'Thing', name: topic.department },
          { '@type': 'Thing', name: topic.faculty },
          { '@type': 'Thing', name: field.name },
        ],
      },
      breadcrumbJsonLd(breadcrumbsForTopic(topic)),
    ],
  };
};

const missingSeo = () => ({
  index: false,
  robots: 'noindex, nofollow',
  title: `Topic not found | ${SITE_NAME}`,
  description: 'That final year project topic is not in the FinalYearNG catalogue.',
  keywords: CATALOGUE_KEYWORDS,
  canonical: absolute(TOPIC_INDEX_PATH),
  ogType: 'website',
  prev: null,
  next: null,
});

const listingSeo = (field, params) => {
  const state = parseListingState(params);
  const basePath = field ? fieldPath(field) : TOPIC_INDEX_PATH;
  const total = field ? topicsByField(field.slug).length : PROJECT_TOPICS.length;
  const totalPages = Math.max(1, Math.ceil(total / TOPIC_PAGE_SIZE));
  const pagingApplies = Boolean(field);
  const pageOutOfRange = pagingApplies && (!state.pageIsValid || state.page > totalPages);
  const strayPageOnIndex = !field && Boolean(state.rawPage);
  const indexable = !state.filtered && !pageOutOfRange && !strayPageOnIndex && state.pageIsValid;
  const canonicalPath = indexable && pagingApplies && state.page > 1 ? `${basePath}?page=${state.page}` : basePath;
  const title = state.q
    ? `Search: ${state.q.slice(0, 40)} | ${SITE_NAME}`
    : field
      ? `${field.name} Final Year Project Topics | ${SITE_NAME}`
      : CATALOGUE_TITLE;
  const description = state.q
    ? `Final year project topics matching “${state.q.slice(0, 80)}”.`
    : field
      ? field.description
      : CATALOGUE_DESCRIPTION;

  return {
    index: indexable,
    robots: indexable ? INDEX_ROBOTS : 'noindex, follow',
    title,
    description,
    keywords: field ? field.keywords : CATALOGUE_KEYWORDS,
    canonical: absolute(canonicalPath),
    ogType: 'website',
    published: TOPICS_UPDATED,
    modified: TOPICS_UPDATED,
    prev:
      indexable && pagingApplies && state.page > 1
        ? absolute(state.page === 2 ? basePath : `${basePath}?page=${state.page - 1}`)
        : null,
    next: indexable && pagingApplies && state.page < totalPages ? absolute(`${basePath}?page=${state.page + 1}`) : null,
  };
};

export const resolveTopicSeo = (pathname, searchParams) => {
  const path = !pathname || pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (path !== TOPIC_INDEX_PATH && !path.startsWith(`${TOPIC_INDEX_PATH}/`)) return null;

  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');

  if (path === TOPIC_INDEX_PATH) return listingSeo(null, params);

  const fieldMatch = path.match(/^\/final-year-project-topics\/field\/([^/]+)$/);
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
    index: true,
    robots: INDEX_ROBOTS,
    title: `${topic.title} | ${SITE_NAME}`,
    description: topic.summary,
    keywords: topic.keywords,
    canonical: absolute(topicPath(topic)),
    ogType: 'article',
    published: TOPICS_UPDATED,
    modified: TOPICS_UPDATED,
    prev: null,
    next: null,
  };
};
