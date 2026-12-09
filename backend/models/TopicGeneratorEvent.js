const mongoose = require('mongoose');

/**
 * One row per topic-generator use: a local bank page view, an AI gap fill,
 * the topic chat, or the topic API. Unlike AiRequestLog (tokens and spend),
 * this keeps the academic context and the actual titles students saw, so the
 * admin dashboard can answer "who generates what, where".
 *
 * `visitor` is a SHA-256 hash of IP + user agent (with a server-side salt),
 * never a raw IP. Signed-in
 * events carry `user` as well, so the admin page can show both unique accounts
 * and anonymous visitors without storing personal browsing data.
 */
const topicGeneratorEventSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  visitor: {
    type: String,
    trim: true,
    default: ''
  },
  source: {
    type: String,
    enum: ['bank', 'gap', 'ai_chat', 'ai_generate'],
    required: true,
    index: true
  },
  university: {
    type: String,
    trim: true,
    maxlength: 180,
    default: ''
  },
  faculty: {
    type: String,
    trim: true,
    maxlength: 160,
    default: ''
  },
  department: {
    type: String,
    trim: true,
    maxlength: 140,
    default: ''
  },
  focus: {
    type: String,
    trim: true,
    maxlength: 240,
    default: ''
  },
  topics: {
    type: [String],
    default: []
  },
  topicCount: {
    type: Number,
    default: 0
  },
  usedAiGap: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

topicGeneratorEventSchema.index({ createdAt: -1 });
topicGeneratorEventSchema.index({ department: 1, createdAt: -1 });
topicGeneratorEventSchema.index({ faculty: 1, createdAt: -1 });
topicGeneratorEventSchema.index({ university: 1, createdAt: -1 });

module.exports = mongoose.model('TopicGeneratorEvent', topicGeneratorEventSchema);
