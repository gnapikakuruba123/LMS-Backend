const multer = require('multer');
const pdfParse = require('pdf-parse');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/pdfs';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Simulate AI-powered text summarization
const generateSummary = (text) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const keyPoints = sentences.slice(0, Math.min(5, Math.floor(sentences.length / 3)));
  return keyPoints.join('. ') + '.';
};

// Generate quiz questions from text
const generateQuizQuestions = (text, title) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 30);
  const questions = [];
  
  for (let i = 0; i < Math.min(10, Math.floor(sentences.length / 5)); i++) {
    const sentence = sentences[i * 5];
    if (sentence && sentence.trim().length > 20) {
      const words = sentence.trim().split(' ');
      if (words.length > 5) {
        const keyWordIndex = Math.floor(words.length / 2);
        const keyWord = words[keyWordIndex];
        const questionText = sentence.replace(keyWord, '______');
        
        questions.push({
          question: `Complete the following statement: ${questionText}`,
          options: [
            keyWord,
            generateRandomWord(),
            generateRandomWord(),
            generateRandomWord()
          ].sort(() => Math.random() - 0.5),
          correctAnswer: keyWord,
          points: 1
        });
      }
    }
  }
  
  return questions;
};

const generateRandomWord = () => {
  const words = ['concept', 'theory', 'principle', 'method', 'approach', 'system', 'process', 'technique'];
  return words[Math.floor(Math.random() * words.length)];
};

// Get YouTube recommendations based on performance
const getYouTubeRecommendations = async (topics, performance) => {
  const recommendations = [
    {
      title: "Understanding Key Concepts",
      url: "https://youtube.com/watch?v=example1",
      description: "Comprehensive overview of fundamental concepts",
      duration: "15:30"
    },
    {
      title: "Advanced Techniques Explained",
      url: "https://youtube.com/watch?v=example2", 
      description: "Deep dive into advanced methodologies",
      duration: "22:45"
    },
    {
      title: "Practice Problems and Solutions",
      url: "https://youtube.com/watch?v=example3",
      description: "Step-by-step problem solving approach",
      duration: "18:20"
    }
  ];
  
  if (performance < 60) {
    return recommendations.filter(r => r.title.includes("Understanding") || r.title.includes("Practice"));
  } else if (performance < 80) {
    return recommendations;
  } else {
    return recommendations.filter(r => r.title.includes("Advanced"));
  }
};

// Upload and process PDF
const uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded' });
    }

    const filePath = req.file.path;
    const fileBuffer = fs.readFileSync(filePath);
    
    // Extract text from PDF
    const pdfData = await pdfParse(fileBuffer);
    const extractedText = pdfData.text;
    
    if (!extractedText || extractedText.trim().length < 100) {
      return res.status(400).json({ message: 'PDF content is too short or could not be extracted' });
    }

    // Generate summary
    const summary = generateSummary(extractedText);
    
    // Generate quiz questions
    const questions = generateQuizQuestions(extractedText, req.file.originalname);
    
    if (questions.length === 0) {
      return res.status(400).json({ message: 'Could not generate quiz questions from PDF content' });
    }

    // Create mock quiz object (without saving to database for now)
    const quiz = {
      id: Date.now().toString(),
      title: `Quiz from ${req.file.originalname}`,
      description: `Auto-generated quiz from uploaded PDF: ${req.file.originalname}`,
      questions: questions,
      timeLimit: Math.max(15, questions.length * 2),
      questionCount: questions.length,
      fromPDF: true,
      pdfSummary: summary,
      originalFileName: req.file.originalname
    };

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: 'PDF processed successfully',
      data: {
        summary: summary,
        quiz: quiz
      }
    });

  } catch (error) {
    console.error('Error processing PDF:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      message: 'Error processing PDF', 
      error: error.message 
    });
  }
};

// Get recommendations after quiz completion
const getRecommendationsHandler = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Mock performance data for now
    const performance = Math.floor(Math.random() * 100);
    const topics = ['learning', 'education', 'study'];

    // Get YouTube recommendations
    const recommendations = await getYouTubeRecommendations(topics, performance);

    res.json({
      success: true,
      data: {
        performance: Math.round(performance),
        recommendations: recommendations,
        message: performance < 60 ? 
          "Here are some resources to help you improve:" :
          performance < 80 ?
          "Good job! Here are some additional resources:" :
          "Excellent work! Here are some advanced topics to explore:"
      }
    });

  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ 
      message: 'Error getting recommendations', 
      error: error.message 
    });
  }
};

// Regenerate quiz from same content
const regenerateQuizHandler = async (req, res) => {
  try {
    const { originalFileName } = req.body;
    
    const mockText = "This is sample content for regenerating quiz questions with different focus areas and question types.";
    const questions = generateQuizQuestions(mockText, originalFileName);
    
    const quiz = {
      id: Date.now().toString(),
      title: `Quiz from ${originalFileName} (Regenerated)`,
      description: `Regenerated quiz from PDF: ${originalFileName}`,
      questions: questions,
      timeLimit: Math.max(15, questions.length * 2),
      questionCount: questions.length,
      fromPDF: true,
      originalFileName: originalFileName
    };

    res.json({
      success: true,
      message: 'Quiz regenerated successfully',
      data: {
        quiz: quiz
      }
    });

  } catch (error) {
    console.error('Error regenerating quiz:', error);
    res.status(500).json({ 
      message: 'Error regenerating quiz', 
      error: error.message 
    });
  }
};

module.exports = {
  upload: upload.single('pdf'),
  uploadPDF: uploadPDF,
  getRecommendations: getRecommendationsHandler,
  regenerateQuiz: regenerateQuizHandler
};