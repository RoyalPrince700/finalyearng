import { projectAPI } from '../api/api';

/**
 * Shared project read.
 *
 * The project document is large and the database is remote, so several
 * components mounting together (the editor, the topic bar, the project info
 * dialog) were each downloading the same copy and queueing behind one another.
 * Reads now share one in-flight request and a very short cache, which turns
 * that burst into a single round trip.
 *
 * Any caller that must see the latest write can pass `force`, and writers can
 * call `invalidateProjectCache()`.
 */
const TTL_MS = 1500;

let inflight = null;
let cached = null;
let cachedAt = 0;

export const invalidateProjectCache = () => {
  inflight = null;
  cached = null;
  cachedAt = 0;
};

export const fetchProjectsShared = ({ force = false } = {}) => {
  if (!force) {
    if (cached && Date.now() - cachedAt < TTL_MS) {
      return Promise.resolve(cached);
    }
    if (inflight) return inflight;
  }

  inflight = projectAPI.getProjects()
    .then((response) => {
      cached = response;
      cachedAt = Date.now();
      return response;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
};
