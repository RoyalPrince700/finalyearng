const mongoose = require('mongoose');

/**
 * One hypothesis mapped to the statistical test that answers it.
 *
 * Storing the mapping is what lets Chapter 4 report a real test statistic
 * instead of a placeholder: the analysis engine reads this and runs the test on
 * the actual data.
 */
const hypothesisTestSchema = new mongoose.Schema({
  hypothesisIndex: {
    type: Number,
    default: null
  },
  hypothesis: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },
  test: {
    type: String,
    enum: ['chi_square', 'pearson', 't_test', 'anova', 'regression', 'multiple_regression'],
    default: 'chi_square'
  },
  // Two-variable tests (chi-square, correlation, regression).
  first: { type: String, trim: true, default: '' },
  second: { type: String, trim: true, default: '' },
  // Group-comparison tests (t-test, ANOVA).
  group: { type: String, trim: true, default: '' },
  value: { type: String, trim: true, default: '' },
  // Multiple regression predictors.
  predictors: { type: [String], default: [] }
}, { _id: false });

module.exports = hypothesisTestSchema;
