const express = require('express');
const { register, login, getGoogleClientId, googleLogin, getMe, getAllUsers, updateUserRole, updateProfile, updatePassword, deleteAccount } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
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

// TODO: Add password reset routes
// TODO: Add email verification routes

module.exports = router;
