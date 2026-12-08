const mongoose = require('mongoose');

/**
 * Every question asked to FYN is logged. Questions FYN could not answer are
 * the backlog for new help articles, so the knowledge base keeps improving.
 */
const helpQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  normalized: {
    type: String,
    trim: true,
    maxlength: 500
  },
  matchedSlug: {
    type: String,
    trim: true,
    default: ''
  },
  score: {
    type: Number,
    default: 0
  },
  matched: {
    type: Boolean,
    default: false,
    index: true
  },
  // "Was this helpful?" vote. null = the student has not answered yet.
  helpful: {
    type: Boolean,
    default: null,
    index: true
  },
  feedbackAt: {
    type: Date,
    default: null
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

helpQuestionSchema.index({ createdAt: -1 });
helpQuestionSchema.index({ normalized: 1 });

module.exports = mongoose.model('HelpQuestion', helpQuestionSchema);
