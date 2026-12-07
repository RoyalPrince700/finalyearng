/**
 * Keep generated chapters in ordinary academic prose:
 * no instruction labels, citations lined up with that chapter's references,
 * and project titles in consistent case.
 */

const MINOR = new Set([
  'a', 'an', 'the', 'and', 'or', 'nor', 'but', 'of', 'in', 'on', 'for', 'to',
  'from', 'with', 'among', 'by', 'at', 'as', 'into', 'over', 'under', 'between',
  'within', 'across', 'per', 'via', 'versus', 'vs'
]);

const COMMON = new Set([
  'adaptation', 'acquisition', 'agricultural', 'agriculture', 'alternatives',
  'analysis', 'appraisal', 'assessment', 'attitude', 'attitudes', 'climate',
  'conservation', 'crop', 'crops', 'digital', 'effect', 'effects', 'evaluation',
  'evaluating', 'farmer', 'farmers', 'farming', 'genetically', 'grazing',
  'impact', 'impacts', 'knowledge', 'livelihood', 'livelihoods', 'maize',
  'management', 'market', 'markets', 'modified', 'participation', 'participatory',
  'pastoralists', 'perception', 'perceptions', 'platform', 'platforms',
  'practices', 'production', 'productivity', 'promoting', 'rice', 'role',
  'rural', 'smallholder', 'smallholders', 'strategies', 'strategy', 'sustainable',
  'trials', 'use', 'usage', 'variability', 'women', 'men', 'students', 'teachers'
]);

const STATES = new Map([
  ['abia', 'Abia'],
  ['adamawa', 'Adamawa'],
  ['akwa ibom', 'Akwa Ibom'],
  ['anambra', 'Anambra'],
  ['bauchi', 'Bauchi'],
  ['bayelsa', 'Bayelsa'],
  ['benue', 'Benue'],
  ['borno', 'Borno'],
  ['cross river', 'Cross River'],
  ['delta', 'Delta'],
  ['ebonyi', 'Ebonyi'],
  ['edo', 'Edo'],
  ['ekiti', 'Ekiti'],
  ['enugu', 'Enugu'],
  ['gombe', 'Gombe'],
  ['imo', 'Imo'],
  ['jigawa', 'Jigawa'],
  ['kaduna', 'Kaduna'],
  ['kano', 'Kano'],
  ['katsina', 'Katsina'],
  ['kebbi', 'Kebbi'],
  ['kogi', 'Kogi'],
  ['kwara', 'Kwara'],
  ['lagos', 'Lagos'],
  ['nasarawa', 'Nasarawa'],
  ['niger', 'Niger'],
  ['ogun', 'Ogun'],
  ['ondo', 'Ondo'],
  ['osun', 'Osun'],
  ['oyo', 'Oyo'],
  ['plateau', 'Plateau'],
  ['rivers', 'Rivers'],
  ['sokoto', 'Sokoto'],
  ['taraba', 'Taraba'],
  ['yobe', 'Yobe'],
  ['zamfara', 'Zamfara'],
  ['federal capital territory', 'Federal Capital Territory'],
  ['abuja', 'Abuja'],
  ['nigeria', 'Nigeria'],
  ['nigerian', 'Nigerian'],
  ['niger delta', 'Niger Delta']
]);

const KEEP = new Map([
  ['iot', 'IoT'],
  ['phd', 'PhD'],
  ['ngo', 'NGO'],
  ['ngos', 'NGOs'],
  ['covid-19', 'COVID-19'],
  ['wi-fi', 'Wi-Fi']
]);

const INSTITUTION = /^(?:universit(?:y|ies)|polytechnics?|colleges?|hospitals?|institutes?|schools?|ministr(?:y|ies)|cent(?:re|er)s?)$/i;

const coreOf = (word) => String(word || '').replace(/[^A-Za-z0-9'’-]/g, '');

const phraseList = (extra) => {
  const phrases = [...STATES.keys()];
  if (!extra) return phrases;
  if (Array.isArray(extra)) {
    extra.forEach((item) => {
      const text = String(item || '').trim();
      if (text) phrases.push(text);
    });
    return phrases;
  }
  [
    extra.university,
    extra.state,
    extra.hostCity,
    ...(Array.isArray(extra.lgas) ? extra.lgas : []),
    ...(Array.isArray(extra.localInstitutions) ? extra.localInstitutions : [])
  ].forEach((item) => {
    const text = String(item || '').trim();
    if (text) phrases.push(text);
  });
  return phrases;
};

const markPhrase = (words, protect, phrase) => {
  const target = String(phrase || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!target.length || target.length > words.length) return;
  const cores = words.map((word) => coreOf(word).toLowerCase());
  for (let index = 0; index <= words.length - target.length; index += 1) {
    const matches = target.every((part, offset) => cores[index + offset] === part);
    if (!matches) continue;
    for (let offset = 0; offset < target.length; offset += 1) protect[index + offset] = true;
  }
};

const markInstitutions = (words, protect) => {
  words.forEach((word, index) => {
    if (!INSTITUTION.test(coreOf(word))) return;
    protect[index] = true;
    for (let cursor = index - 1; cursor >= 0 && index - cursor <= 4; cursor -= 1) {
      if (!/^[A-Z]/.test(words[cursor])) break;
      if (MINOR.has(coreOf(words[cursor]).toLowerCase())) break;
      protect[cursor] = true;
    }
    let cursor = index + 1;
    if (cursor < words.length && /^(?:of|and|for)$/i.test(coreOf(words[cursor]))) {
      protect[cursor] = true;
      cursor += 1;
    }
    for (let count = 0; cursor < words.length && count < 4; cursor += 1, count += 1) {
      if (!/^[A-Z]/.test(words[cursor])) break;
      if (MINOR.has(coreOf(words[cursor]).toLowerCase())) break;
      protect[cursor] = true;
    }
  });
};

const formatToken = (word, { first = false, lower = false, upper = false } = {}) => {
  const bits = String(word || '').split('-');
  return bits.map((bit, bitIndex) => {
    const match = bit.match(/^([^A-Za-z0-9]*)([A-Za-z0-9'’]+)([^A-Za-z0-9]*)$/);
    if (!match) return bit;
    const [, pre, token, post] = match;
    const kept = KEEP.get(token.toLowerCase());
    if (kept) return `${pre}${kept}${post}`;
    if (/^[A-Z]{2,}$/.test(token)) return `${pre}${token}${post}`;
    const state = STATES.get(token.toLowerCase());
    if (state && token.toLowerCase() === state.toLowerCase() && !state.includes(' ')) {
      return `${pre}${state}${post}`;
    }
    const base = token.toLowerCase();
    const lead = (first && bitIndex === 0) || upper;
    if (lead && !lower) return `${pre}${base.charAt(0).toUpperCase()}${base.slice(1)}${post}`;
    return `${pre}${base}${post}`;
  }).join('-');
};

const normalizeProjectTopic = (title, extra) => {
  const raw = String(title || '').replace(/\s+/g, ' ').trim();
  if (!raw) return '';
  const words = raw.split(' ');
  const protect = words.map(() => false);
  phraseList(extra).forEach((phrase) => markPhrase(words, protect, phrase));
  markInstitutions(words, protect);

  const contentLower = (word) => {
    const core = coreOf(word);
    return core.length > 2 && !MINOR.has(core.toLowerCase()) && /^[a-z]/.test(word);
  };
  const sentenceStyle = words.some(contentLower);

  return words.map((word, index) => {
    const core = coreOf(word).toLowerCase();
    if (protect[index]) {
      if (index > 0 && MINOR.has(core)) return formatToken(word, { lower: true });
      return word;
    }
    if (index === 0) return formatToken(word, { first: true });
    if (MINOR.has(core)) return formatToken(word, { lower: true });
    if (sentenceStyle) {
      if (COMMON.has(core)) return formatToken(word, { lower: true });
      return word;
    }
    return formatToken(word, { upper: true });
  }).join(' ');
};

const LEAKS = [
  [/\blocked\s+study\s+geography\b/gi, 'selected study area'],
  [/\bgeography\s+lock\b/gi, 'selected study area'],
  [/\blocked\s+geography\b/gi, 'selected study area'],
  [/\bselected\s+prompt\s+parameters\b/gi, 'the study'],
  [/\bprompt\s+parameters\b/gi, 'the study'],
  [/\btarget\s+persona\b/gi, 'study population'],
  [/\bchapter\s+1\s+core\s+blueprint\b/gi, 'Chapter 1 objectives and research questions'],
  [/\bcore\s+blueprint\b/gi, 'study plan']
];

const tidyProse = (text) => String(text || '')
  .replace(/\bthe\s+the\b/gi, 'the')
  .replace(/[ \t]{2,}/g, ' ')
  .replace(/[ \t]+\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const stripInstructionLeakage = (text) => {
  let next = String(text || '');
  LEAKS.forEach(([pattern, replacement]) => {
    next = next.replace(pattern, replacement);
  });
  return tidyProse(next);
};

const MID_SENTENCE = new Set([
  'crop', 'crops', 'farmer', 'farmers', 'genetically', 'modified', 'participatory',
  'pastoralists', 'perception', 'smallholder', 'smallholders'
]);

const fixMidSentenceCaps = (text) => {
  let next = String(text || '');
  for (let pass = 0; pass < 6; pass += 1) {
    const updated = next.replace(/([a-z])(\s+)([A-Z][a-z]+)\b/g, (full, previous, space, word) => {
      if (!MID_SENTENCE.has(word.toLowerCase())) return full;
      return `${previous}${space}${word.toLowerCase()}`;
    });
    if (updated === next) break;
    next = updated;
  }
  return next;
};

const citationKeys = (body) => {
  const keys = new Set();
  const add = (author, year) => {
    const first = String(author || '')
      .replace(/\bet\s+al\.?/gi, '')
      .replace(/^(?:see|e\.g\.|cf\.)\s+/i, '')
      .split(/\s*(?:,|&|\band\b)\s*/i)[0]
      .replace(/[^A-Za-z'’\- ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (!first || !/^\d{4}$/.test(String(year || ''))) return;
    keys.add(`${first}|${year}`);
  };

  const authorPattern = '([A-Z][A-Za-z\'’\\-]+(?:\\s+(?:of|the|and|for|&)\\s+[A-Z][A-Za-z\'’\\-]+|\\s+[A-Z][A-Za-z\'’\\-]+){0,6}(?:\\s+et\\s+al\\.)?)';
  const paren = /\(([^()]{0,240})\)/g;
  let match = paren.exec(body);
  while (match) {
    if (/\d{4}/.test(match[1])) {
      match[1].split(';').forEach((part) => {
        const hit = part.match(new RegExp(`${authorPattern}\\s*,?\\s*(\\d{4})`));
        if (hit) add(hit[1], hit[2]);
      });
    }
    match = paren.exec(body);
  }

  const narrative = new RegExp(`${authorPattern}\\s+\\((\\d{4})[a-z]?\\)`, 'g');
  match = narrative.exec(body);
  while (match) {
    add(match[1], match[2]);
    match = narrative.exec(body);
  }
  return keys;
};

const referenceKey = (entry) => {
  const text = String(entry || '').replace(/\s+/g, ' ').trim();
  const year = text.match(/\((\d{4})/);
  if (!year) return null;
  const personal = text.match(/^([A-Z][A-Za-z'’\-]+),\s+[A-Z]\./);
  if (personal) return `${personal[1].toLowerCase()}|${year[1]}`;
  const organisation = text.match(/^(.+?)\.\s+\(\d{4}/);
  if (organisation) return `${organisation[1].trim().toLowerCase()}|${year[1]}`;
  return null;
};

const referenceEntries = (refs) => {
  const entries = [];
  let current = [];
  const flush = () => {
    const text = current.join(' ').replace(/\s+/g, ' ').trim();
    if (text) entries.push(text);
    current = [];
  };
  String(refs || '').split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flush();
      return;
    }
    const starts = /^[A-Z].{0,180}\(\d{4}/.test(trimmed);
    if (starts && current.length) flush();
    current.push(trimmed);
  });
  flush();
  return entries;
};

const dropUncitedReferences = (text) => {
  const source = String(text || '');
  const split = source.match(/\n[ \t]*references[ \t]*\n/i);
  if (!split) return source;
  const body = source.slice(0, split.index);
  const cited = citationKeys(body);
  if (!cited.size) return source;
  const entries = referenceEntries(source.slice(split.index + split[0].length));
  if (!entries.length) return source;
  const kept = entries.filter((entry) => {
    const key = referenceKey(entry);
    if (!key) return true;
    return cited.has(key);
  });
  if (kept.length === entries.length) return source;
  return `${body.replace(/\s+$/, '')}\n\nReferences\n\n${kept.join('\n')}`;
};

const polishAcademicChapter = (text) => {
  const stripped = stripInstructionLeakage(text);
  const split = stripped.match(/\n[ \t]*references[ \t]*\n/i);
  const withCaps = split
    ? `${fixMidSentenceCaps(stripped.slice(0, split.index))}${stripped.slice(split.index)}`
    : fixMidSentenceCaps(stripped);
  return tidyProse(dropUncitedReferences(withCaps));
};

const ACADEMIC_OUTPUT_RULES = [
  'Write a sentence-style title in sentence case (write "smallholder farmers", not "smallholder Farmers").',
  'Never write "locked study geography", "selected prompt parameters", "target persona", or "core blueprint". Say the selected study area, the sampled local government areas, or the geographical scope of the study.',
  'Every citation needs a matching entry in this chapter\'s References, and every entry there must be cited here. The place named for a cited study must match that reference.'
].join('\n');

module.exports = {
  ACADEMIC_OUTPUT_RULES,
  normalizeProjectTopic,
  stripInstructionLeakage,
  dropUncitedReferences,
  polishAcademicChapter
};
