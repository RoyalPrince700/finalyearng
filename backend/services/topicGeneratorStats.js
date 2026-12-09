const TopicGeneratorEvent = require('../models/TopicGeneratorEvent');
const { lagosDayKey } = require('./aiQuota');
const { shiftDayKey, lagosDayStartUtc } = require('./aiUsageStats');

const MAX_DAYS = 90;
const DEFAULT_DAYS = 30;
const PLACEHOLDERS = ['', 'not provided', 'not specified', 'not set', 'n/a', 'na'];

const parseWindowDays = (value) => {
  const parsed = Number.parseInt(String(value ?? DEFAULT_DAYS), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_DAYS;
  return Math.min(parsed, MAX_DAYS);
};

/** Trim an academic field and treat signup placeholders as "unset". */
const cleanAcademicValue = (value) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return PLACEHOLDERS.includes(text.toLowerCase()) ? '' : text;
};

const academicValueExpr = (field) => ({
  $let: {
    vars: { value: { $trim: { input: { $ifNull: [`$${field}`, ''] } } } },
    in: {
      $cond: [
        { $in: [{ $toLower: '$$value' }, PLACEHOLDERS] },
        null,
        '$$value'
      ]
    }
  }
});

const dayKeysForWindow = (todayKey, days) => {
  const keys = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    keys.push(shiftDayKey(todayKey, -offset));
  }
  return keys;
};

const getTopicGeneratorStats = async ({ days } = {}) => {
  const windowDays = parseWindowDays(days);
  const todayKey = lagosDayKey();
  const dayKeys = dayKeysForWindow(todayKey, windowDays);
  const fromKey = dayKeys[0];
  const start = lagosDayStartUtc(fromKey);
  const end = lagosDayStartUtc(shiftDayKey(todayKey, 1));
  const windowMatch = { createdAt: { $gte: start, $lt: end } };

  const [facets = {}] = await TopicGeneratorEvent.aggregate([
    { $match: windowMatch },
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              signedInEvents: {
                $sum: { $cond: [{ $ne: [{ $ifNull: ['$user', null] }, null] }, 1, 0] }
              },
              gapAssisted: {
                $sum: { $cond: [{ $eq: ['$usedAiGap', true] }, 1, 0] }
              },
              lastEventAt: { $max: '$createdAt' }
            }
          }
        ],
        uniqueUsers: [
          { $match: { user: { $ne: null } } },
          { $group: { _id: '$user' } },
          { $count: 'count' }
        ],
        uniqueVisitors: [
          { $match: { visitor: { $nin: ['', null] } } },
          { $group: { _id: '$visitor' } },
          { $count: 'count' }
        ],
        bySource: [
          {
            $group: {
              _id: '$source',
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              lastEventAt: { $max: '$createdAt' }
            }
          },
          { $sort: { events: -1 } }
        ],
        byDay: [
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: '$createdAt',
                  timezone: 'Africa/Lagos'
                }
              },
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } }
            }
          }
        ],
        byDepartment: [
          {
            $group: {
              _id: academicValueExpr('department'),
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              lastEventAt: { $max: '$createdAt' }
            }
          },
          { $match: { _id: { $ne: null } } },
          { $sort: { events: -1, topics: -1 } },
          { $limit: 25 }
        ],
        byFaculty: [
          {
            $group: {
              _id: academicValueExpr('faculty'),
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              lastEventAt: { $max: '$createdAt' }
            }
          },
          { $match: { _id: { $ne: null } } },
          { $sort: { events: -1, topics: -1 } },
          { $limit: 25 }
        ],
        byUniversity: [
          {
            $group: {
              _id: academicValueExpr('university'),
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              lastEventAt: { $max: '$createdAt' }
            }
          },
          { $match: { _id: { $ne: null } } },
          { $sort: { events: -1, topics: -1 } },
          { $limit: 25 }
        ],
        topTopics: [
          { $unwind: '$topics' },
          { $match: { topics: { $nin: ['', null] } } },
          {
            $group: {
              _id: { $toLower: { $trim: { input: '$topics' } } },
              title: { $first: '$topics' },
              count: { $sum: 1 },
              lastSeen: { $max: '$createdAt' }
            }
          },
          { $match: { _id: { $nin: ['', null] } } },
          { $sort: { count: -1, lastSeen: -1 } },
          { $limit: 40 }
        ],
        topFocus: [
          { $match: { focus: { $nin: ['', null] } } },
          { $addFields: { focusLength: { $strLenCP: '$focus' } } },
          { $match: { focusLength: { $lte: 80 } } },
          {
            $group: {
              _id: { $toLower: { $trim: { input: '$focus' } } },
              focus: { $first: '$focus' },
              count: { $sum: 1 },
              lastSeen: { $max: '$createdAt' }
            }
          },
          { $match: { _id: { $nin: ['', null] } } },
          { $sort: { count: -1, lastSeen: -1 } },
          { $limit: 20 }
        ],
        topUsers: [
          { $match: { user: { $ne: null } } },
          {
            $group: {
              _id: '$user',
              events: { $sum: 1 },
              topics: { $sum: { $ifNull: ['$topicCount', 0] } },
              lastEventAt: { $max: '$createdAt' }
            }
          },
          { $sort: { events: -1, topics: -1 } },
          { $limit: 20 },
          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'account'
            }
          },
          { $unwind: { path: '$account', preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 0,
              userId: '$_id',
              name: { $ifNull: ['$account.name', 'Deleted user'] },
              email: { $ifNull: ['$account.email', ''] },
              university: { $ifNull: ['$account.university', ''] },
              faculty: { $ifNull: ['$account.faculty', ''] },
              department: { $ifNull: ['$account.department', ''] },
              events: 1,
              topics: 1,
              lastEventAt: 1
            }
          }
        ],
        recent: [
          { $sort: { createdAt: -1 } },
          { $limit: 80 },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'account'
            }
          },
          { $unwind: { path: '$account', preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 0,
              source: 1,
              university: { $ifNull: ['$university', ''] },
              faculty: { $ifNull: ['$faculty', ''] },
              department: { $ifNull: ['$department', ''] },
              focus: { $ifNull: ['$focus', ''] },
              topicCount: { $ifNull: ['$topicCount', 0] },
              topics: { $slice: [{ $ifNull: ['$topics', []] }, 6] },
              usedAiGap: { $ifNull: ['$usedAiGap', false] },
              createdAt: 1,
              anonymous: { $eq: [{ $ifNull: ['$user', null] }, null] },
              user: {
                name: { $ifNull: ['$account.name', ''] },
                email: { $ifNull: ['$account.email', ''] }
              }
            }
          }
        ]
      }
    }
  ]);

  const overview = facets.overview?.[0] || {};
  const events = overview.events || 0;
  const signedInEvents = overview.signedInEvents || 0;
  const sourceRows = (facets.bySource || []).map((row) => ({
    source: row._id,
    events: row.events || 0,
    topics: row.topics || 0,
    lastEventAt: row.lastEventAt || null
  }));
  const sourceCount = (name) => sourceRows.find((row) => row.source === name)?.events || 0;

  const byDay = new Map(dayKeys.map((day) => [day, { day, events: 0, topics: 0 }]));
  (facets.byDay || []).forEach((row) => {
    const bucket = byDay.get(row._id);
    if (!bucket) return;
    bucket.events = row.events || 0;
    bucket.topics = row.topics || 0;
  });

  const academicRows = (rows = []) => rows
    .filter((row) => row?._id)
    .map((row) => ({
      name: cleanAcademicValue(row._id) || row._id,
      events: row.events || 0,
      topics: row.topics || 0,
      lastEventAt: row.lastEventAt || null
    }));

  return {
    days: windowDays,
    timezone: 'Africa/Lagos',
    window: {
      from: fromKey,
      to: todayKey,
      start: start.toISOString(),
      end: end.toISOString()
    },
    totals: {
      events,
      topics: overview.topics || 0,
      signedInEvents,
      anonymousEvents: Math.max(0, events - signedInEvents),
      uniqueUsers: facets.uniqueUsers?.[0]?.count || 0,
      uniqueVisitors: facets.uniqueVisitors?.[0]?.count || 0,
      gapAssisted: overview.gapAssisted || 0,
      bankEvents: sourceCount('bank'),
      gapEvents: sourceCount('gap'),
      chatEvents: sourceCount('ai_chat'),
      apiEvents: sourceCount('ai_generate'),
      lastEventAt: overview.lastEventAt || null
    },
    bySource: sourceRows,
    byDay: dayKeys.map((day) => byDay.get(day)),
    byDepartment: academicRows(facets.byDepartment),
    byFaculty: academicRows(facets.byFaculty),
    byUniversity: academicRows(facets.byUniversity),
    topTopics: (facets.topTopics || []).map((row) => ({
      title: row.title,
      count: row.count || 0,
      lastSeen: row.lastSeen || null
    })),
    topFocus: (facets.topFocus || []).map((row) => ({
      focus: row.focus,
      count: row.count || 0,
      lastSeen: row.lastSeen || null
    })),
    topUsers: facets.topUsers || [],
    recent: facets.recent || []
  };
};

module.exports = {
  MAX_DAYS,
  DEFAULT_DAYS,
  parseWindowDays,
  cleanAcademicValue,
  dayKeysForWindow,
  academicValueExpr,
  getTopicGeneratorStats
};
