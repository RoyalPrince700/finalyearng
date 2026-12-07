import { DOMAIN_RULES, DOMAINS } from './domains.js';
import { areaPhrase, STATES, stateLabel } from './locations.js';
import { enrichmentFor } from './projectEnrichment.js';
import { stateLocationFor } from './stateLocations.js';
import { universityLocationFor } from './universityLocations.js';

const STOP = new Set([
  'with', 'from', 'that', 'this', 'into', 'about', 'using', 'study', 'project',
  'among', 'their', 'there', 'which', 'where', 'when', 'what', 'have', 'been',
  'your', 'topic', 'final', 'year', 'students', 'student', 'nigeria', 'nigerian',
  'based', 'effect', 'impact', 'analysis', 'assessment', 'design', 'implementation',
]);

export const hashString = (value) => {
  let hash = 2166136261;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const mulberry32 = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
};

export const focusTokens = (focus) =>
  String(focus || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !STOP.has(word));

const personalise = (domain, department) => {
  if (domain.id !== 'education') return domain;
  if (/^educational\s+/i.test(department)) return domain;
  const subject = department.replace(/\s+education$/i, '').trim();
  if (!subject || /^(science|arts|adult|primary|special|vocational|technical)$/i.test(subject)) {
    return domain;
  }
  const subjectProblem = `the teaching of ${subject}`;
  return {
    ...domain,
    problems: [subjectProblem, subjectProblem, subjectProblem, ...domain.problems],
    keywords: [subject.toLowerCase(), ...domain.keywords],
  };
};

export const matchDomain = (department, faculty = '') => {
  const text = `${department || ''} ${faculty || ''}`.toLowerCase();
  const rule = DOMAIN_RULES.find((item) => item.test.test(text));
  const id = rule?.id || 'general';
  const base = DOMAINS[id] || DOMAINS.general;
  const extra = enrichmentFor(id);
  const merged = {
    ...base,
    id,
    patterns: [...(base.patterns || []), ...(extra.templates || [])],
    keywords: [...(base.keywords || []), ...(extra.keywords || [])],
  };
  return personalise(merged, department || 'the department');
};

const slotText = (domain) =>
  [domain.problems, domain.factors, domain.outcomes, domain.populations, domain.settings, domain.systems]
    .flat()
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

export const focusNeedsGemini = (focus, department, faculty = '') => {
  const tokens = focusTokens(focus);
  if (tokens.length < 2) return false;
  const haystack = slotText(matchDomain(department, faculty));
  const hits = tokens.filter((token) => haystack.includes(token)).length;
  return hits / tokens.length < 0.34;
};

const pickIndex = (items, rng, tokens) => {
  const weights = items.map((item) => {
    const text = String(item).toLowerCase();
    const hits = tokens.filter((token) => text.includes(token)).length;
    return 1 + hits * 4;
  });
  let roll = rng() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let index = 0; index < items.length; index += 1) {
    roll -= weights[index];
    if (roll <= 0) return index;
  }
  return items.length - 1;
};

const nounPhrase = (phrase) => (/^(the|a|an)\b/i.test(phrase) ? phrase : `the ${phrase}`);

const preferredAreas = (campus) => {
  // campus.lgas is already curated to 4–5 authentic LGAs when UNIVERSITY_LOCATIONS hits
  if (campus.lgas?.length && campus.lgas.length <= 6) return [...campus.lgas];
  const key = String(campus.town || '')
    .toLowerCase()
    .split(/[\s,/-]/)
    .find((part) => part.length >= 4);
  if (!key) return campus.lgas?.slice(0, 5) || [];
  const near = campus.lgas.filter((area) => area.toLowerCase().includes(key));
  return near.length ? near : campus.lgas.slice(0, 5);
};

const resolveCampus = (university, campus) => {
  if (campus?.lgas?.length) return campus;

  const curated = universityLocationFor(university);
  if (curated) {
    return {
      name: university,
      state: curated.state,
      town: curated.hostCity,
      national: Boolean(curated.national),
      lgas: curated.lgas,
      institutions: curated.institutions || [],
      markets: [],
      livelihoods: [],
      stateLabel: stateLabel(curated.state),
    };
  }

  // Fallback: institution known only by state (or campus missing curated LGAs)
  const state = campus?.state;
  if (!state || !STATES[state]) return campus || null;
  const fallback = stateLocationFor(state);
  if (!fallback?.lgas?.length) return campus || null;

  return {
    name: campus?.name || university,
    state,
    town: campus?.town || state,
    national: Boolean(campus?.national),
    lgas: fallback.lgas,
    institutions: fallback.institutions || [],
    markets: campus?.markets || [],
    livelihoods: campus?.livelihoods || [],
    stateLabel: stateLabel(state),
  };
};

const localPlaces = (campus, style) => {
  if (!campus) return ['Nigeria'];
  if (campus.national) {
    return [
      'the Federal Capital Territory',
      'Abuja',
      'National Open University study centres in Lagos State',
      'National Open University study centres in Kano State',
      'National Open University study centres in Enugu State',
    ];
  }
  const state = campus.stateLabel;
  const localAreas = preferredAreas(campus);
  const pool = [];
  localAreas.forEach((area) => {
    const phrase = areaPhrase(campus.state, area);
    // Weight authentic campus LGAs heavily so placeholders resolve locally
    for (let count = 0; count < 3; count += 1) pool.push(phrase);
  });
  pool.push(`${campus.town}, ${state}`);
  pool.push(state);
  if (style === 'farm') {
    (campus.livelihoods || []).forEach((job, index) => {
      const area = localAreas[index % localAreas.length];
      pool.push(`${job} communities of ${areaPhrase(campus.state, area)}`);
    });
  }
  if (style === 'market') {
    (campus.markets || []).forEach((market) => pool.push(`${market}, ${campus.town}`));
  }
  if (style === 'clinic') {
    localAreas.slice(0, 4).forEach((area) => {
      pool.push(`primary health centres across ${areaPhrase(campus.state, area)}`);
    });
    (campus.institutions || []).slice(0, 2).forEach((place) => pool.push(place));
  }
  if (style === 'school') {
    localAreas.slice(0, 4).forEach((area) => {
      pool.push(`public secondary schools across ${areaPhrase(campus.state, area)}`);
    });
    pool.push(campus.name);
    pool.push(`universities in ${state}`);
  }
  if (style === 'jurisdiction') pool.push(state);
  if (style === 'area') {
    pool.push(`the ${campus.name} campus in ${campus.town}`);
    (campus.institutions || []).slice(0, 1).forEach((place) => pool.push(place));
  }
  return pool;
};

/** Swap leftover [LGA]/[State]/[University] tokens using the selected campus. */
const injectCampusPlaceholders = (title, campus, place) => {
  if (!campus) {
    return title
      .replace(/\[LGA\]/gi, 'selected Local Government Area')
      .replace(/\[Host City\]/gi, 'the host city')
      .replace(/\[State\]/gi, 'Nigeria')
      .replace(/\[University\]/gi, 'the selected university')
      .replace(/\[Institution\]/gi, 'the teaching hospital');
  }
  const lga = campus.lgas?.[0] || campus.town;
  const institution = campus.institutions?.[0] || campus.name;
  return title
    .replace(/\[LGA\]/gi, lga)
    .replace(/\[Host City\]/gi, campus.town)
    .replace(/\[State\]/gi, campus.stateLabel)
    .replace(/\[University\]/gi, campus.name)
    .replace(/\[Institution\]/gi, institution)
    .replace(/\{place\}/gi, place);
};

const hasRepeat = (title) => {
  const words = title.toLowerCase().match(/[a-z]{6,}/g) || [];
  const seen = new Set();
  for (const word of words) {
    if (seen.has(word)) return true;
    seen.add(word);
  }
  return false;
};

const fill = (pattern, slots) => pattern.replace(/\{(\w+)\}/g, (_, key) => slots[key] || '');

const TITLE_MINOR = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'for', 'to', 'from', 'with',
  'among', 'by', 'at', 'as', 'into', 'over', 'under', 'between', 'within', 'across',
]);

const TITLE_COMMON = new Set([
  'agricultural', 'agriculture', 'conservation', 'crop', 'crops', 'farmer', 'farmers',
  'genetically', 'knowledge', 'management', 'modified', 'participatory', 'perception',
  'practices', 'production', 'productivity', 'promoting', 'smallholder', 'smallholders',
]);

const titleCore = (word) => String(word || '').replace(/[^A-Za-z0-9'’-]/g, '');

/**
 * Sentence case when the title already reads as a sentence.
 * Title case when every content word is already capitalised.
 * Ordinary mid-title capitals such as "smallholder Farmers" become "smallholder farmers".
 */
export const toAcademicTitle = (value) => {
  const words = String(value || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return '';
  const sentenceStyle = words.some((word) => {
    const core = titleCore(word);
    return core.length > 2 && !TITLE_MINOR.has(core.toLowerCase()) && /^[a-z]/.test(word);
  });
  return words.map((word, index) => {
    const core = titleCore(word);
    const lower = core.toLowerCase();
    if (/^(?:[A-Z]{2,}|IoT)$/.test(core) || /[A-Z]{2,}/.test(word)) return word;
    if (index === 0) return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
    if (TITLE_MINOR.has(lower)) return word.toLowerCase();
    if (sentenceStyle && TITLE_COMMON.has(lower)) return word.toLowerCase();
    if (sentenceStyle && /^(?:on|off|in)-/i.test(word)) return word.toLowerCase();
    if (!sentenceStyle) return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
    return word;
  }).join(' ');
};

const keywordList = (domain, place, campus, locationSpecific) => {
  const words = [...(domain.keywords || [])].slice(0, 3);
  if (locationSpecific && campus && !campus.national) {
    words.push(campus.state);
    const area = campus.lgas.find((name) => place.includes(name));
    if (area) words.push(area);
  }
  return words;
};

export const generateLocalTopics = ({
  university,
  faculty,
  department,
  focus = '',
  batch = 0,
  count = 8,
  campus = null,
}) => {
  const resolvedCampus = resolveCampus(university, campus);
  const domain = matchDomain(department, faculty);
  domain.problems = [...new Set(domain.problems || [])];
  domain.patterns = [...new Set(domain.patterns || [])];
  if (domain.systems) domain.systems = [...new Set(domain.systems)];
  const tokens = focusTokens(focus);
  const seed = hashString([university, faculty, department, focus, batch].join('|').toLowerCase());
  const rng = mulberry32(seed);
  const places = localPlaces(resolvedCampus, domain.localStyle);
  const nationalPlaces = domain.settings?.length ? domain.settings : ['Nigeria'];
  const localCount = !resolvedCampus || resolvedCampus.national
    ? (resolvedCampus?.national && batch % 4 === 0 ? 1 : 0)
    : Math.min(count, Math.max(2, Math.round(count * 0.25)));

  const order = Array.from({ length: count }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  const localIndexes = new Set(order.slice(0, localCount));
  const paired = domain.systems && domain.systems.length === domain.problems?.length;
  const topics = [];
  const seen = new Set();
  const usedPatterns = new Set();
  const usedProblems = new Set();
  const usedSystems = new Set();
  const usedOutcomes = new Set();
  const phrase = (value) => (domain.kind === 'survey' ? nounPhrase(value) : value);

  let guard = 0;
  while (topics.length < count && guard < count * 24) {
    guard += 1;
    const relaxed = guard > count * 8;
    const locationSpecific = localIndexes.has(topics.length);
    const pattern = domain.patterns[pickIndex(domain.patterns, rng, tokens)];
    if (!relaxed && usedPatterns.has(pattern) && usedPatterns.size < domain.patterns.length) continue;
    let system = '';
    let problem = '';
    let setting = '';
    if (paired) {
      const index = pickIndex(domain.systems, rng, tokens);
      system = domain.systems[index];
      problem = domain.problems[index];
      if (domain.settings?.length === domain.systems.length) setting = domain.settings[index];
    } else {
      problem = !tokens.length && domain.id === 'education' && topics.length === 0
        ? domain.problems[0]
        : domain.problems[pickIndex(domain.problems, rng, tokens)];
      system = domain.systems ? domain.systems[pickIndex(domain.systems, rng, tokens)] : '';
    }
    if (!relaxed && problem && usedProblems.has(problem) && usedProblems.size < domain.problems.length) continue;
    if (!relaxed && system && usedSystems.has(system) && usedSystems.size < (domain.systems?.length || 0)) continue;
    const outcome = domain.outcomes[pickIndex(domain.outcomes, rng, tokens)];
    if (!relaxed && usedOutcomes.has(outcome) && usedOutcomes.size < domain.outcomes.length) continue;
    const place = locationSpecific
      ? places[pickIndex(places, rng, tokens)]
      : setting || nationalPlaces[pickIndex(nationalPlaces, rng, tokens)];
    const filled = fill(pattern, {
      method: domain.methods[pickIndex(domain.methods, rng, tokens)],
      problem: phrase(problem),
      factor: phrase(domain.factors[pickIndex(domain.factors, rng, tokens)]),
      outcome: phrase(outcome),
      population: domain.populations[pickIndex(domain.populations, rng, tokens)],
      system,
      place,
    });
    const title = injectCampusPlaceholders(filled, resolvedCampus, place)
      .replace(/\s+/g, ' ')
      .trim();

    const key = title.toLowerCase();
    if (!title || title.includes('{') || title.includes('[') || seen.has(key) || (!relaxed && hasRepeat(title))) continue;
    seen.add(key);
    usedPatterns.add(pattern);
    if (problem) usedProblems.add(problem);
    if (system) usedSystems.add(system);
    usedOutcomes.add(outcome);
    const area = resolvedCampus?.lgas?.find((name) => place.includes(name));
    topics.push({
      id: `${seed}-${topics.length}`,
      title: toAcademicTitle(title),
      summary: locationSpecific
        ? `Written for ${department}. The setting is ${place}, near ${university}, so the work can stay local.`
        : `Written for ${department} at ${university}. The setting is not tied to one local government.`,
      keywords: keywordList(domain, place, resolvedCampus, locationSpecific),
      department,
      faculty,
      university,
      domain: domain.id,
      place,
      area: area || '',
      locationSpecific,
      source: 'local',
    });
  }

  return topics;
};
