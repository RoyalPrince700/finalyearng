const clip = (value, max) => String(value || '').trim().slice(0, max);

const sanitizeStringList = (value, itemMax, listMax) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => clip(item, itemMax))
    .filter(Boolean)
    .slice(0, listMax);
};

/** Normalize geoContext from a generated-topic create/update payload. */
const sanitizeGeoContext = (raw) => {
  if (!raw || typeof raw !== 'object') return undefined;

  const university = clip(raw.university, 160);
  const state = clip(raw.state, 80);
  const hostCity = clip(raw.hostCity, 80);
  const lgas = sanitizeStringList(raw.lgas, 80, 8);
  const localInstitutions = sanitizeStringList(raw.localInstitutions, 160, 8);

  if (!university && !state && !hostCity && !lgas.length && !localInstitutions.length) {
    return undefined;
  }

  return { university, state, hostCity, lgas, localInstitutions };
};

/**
 * Format locked campus geography for chapter generation prompts.
 * Returns '' when no usable geography is stored on the project.
 */
const formatGeoContextForPrompt = (raw) => {
  const geo = sanitizeGeoContext(raw);
  if (!geo) return '';

  const lines = ['Study area (use only these places and institutions):'];
  if (geo.university) lines.push(`- University: ${geo.university}`);
  if (geo.state) lines.push(`- State: ${geo.state}`);
  if (geo.hostCity) lines.push(`- Host city: ${geo.hostCity}`);
  if (geo.lgas.length) lines.push(`- LGAs / area councils: ${geo.lgas.join(', ')}`);
  if (geo.localInstitutions.length) {
    lines.push(`- Local institutions: ${geo.localInstitutions.join('; ')}`);
  }

  lines.push(
    '',
    'Keep the study setting, population, sample sites, and every local institution inside the study area above. Do not invent or introduce unrelated Nigerian states, cities, LGAs, hospitals, schools, ministries, or universities. If a place or institution is not listed above and is not named in the project topic, do not use it.'
  );

  return lines.join('\n');
};

module.exports = { sanitizeGeoContext, formatGeoContextForPrompt };
