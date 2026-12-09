const mongoose = require('mongoose');

const aiRequestLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  provider_used: {
    type: String,
    enum: ['gemini', 'deepseek', 'cache', 'bank'],
    required: true
  },
  input_tokens: {
    type: Number,
    default: 0
  },
  output_tokens: {
    type: Number,
    default: 0
  },
  cached_tokens: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['success', 'error'],
    required: true
  },
  taskType: {
    type: String,
    default: ''
  }
}, { timestamps: true });

aiRequestLogSchema.index({ createdAt: -1 });
// Rolling per-user token budget reads the last 24 hours for one user.
aiRequestLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('AiRequestLog', aiRequestLogSchema);
