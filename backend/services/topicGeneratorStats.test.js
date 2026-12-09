jest.mock('../models/TopicGeneratorEvent', () => ({
  aggregate: jest.fn()
}));

const TopicGeneratorEvent = require('../models/TopicGeneratorEvent');
const { lagosDayKey } = require('./aiQuota');
const {
  parseWindowDays,
  cleanAcademicValue,
  dayKeysForWindow,
  getTopicGeneratorStats
} = require('./topicGeneratorStats');

describe('topicGeneratorStats helpers', () => {
  test('parseWindowDays defaults to 30 and caps at 90', () => {
    expect(parseWindowDays(undefined)).toBe(30);
    expect(parseWindowDays('7')).toBe(7);
    expect(parseWindowDays(0)).toBe(30);
    expect(parseWindowDays(500)).toBe(90);
  });

  test('cleanAcademicValue removes signup placeholders', () => {
    expect(cleanAcademicValue('  University of Ilorin ')).toBe('University of Ilorin');
    expect(cleanAcademicValue('Not provided')).toBe('');
    expect(cleanAcademicValue('not specified')).toBe('');
    expect(cleanAcademicValue('Not set')).toBe('');
    expect(cleanAcademicValue(null)).toBe('');
  });

  test('dayKeysForWindow returns ascending consecutive days', () => {
    const keys = dayKeysForWindow('2026-06-10', 3);
    expect(keys).toEqual(['2026-06-08', '2026-06-09', '2026-06-10']);
  });
});

describe('getTopicGeneratorStats', () => {
  beforeEach(() => {
    TopicGeneratorEvent.aggregate.mockReset();
  });

  test('shapes facets into totals, zero-filled days, and academic rows', async () => {
    const today = lagosDayKey();
    TopicGeneratorEvent.aggregate.mockResolvedValue([{
      overview: [{ events: 4, topics: 9, signedInEvents: 3, gapAssisted: 1, lastEventAt: new Date('2026-06-10T10:00:00Z') }],
      uniqueUsers: [{ count: 2 }],
      uniqueVisitors: [{ count: 4 }],
      bySource: [
        { _id: 'bank', events: 3, topics: 7, lastEventAt: null },
        { _id: 'gap', events: 1, topics: 2, lastEventAt: null }
      ],
      byDay: [{ _id: today, events: 4, topics: 9 }],
      byDepartment: [{ _id: 'Computer Science', events: 4, topics: 9, lastEventAt: null }],
      byFaculty: [{ _id: 'Faculty of Science', events: 4, topics: 9, lastEventAt: null }],
      byUniversity: [{ _id: 'University of Ilorin', events: 4, topics: 9, lastEventAt: null }],
      topTopics: [{ title: 'Detecting fraud with machine learning', count: 2, lastSeen: null }],
      topFocus: [{ focus: 'machine learning', count: 2, lastSeen: null }],
      topUsers: [{ userId: 'user-1', name: 'Ada', events: 4, topics: 9, lastEventAt: null }],
      recent: [{ source: 'bank', topicCount: 2 }]
    }]);

    const stats = await getTopicGeneratorStats({ days: 7 });

    expect(stats.days).toBe(7);
    expect(stats.totals).toMatchObject({
      events: 4,
      topics: 9,
      signedInEvents: 3,
      anonymousEvents: 1,
      uniqueUsers: 2,
      uniqueVisitors: 4,
      gapAssisted: 1,
      bankEvents: 3,
      gapEvents: 1
    });
    expect(stats.byDay).toHaveLength(7);
    expect(stats.byDay[stats.byDay.length - 1]).toMatchObject({ day: today, events: 4, topics: 9 });
    expect(stats.byDepartment).toEqual([
      { name: 'Computer Science', events: 4, topics: 9, lastEventAt: null }
    ]);
    expect(stats.byFaculty[0].name).toBe('Faculty of Science');
    expect(stats.byUniversity[0].name).toBe('University of Ilorin');
    expect(stats.topTopics[0].count).toBe(2);
    expect(stats.topFocus[0].focus).toBe('machine learning');
    expect(stats.recent).toHaveLength(1);
  });

  test('treats an empty event window as zeroes', async () => {
    TopicGeneratorEvent.aggregate.mockResolvedValue([{}]);

    const stats = await getTopicGeneratorStats({ days: 30 });

    expect(stats.totals).toMatchObject({ events: 0, topics: 0, bankEvents: 0, gapEvents: 0 });
    expect(stats.byDay).toHaveLength(30);
    expect(stats.byDepartment).toEqual([]);
    expect(stats.topTopics).toEqual([]);
    expect(stats.recent).toEqual([]);
  });
});
