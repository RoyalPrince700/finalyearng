const mongoose = require('mongoose');

const surveyResponseSchema = new mongoose.Schema({
  survey: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey',
    required: true,
    index: true
  },
  answers: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

surveyResponseSchema.index({ survey: 1, submittedAt: -1 });

module.exports = mongoose.model('SurveyResponse', surveyResponseSchema);
