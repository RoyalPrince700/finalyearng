const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');

const DEDUPE_WINDOW_MS = 30 * 1000;
const aiRequestContext = new AsyncLocalStorage();
const inflight = new Map();
const recent = new Map();

const stableStringify = (value) => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
};

const requestFingerprint = (req) => crypto
  .createHash('sha256')
  .update(`${req.method} ${req.originalUrl || req.url}\n${stableStringify(req.body)}`)
  .digest('hex');

const actorId = (req) => {
  const userId = req.user?.id || req.user?._id;
  if (userId) return `user:${userId}`;
  const forwarded = req.headers?.['x-forwarded-for'];
  const ip = typeof forwarded === 'string' && forwarded.trim()
    ? forwarded.split(',')[0].trim()
    : (req.ip || 'unknown');
  return `ip:${ip}`;
};

const pruneRecent = (now) => {
  recent.forEach((startedAt, key) => {
    if (now - startedAt >= DEDUPE_WINDOW_MS) recent.delete(key);
  });
};

const claimAiRequest = (actor, fingerprint, now = Date.now()) => {
  pruneRecent(now);
  if (inflight.has(actor)) return { ok: false };
  const key = `${actor}|${fingerprint}`;
  const last = recent.get(key);
  if (last != null && now - last < DEDUPE_WINDOW_MS) return { ok: false };
  inflight.set(actor, fingerprint);
  recent.set(key, now);
  return {
    ok: true,
    release() {
      if (inflight.get(actor) === fingerprint) inflight.delete(actor);
    }
  };
};

const resetAiRequestGuard = () => {
  inflight.clear();
  recent.clear();
};

/**
 * Put the signed-in user in the AI request context. Token accounting and the
 * 50,000-token quota both read this store, so every route that can spend AI
 * tokens must run through it (aiRoutes gets it from dedupeAiRequest).
 */
const attachAiUserContext = (req, res, next) => {
  const userId = req.user?.id || req.user?._id || null;
  aiRequestContext.run({ userId }, () => next());
};

const dedupeAiRequest = (req, res, next) => {
  if (req.method !== 'POST') return next();

  const actor = actorId(req);
  const claim = claimAiRequest(actor, requestFingerprint(req));
  if (!claim.ok) {
    return res.status(429).json({
      success: false,
      message: 'This request is already running or was just sent. Wait 30 seconds before trying again.'
    });
  }

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    claim.release();
  };
  res.on('finish', release);

  const userId = req.user?.id || req.user?._id || null;
  aiRequestContext.run({ userId }, () => next());
};

module.exports = {
  DEDUPE_WINDOW_MS,
  aiRequestContext,
  attachAiUserContext,
  claimAiRequest,
  resetAiRequestGuard,
  dedupeAiRequest
};
