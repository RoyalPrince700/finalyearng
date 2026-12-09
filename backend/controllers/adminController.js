const { getAiUsageStats } = require('../services/aiUsageStats');
const { getTopicGeneratorStats } = require('../services/topicGeneratorStats');

// @desc    AI token spend, cache hit rate, and DeepSeek daily quota
// @route   GET /api/admin/ai-usage
// @access  Private/Admin
const getAiUsage = async (req, res) => {
  try {
    const summary = await getAiUsageStats({ days: req.query.days });
    res.json({
      success: true,
      ...summary
    });
  } catch (error) {
    console.error('AI usage stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load AI usage stats',
      error: error.message
    });
  }
};

// @desc    Topic generator behavior: topics, universities, faculties, departments
// @route   GET /api/admin/topic-generator
// @access  Private/Admin
const getTopicGeneratorUsage = async (req, res) => {
  try {
    const summary = await getTopicGeneratorStats({ days: req.query.days });
    res.json({
      success: true,
      ...summary
    });
  } catch (error) {
    console.error('Topic generator stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load topic generator stats',
      error: error.message
    });
  }
};

module.exports = {
  getAiUsage,
  getTopicGeneratorUsage
};
