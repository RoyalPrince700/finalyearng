const { getAiUsageStats } = require('../services/aiUsageStats');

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

module.exports = {
  getAiUsage
};
