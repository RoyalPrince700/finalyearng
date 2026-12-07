const mongoose = require('mongoose');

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
    maxlength: 24,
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
  }
}, {
  timestamps: true
});

surveySchema.index({ project: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Survey', surveySchema);
