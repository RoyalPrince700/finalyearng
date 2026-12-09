jest.mock('../models/TopicGeneratorEvent', () => ({
  create: jest.fn().mockResolvedValue({})
}));

const TopicGeneratorEvent = require('../models/TopicGeneratorEvent');
const {
  MAX_TOPICS,
  cleanTopics,
  topicsFromResponse,
  visitorHash,
  recordTopicGeneratorEvent
} = require('./topicGeneratorEvents');

describe('topicGeneratorEvents', () => {
  beforeEach(() => {
    TopicGeneratorEvent.create.mockClear();
  });

  test('cleanTopics trims, dedupes, and drops short titles', () => {
    const topics = cleanTopics([
      '  The Effect   of Mobile Banking on SMEs  ',
      'the effect of mobile banking on smes',
      'Too short',
      { title: 'A Study of Maternal Health Records in Ilorin' },
      null
    ]);

    expect(topics).toEqual([
      'The Effect of Mobile Banking on SMEs',
      'A Study of Maternal Health Records in Ilorin'
    ]);
  });

  test('cleanTopics caps the stored list', () => {
    const many = Array.from({ length: 40 }, (_, index) => `A distinct project topic number ${index}`);
    expect(cleanTopics(many)).toHaveLength(MAX_TOPICS);
  });

  test('topicsFromResponse reads a JSON array inside chat prose', () => {
    const response = `Here are a few titles:\n[{"title":"Stress and Coping Among Nurses"},{"title":"Budgeting Practices in Local Government"}]\nTell me which one fits.`;
    expect(topicsFromResponse(response)).toEqual([
      'Stress and Coping Among Nurses',
      'Budgeting Practices in Local Government'
    ]);
  });

  test('topicsFromResponse ignores prose without a JSON array', () => {
    expect(topicsFromResponse('I can help you narrow that down. Which state?')).toEqual([]);
    expect(topicsFromResponse('')).toEqual([]);
  });

  test('visitorHash is stable for one browser and differs by user agent', () => {
    const request = (agent) => ({
      ip: '197.210.10.5',
      headers: { 'user-agent': agent }
    });
    const first = visitorHash(request('Chrome on Windows'));
    expect(first).toHaveLength(32);
    expect(visitorHash(request('Chrome on Windows'))).toBe(first);
    expect(visitorHash(request('Safari on iPhone'))).not.toBe(first);
  });

  test('recordTopicGeneratorEvent stores cleaned context and visitor', async () => {
    const req = {
      ip: '197.210.10.5',
      headers: { 'user-agent': 'Chrome on Windows' }
    };

    await recordTopicGeneratorEvent({
      req,
      source: 'bank',
      university: '  University of Ilorin ',
      faculty: 'Faculty of Science',
      department: 'Computer Science',
      focus: 'machine learning',
      topics: ['Detecting Credit Card Fraud with Machine Learning'],
      usedAiGap: false
    });

    expect(TopicGeneratorEvent.create).toHaveBeenCalledTimes(1);
    const payload = TopicGeneratorEvent.create.mock.calls[0][0];
    expect(payload).toMatchObject({
      source: 'bank',
      university: 'University of Ilorin',
      faculty: 'Faculty of Science',
      department: 'Computer Science',
      focus: 'machine learning',
      topics: ['Detecting Credit Card Fraud with Machine Learning'],
      topicCount: 1,
      usedAiGap: false
    });
    expect(payload.visitor).toHaveLength(32);
  });

  test('recordTopicGeneratorEvent never throws when the write fails', async () => {
    TopicGeneratorEvent.create.mockRejectedValueOnce(new Error('db down'));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(recordTopicGeneratorEvent({ source: 'gap', topics: [] })).resolves.toBeNull();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
