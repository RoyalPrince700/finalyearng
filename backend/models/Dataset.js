const mongoose = require('mongoose');
const hypothesisTestSchema = require('./hypothesisTestSchema');

const datasetSchema = new mongoose.Schema({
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
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  columns: [{
    key: { type: String, trim: true, maxlength: 200 },
    label: { type: String, trim: true, maxlength: 200 }
  }],
  // Rows are kept as plain objects keyed by column key. A final year dataset is
  // small, and this keeps imported data from being confused with collected
  // questionnaire responses.
  rows: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  rowCount: {
    type: Number,
    default: 0
  },
  hypothesisTests: {
    type: [hypothesisTestSchema],
    default: []
  }
}, { timestamps: true });

datasetSchema.index({ project: 1, user: 1, createdAt: 1 });

module.exports = mongoose.model('Dataset', datasetSchema);
module.exports.hypothesisTestSchema = hypothesisTestSchema;
