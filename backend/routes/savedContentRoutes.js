const express = require('express');
const {
  saveContent,
  getSavedContents,
  deleteSavedContent
} = require('../controllers/savedContentController');
const { protect, requireVerifiedEmail } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(requireVerifiedEmail);

router.route('/')
  .post(saveContent)
  .get(getSavedContents);

router.route('/:id')
  .delete(deleteSavedContent);

module.exports = router;

