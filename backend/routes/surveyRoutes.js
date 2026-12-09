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

const router = express.Router();

// Public respondent endpoints (no auth)
router.get('/public/:slug', getPublicSurvey);
router.post('/public/:slug/submit', submitPublicSurvey);

// Authenticated student endpoints
router.use(protect);
router.use(requireVerifiedEmail);

router.post('/generate/:projectId', generateSurvey);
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
