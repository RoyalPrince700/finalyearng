const express = require('express');
const {
  getHelpArticles,
  getHelpSuggestions,
  getHelpArticle,
  askFyn,
  getHelpQuestions,
  submitHelpFeedback,
  getHelpAnalytics
} = require('../controllers/helpController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public knowledge base used by the FYN helper popup
router.get('/articles', getHelpArticles);
router.get('/articles/:slug', getHelpArticle);
router.get('/suggestions', getHelpSuggestions);
router.post('/ask', optionalAuth, askFyn);
router.post('/feedback', optionalAuth, submitHelpFeedback);

// Admin: see what students ask FYN (unanswered questions become new guides)
router.get('/questions', protect, authorize('admin'), getHelpQuestions);
router.get('/analytics', protect, authorize('admin'), getHelpAnalytics);

module.exports = router;
