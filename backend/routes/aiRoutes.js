const express = require('express');
const {
  generateProjectTopics,
  generateProjectChapter,
  generateProjectPreliminaryPages,
  generateProjectOutline,
  aiChatReview,
  aiReviseChapter,
  aiChatTopicGeneration,
  logTopicBankServe,
  supplementProjectTopics,
  getAIModels
} = require('../controllers/aiController');
const { protect, requireVerifiedEmail, optionalAuth } = require('../middleware/auth');
const { dedupeAiRequest } = require('../middleware/aiRequestGuard');

const router = express.Router();

// Public and short. The topic page only calls this when the local bank cannot cover an interest.
router.post('/topics/gap', dedupeAiRequest, supplementProjectTopics);
// Local bank serve telemetry (0 tokens). Optional auth attributes a user when signed in.
router.post('/topics/bank', optionalAuth, logTopicBankServe);

// All other AI routes require authentication
router.use(protect);
router.use(requireVerifiedEmail);
router.use(dedupeAiRequest);

// AI functionality routes
router.post('/topics', generateProjectTopics);
router.post('/generate', generateProjectChapter);
router.post('/preliminary', generateProjectPreliminaryPages);
router.post('/outline', generateProjectOutline);
router.post('/chat', aiChatReview);
router.post('/revise', aiReviseChapter);
router.post('/chat/topic-generation', aiChatTopicGeneration);
router.get('/models', getAIModels);

// TODO: Add streaming chat routes
// TODO: Add conversation history routes
// TODO: Add model switching routes

module.exports = router;
