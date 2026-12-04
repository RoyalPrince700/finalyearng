const mongoose = require('mongoose');

const aiQuotaCounterSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  kind: {
    type: String,
    enum: ['user', 'deepseek'],
    required: true,
    index: true
  },
  dayKey: {
    type: String,
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  count: {
    type: Number,
    default: 0,
    min: 0
  }
}, { timestamps: true });

aiQuotaCounterSchema.index({ kind: 1, dayKey: 1 });

module.exports = mongoose.model('AiQuotaCounter', aiQuotaCounterSchema);
