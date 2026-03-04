const express = require('express');
const router = express.Router();
const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  resetUserPassword,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const {
  validateCreateUser,
  validateUpdateUser
} = require('../middleware/validation');

// @route   POST /api/users
// @desc    Create new user
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), validateCreateUser, createUser);

// @route   GET /api/users
// @desc    Get all users with filtering
// @access  Private (Admin only)
router.get('/', protect, authorize('admin'), getUsers);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (Admin only)
router.get('/:id', protect, authorize('admin'), getUserById);

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), validateUpdateUser, updateUser);

// @route   PUT /api/users/:id/reset-password
// @desc    Reset user password
// @access  Private (Admin only)
router.put('/:id/reset-password', protect, authorize('admin'), resetUserPassword);

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;