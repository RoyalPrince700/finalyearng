const express = require('express');
const { register, login, getGoogleClientId, googleLogin, getMe, getAllUsers, updateUserRole, deleteUser, updateProfile, updatePassword, deleteAccount, forgotPassword, resetPassword, confirmEmail, resendConfirmEmail } = require('../controllers/authController');
const { protect, authorize, requireVerifiedEmail } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/confirm-email', confirmEmail);
router.get('/google/client-id', getGoogleClientId);
router.post('/google', googleLogin);

// Protected routes
router.get('/me', protect, getMe);
router.post('/resend-confirmation', protect, resendConfirmEmail);
router.put('/profile', protect, requireVerifiedEmail, updateProfile);
router.put('/password', protect, requireVerifiedEmail, updatePassword);
router.delete('/account', protect, deleteAccount);

// Admin routes
router.get('/users', protect, requireVerifiedEmail, authorize('admin'), getAllUsers);
router.put('/users/:id/role', protect, requireVerifiedEmail, authorize('admin'), updateUserRole);
router.delete('/users/:id', protect, requireVerifiedEmail, authorize('admin'), deleteUser);

module.exports = router;
