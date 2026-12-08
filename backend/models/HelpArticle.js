const mongoose = require('mongoose');

// A single step in a how-to guide. Steps are rendered as a numbered list by FYN.
const helpStepSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    maxlength: 160,
    default: ''
  },
  body: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  }
}, { _id: false });

// A deep link into the platform that FYN can offer as a call to action.
const helpLinkSchema = new mongoose.Schema({
  label: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  path: {
    type: String,
    required: true,
    trim: true,
    maxlength: 400
  }
}, { _id: false });

/**
 * FYN's help knowledge base. Each document is one platform guide.
 * The FYN helper answers questions by retrieving and ranking these documents,
 * so the guide content can grow without touching the UI.
 */
const helpArticleSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 80,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
    index: true
  },
  summary: {
    type: String,
    required: true,
    trim: true,
    maxlength: 600
  },
  keywords: {
    type: [String],
    default: []
  },
  // Example ways a student might phrase this question. Used for matching.
  questions: {
    type: [String],
    default: []
  },
  steps: {
    type: [helpStepSchema],
    default: []
  },
  tips: {
    type: [String],
    default: []
  },
  links: {
    type: [helpLinkSchema],
    default: []
  },
  relatedSlugs: {
    type: [String],
    default: []
  },
  // Shown as quick-start chips when FYN opens.
  suggested: {
    type: Boolean,
    default: false,
    index: true
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, { timestamps: true });

helpArticleSchema.index({ category: 1, order: 1 });

module.exports = mongoose.model('HelpArticle', helpArticleSchema);
