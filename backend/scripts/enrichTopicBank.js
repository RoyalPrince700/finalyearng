/**
 * One-time enricher: mine Project titles/topics → clean prefixes & Kwara/Ilorin
 * lock-in, emit department templates + keywords missing from the local bank,
 * and write UNIVERSITY_LOCATIONS for authentic campus LGA injection.
 *
 * Usage: node backend/scripts/enrichTopicBank.js
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Project = require('../models/Project');
const User = require('../models/User');

const TOPIC_BANK = path.join(__dirname, '..', '..', 'frontend', 'src', 'constants', 'topicBank');
const OUT_LOCATIONS = path.join(TOPIC_BANK, 'universityLocations.js');
const OUT_ENRICHMENT = path.join(TOPIC_BANK, 'projectEnrichment.js');
const OUT_REPORT = path.join(__dirname, 'enrichTopicBank.report.json');

/** Mirror of frontend DOMAIN_RULES (first match wins). */
const DOMAIN_RULES = [
  { id: 'education', test: /\beducation\b|human kinetics|physical education/i },
  { id: 'nursing', test: /nurs|midwif|public health|community health|environmental health/i },
  { id: 'pharmacy', test: /pharm/i },
  { id: 'laboratory', test: /medical laboratory|science laboratory|laboratory technology/i },
  { id: 'medicine', test: /medicine|surgery|anatomy|physiology|radiograph|optometr|physiotherap|biomedical/i },
  { id: 'law', test: /\blaw\b|jurisprudence/i },
  { id: 'agric-econ', test: /agricultural econom|agric econom|farm management/i },
  { id: 'agric-ext', test: /agricultural extension|extension and rural|extension and communication/i },
  { id: 'animal', test: /animal prod|animal science|animal health|fisher|aquaculture/i },
  { id: 'crop', test: /agronomy|crop|soil science|horticult|pest management/i },
  { id: 'forestry', test: /forest|wildlife|ecotourism/i },
  { id: 'food', test: /food science|food tech|nutrition|home economic/i },
  { id: 'accounting', test: /account/i },
  { id: 'finance', test: /banking|finance/i },
  { id: 'marketing', test: /marketing/i },
  { id: 'economics', test: /econom/i },
  { id: 'masscomm', test: /mass comm|journal|broadcast|film stud|public relation/i },
  { id: 'political', test: /political|international relation|international studies|public admin|peace and conflict|social studies/i },
  { id: 'sociology', test: /sociolog|criminolog|social work/i },
  { id: 'psychology', test: /psycholog|guidance and counsel|counsellor|counselor/i },
  { id: 'computer-eng', test: /computer engineering|software engineering/i },
  { id: 'electrical', test: /electrical|electronic|telecommunication/i },
  { id: 'civil', test: /civil engineering|building technology|structural|water resources/i },
  { id: 'mechanical', test: /mechanical|mechatronic|metallurg|production engineering/i },
  { id: 'chemical-eng', test: /chemical engineering|petroleum|gas engineering|mining engineering/i },
  { id: 'architecture', test: /architect|estate management|quantity survey|urban and regional|surveying and geo|industrial design/i },
  { id: 'computer', test: /computer science|information tech|cyber|data science|software|remote sensing/i },
  { id: 'english', test: /english|literary|linguist|french|yoruba|hausa|igbo|arabic/i },
  { id: 'history', test: /history|philosophy|religious|christian religious|islamic stud|theatre|performing art|music|fine and applied/i },
  { id: 'biochem', test: /biochem/i },
  { id: 'microbiology', test: /microbiolog|biology|integrated science/i },
  { id: 'chemistry', test: /chemist/i },
  { id: 'physics', test: /physics|geolog|geophysic|meteorolog|marine science/i },
  { id: 'mathematics', test: /mathemat|statistic/i },
  { id: 'environment', test: /environment|geograph/i },
  { id: 'library', test: /library and information|information science|information and communication/i },
  { id: 'hr', test: /industrial relation|personnel|human resource|business admin/i },
];

const STOP_KEYWORDS = new Set([
  'with', 'from', 'that', 'this', 'into', 'about', 'using', 'study', 'project',
  'among', 'their', 'there', 'which', 'where', 'when', 'what', 'have', 'been',
  'your', 'topic', 'final', 'year', 'students', 'student', 'nigeria', 'nigerian',
  'based', 'effect', 'impact', 'analysis', 'assessment', 'design', 'implementation',
  'selected', 'case', 'role', 'find', 'approved', 'local', 'government', 'area',
  'state', 'university', 'towards', 'between', 'within', 'under', 'over', 'after',
  'before', 'through', 'across', 'during', 'against', 'without', 'being', 'were',
  'will', 'would', 'could', 'should', 'also', 'only', 'more', 'most', 'some',
  'such', 'than', 'then', 'them', 'these', 'those', 'into', 'onto', 'upon',
  'unilorin', 'ilorin', 'kwara', 'malete', 'place', 'host', 'city', 'institution',
]);

const isUsefulTemplate = (template) => {
  const text = String(template || '').trim();
  if (text.length < 28 || text.length > 180) return false;
  if (/ilorin|kwara|unilorin|malete|uith/i.test(text)) return false;
  if (/\{place\}/.test(text)) return true;
  // Keep strong national / lab titles that do not need a place slot
  return !/[?]{2,}|find the brix|^\W+$/i.test(text);
};

/**
 * Curated campus locations: State, host city, 4–5 nearby LGAs / institutions.
 * Starts with the 13 universities present in User.university, then major
 * federal / state campuses from the product catalogue.
 */
const UNIVERSITY_LOCATIONS = {
  // --- Universities currently in the user database ---
  'University of Ilorin': {
    state: 'Kwara',
    hostCity: 'Ilorin',
    lgas: ['Ilorin West', 'Ilorin East', 'Ilorin South', 'Asa', 'Moro'],
    institutions: ['University of Ilorin Teaching Hospital', 'Kwara State Specialist Hospital'],
  },
  'Kwara State University': {
    state: 'Kwara',
    hostCity: 'Malete',
    lgas: ['Moro', 'Ilorin West', 'Edu', 'Ifelodun', 'Patigi'],
    institutions: ['KWASU Teaching Hospital', 'General Hospital Malete'],
  },
  'Ogun State University': {
    state: 'Ogun',
    hostCity: 'Ago-Iwoye',
    lgas: ['Ijebu North', 'Ijebu Ode', 'Ifo', 'Remo North', 'Sagamu'],
    institutions: ['Olabisi Onabanjo University Teaching Hospital', 'State Hospital Ijebu Ode'],
  },
  'Nnamdi Azikiwe University': {
    state: 'Anambra',
    hostCity: 'Awka',
    lgas: ['Awka South', 'Awka North', 'Njikoka', 'Dunukofia', 'Anambra East'],
    institutions: ['NAUTH Nnewi', 'Chukwuemeka Odumegwu Ojukwu University Teaching Hospital'],
  },
  'Bayero University Kano': {
    state: 'Kano',
    hostCity: 'Kano',
    lgas: ['Gwale', 'Tarauni', 'Nasarawa', 'Ungogo', 'Kano Municipal'],
    institutions: ['Aminu Kano Teaching Hospital', 'Murtala Muhammad Specialist Hospital'],
  },
  'Ekiti State University': {
    state: 'Ekiti',
    hostCity: 'Ado-Ekiti',
    lgas: ['Ado', 'Ikere', 'Ijero', 'Ekiti West', 'Ido-Osi'],
    institutions: ['Ekiti State University Teaching Hospital', 'State Specialist Hospital Ado-Ekiti'],
  },
  'Kaduna State University': {
    state: 'Kaduna',
    hostCity: 'Kaduna',
    lgas: ['Kaduna North', 'Kaduna South', 'Chikun', 'Igabi', 'Kajuru'],
    institutions: ['Barau Dikko Teaching Hospital', '44 Nigerian Army Reference Hospital'],
  },
  'University of Ibadan': {
    state: 'Oyo',
    hostCity: 'Ibadan',
    lgas: ['Ibadan North', 'Ibadan North-West', 'Ibadan South-West', 'Akinyele', 'Lagelu'],
    institutions: ['University College Hospital', 'Adeoyo Maternity Teaching Hospital'],
  },
  'American University of Nigeria': {
    state: 'Adamawa',
    hostCity: 'Yola',
    lgas: ['Yola North', 'Yola South', 'Girei', 'Fufore', 'Demsa'],
    institutions: ['Federal Medical Centre Yola', 'Specialist Hospital Yola'],
  },
  'Obafemi Awolowo University': {
    state: 'Osun',
    hostCity: 'Ile-Ife',
    lgas: ['Ife Central', 'Ife East', 'Ife North', 'Ife South', 'Atakunmosa West'],
    institutions: ['Obafemi Awolowo University Teaching Hospitals Complex', 'State Hospital Ilesa'],
  },
  'University of Lagos': {
    state: 'Lagos',
    hostCity: 'Akoka',
    lgas: ['Lagos Mainland', 'Kosofe', 'Shomolu', 'Ikeja', 'Eti-Osa'],
    institutions: ['Lagos University Teaching Hospital', 'Federal Medical Centre Ebute Metta'],
  },
  'Kogi State University': {
    state: 'Kogi',
    hostCity: 'Anyigba',
    lgas: ['Dekina', 'Ofu', 'Ankpa', 'Omala', 'Bassa'],
    institutions: ['Kogi State University Teaching Hospital', 'General Hospital Anyigba'],
  },
  'Not provided': {
    state: 'Federal Capital Territory',
    hostCity: 'Abuja',
    lgas: ['Municipal Area Council', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali'],
    institutions: ['National Hospital Abuja', 'University of Abuja Teaching Hospital'],
  },

  // --- Major federal / state universities ---
  'Ahmadu Bello University': {
    state: 'Kaduna',
    hostCity: 'Zaria',
    lgas: ['Zaria', 'Sabon Gari', 'Giwa', 'Soba', 'Igabi'],
    institutions: ['ABU Teaching Hospital', 'National Ear Care Centre Kaduna'],
  },
  'University of Nigeria, Nsukka': {
    state: 'Enugu',
    hostCity: 'Nsukka',
    lgas: ['Nsukka', 'Igbo-Etiti', 'Uzo-Uwani', 'Igbo-Eze North', 'Igbo-Eze South'],
    institutions: ['UNTH Ituku-Ozalla', 'Medical Centre Nsukka'],
  },
  'University of Benin': {
    state: 'Edo',
    hostCity: 'Benin City',
    lgas: ['Oredo', 'Egor', 'Ikpoba-Okha', 'Ovia North-East', 'Uhunmwonde'],
    institutions: ['University of Benin Teaching Hospital', 'Central Hospital Benin'],
  },
  'University of Abuja': {
    state: 'Federal Capital Territory',
    hostCity: 'Gwagwalada',
    lgas: ['Gwagwalada', 'Kwali', 'Abaji', 'Kuje', 'Municipal Area Council'],
    institutions: ['University of Abuja Teaching Hospital', 'National Hospital Abuja'],
  },
  'University of Port Harcourt': {
    state: 'Rivers',
    hostCity: 'Port Harcourt',
    lgas: ['Obio-Akpor', 'Port Harcourt', 'Ikwerre', 'Eleme', 'Oyigbo'],
    institutions: ['UPTH', 'Rivers State University Teaching Hospital'],
  },
  'University of Calabar': {
    state: 'Cross River',
    hostCity: 'Calabar',
    lgas: ['Calabar Municipal', 'Calabar South', 'Akpabuyo', 'Odukpani', 'Bakassi'],
    institutions: ['University of Calabar Teaching Hospital', 'General Hospital Calabar'],
  },
  'University of Jos': {
    state: 'Plateau',
    hostCity: 'Jos',
    lgas: ['Jos North', 'Jos South', 'Jos East', 'Bassa', 'Riyom'],
    institutions: ['Jos University Teaching Hospital', 'Plateau State Specialist Hospital'],
  },
  'University of Maiduguri': {
    state: 'Borno',
    hostCity: 'Maiduguri',
    lgas: ['Maiduguri', 'Jere', 'Konduga', 'Mafa', 'Kaga'],
    institutions: ['University of Maiduguri Teaching Hospital', 'State Specialist Hospital Maiduguri'],
  },
  'University of Uyo': {
    state: 'Akwa Ibom',
    hostCity: 'Uyo',
    lgas: ['Uyo', 'Ibesikpo Asutan', 'Nsit Ibom', 'Etinan', 'Ibiono Ibom'],
    institutions: ['University of Uyo Teaching Hospital', 'St Luke Hospital Anua'],
  },
  'Federal University of Technology Akure': {
    state: 'Ondo',
    hostCity: 'Akure',
    lgas: ['Akure South', 'Akure North', 'Ifedore', 'Idanre', 'Ondo West'],
    institutions: ['Federal Medical Centre Owo', 'State Specialist Hospital Akure'],
  },
  'Federal University of Technology Minna': {
    state: 'Niger',
    hostCity: 'Minna',
    lgas: ['Chanchaga', 'Bosso', 'Paikoro', 'Shiroro', 'Gurara'],
    institutions: ['General Hospital Minna', 'Ibrahim Badamasi Babangida Specialist Hospital'],
  },
  'Abubakar Tafawa Balewa University': {
    state: 'Bauchi',
    hostCity: 'Bauchi',
    lgas: ['Bauchi', 'Alkaleri', 'Toro', 'Dass', 'Ganjuwa'],
    institutions: ['Abubakar Tafawa Balewa University Teaching Hospital', 'Specialist Hospital Bauchi'],
  },
  'Lagos State University': {
    state: 'Lagos',
    hostCity: 'Ojo',
    lgas: ['Ojo', 'Amuwo-Odofin', 'Badagry', 'Alimosho', 'Ikeja'],
    institutions: ['LASUTH Ikeja', 'Federal Medical Centre Ebute Metta'],
  },
  'Rivers State University': {
    state: 'Rivers',
    hostCity: 'Port Harcourt',
    lgas: ['Port Harcourt', 'Obio-Akpor', 'Eleme', 'Ikwerre', 'Oyigbo'],
    institutions: ['Rivers State University Teaching Hospital', 'Braithwaite Memorial Specialist Hospital'],
  },
  'Delta State University': {
    state: 'Delta',
    hostCity: 'Abraka',
    lgas: ['Ethiope East', 'Ethiope West', 'Ughelli North', 'Uvwie', 'Sapele'],
    institutions: ['DELSUTH Oghara', 'Central Hospital Warri'],
  },
  'Nasarawa State University': {
    state: 'Nasarawa',
    hostCity: 'Keffi',
    lgas: ['Keffi', 'Karu', 'Kokona', 'Nasarawa', 'Toto'],
    institutions: ['Dalhatu Araf Specialist Hospital', 'Federal Medical Centre Keffi'],
  },
  'Benue State University': {
    state: 'Benue',
    hostCity: 'Makurdi',
    lgas: ['Makurdi', 'Gwer East', 'Gwer West', 'Gboko', 'Tarka'],
    institutions: ['Benue State University Teaching Hospital', 'Federal Medical Centre Makurdi'],
  },
  'Imo State University': {
    state: 'Imo',
    hostCity: 'Owerri',
    lgas: ['Owerri Municipal', 'Owerri North', 'Owerri West', 'Mbaitoli', 'Ngor Okpala'],
    institutions: ['Imo State University Teaching Hospital', 'Federal Medical Centre Owerri'],
  },
  'Enugu State University of Science and Technology': {
    state: 'Enugu',
    hostCity: 'Enugu',
    lgas: ['Enugu North', 'Enugu South', 'Enugu East', 'Nkanu West', 'Udi'],
    institutions: ['ESUT Teaching Hospital Parklane', 'National Orthopaedic Hospital Enugu'],
  },
  'Abia State University': {
    state: 'Abia',
    hostCity: 'Uturu',
    lgas: ['Isuikwuato', 'Umunneochi', 'Bende', 'Ohafia', 'Arochukwu'],
    institutions: ['Abia State University Teaching Hospital', 'Federal Medical Centre Umuahia'],
  },
  'National Open University of Nigeria': {
    state: 'Federal Capital Territory',
    hostCity: 'Abuja',
    national: true,
    lgas: ['Municipal Area Council', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali'],
    institutions: ['NOUN Study Centre Abuja', 'National Hospital Abuja'],
  },
  'Covenant University': {
    state: 'Ogun',
    hostCity: 'Ota',
    lgas: ['Ado-Odo/Ota', 'Ifo', 'Ewekoro', 'Abeokuta South', 'Obafemi-Owode'],
    institutions: ['Covenant University Medical Centre', 'General Hospital Ota'],
  },
  'Afe Babalola University': {
    state: 'Ekiti',
    hostCity: 'Ado-Ekiti',
    lgas: ['Ado', 'Ikere', 'Irepodun/Ifelodun', 'Ekiti West', 'Gbonyin'],
    institutions: ['Afe Babalola University Multisystem Hospital', 'State Specialist Hospital Ado-Ekiti'],
  },
  'Landmark University': {
    state: 'Kwara',
    hostCity: 'Omu-Aran',
    lgas: ['Irepodun', 'Ifelodun', 'Isin', 'Oyun', 'Offa'],
    institutions: ['Landmark University Medical Centre', 'General Hospital Omu-Aran'],
  },
  'Babcock University': {
    state: 'Ogun',
    hostCity: 'Ilishan-Remo',
    lgas: ['Ikenne', 'Sagamu', 'Remo North', 'Odogbolu', 'Ijebu Ode'],
    institutions: ['Babcock University Teaching Hospital', 'General Hospital Sagamu'],
  },
  'Federal University of Technology, Owerri': {
    state: 'Imo',
    hostCity: 'Owerri',
    lgas: ['Owerri West', 'Owerri North', 'Owerri Municipal', 'Mbaitoli', 'Ngor Okpala'],
    institutions: ['Federal Medical Centre Owerri', 'Imo Specialist Hospital'],
  },
  'Usmanu Danfodiyo University': {
    state: 'Sokoto',
    hostCity: 'Sokoto',
    lgas: ['Wamakko', 'Sokoto North', 'Sokoto South', 'Kware', 'Bodinga'],
    institutions: ['Usmanu Danfodiyo University Teaching Hospital', 'Specialist Hospital Sokoto'],
  },
  'Ladoke Akintola University of Technology': {
    state: 'Oyo',
    hostCity: 'Ogbomoso',
    lgas: ['Ogbomoso North', 'Ogbomoso South', 'Surulere', 'Oriire', 'Oyo East'],
    institutions: ['LAUTECH Teaching Hospital', 'Bowen University Teaching Hospital'],
  },
  'Federal University of Agriculture, Abeokuta': {
    state: 'Ogun',
    hostCity: 'Abeokuta',
    lgas: ['Abeokuta North', 'Abeokuta South', 'Odeda', 'Obafemi-Owode', 'Ewekoro'],
    institutions: ['FUNAAB Health Centre', 'Federal Medical Centre Abeokuta'],
  },
  'Niger Delta University': {
    state: 'Bayelsa',
    hostCity: 'Amassoma',
    lgas: ['Southern Ijaw', 'Yenagoa', 'Kolokuma/Opokuma', 'Sagbama', 'Ekeremor'],
    institutions: ['Niger Delta University Teaching Hospital', 'Federal Medical Centre Yenagoa'],
  },
  'Plateau State University': {
    state: 'Plateau',
    hostCity: 'Bokkos',
    lgas: ['Bokkos', 'Mangu', 'Barkin Ladi', 'Pankshin', 'Riyom'],
    institutions: ['Plateau State Specialist Hospital', 'Jos University Teaching Hospital'],
  },
  'Gombe State University': {
    state: 'Gombe',
    hostCity: 'Gombe',
    lgas: ['Gombe', 'Akko', 'Yamaltu/Deba', 'Kwami', 'Funakaye'],
    institutions: ['Federal Teaching Hospital Gombe', 'State Specialist Hospital Gombe'],
  },
};

const matchDomain = (department) => {
  const text = String(department || '');
  const rule = DOMAIN_RULES.find((item) => item.test.test(text));
  return rule?.id || 'general';
};

const cleanPrefix = (raw) => {
  let text = String(raw || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n/g, '\n')
    .trim();

  text = text.replace(/^find\s+your\s+approved\s+project\s+topic\s*:\s*/i, '');
  // "Knowledge+ and+ Perception+ ..." style paste artefacts
  if ((text.match(/\+/g) || []).length >= 3) {
    text = text.replace(/\+/g, ' ');
  }
  text = text.replace(/^\d+[\).\s-]+/, '');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
};

const sentenceCase = (text) => {
  const value = String(text || '').trim();
  if (!value) return value;
  const letters = value.replace(/[^a-zA-Z]/g, '');
  const upperRatio = letters ? (letters.match(/[A-Z]/g) || []).length / letters.length : 0;
  if (upperRatio < 0.65) return value;
  const lower = value.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const stripLocations = (raw) => {
  let text = String(raw || '');

  const replacements = [
    [/\bUniversity of Ilorin Teaching Hospital\b(?:\s*\(UITH\))?/gi, '[Institution]'],
    [/\bUITH\b/g, '[Institution]'],
    [/\bUnilorin\b/gi, '[University]'],
    [/\bUniversity of Ilorin\b/gi, '[University]'],
    [/\buniversity of ilorin\b/gi, '[University]'],
    [/\buniversities in Ilorin metropolis\b/gi, 'universities in [Host City]'],
    [/\buniversities in Kwara State\b/gi, 'universities in [State]'],
    [/\bIlorin South(?:\s+Local)?(?:\s+Government)?(?:\s+Area)?\b/gi, '[LGA]'],
    [/\bIlorin West(?:\s+Local)?(?:\s+Government)?(?:\s+Area)?\b/gi, '[LGA]'],
    [/\bIlorin East(?:\s+Local)?(?:\s+Government)?(?:\s+Area)?\b/gi, '[LGA]'],
    [/\bIlorin(?:\s+metropolis)?\b/gi, '[Host City]'],
    [/\bKwara[\s-]?State\b/gi, '[State]'],
    [/\bKwara\b/gi, '[State]'],
    [/\bMalete\b/gi, '[Host City]'],
    [/\bPrince Abubakar Audu University(?:\s+Anyigba)?(?:\s+Kogi State)?/gi, '[University]'],
    [/\bAnyigba(?:\s+Kogi State)?/gi, '[Host City]'],
    [/\bKogi State\b/gi, '[State]'],
    [/\bOsun State\b/gi, '[State]'],
    [/\bOyo State\b/gi, '[State]'],
    [/\bEkiti state\b/gi, '[State]'],
    [/\bLagos state\b/gi, '[State]'],
    [/\bSouth-West Nigeria\b/gi, '{place}'],
  ];

  for (const [pattern, replacement] of replacements) {
    text = text.replace(pattern, replacement);
  }

  text = text.replace(/\s+/g, ' ').trim();
  // Collapse " [LGA], local government, [State] " style leftovers
  text = text.replace(/\[LGA\]\s*,?\s*local\s+government(?:\s+area)?\s*,?\s*\[State\]/gi, '[LGA]');
  text = text.replace(/,\s*local\s+government(?:\s+area)?\b/gi, '');
  text = text.replace(/\s+,/g, ',').replace(/,\s*,/g, ',');
  text = text.replace(/\.\s*\./g, '.');
  // Drop leftover research-instruction blobs pasted into titles
  text = text.replace(/\bFind the\b.*$/i, '').trim();
  return sentenceCase(text);
};

const toTemplate = (cleaned) => {
  let template = cleaned;
  template = template.replace(/\[LGA\]/g, '{place}');
  template = template.replace(/\[Host City\]/g, '{place}');
  template = template.replace(/\[State\]/g, '{place}');
  template = template.replace(/\[University\]/g, '{place}');
  template = template.replace(/\[Institution\]/g, '{place}');

  // Prefer one place slot at the end when multiple collapsed
  const placeHits = (template.match(/\{place\}/g) || []).length;
  if (placeHits > 1) {
    template = template.replace(/\{place\}/g, '___PLACE___');
    const last = template.lastIndexOf('___PLACE___');
    template = `${template.slice(0, last).replace(/___PLACE___/g, 'the study area')}${template.slice(last)}`
      .replace('___PLACE___', '{place}');
  }

  if (!template.includes('{place}') && /\bin\b/i.test(template)) {
    // leave national / non-local titles as-is for keyword mining only
  }

  return template.replace(/\s+/g, ' ').trim();
};

const extractKeywords = (text) => {
  const words = String(text || '')
    .toLowerCase()
    .replace(/\{place\}|\[lga\]|\[state\]|\[university\]|\[host city\]|\[institution\]/gi, ' ')
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !STOP_KEYWORDS.has(word) && !/^\d+$/.test(word));

  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word]) => word);
};

const loadExistingBankText = () => {
  const files = [
    'domains.js',
    'generateLocalTopics.js',
    'locations.js',
    'campuses.js',
    'institutions.js',
  ];
  return files
    .map((name) => {
      const file = path.join(TOPIC_BANK, name);
      return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    })
    .join('\n')
    .toLowerCase();
};

const uniquePush = (list, value, limit = 40) => {
  const key = String(value || '').toLowerCase();
  if (!key || key.length < 12) return;
  if (list.some((item) => item.toLowerCase() === key)) return;
  if (list.length >= limit) return;
  list.push(value);
};

const jsString = (value) => JSON.stringify(value);

const writeUniversityLocationsFile = () => {
  const lines = [
    '/**',
    ' * Authentic campus locations for local topic injection.',
    ' * Generated / refreshed by backend/scripts/enrichTopicBank.js',
    ' * Each entry: State, host city, 4–5 nearby LGAs, and nearby institutions.',
    ' */',
    '',
    'export const UNIVERSITY_LOCATIONS = {',
  ];

  for (const [name, loc] of Object.entries(UNIVERSITY_LOCATIONS)) {
    lines.push(`  ${jsString(name)}: {`);
    lines.push(`    state: ${jsString(loc.state)},`);
    lines.push(`    hostCity: ${jsString(loc.hostCity)},`);
    if (loc.national) lines.push('    national: true,');
    lines.push(`    lgas: ${jsString(loc.lgas)},`);
    lines.push(`    institutions: ${jsString(loc.institutions || [])},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('export const universityLocationFor = (name) => UNIVERSITY_LOCATIONS[name] || null;');
  lines.push('');

  fs.writeFileSync(OUT_LOCATIONS, `${lines.join('\n')}\n`, 'utf8');
};

const writeEnrichmentFile = (byDomain) => {
  const lines = [
    '/**',
    ' * Title templates and keywords mined from existing Project documents.',
    ' * Generated by backend/scripts/enrichTopicBank.js — merge into local bank.',
    ' * Placeholders: {place} is filled from UNIVERSITY_LOCATIONS for the selected university.',
    ' */',
    '',
    'export const PROJECT_ENRICHMENT = {',
  ];

  for (const [domain, payload] of Object.entries(byDomain).sort(([a], [b]) => a.localeCompare(b))) {
    if (!payload.templates.length && !payload.keywords.length) continue;
    lines.push(`  ${jsString(domain)}: {`);
    lines.push('    templates: [');
    for (const template of payload.templates) {
      lines.push(`      ${jsString(template)},`);
    }
    lines.push('    ],');
    lines.push(`    keywords: ${jsString(payload.keywords)},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('export const enrichmentFor = (domainId) => PROJECT_ENRICHMENT[domainId] || { templates: [], keywords: [] };');
  lines.push('');

  fs.writeFileSync(OUT_ENRICHMENT, `${lines.join('\n')}\n`, 'utf8');
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Reading projects…');

  const projects = await Project.find({}).select('title topic department domain keywords').lean();
  const uniUsers = await User.aggregate([
    { $group: { _id: '$university', c: { $sum: 1 } } },
    { $sort: { c: -1 } },
  ]);

  const bankText = loadExistingBankText();
  const byDomain = {};
  const cleanedSamples = [];
  let prefixCleaned = 0;
  let locationStripped = 0;

  for (const project of projects) {
    const source = cleanPrefix(project.title || project.topic || '');
    if (!source) continue;
    if (/find your approved|knowledge\+/i.test(project.title || '') || /\+/.test(project.title || '')) {
      prefixCleaned += 1;
    }

    const stripped = stripLocations(source);
    if (stripped !== source) locationStripped += 1;

    const template = toTemplate(stripped);
    const domain = matchDomain(project.department || project.domain || '');
    if (!byDomain[domain]) {
      byDomain[domain] = { templates: [], keywords: [], departments: new Set() };
    }
    byDomain[domain].departments.add(project.department || 'Unknown');

    const titleMissing = !bankText.includes(stripped.toLowerCase().slice(0, 48));
    const normalised = template.charAt(0).toUpperCase() + template.slice(1);
    if (titleMissing && isUsefulTemplate(normalised)) {
      uniquePush(byDomain[domain].templates, normalised);
    }

    for (const word of extractKeywords(stripped).slice(0, 8)) {
      if (!bankText.includes(word) && !byDomain[domain].keywords.includes(word)) {
        byDomain[domain].keywords.push(word);
      }
    }

    if (cleanedSamples.length < 25) {
      cleanedSamples.push({
        department: project.department,
        domain,
        before: String(project.title || '').slice(0, 160),
        after: stripped.slice(0, 160),
        template: template.slice(0, 160),
      });
    }
  }

  for (const payload of Object.values(byDomain)) {
    payload.keywords = payload.keywords.slice(0, 12);
    payload.departments = [...payload.departments].sort();
  }

  const enrichmentExport = {};
  for (const [domain, payload] of Object.entries(byDomain)) {
    enrichmentExport[domain] = {
      templates: payload.templates,
      keywords: payload.keywords,
      departments: payload.departments,
    };
  }

  writeUniversityLocationsFile();
  writeEnrichmentFile(enrichmentExport);

  const report = {
    projectCount: projects.length,
    userUniversities: uniUsers,
    prefixCleaned,
    locationStripped,
    domainsEnriched: Object.keys(enrichmentExport).filter(
      (id) => enrichmentExport[id].templates.length || enrichmentExport[id].keywords.length
    ),
    universityLocationCount: Object.keys(UNIVERSITY_LOCATIONS).length,
    samples: cleanedSamples,
    outputs: {
      universityLocations: OUT_LOCATIONS,
      projectEnrichment: OUT_ENRICHMENT,
    },
  };

  fs.writeFileSync(OUT_REPORT, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(`Projects scanned: ${projects.length}`);
  console.log(`Prefix clean-ups: ${prefixCleaned}`);
  console.log(`Location strips: ${locationStripped}`);
  console.log(`UNIVERSITY_LOCATIONS entries: ${Object.keys(UNIVERSITY_LOCATIONS).length}`);
  console.log(`Domains with new material: ${report.domainsEnriched.join(', ') || '(none)'}`);
  console.log(`Wrote ${OUT_LOCATIONS}`);
  console.log(`Wrote ${OUT_ENRICHMENT}`);
  console.log(`Wrote ${OUT_REPORT}`);

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  try {
    await mongoose.disconnect();
  } catch (_) {
    // exiting
  }
  process.exit(1);
});
