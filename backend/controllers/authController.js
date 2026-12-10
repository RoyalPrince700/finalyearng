const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const Project = require('../models/Project');
const SavedContent = require('../models/SavedContent');
const Conversation = require('../models/Conversation');
const { mailConfig } = require('../mailtrap/config');
const {
  sendWelcomeEmail,
  sendConfirmEmail,
  sendForgotPasswordEmail
} = require('../mailtrap/mailer');
const { sanitizeGeoContext } = require('../utils/geoContext');

const CONFIRM_EMAIL_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_PASSWORD_TTL_MS = 60 * 60 * 1000;
const ACADEMIC_FALLBACK = 'Not provided';

/** Blank or placeholder academic details stay skippable; keep a readable fallback. */
const cleanAcademicValue = (value, max = 160) => {
  const text = String(value || '').trim().slice(0, max);
  const normalized = text.toLowerCase();
  if (!text || normalized === 'not provided' || normalized === 'not specified' || normalized === 'not set') {
    return ACADEMIC_FALLBACK;
  }
  return text;
};

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const issueEmailToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hashed: hashToken(token) };
};

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    // Signup asks for email and password only. The name, university, faculty
    // and department are collected later in the Project info dialog.
    const name = String(req.body.name || '').trim().slice(0, 120);
    const { email, password } = req.body;
    const projectTopic = String(req.body.projectTopic || '').trim().slice(0, 200);
    // University, faculty and department are optional so students can skip and
    // finish them later from Project info.
    const university = cleanAcademicValue(req.body.university);
    const faculty = cleanAcademicValue(req.body.faculty);
    const department = cleanAcademicValue(req.body.department);

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email and password'
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      university,
      faculty,
      department
    });

    const { token: confirmToken, hashed } = issueEmailToken();
    await User.updateOne(
      { _id: user._id },
      {
        emailConfirmToken: hashed,
        emailConfirmExpire: new Date(Date.now() + CONFIRM_EMAIL_TTL_MS),
        emailConfirmSentAt: new Date()
      }
    );

    if (projectTopic) {
      try {
        const geoContext = sanitizeGeoContext(req.body.geoContext);
        await Project.create({
          user: user._id,
          title: projectTopic,
          topic: projectTopic,
          department,
          ...(geoContext ? { geoContext } : {}),
          chapters: [],
          chatHistory: [],
          status: 'draft'
        });
      } catch (projectError) {
        console.error('Signup project error:', projectError);
      }
    }

    // `email_confirmed=1` and `signup_method` travel with the link so the
    // confirmation page can report the conversion to the pixel and analytics.
    const confirmUrl = `${mailConfig.actionUrl}/confirm-email?token=${confirmToken}&email_confirmed=1&signup_method=email`;

    try {
      await sendConfirmEmail({ name: user.name, email: user.email, confirmUrl });
    } catch (mailError) {
      console.error('Signup email error:', mailError.response || mailError.message);
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// @desc    Get public Google OAuth client ID
// @route   GET /api/auth/google/client-id
// @access  Public
const getGoogleClientId = async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({
      success: false,
      message: 'Google login is not configured'
    });
  }

  res.json({
    success: true,
    data: {
      clientId: process.env.GOOGLE_CLIENT_ID
    }
  });
};

// @desc    Authenticate user with Google and get token
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Google authorization code is required'
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Google login is not configured'
      });
    }

    const tokenParams = new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: 'postmessage',
      grant_type: 'authorization_code'
    });

    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', tokenParams, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const { id_token: idToken } = tokenResponse.data;
    if (!idToken) {
      return res.status(401).json({
        success: false,
        message: 'Google login failed'
      });
    }

    const googleResponse = await axios.get('https://oauth2.googleapis.com/tokeninfo', {
      params: {
        id_token: idToken
      }
    });

    const googleUser = googleResponse.data;
    if (googleUser.aud !== process.env.GOOGLE_CLIENT_ID || !['true', true].includes(googleUser.email_verified)) {
      return res.status(401).json({
        success: false,
        message: 'Google account could not be verified'
      });
    }

    let user = await User.findOne({ email: googleUser.email });
    // Only a brand-new Google account needs the welcome email and the signup
    // conversion event; returning users must not be counted again.
    const isNewUser = !user;

    if (user) {
      user.googleId = user.googleId || googleUser.sub;
      user.avatar = googleUser.picture || user.avatar;
      user.emailVerified = true;
      if (user.authProvider !== 'google') {
        user.authProvider = 'google';
      }
      await user.save();
    } else {
      user = await User.create({
        name: googleUser.name || googleUser.email.split('@')[0],
        email: googleUser.email,
        googleId: googleUser.sub,
        avatar: googleUser.picture,
        authProvider: 'google',
        emailVerified: true,
        university: 'Not provided',
        faculty: 'Not provided',
        department: 'Not provided'
      });

      try {
        await sendWelcomeEmail({ name: user.name, email: user.email });
      } catch (mailError) {
        console.error('Google welcome email error:', mailError.response || mailError.message);
      }
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Google login successful',
      data: {
        user,
        token,
        isNewUser
      }
    });
  } catch (error) {
    console.error('Google login error:', error.response?.data || error);
    res.status(500).json({
      success: false,
      message: error.response?.data?.error_description || 'Google login failed',
      error: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user data',
      error: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/auth/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
      error: error.message
    });
  }
};

// @desc    Update user role
// @route   PUT /api/auth/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role',
      error: error.message
    });
  }
};

// @desc    Delete a user (any admin)
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (String(userId) === String(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account from user management'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await Promise.all([
      Project.deleteMany({ user: userId }),
      SavedContent.deleteMany({ user: userId }),
      Conversation.deleteMany({ user: userId })
    ]);

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const isPlaceholder = (value) => {
      const normalized = String(value || '').trim().toLowerCase();
      return !normalized || normalized === 'not provided' || normalized === 'not specified';
    };

    // Only the name is required. University, faculty and department stay
    // optional so a student can skip them from signup or Project info.
    if (isPlaceholder(name)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name'
      });
    }

    // Build update object
    const updateFields = {
      name: name.trim()
    };

    if (req.body.university !== undefined) {
      updateFields.university = cleanAcademicValue(req.body.university);
    }
    if (req.body.faculty !== undefined) {
      updateFields.faculty = cleanAcademicValue(req.body.faculty);
    }
    if (req.body.department !== undefined) {
      updateFields.department = cleanAcademicValue(req.body.department);
    }

    if (req.body.supervisorName !== undefined) {
      updateFields.supervisorName = String(req.body.supervisorName || '').trim().slice(0, 120);
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Update current user's password
// @route   PUT /api/auth/password
// @access  Private
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your current password and a new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update password',
      error: error.message
    });
  }
};

// @desc    Update the current user's privacy preferences
// @route   PUT /api/auth/privacy
// @access  Private
// Deliberately does not require a verified email: a student must always be able
// to opt out of content-improvement use, even before they confirm their address.
const updatePrivacyPreferences = async (req, res) => {
  try {
    const { contentImprovementOptOut } = req.body;

    if (typeof contentImprovementOptOut !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'contentImprovementOptOut must be true or false'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        contentImprovementOptOut,
        contentImprovementUpdatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: contentImprovementOptOut
        ? 'Your work will no longer be used to improve FinalYearNG'
        : 'Your work may be used to improve FinalYearNG',
      data: user
    });
  } catch (error) {
    console.error('Update privacy preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update privacy preferences',
      error: error.message
    });
  }
};

// @desc    Delete current user account
// @route   DELETE /api/auth/account
// @access  Private
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await Promise.all([
      Project.deleteMany({ user: userId }),
      SavedContent.deleteMany({ user: userId }),
      Conversation.deleteMany({ user: userId })
    ]);

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account',
      error: error.message
    });
  }
};

// @desc    Send a password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address'
      });
    }

    const genericMessage = 'If an account exists for that email, a reset link is on the way.';
    const user = await User.findOne({ email });

    if (user) {
      const { token, hashed } = issueEmailToken();
      await User.updateOne(
        { _id: user._id },
        {
          resetPasswordToken: hashed,
          resetPasswordExpire: new Date(Date.now() + RESET_PASSWORD_TTL_MS)
        }
      );

      const resetUrl = `${mailConfig.actionUrl}/reset-password?token=${token}`;
      await sendForgotPasswordEmail({
        name: user.name,
        email: user.email,
        resetUrl
      });
    }

    res.json({
      success: true,
      message: genericMessage
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not send the reset email',
      error: error.message
    });
  }
};

// @desc    Reset password with a token from email
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a reset token and a new password'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const user = await User.findOne({
      resetPasswordToken: hashToken(token),
      resetPasswordExpire: { $gt: Date.now() }
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This reset link is invalid or has expired'
      });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated. You can sign in with the new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not reset the password',
      error: error.message
    });
  }
};

const CONFIRM_EMAIL_COOLDOWN_MS = 60 * 1000;

// @desc    Send a fresh confirmation link to the signed-in user
// @route   POST /api/auth/resend-confirmation
// @access  Private
const resendConfirmEmail = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+emailConfirmSentAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.emailVerified) {
      return res.json({
        success: true,
        message: 'This email is already confirmed'
      });
    }

    if (
      user.emailConfirmSentAt &&
      Date.now() - new Date(user.emailConfirmSentAt).getTime() < CONFIRM_EMAIL_COOLDOWN_MS
    ) {
      return res.status(429).json({
        success: false,
        message: 'Wait a minute before requesting another confirmation email'
      });
    }

    const { token: confirmToken, hashed } = issueEmailToken();
    // `email_confirmed=1` and `signup_method` travel with the link so the
    // confirmation page can report the conversion to the pixel and analytics.
    const confirmUrl = `${mailConfig.actionUrl}/confirm-email?token=${confirmToken}&email_confirmed=1&signup_method=email`;

    try {
      await sendConfirmEmail({ name: user.name, email: user.email, confirmUrl });
    } catch (mailError) {
      console.error('Resend confirmation email error:', mailError.response || mailError.message);
      return res.status(500).json({
        success: false,
        message: 'Could not send the confirmation email. Try again in a minute.'
      });
    }

    await User.updateOne(
      { _id: user._id },
      {
        emailConfirmToken: hashed,
        emailConfirmExpire: new Date(Date.now() + CONFIRM_EMAIL_TTL_MS),
        emailConfirmSentAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'Confirmation email sent. Open the link in that message.'
    });
  } catch (error) {
    console.error('Resend confirmation error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not send the confirmation email',
      error: error.message
    });
  }
};

// @desc    Confirm the email address used at signup
// @route   POST /api/auth/confirm-email
// @access  Public
const confirmEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Confirmation token is missing'
      });
    }

    const user = await User.findOne({
      emailConfirmToken: hashToken(token),
      emailConfirmExpire: { $gt: Date.now() }
    }).select('+emailConfirmToken +emailConfirmExpire');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This confirmation link is invalid or has expired'
      });
    }

    user.emailVerified = true;
    user.emailConfirmToken = undefined;
    user.emailConfirmExpire = undefined;
    await user.save();

    // The link is a single-use, 24-hour credential that was only ever sent to
    // this address, so confirming also signs the student in. That is what lets
    // a link opened on a phone (or a signed-out browser) go straight to chat
    // instead of leaving them on the confirmation page.
    const sessionToken = generateToken(user._id);

    res.json({
      success: true,
      message: 'Email confirmed. You can use FinalYearNG now.',
      data: {
        user,
        token: sessionToken
      }
    });

    // Sent after the response: SMTP delivery can take seconds, and the student
    // is waiting on the redirect, not on this email.
    sendWelcomeEmail({ name: user.name, email: user.email }).catch((mailError) => {
      console.error('Welcome email error:', mailError.response || mailError.message);
    });
  } catch (error) {
    console.error('Confirm email error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not confirm the email',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getGoogleClientId,
  googleLogin,
  getMe,
  getAllUsers,
  updateUserRole,
  deleteUser,
  updateProfile,
  updatePassword,
  updatePrivacyPreferences,
  deleteAccount,
  forgotPassword,
  resetPassword,
  confirmEmail,
  resendConfirmEmail
};
