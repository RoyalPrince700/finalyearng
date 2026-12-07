const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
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
  content: {
    type: String,
    required: true
  },
  wordCount: {
    type: Number,
    default: 0
  },
  summary: {
    type: String,
    maxlength: 1600,
    default: ''
  },
  objectives: {
    type: String,
    maxlength: 4000,
    default: ''
  },
  researchQuestions: {
    type: String,
    maxlength: 4000,
    default: ''
  },
  hypotheses: {
    type: String,
    maxlength: 4000,
    default: ''
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
});

// High-level plan/outline for each chapter (1–5)
const chapterPlanSchema = new mongoose.Schema({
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
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  }
});

const chatMessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  // 0 = whole-project / overview chat, 1–5 = chapter-specific chat
  chapterNumber: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  nextChapter: {
    type: Number,
    min: 1,
    max: 5
  },
  continuationLabel: {
    type: String,
    maxlength: 80
  },
  // revision = an edit of a chapter the student already added
  kind: {
    type: String,
    enum: ['chat', 'revision'],
    default: 'chat'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const savedContentSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['Preliminary', 'Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Reference'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  savedAt: {
    type: Date,
    default: Date.now
  }
});

const projectSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a project title'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  topic: {
    type: String,
    required: [true, 'Please add a project topic'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
    trim: true
  },
  domain: {
    type: String,
    trim: true
  },
  keywords: [{
    type: String,
    trim: true
  }],
  chapters: [chapterSchema],
  // High-level project outline generated from the topic
  outline: {
    generatedAt: {
      type: Date
    },
    overview: {
      type: String
    },
    chapters: [chapterPlanSchema]
  },
  // Full conversation history across overview + chapter-specific chats
  chatHistory: [chatMessageSchema],
  savedContents: [savedContentSchema],
  // Topic vs department study-setting confirmation before Chapter 1
  studySettingAlignment: {
    status: {
      type: String,
      enum: ['unchecked', 'aligned', 'awaiting', 'resolved'],
      default: 'unchecked'
    },
    preference: {
      type: String,
      enum: ['follow_topic', 'follow_department', 'custom'],
      default: undefined
    },
    customSetting: {
      type: String,
      maxlength: 160,
      default: ''
    },
    topicFingerprint: {
      type: String,
      default: ''
    },
    departmentFingerprint: {
      type: String,
      default: ''
    },
    topicSettingLabel: {
      type: String,
      default: ''
    },
    departmentLabel: {
      type: String,
      default: ''
    }
  },
  // Locked campus geography for Chapters 1–5 (esp. Chapter 3 study setting)
  geoContext: {
    university: {
      type: String,
      trim: true,
      maxlength: 160,
      default: ''
    },
    state: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    hostCity: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    lgas: [{
      type: String,
      trim: true,
      maxlength: 80
    }],
    localInstitutions: [{
      type: String,
      trim: true,
      maxlength: 160
    }]
  },
  // Compact Chapter 1 pillars for later chapters, questionnaire, and survey alignment
  chapter1Summary: {
    problemSummary: {
      type: String,
      maxlength: 1200,
      default: ''
    },
    aim: {
      type: String,
      maxlength: 1000,
      default: ''
    },
    objectives: [{
      type: String,
      maxlength: 1000
    }],
    researchQuestions: [{
      type: String,
      maxlength: 1000
    }],
    hypotheses: [{
      type: String,
      maxlength: 1000
    }],
    scopeAndPopulation: {
      type: String,
      maxlength: 1000,
      default: ''
    }
  },
  status: {
    type: String,
    enum: ['draft', 'in-progress', 'completed'],
    default: 'draft'
  },
  // imported = the student added chapters they had already written
  source: {
    type: String,
    enum: ['generated', 'imported'],
    default: 'generated'
  },
  totalWordCount: {
    type: Number,
    default: 0
  },
  lastSaved: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update lastSaved when project is modified
projectSchema.pre('save', function(next) {
  this.lastSaved = new Date();
  next();
});

// Calculate total word count
projectSchema.methods.calculateTotalWordCount = function() {
  this.totalWordCount = this.chapters.reduce((total, chapter) => {
    return total + (chapter.wordCount || 0);
  }, 0);
};

module.exports = mongoose.model('Project', projectSchema);
