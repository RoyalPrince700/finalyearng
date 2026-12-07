import { campusFor } from '../constants/topicBank/institutions';

/**
 * Build a locked campus geo/academic snapshot for Project.geoContext.
 * Used when creating or updating a project from a generated topic.
 */
export const buildGeoContext = (university) => {
  const name = String(university || '').trim();
  if (!name) return null;

  const campus = campusFor(name);
  if (!campus) {
    return {
      university: name,
      state: '',
      hostCity: '',
      lgas: [],
      localInstitutions: [],
    };
  }

  return {
    university: campus.name || name,
    state: campus.state || '',
    hostCity: campus.town || '',
    lgas: (campus.lgas || []).slice(0, 5),
    localInstitutions: (campus.institutions || []).slice(0, 4),
  };
};
