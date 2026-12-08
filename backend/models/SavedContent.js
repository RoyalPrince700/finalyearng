const mongoose = require('mongoose');
const { SAVED_CATEGORIES } = require('../constants/savedContent');

// One preliminary page inside the "Preliminary" saved-content document, so a
// page saved in the editor or the chat can be pulled back into the right page.
const savedPageSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    trim: true
  },
  label: {
    type: String,
    trim: true,
    default: ''
  },
  content: {
    type: String,
    required: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const savedContentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // The project this section belongs to. A document saved without a project is
  // "global" (project: null) and acts as the fallback for every project.
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  category: {
    type: String,
    enum: SAVED_CATEGORIES,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  // Only used by the "Preliminary" category: the saved pages behind content.
  pages: {
    type: [savedPageSchema],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  // Kept for the older Saved Content screen, which reads savedAt.
  savedAt: {
    type: Date,
    default: Date.now
  }
});

// Exactly one document per user + section + project. The unique index is what
// stops two concurrent saves (autosave + chat "Save") from creating duplicates.
// Use `ensureSavedContentIntegrity()` to dedupe old rows before it is built.
savedContentSchema.index({ user: 1, category: 1, project: 1 }, { unique: true });

// Keep both timestamps in step so every screen shows the real "last saved" time.
savedContentSchema.pre('save', function(next) {
  const now = new Date();
  this.lastModified = now;
  this.savedAt = now;
  next();
});

const SavedContent = mongoose.model('SavedContent', savedContentSchema);

SavedContent.SAVED_CATEGORIES = SAVED_CATEGORIES;

module.exports = SavedContent;
