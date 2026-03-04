const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  changePassword,
  getProfile,
  logout
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const {
  validateAdminSignup,
  validateLogin,
  validateChangePassword
} = require('../middleware/validation');

// @route   POST /api/auth/signup
// @desc    Admin sign up only
// @access  Public
router.post('/signup', validateAdminSignup, signup);

// @route   POST /api/auth/test-login
// @desc    Test login without MongoDB
// @access  Public
router.post('/test-login', (req, res) => {
  const { username, password } = req.body;
  
  // Test credentials
  const testUsers = {
    '9440425192': { role: 'student', fullName: 'Test Student', email: 'student@gmail.com' },
    'faculty': { role: 'faculty', fullName: 'Test Faculty', email: 'faculty@gmail.com' }
  };
  
  if (testUsers[username] && password === 'welcometolms') {
    const user = testUsers[username];
    const token = 'test-token-' + Date.now();
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: '1',
          username,
          email: user.email,
          role: user.role,
          fullName: user.fullName
        }
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user (Faculty and Student only)
// @access  Public
router.post('/login', validateLogin, login);

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', protect, validateChangePassword, changePassword);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, getProfile);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', protect, logout);

module.exports = router;