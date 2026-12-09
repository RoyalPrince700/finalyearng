const express = require('express');
const { getAiUsage, getTopicGeneratorUsage } = require('../controllers/adminController');
const { protect, authorize, requireVerifiedEmail } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(requireVerifiedEmail);
router.use(authorize('admin'));

router.get('/ai-usage', getAiUsage);
router.get('/topic-generator', getTopicGeneratorUsage);

module.exports = router;
