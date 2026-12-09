jest.mock('axios', () => ({
  post: jest.fn()
}));

jest.mock('dotenv', () => ({
  config: jest.fn(() => ({}))
}));

jest.mock('../models/AiRequestLog', () => ({
  create: jest.fn().mockResolvedValue({})
}));

jest.mock('./aiQuota', () => ({
  assertUserQuota: jest.fn().mockResolvedValue({ allowed: true }),
  assertUserTokenQuota: jest.fn().mockResolvedValue({ allowed: true }),
  assertDeepSeekQuota: jest.fn().mockResolvedValue({ allowed: true })
}));

process.env.GEMINI_API_KEY = 'gemini-test-key';
process.env.DEEPSEEK_API_KEY = 'deepseek-test-key';

const axios = require('axios');
const AiRequestLog = require('../models/AiRequestLog');
const { generateWithFallback, SYSTEM_PROMPT } = require('./aiService');

const geminiOk = (text) => ({
  data: {
    candidates: [{
      finishReason: 'STOP',
      content: { parts: [{ text }] }
    }]
  }
});

const deepseekOk = (text) => ({
  data: {
    choices: [{ message: { content: text } }],
    usage: {
      prompt_tokens: 120,
      prompt_cache_hit_tokens: 100,
      prompt_cache_miss_tokens: 20,
      completion_tokens: 12,
      total_tokens: 132
    }
  }
});

const rejectGemini = (error) => (url) => {
  if (String(url).includes('generativelanguage')) return Promise.reject(error);
  return Promise.resolve(deepseekOk('fallback text'));
};

beforeEach(() => {
  axios.post.mockReset();
  AiRequestLog.create.mockClear();
  process.env.GEMINI_API_KEY = 'gemini-test-key';
  process.env.DEEPSEEK_API_KEY = 'deepseek-test-key';
});

const callsTo = (needle) => axios.post.mock.calls.filter((call) => String(call[0]).includes(needle));

test('keeps one static system prompt and the same token cap on both providers', async () => {
  const error = new Error('rate limit');
  error.response = { status: 429, data: {} };
  axios.post.mockImplementation(rejectGemini(error));

  const topic = 'UNIQUE_TOPIC_ZEBRA_7741';
  const text = await generateWithFallback(
    undefined,
    [
      { role: 'system', content: 'user 99 at 2026-12-04T00:00:00Z' },
      { role: 'user', content: `Write Chapter 1 for ${topic}` }
    ],
    'CHAPTER_GENERATION',
    { maxOutputTokens: 1800, temperature: 0.4 }
  );

  expect(text).toBe('fallback text');
  expect(callsTo('generativelanguage')).toHaveLength(1);
  expect(callsTo('deepseek')).toHaveLength(1);

  const gemini = callsTo('generativelanguage')[0];
  const deepseek = callsTo('deepseek')[0];
  expect(gemini[2].timeout).toBeGreaterThanOrEqual(15000);
  expect(gemini[2].timeout).toBeLessThanOrEqual(20000);
  expect(gemini[1].systemInstruction.parts[0].text).toBe(SYSTEM_PROMPT);
  expect(deepseek[1].messages[0]).toEqual({ role: 'system', content: SYSTEM_PROMPT });
  expect(deepseek[1].messages.filter((message) => message.role === 'system')).toHaveLength(1);
  expect(JSON.stringify(deepseek[1].messages)).not.toContain('user 99');
  expect(deepseek[1].max_tokens).toBe(gemini[1].generationConfig.maxOutputTokens);
  expect(deepseek[1].temperature).toBe(gemini[1].generationConfig.temperature);
  expect(SYSTEM_PROMPT).not.toContain(topic);
  expect(SYSTEM_PROMPT).not.toContain('${');
  expect(gemini[1].contents[0].parts[0].text).toContain(topic);
});

test.each([503, 429])('fails over from Gemini %s in one hop', async (status) => {
  const error = new Error(`status ${status}`);
  error.response = { status, data: {} };
  axios.post.mockImplementation(rejectGemini(error));

  await generateWithFallback(undefined, [{ role: 'user', content: 'Hello' }], 'CHAT_REVIEW');

  expect(callsTo('generativelanguage')).toHaveLength(1);
  expect(callsTo('deepseek')).toHaveLength(1);
  expect(callsTo('generativelanguage')[0][1].systemInstruction.parts[0].text).toBe(SYSTEM_PROMPT);
  expect(callsTo('deepseek')[0][1].messages[0].content).toBe(SYSTEM_PROMPT);
});

test('treats a Gemini timeout as one hop to DeepSeek', async () => {
  const error = new Error('timeout of 18000ms exceeded');
  error.code = 'ECONNABORTED';
  error.request = {};
  axios.post.mockImplementation(rejectGemini(error));

  await generateWithFallback(
    undefined,
    [{ role: 'user', content: 'Summarize this chapter in 100 to 150 words.' }],
    'CHAPTER_SUMMARY',
    { maxOutputTokens: 220, temperature: 0.2 }
  );

  expect(callsTo('generativelanguage')).toHaveLength(1);
  expect(callsTo('deepseek')).toHaveLength(1);
  expect(callsTo('generativelanguage')[0][1].generationConfig.maxOutputTokens).toBe(200);
  expect(callsTo('deepseek')[0][1].max_tokens).toBe(200);
  expect(callsTo('deepseek')[0][1].temperature).toBe(0.2);
  expect(AiRequestLog.create).toHaveBeenCalledWith(expect.objectContaining({
    provider_used: 'gemini',
    status: 'error',
    input_tokens: 0,
    output_tokens: 0,
    cached_tokens: 0
  }));
  expect(AiRequestLog.create).toHaveBeenCalledWith(expect.objectContaining({
    provider_used: 'deepseek',
    status: 'success',
    input_tokens: 120,
    output_tokens: 12,
    cached_tokens: 100
  }));
});

test('caps outlines at 600, summaries at 200, and chapters at 3500', async () => {
  axios.post.mockResolvedValue(geminiOk('ok'));

  await generateWithFallback(undefined, [{ role: 'user', content: 'Plan chapters 1 to 5 as JSON.' }], 'OUTLINE');
  await generateWithFallback(
    undefined,
    [{ role: 'user', content: 'Summarize this chapter in 100 to 150 words.' }],
    'CHAPTER_SUMMARY',
    { maxOutputTokens: 900 }
  );
  await generateWithFallback(
    undefined,
    [{ role: 'user', content: 'Write Chapter 1.' }],
    'CHAPTER_GENERATION',
    { maxOutputTokens: 9000 }
  );

  const caps = callsTo('generativelanguage').map((call) => call[1].generationConfig.maxOutputTokens);
  expect(caps).toEqual([600, 200, 3500]);
});

test('gives DeepSeek the same chapter cap', async () => {
  const error = new Error('overloaded');
  error.response = { status: 503, data: {} };
  axios.post.mockImplementation(rejectGemini(error));

  await generateWithFallback(undefined, [{ role: 'user', content: 'Write Chapter 2.' }], 'CHAPTER_GENERATION');

  expect(callsTo('generativelanguage')[0][1].generationConfig.maxOutputTokens).toBe(3500);
  expect(callsTo('deepseek')[0][1].max_tokens).toBe(3500);
});

test('does not fall over when Gemini blocks the prompt', async () => {
  axios.post.mockResolvedValue({
    data: {
      candidates: [{
        finishReason: 'SAFETY',
        content: { parts: [{ text: '' }] }
      }]
    }
  });

  await expect(
    generateWithFallback(undefined, [{ role: 'user', content: 'Hello' }], 'CHAT_REVIEW')
  ).rejects.toThrow(/safety/i);

  expect(callsTo('generativelanguage')).toHaveLength(1);
  expect(callsTo('deepseek')).toHaveLength(0);
});

test('sends the same system prompt for every task', async () => {
  axios.post.mockResolvedValue(geminiOk('ok'));

  await generateWithFallback(undefined, [{ role: 'user', content: 'hi' }], 'CHAT_REVIEW');
  await generateWithFallback(
    undefined,
    [{ role: 'user', content: 'Return as JSON array only.' }],
    'TOPIC_GENERATION'
  );

  const prompts = callsTo('generativelanguage').map((call) => call[1].systemInstruction.parts[0].text);
  expect(prompts).toEqual([SYSTEM_PROMPT, SYSTEM_PROMPT]);
  expect(callsTo('deepseek')).toHaveLength(0);
});
