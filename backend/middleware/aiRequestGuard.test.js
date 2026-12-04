const { claimAiRequest, resetAiRequestGuard, DEDUPE_WINDOW_MS } = require('./aiRequestGuard');

describe('AI request dedupe', () => {
  beforeEach(() => {
    resetAiRequestGuard();
  });

  test('rejects a concurrent request from the same user', () => {
    const first = claimAiRequest('user:1', 'same', 1_000);
    const second = claimAiRequest('user:1', 'other', 1_100);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
  });

  test('rejects an identical request inside 30 seconds after the first finishes', () => {
    const first = claimAiRequest('user:1', 'same', 5_000);
    first.release();
    const repeat = claimAiRequest('user:1', 'same', 5_000 + DEDUPE_WINDOW_MS - 1);
    expect(repeat.ok).toBe(false);
  });

  test('allows a different request after the first finishes, and the same request after 30 seconds', () => {
    const first = claimAiRequest('user:1', 'outline', 10_000);
    first.release();
    expect(claimAiRequest('user:1', 'chapter', 11_000).ok).toBe(true);
    resetAiRequestGuard();
    const again = claimAiRequest('user:2', 'outline', 20_000);
    again.release();
    expect(claimAiRequest('user:2', 'outline', 20_000 + DEDUPE_WINDOW_MS).ok).toBe(true);
  });
});
