const express = require('express');
const {
  analyzeSurvey,
  saveSurveyHypotheses,
  importDataset,
  analyzeDataset,
  saveDatasetHypotheses,
  listProjectAnalysis,
  deleteDataset
} = require('../controllers/analysisController');
const { protect, requireVerifiedEmail } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(requireVerifiedEmail);

router.get('/project/:projectId', listProjectAnalysis);
router.post('/project/:projectId/import', importDataset);

router.get('/survey/:surveyId', analyzeSurvey);
router.put('/survey/:surveyId/hypotheses', saveSurveyHypotheses);

router.get('/dataset/:datasetId', analyzeDataset);
router.put('/dataset/:datasetId/hypotheses', saveDatasetHypotheses);
router.delete('/dataset/:datasetId', deleteDataset);

module.exports = router;
