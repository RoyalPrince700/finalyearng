const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    // Signup only asks for email and password, so the name is collected
    // later in the Project info dialog.
    type: String,
    trim: true,
    default: '',
    maxlength: [120, 'Name cannot be more than 120 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  avatar: {
    type: String
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId;
    },
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password in queries
  },
  university: {
    type: String,
    trim: true,
    default: 'Not provided'
  },
  faculty: {
    type: String,
    trim: true,
    default: 'Not provided'
  },
  department: {
    type: String,
    trim: true,
    default: 'Not provided'
  },
  supervisorName: {
    type: String,
    trim: true,
    maxlength: [120, 'Supervisor name cannot be more than 120 characters'],
    default: ''
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailConfirmToken: {
    type: String,
    select: false
  },
  emailConfirmExpire: {
    type: Date,
    select: false
  },
  emailConfirmSentAt: {
    type: Date,
    select: false
  },
  resetPasswordToken: {
    type: String,
    select: false
  },
  resetPasswordExpire: {
    type: Date,
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'lecturer', 'admin'],
    default: 'student'
  },
  // Privacy control: when true, this student's projects, drafts and chats are
  // excluded from the internal improvement review described in the privacy
  // policy. Default false means "may be used, after identifying details are
  // stripped". The timestamp records when the choice was last changed, so we
  // can show that an opt-out was honoured.
  contentImprovementOptOut: {
    type: Boolean,
    default: false
  },
  contentImprovementUpdatedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) {
    return false;
  }

  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);
