jest.mock('../models/OutlineCache', () => ({
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn()
}));

const mockGenerateWithFallback = jest.fn();
const mockLogAiRequest = jest.fn().mockResolvedValue({});

jest.mock('./aiService', () => ({
  generateWithFallback: (...args) => mockGenerateWithFallback(...args),
  logAiRequest: (...args) => mockLogAiRequest(...args),
  OUTPUT_TOKEN_CAPS: { OUTLINE: 600, CHAPTER_GENERATION: 3500 }
}));

const OutlineCache = require('../models/OutlineCache');
const {
  normalizeCacheText,
  cacheFingerprints,
  buildProjectOutline,
  OUTLINE_TASK_TYPE
} = require('./outlineCache');
const { OUTPUT_TOKEN_CAPS } = require('./aiService');

const sampleOutline = {
  overview: 'A study of outpatient records.',
  chapters: [
    { chapterNumber: 1, title: 'Chapter 1: Introduction', summary: 'Background and objectives.' },
    { chapterNumber: 2, title: 'Chapter 2: Literature Review', summary: 'Prior work.' },
    { chapterNumber: 3, title: 'Chapter 3: Methodology', summary: 'Design and sample.' },
    { chapterNumber: 4, title: 'Chapter 4: Results', summary: 'Findings.' },
    { chapterNumber: 5, title: 'Chapter 5: Conclusion', summary: 'Recommendations.' }
  ]
};

describe('outlineCache', () => {
  beforeEach(() => {
    OutlineCache.findOne.mockReset();
    OutlineCache.findOneAndUpdate.mockReset();
    mockGenerateWithFallback.mockReset();
    mockLogAiRequest.mockReset();
    mockLogAiRequest.mockResolvedValue({});
  });

  test('normalizes topic and department keys', () => {
    expect(normalizeCacheText('  Outpatient Records, at a P.H.C.! ')).toBe('outpatient records at a p h c');
    expect(cacheFingerprints('Teething Beliefs', 'Dentistry').departmentKey).toBe('dentistry');
  });

  test('OUTLINE task type uses the 600-token cap, not chapter generation', () => {
    expect(OUTPUT_TOKEN_CAPS.OUTLINE).toBe(600);
    expect(OUTPUT_TOKEN_CAPS.CHAPTER_GENERATION).toBe(3500);
    expect(OUTLINE_TASK_TYPE).toBe('OUTLINE');
  });

  test('cache hit skips AI, costs no quota path, and logs provider=cache with 0 tokens', async () => {
    const cachedDoc = {
      ...sampleOutline,
      hitCount: 2,
      save: jest.fn().mockResolvedValue({})
    };
    OutlineCache.findOne.mockResolvedValue(cachedDoc);

    const result = await buildProjectOutline({
      topic: 'Outpatient Records at a Primary Health Centre',
      department: 'Nursing Science',
      forceRefresh: false
    });

    expect(result.cached).toBe(true);
    expect(result.outline.overview).toMatch(/outpatient/i);
    expect(result.outline.chapters).toHaveLength(5);
    expect(mockGenerateWithFallback).not.toHaveBeenCalled();
    expect(mockLogAiRequest).toHaveBeenCalledWith({
      provider_used: 'cache',
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      status: 'success',
      taskType: 'OUTLINE'
    });
    expect(cachedDoc.hitCount).toBe(3);
  });

  test('forceRefresh bypasses cache, calls OUTLINE generation, and upserts cache', async () => {
    OutlineCache.findOne.mockResolvedValue({
      ...sampleOutline,
      save: jest.fn()
    });
    mockGenerateWithFallback.mockResolvedValue(JSON.stringify(sampleOutline));
    OutlineCache.findOneAndUpdate.mockResolvedValue({ ...sampleOutline });

    const result = await buildProjectOutline({
      topic: 'Outpatient Records at a Primary Health Centre',
      department: 'Nursing Science',
      forceRefresh: true
    });

    expect(result.cached).toBe(false);
    expect(OutlineCache.findOne).not.toHaveBeenCalled();
    expect(mockGenerateWithFallback).toHaveBeenCalledWith(
      undefined,
      expect.any(Array),
      'OUTLINE'
    );
    expect(OutlineCache.findOneAndUpdate).toHaveBeenCalled();
    expect(mockLogAiRequest).not.toHaveBeenCalledWith(expect.objectContaining({
      provider_used: 'cache'
    }));
  });

  test('cache miss generates once then stores the outline', async () => {
    OutlineCache.findOne.mockResolvedValue(null);
    mockGenerateWithFallback.mockResolvedValue(JSON.stringify(sampleOutline));
    OutlineCache.findOneAndUpdate.mockResolvedValue({ ...sampleOutline });

    const result = await buildProjectOutline({
      topic: 'Library Management System',
      department: 'Computer Science'
    });

    expect(result.cached).toBe(false);
    expect(mockGenerateWithFallback).toHaveBeenCalledTimes(1);
    expect(mockGenerateWithFallback.mock.calls[0][2]).toBe('OUTLINE');
    expect(OutlineCache.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        topicKey: 'library management system',
        departmentKey: 'computer science'
      }),
      expect.any(Object),
      expect.objectContaining({ upsert: true })
    );
  });
});
