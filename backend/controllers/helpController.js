const mongoose = require('mongoose');
const HelpArticle = require('../models/HelpArticle');
const HelpQuestion = require('../models/HelpQuestion');
const { searchHelp, normalize } = require('../services/helpSearch');
const { HELP_CATEGORY_ORDER } = require('../data/helpArticles');

const MAX_QUESTION_LENGTH = 400;

const serializeArticle = (article) => ({
  slug: article.slug,
  title: article.title,
  category: article.category,
  summary: article.summary,
  keywords: article.keywords || [],
  steps: (article.steps || []).map((step) => ({
    title: step.title || '',
    body: step.body
  })),
  tips: article.tips || [],
  links: article.links || [],
  relatedSlugs: article.relatedSlugs || [],
  suggested: Boolean(article.suggested),
  order: article.order || 0
});

const loadActiveArticles = () => (
  HelpArticle.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean()
);

const groupByCategory = (articles) => {
  const groups = new Map();
  articles.forEach((article) => {
    if (!groups.has(article.category)) groups.set(article.category, []);
    groups.get(article.category).push(serializeArticle(article));
  });

  const known = HELP_CATEGORY_ORDER.filter((name) => groups.has(name));
  const extra = [...groups.keys()].filter((name) => !HELP_CATEGORY_ORDER.includes(name));

  return [...known, ...extra].map((name) => ({
    name,
    articles: groups.get(name)
  }));
};

const startersFor = (articles) => {
  const featured = articles.filter((article) => article.suggested);
  const pool = featured.length >= 3 ? featured : articles.slice(0, 4);
  return pool
    .flatMap((article) => (article.questions && article.questions.length
      ? [article.questions[0]]
      : [article.title]))
    .slice(0, 6);
};

// @desc    List every active help guide, grouped by category
// @route   GET /api/help/articles
// @access  Public
const getHelpArticles = async (req, res) => {
  try {
    const articles = await loadActiveArticles();
    res.json({
      success: true,
      data: {
        total: articles.length,
        categories: groupByCategory(articles),
        articles: articles.map(serializeArticle),
        starters: startersFor(articles)
      }
    });
  } catch (error) {
    console.error('Failed to load help articles:', error);
    res.status(500).json({
      success: false,
      message: 'Could not load the FYN help guide'
    });
  }
};

// @desc    Quick-start questions and categories for the FYN popup
// @route   GET /api/help/suggestions
// @access  Public
const getHelpSuggestions = async (req, res) => {
  try {
    const articles = await loadActiveArticles();
    res.json({
      success: true,
      data: {
        starters: startersFor(articles),
        categories: groupByCategory(articles).map((group) => ({
          name: group.name,
          count: group.articles.length
        }))
      }
    });
  } catch (error) {
    console.error('Failed to load FYN suggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Could not load FYN suggestions'
    });
  }
};

// @desc    One help guide by slug
// @route   GET /api/help/articles/:slug
// @access  Public
const getHelpArticle = async (req, res) => {
  try {
    const article = await HelpArticle.findOne({
      slug: String(req.params.slug || '').toLowerCase(),
      isActive: true
    }).lean();

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'That FYN guide was not found'
      });
    }

    const related = article.relatedSlugs?.length
      ? await HelpArticle.find({
        slug: { $in: article.relatedSlugs },
        isActive: true
      }).lean()
      : [];

    res.json({
      success: true,
      data: {
        article: serializeArticle(article),
        related: related.map(serializeArticle)
      }
    });
  } catch (error) {
    console.error('Failed to load help article:', error);
    res.status(500).json({
      success: false,
      message: 'Could not load that FYN guide'
    });
  }
};

// @desc    Ask FYN a platform question and get the best guide
// @route   POST /api/help/ask
// @access  Public
const askFyn = async (req, res) => {
  const rawQuestion = typeof req.body?.question === 'string' ? req.body.question : '';
  const question = rawQuestion.trim().slice(0, MAX_QUESTION_LENGTH);

  if (question.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Type a question so FYN can help'
    });
  }

  try {
    const articles = await loadActiveArticles();
    const { matched, best, alternatives } = searchHelp(articles, question, { limit: 3 });

    const article = best ? serializeArticle(best.article) : null;
    const related = alternatives.map(serializeArticle);
    const starters = startersFor(articles);

    const answer = matched
      ? {
        matched: true,
        question,
        article,
        alternatives: related,
        starters,
        message: article.summary
      }
      : {
        matched: false,
        question,
        article: null,
        alternatives: related,
        starters,
        message:
          'I could not find a guide for that yet. Try asking about generating topics, writing chapters, questionnaires, downloads, your account or a common problem — or browse all guides.'
      };

    // Keep a backlog of what students ask, especially unanswered questions.
    // The id is returned so the "Was this helpful?" buttons can vote on it.
    let logged = null;
    try {
      logged = await HelpQuestion.create({
        question,
        normalized: normalize(question),
        matchedSlug: article?.slug || '',
        score: best?.score || 0,
        matched,
        user: req.user?._id || null
      });
    } catch (logError) {
      console.warn('Could not log FYN question:', logError.message);
    }

    res.json({
      success: true,
      data: {
        ...answer,
        questionId: logged ? String(logged._id) : ''
      }
    });
  } catch (error) {
    console.error('FYN answer failed:', error);
    res.status(500).json({
      success: false,
      message: 'FYN could not answer that right now. Please try again.'
    });
  }
};

// @desc    Questions students asked FYN, for improving the knowledge base
// @route   GET /api/help/questions
// @access  Private/Admin
const getHelpQuestions = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const filter = req.query.unmatched === 'true' ? { matched: false } : {};

    const [entries, total, unmatched] = await Promise.all([
      HelpQuestion.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
      HelpQuestion.countDocuments({}),
      HelpQuestion.countDocuments({ matched: false })
    ]);

    res.json({
      success: true,
      data: {
        entries,
        total,
        unmatched
      }
    });
  } catch (error) {
    console.error('Failed to load FYN questions:', error);
    res.status(500).json({
      success: false,
      message: 'Could not load FYN question logs'
    });
  }
};

// @desc    Store the student's "Was this helpful?" vote on one FYN answer
// @route   POST /api/help/feedback
// @access  Public
const submitHelpFeedback = async (req, res) => {
  const questionId = String(req.body?.questionId || '').trim();
  const { helpful } = req.body || {};

  if (typeof helpful !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Tell FYN whether the answer was helpful'
    });
  }

  if (!mongoose.isValidObjectId(questionId)) {
    return res.status(400).json({
      success: false,
      message: 'That FYN answer could not be found'
    });
  }

  try {
    const feedbackAt = new Date();
    const updated = await HelpQuestion.findByIdAndUpdate(
      questionId,
      { helpful, feedbackAt },
      { new: true }
    ).select('_id').lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'That FYN answer could not be found'
      });
    }

    res.json({
      success: true,
      data: { questionId, helpful, feedbackAt }
    });
  } catch (error) {
    console.error('Failed to save FYN feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Could not save your feedback right now'
    });
  }
};

const ANALYTICS_RANGES = [0, 1, 7, 30, 90];
const EMPTY_TOTALS = {
  asked: 0,
  matched: 0,
  unmatched: 0,
  helpful: 0,
  notHelpful: 0,
  votes: 0,
  helpfulRate: 0,
  answerRate: 0
};

const withRates = (row) => {
  const votes = row.helpful + row.notHelpful;
  return {
    ...row,
    votes,
    helpfulRate: votes ? Math.round((row.helpful / votes) * 100) : 0
  };
};

// @desc    FYN analytics: most asked questions, helpful votes, guide coverage
// @route   GET /api/help/analytics?days=30
// @access  Private/Admin
const getHelpAnalytics = async (req, res) => {
  try {
    const requested = Number(req.query.days);
    const days = ANALYTICS_RANGES.includes(requested) ? requested : 30;
    const baseMatch = days > 0
      ? { createdAt: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) } }
      : {};

    const [totalsRows, topQuestions, topArticles, daily, recent, unmatchedRecent] = await Promise.all([
      HelpQuestion.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: null,
            asked: { $sum: 1 },
            matched: { $sum: { $cond: ['$matched', 1, 0] } },
            unmatched: { $sum: { $cond: ['$matched', 0, 1] } },
            helpful: { $sum: { $cond: [{ $eq: ['$helpful', true] }, 1, 0] } },
            notHelpful: { $sum: { $cond: [{ $eq: ['$helpful', false] }, 1, 0] } }
          }
        }
      ]),
      HelpQuestion.aggregate([
        { $match: { ...baseMatch, normalized: { $type: 'string', $ne: '' } } },
        { $sort: { createdAt: 1 } },
        {
          $group: {
            _id: '$normalized',
            count: { $sum: 1 },
            matched: { $sum: { $cond: ['$matched', 1, 0] } },
            helpful: { $sum: { $cond: [{ $eq: ['$helpful', true] }, 1, 0] } },
            notHelpful: { $sum: { $cond: [{ $eq: ['$helpful', false] }, 1, 0] } },
            sample: { $first: '$question' },
            matchedSlug: { $last: '$matchedSlug' },
            lastAsked: { $max: '$createdAt' }
          }
        },
        { $sort: { count: -1, lastAsked: -1 } },
        { $limit: 20 }
      ]),
      HelpQuestion.aggregate([
        { $match: { ...baseMatch, matchedSlug: { $type: 'string', $ne: '' } } },
        {
          $group: {
            _id: '$matchedSlug',
            count: { $sum: 1 },
            helpful: { $sum: { $cond: [{ $eq: ['$helpful', true] }, 1, 0] } },
            notHelpful: { $sum: { $cond: [{ $eq: ['$helpful', false] }, 1, 0] } },
            lastAsked: { $max: '$createdAt' }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 20 }
      ]),
      HelpQuestion.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
            helpful: { $sum: { $cond: [{ $eq: ['$helpful', true] }, 1, 0] } },
            notHelpful: { $sum: { $cond: [{ $eq: ['$helpful', false] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      HelpQuestion.find(baseMatch)
        .sort({ createdAt: -1 })
        .limit(40)
        .select('question matched matchedSlug helpful feedbackAt createdAt')
        .lean(),
      HelpQuestion.find({ ...baseMatch, matched: false })
        .sort({ createdAt: -1 })
        .limit(15)
        .select('question normalized score createdAt')
        .lean()
    ]);

    const totalsRow = totalsRows[0] || {
      asked: 0, matched: 0, unmatched: 0, helpful: 0, notHelpful: 0
    };
    delete totalsRow._id;
    const totals = withRates({ ...EMPTY_TOTALS, ...totalsRow });
    totals.answerRate = totals.asked ? Math.round((totals.matched / totals.asked) * 100) : 0;

    // Attach guide titles to the "which guides get asked for" table.
    const slugs = topArticles.map((row) => row._id).filter(Boolean);
    const titleRows = slugs.length
      ? await HelpArticle.find({ slug: { $in: slugs } })
        .select('slug title category')
        .lean()
      : [];
    const titles = new Map(titleRows.map((row) => [row.slug, row]));

    res.json({
      success: true,
      data: {
        days,
        totals,
        topQuestions: topQuestions.map((row) => withRates(row)),
        topArticles: topArticles.map((row) => {
          const guide = titles.get(row._id);
          return withRates({
            slug: row._id,
            title: guide?.title || row._id,
            category: guide?.category || 'Removed guide',
            count: row.count,
            helpful: row.helpful,
            notHelpful: row.notHelpful,
            lastAsked: row.lastAsked
          });
        }),
        daily: daily.map((row) => ({
          date: row._id,
          count: row.count,
          helpful: row.helpful,
          notHelpful: row.notHelpful
        })),
        recent,
        unmatchedRecent
      }
    });
  } catch (error) {
    console.error('Failed to build FYN analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Could not load FYN analytics'
    });
  }
};

module.exports = {
  getHelpArticles,
  getHelpSuggestions,
  getHelpArticle,
  askFyn,
  getHelpQuestions,
  submitHelpFeedback,
  getHelpAnalytics
};
