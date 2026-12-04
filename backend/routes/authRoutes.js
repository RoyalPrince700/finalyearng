const express = require('express');
const { register, login, getGoogleClientId, googleLogin, getMe, getAllUsers, updateUserRole, deleteUser, updateProfile, updatePassword, deleteAccount, forgotPassword, resetPassword, confirmEmail } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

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
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);
router.delete('/account', protect, deleteAccount);

// Admin routes
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
