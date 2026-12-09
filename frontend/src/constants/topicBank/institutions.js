import { UNIVERSITY_DATA, getDepartments, getFaculties, getUniversities } from '../universities.js';
import { CAMPUSES } from './campuses.js';
import { EXTRA_INSTITUTIONS } from './extraInstitutions.js';
import { FACULTY_CATALOGUES } from './facultyCatalogues.js';
import { acronymFor, institutionLabel } from './institutionAcronyms.js';
import { STATES, stateLabel } from './locations.js';
import { stateLocationFor } from './stateLocations.js';
import { universityLocationFor } from './universityLocations.js';

const detailed = getUniversities().map((name) => {
  const campus = CAMPUSES[name];
  if (!campus || !STATES[campus.state]) {
    throw new Error(`Missing location for ${name}`);
  }
  return {
    name,
    short: acronymFor(name),
    type: 'university',
    catalogue: 'detailed',
    state: campus.state,
    town: campus.town,
    national: Boolean(campus.national),
    detailed: true,
  };
});

const detailedNames = new Set(detailed.map((item) => item.name));

const extras = EXTRA_INSTITUTIONS.filter((item) => !detailedNames.has(item.name)).map((item) => {
  if (!STATES[item.state]) {
    throw new Error(`Missing state profile for ${item.name}`);
  }
  return { ...item, short: acronymFor(item.name), national: false, detailed: false };
});

export const INSTITUTIONS = [...detailed, ...extras].sort((a, b) => a.name.localeCompare(b.name));

const byName = new Map(INSTITUTIONS.map((item) => [item.name, item]));

const catalogueKey = (institution) => {
  if (institution.catalogue && institution.catalogue !== 'detailed') return institution.catalogue;
  return institution.type || 'university';
};

export const campusFor = (name) => {
  const institution = byName.get(name);
  const curated = universityLocationFor(name);
  if (!institution && !curated) return null;

  const state = curated?.state || institution?.state;
  const profile = STATES[state];
  if (!profile) return null;

  const stateFallback = stateLocationFor(state);
  const town = curated?.hostCity || institution?.town;
  const lgas = curated?.lgas?.length
    ? curated.lgas
    : (stateFallback?.lgas?.length ? stateFallback.lgas : profile.lgas.slice(0, 5));
  const localInstitutions = curated?.institutions?.length
    ? curated.institutions
    : (stateFallback?.institutions || []);

  return {
    name: institution?.name || name,
    type: institution?.type || 'university',
    catalogue: institution?.catalogue || 'detailed',
    state,
    town,
    national: Boolean(curated?.national || institution?.national),
    detailed: Boolean(institution?.detailed),
    lgas,
    institutions: localInstitutions,
    markets: profile.markets,
    livelihoods: profile.livelihoods,
    stateLabel: stateLabel(state),
  };
};

export const facultiesFor = (name) => {
  if (UNIVERSITY_DATA[name]) return getFaculties(name);
  const institution = byName.get(name);
  const catalogue = FACULTY_CATALOGUES[institution ? catalogueKey(institution) : 'university']
    || FACULTY_CATALOGUES.university;
  return Object.keys(catalogue || {});
};

export const departmentsFor = (name, faculty) => {
  if (UNIVERSITY_DATA[name]?.faculties?.[faculty]) return getDepartments(name, faculty);
  const institution = byName.get(name);
  const catalogue = FACULTY_CATALOGUES[institution ? catalogueKey(institution) : 'university']
    || FACULTY_CATALOGUES.university;
  return catalogue?.[faculty] || [];
};

/** Known school names used for profile dropdowns and admin custom-university checks. */
export const knownInstitutionNames = () => INSTITUTIONS.map((item) => item.name);

export { INSTITUTION_ACRONYMS, acronymFor, institutionLabel } from './institutionAcronyms.js';

/**
 * University combobox options pulled from the same registry.
 * Labels carry the acronym so filters match "unilorin" as well as the full name.
 */
export const institutionOptions = INSTITUTIONS.map((institution) => ({
  value: institution.name,
  label: institutionLabel(institution.name),
  ...(institution.short ? { aliases: [institution.short] } : {}),
}));

/** Options with a typed-in custom school first when it is not in the catalogue. */
export const institutionOptionsFor = (current) => {
  const name = String(current || '').trim();
  if (!name) return institutionOptions;
  if (institutionOptions.some((option) => option.value === name)) return institutionOptions;
  return [{ value: name, label: institutionLabel(name) }, ...institutionOptions];
};

/** Every faculty in the catalogue, used to flag student-added entries in admin. */
export const knownFacultyNames = () => {
  const names = new Set();
  INSTITUTIONS.forEach((institution) => {
    facultiesFor(institution.name).forEach((faculty) => names.add(faculty));
  });
  return [...names];
};

/** Every department in the catalogue, used to flag student-added entries in admin. */
export const knownDepartmentNames = () => {
  const names = new Set();
  INSTITUTIONS.forEach((institution) => {
    facultiesFor(institution.name).forEach((faculty) => {
      departmentsFor(institution.name, faculty).forEach((department) => names.add(department));
    });
  });
  return [...names];
};

export const institutionCount = () => INSTITUTIONS.length;
