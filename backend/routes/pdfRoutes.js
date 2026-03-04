const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');
const auth = require('../middleware/auth');

// Upload PDF and generate quiz
router.post('/upload', auth, pdfController.upload, pdfController.uploadPDF);

// Get YouTube recommendations after quiz completion
router.get('/recommendations/:quizId', auth, pdfController.getRecommendations);

// Regenerate quiz from same PDF content
router.post('/regenerate', auth, pdfController.regenerateQuiz);

module.exports = router;