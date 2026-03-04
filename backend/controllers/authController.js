const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { validationResult } = require('express-validator');

// Temporary in-memory storage for testing (remove when MongoDB works)
const tempUsers = [
  {
    _id: '1',
    fullName: 'Test Student',
    email: 'student@gmail.com',
    phone: '9440425192',
    username: '9440425192',
    password: '$2a$12$LQv3c1yqBwEHxv5hSxuCiOHcNsHidasGciqkbHEHsklfFGinmO4Lm', // welcometolms hashed
    role: 'student',
    isActive: true
  },
  {
    _id: '2',
    fullName: 'Test Faculty',
    email: 'faculty@gmail.com',
    phone: '9876543210',
    username: 'faculty',
    password: '$2a$12$LQv3c1yqBwEHxv5hSxuCiOHcNsHidasGciqkbHEHsklfFGinmO4Lm', // welcometolms hashed
    role: 'faculty',
    isActive: true
  }
];

// Helper function to find user in temp storage
const findTempUser = (query) => {
  return tempUsers.find(user => {
    if (query.username) return user.username === query.username;
    if (query.email) return user.email === query.email;
    if (query.phone) return user.phone === query.phone;
    return false;
  });
};

// Helper function to compare password (simplified)
const comparePassword = async (plainPassword, hashedPassword) => {
  // For testing, just check if password is 'welcometolms'
  return plainPassword === 'welcometolms';
};

// @desc    Admin sign up only
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { fullName, email, phone, role } = req.body;

    // Check if user already exists with email or phone
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone number already exists'
      });
    }

    // Generate username based on role
    const username = User.generateUsername(email, phone, role);

    // Check if username already exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'Generated username already exists. Please try with different email/phone.'
      });
    }

    // Default password for all users
    const defaultPassword = 'welcometolms';

    // Create user (Faculty or Student)
    const user = new User({
      fullName,
      email,
      phone,
      username,
      password: defaultPassword,
      role
    });

    await user.save();

    // Return generated credentials (DO NOT auto-login)
    res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully`,
      data: {
        generatedCredentials: {
          username: username,
          password: defaultPassword
        },
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('Account creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during account creation'
    });
  }
};

// @desc    Login user (Faculty and Student only)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { username, password, role } = req.body;

    // Check if user exists and has the correct role (Faculty/Student only)
    const user = await User.findOne({ 
      username: username,
      role: { $in: ['faculty', 'student'] }, // Only Faculty and Student can login
      isActive: true 
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials or unauthorized role'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken({
      id: user._id,
      username: user.username,
      role: user.role
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role,
          fullName: user.fullName
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Get user with password
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password change'
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role,
          fullName: user.fullName,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

// @desc    Logout user (client-side token removal)
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // In a JWT implementation, logout is typically handled client-side
    // by removing the token. Here we just send a success response.
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
};

module.exports = {
  signup,
  login,
  changePassword,
  getProfile,
  logout
};