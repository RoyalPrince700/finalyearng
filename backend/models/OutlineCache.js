const mongoose = require('mongoose');

const outlineChapterSchema = new mongoose.Schema({
  chapterNumber: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  summary: {
    type: String,
    required: true
  }
}, { _id: false });

const outlineCacheSchema = new mongoose.Schema({
  topicKey: {
    type: String,
    required: true,
    index: true
  },
  departmentKey: {
    type: String,
    required: true,
    index: true
  },
  topicOriginal: {
    type: String,
    default: ''
  },
  departmentOriginal: {
    type: String,
    default: ''
  },
  overview: {
    type: String,
    default: ''
  },
  chapters: {
    type: [outlineChapterSchema],
    default: []
  },
  hitCount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastHitAt: {
    type: Date
  },
  source: {
    type: String,
    enum: ['gemini', 'deepseek', 'unknown'],
    default: 'unknown'
  }
}, { timestamps: true });

outlineCacheSchema.index({ departmentKey: 1, topicKey: 1 }, { unique: true });

module.exports = mongoose.model('OutlineCache', outlineCacheSchema);
