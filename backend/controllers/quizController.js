const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { validationResult } = require('express-validator');

// @desc    Create new quiz (Faculty only)
// @route   POST /api/quizzes
// @access  Private (Faculty)
const createQuiz = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const quizData = {
      ...req.body,
      createdBy: req.user.id
    };

    const quiz = new Quiz(quizData);
    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          description: quiz.description,
          subject: quiz.subject,
          duration: quiz.duration,
          totalMarks: quiz.totalMarks,
          questionsCount: quiz.questions.length,
          isActive: quiz.isActive,
          createdAt: quiz.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during quiz creation'
    });
  }
};

// @desc    Get all quizzes with filtering
// @route   GET /api/quizzes
// @access  Private
const getQuizzes = async (req, res) => {
  try {
    const { subject, isActive, page = 1, limit = 10 } = req.query;
    const userRole = req.user.role;
    
    // Build filter object
    const filter = {};
    if (subject) filter.subject = new RegExp(subject, 'i');
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    // Faculty can only see their own quizzes
    if (userRole === 'faculty') {
      filter.createdBy = req.user.id;
    }
    
    // Students can only see active quizzes
    if (userRole === 'student') {
      filter.isActive = true;
      const now = new Date();
      filter.startDate = { $lte: now };
      filter.$or = [
        { endDate: { $exists: false } },
        { endDate: null },
        { endDate: { $gte: now } }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get quizzes with pagination
    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'firstName lastName username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Quiz.countDocuments(filter);

    // For students, add attempt information
    let quizzesWithAttempts = quizzes;
    if (userRole === 'student') {
      quizzesWithAttempts = await Promise.all(
        quizzes.map(async (quiz) => {
          const attemptCount = await QuizAttempt.getAttemptCount(quiz._id, req.user.id);
          const bestScore = await QuizAttempt.getBestScore(quiz._id, req.user.id);
          
          return {
            ...quiz.toObject(),
            attemptCount,
            bestScore: bestScore ? bestScore.score : null,
            bestPercentage: bestScore ? bestScore.percentage : null,
            canAttempt: attemptCount < quiz.allowedAttempts
          };
        })
      );
    }

    res.status(200).json({
      success: true,
      data: {
        quizzes: quizzesWithAttempts.map(quiz => ({
          id: quiz._id || quiz.id,
          title: quiz.title,
          description: quiz.description,
          subject: quiz.subject,
          duration: quiz.duration,
          totalMarks: quiz.totalMarks,
          questionsCount: quiz.questions ? quiz.questions.length : 0,
          isActive: quiz.isActive,
          startDate: quiz.startDate,
          endDate: quiz.endDate,
          allowedAttempts: quiz.allowedAttempts,
          createdBy: quiz.createdBy,
          createdAt: quiz.createdAt,
          ...(userRole === 'student' && {
            attemptCount: quiz.attemptCount,
            bestScore: quiz.bestScore,
            bestPercentage: quiz.bestPercentage,
            canAttempt: quiz.canAttempt
          })
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalQuizzes: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching quizzes'
    });
  }
};

// @desc    Get quiz by ID
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'firstName lastName username');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check permissions
    const userRole = req.user.role;
    if (userRole === 'faculty' && quiz.createdBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own quizzes.'
      });
    }

    // For students, check if quiz is active and available
    if (userRole === 'student') {
      if (!quiz.isActive) {
        return res.status(403).json({
          success: false,
          message: 'This quiz is not currently available'
        });
      }

      const now = new Date();
      if (quiz.startDate > now) {
        return res.status(403).json({
          success: false,
          message: 'This quiz has not started yet'
        });
      }

      if (quiz.endDate && quiz.endDate < now) {
        return res.status(403).json({
          success: false,
          message: 'This quiz has ended'
        });
      }
    }

    // Prepare response based on user role
    let quizData = {
      id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      subject: quiz.subject,
      duration: quiz.duration,
      totalMarks: quiz.totalMarks,
      questionsCount: quiz.questions.length,
      isActive: quiz.isActive,
      startDate: quiz.startDate,
      endDate: quiz.endDate,
      allowedAttempts: quiz.allowedAttempts,
      showResults: quiz.showResults,
      shuffleQuestions: quiz.shuffleQuestions,
      shuffleOptions: quiz.shuffleOptions,
      createdBy: quiz.createdBy,
      createdAt: quiz.createdAt
    };

    // Include questions for faculty and admin
    if (userRole === 'faculty' || userRole === 'admin') {
      quizData.questions = quiz.questions;
    }

    // For students, add attempt information but not the questions yet
    if (userRole === 'student') {
      const attemptCount = await QuizAttempt.getAttemptCount(quiz._id, req.user.id);
      const bestScore = await QuizAttempt.getBestScore(quiz._id, req.user.id);
      
      quizData.attemptCount = attemptCount;
      quizData.bestScore = bestScore ? bestScore.score : null;
      quizData.bestPercentage = bestScore ? bestScore.percentage : null;
      quizData.canAttempt = attemptCount < quiz.allowedAttempts;
    }

    res.status(200).json({
      success: true,
      data: { quiz: quizData }
    });
  } catch (error) {
    console.error('Get quiz by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching quiz'
    });
  }
};

// @desc    Update quiz (Faculty only - own quizzes)
// @route   PUT /api/quizzes/:id
// @access  Private (Faculty)
const updateQuiz = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if user owns this quiz
    if (quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own quizzes.'
      });
    }

    // Check if quiz has attempts
    const attemptCount = await QuizAttempt.countDocuments({ quiz: quiz._id });
    if (attemptCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update quiz that has already been attempted by students'
      });
    }

    // Update quiz
    Object.assign(quiz, req.body);
    await quiz.save();

    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          description: quiz.description,
          subject: quiz.subject,
          duration: quiz.duration,
          totalMarks: quiz.totalMarks,
          questionsCount: quiz.questions.length,
          isActive: quiz.isActive,
          updatedAt: quiz.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during quiz update'
    });
  }
};

// @desc    Delete quiz (Faculty only - own quizzes)
// @route   DELETE /api/quizzes/:id
// @access  Private (Faculty)
const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if user owns this quiz
    if (quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own quizzes.'
      });
    }

    // Check if quiz has attempts
    const attemptCount = await QuizAttempt.countDocuments({ quiz: quiz._id });
    if (attemptCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete quiz that has been attempted by students. Consider deactivating it instead.'
      });
    }

    await Quiz.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during quiz deletion'
    });
  }
};

// @desc    Get quiz statistics (Faculty - own quizzes, Admin - all)
// @route   GET /api/quizzes/:id/statistics
// @access  Private (Faculty, Admin)
const getQuizStatistics = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check permissions
    if (req.user.role === 'faculty' && quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view statistics for your own quizzes.'
      });
    }

    const statistics = await quiz.getStatistics();

    res.status(200).json({
      success: true,
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          subject: quiz.subject
        },
        statistics
      }
    });
  } catch (error) {
    console.error('Get quiz statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching quiz statistics'
    });
  }
};

module.exports = {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getQuizStatistics
};