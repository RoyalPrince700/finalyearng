const express = require('express');
const {
  generateSurvey,
  importSurveyFromChapter,
  getProjectSurvey,
  createSurvey,
  deleteSurvey,
  updateSurvey,
  publishSurvey,
  unpublishSurvey,
  getSurveyResults,
  getSurveyResponses,
  getPublicSurvey,
  submitPublicSurvey
} = require('../controllers/surveyController');
const { protect, requireVerifiedEmail } = require('../middleware/auth');
const { attachAiUserContext } = require('../middleware/aiRequestGuard');
const { enforceAiTokenQuota } = require('../middleware/aiQuotaGuard');

const router = express.Router();

// Public respondent endpoints (no auth)
router.get('/public/:slug', getPublicSurvey);
router.post('/public/:slug/submit', submitPublicSurvey);

// Authenticated student endpoints
router.use(protect);
router.use(requireVerifiedEmail);
// Questionnaire generation can spend AI tokens, so attribute them to the user
// and refuse the request once the day's token quota is used.
router.use(attachAiUserContext);

router.post('/generate/:projectId', enforceAiTokenQuota, generateSurvey);
router.post('/from-chapter/:projectId', importSurveyFromChapter);
router.get('/project/:projectId', getProjectSurvey);
router.post('/project/:projectId', createSurvey);
router.patch('/:surveyId/publish', publishSurvey);
router.patch('/:surveyId/unpublish', unpublishSurvey);
router.get('/:surveyId/results', getSurveyResults);
router.get('/:surveyId/responses', getSurveyResponses);
router.patch('/:surveyId', updateSurvey);
router.delete('/:surveyId', deleteSurvey);

module.exports = router;
