const mongoose = require('mongoose');
const hypothesisTestSchema = require('./hypothesisTestSchema');

const surveyQuestionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    trim: true,
    maxlength: 40
  },
  section: {
    type: String,
    required: true,
    trim: true,
    maxlength: 8
  },
  objectiveRef: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },
  // The Chapter 1 research question this item answers. Chapter 4 builds one
  // 4.3 subsection per research question from this link.
  researchQuestion: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: ['single_choice', 'likert', 'text'],
    required: true
  },
  options: [{
    type: String,
    trim: true,
    maxlength: 120
  }],
  required: {
    type: Boolean,
    default: true
  }
}, { _id: false });

const surveySchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 80,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },
  isPublished: {
    type: Boolean,
    default: false,
    index: true
  },
  questions: {
    type: [surveyQuestionSchema],
    default: []
  },
  // Which statistical test answers each Chapter 1 hypothesis. Chapter 4 reads
  // this, so the chapter reports real statistics rather than a placeholder.
  hypothesisTests: {
    type: [hypothesisTestSchema],
    default: []
  }
}, {
  timestamps: true
});

surveySchema.index({ project: 1, user: 1, createdAt: 1 });

module.exports = mongoose.model('Survey', surveySchema);
