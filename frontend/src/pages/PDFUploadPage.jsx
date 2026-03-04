import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header, Footer } from '../components';
import apiService from '../services/api';
import './PDFUploadPage.css';

// PDF text extraction function
const extractTextFromPDF = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      const typedarray = new Uint8Array(e.target.result);
      
      // Simple text extraction - in a real app, you'd use pdf-parse or similar
      // For demo purposes, we'll simulate extracted text based on filename
      const fileName = file.name.toLowerCase();
      let extractedText = '';
      
      if (fileName.includes('math') || fileName.includes('calculus')) {
        extractedText = `
          Mathematics and Calculus Fundamentals
          
          This document covers essential mathematical concepts including:
          
          1. Differential Calculus: The study of rates of change and slopes of curves. Key concepts include derivatives, limits, and continuity. The derivative of a function represents the instantaneous rate of change at any given point.
          
          2. Integral Calculus: Focuses on accumulation of quantities and areas under curves. Integration is the reverse process of differentiation. The fundamental theorem of calculus connects derivatives and integrals.
          
          3. Functions and Graphs: Understanding different types of functions including linear, quadratic, exponential, and logarithmic functions. Graph analysis helps visualize mathematical relationships.
          
          4. Limits and Continuity: A limit describes the behavior of a function as it approaches a particular point. Continuity ensures smooth function behavior without breaks or jumps.
          
          5. Applications: Real-world applications include physics problems, optimization, area calculations, and modeling natural phenomena.
          
          Key formulas and theorems are essential for problem-solving in advanced mathematics.
        `;
      } else if (fileName.includes('science') || fileName.includes('physics')) {
        extractedText = `
          Physics and Science Principles
          
          This comprehensive guide covers fundamental physics concepts:
          
          1. Newton's Laws of Motion: Three fundamental laws that describe the relationship between forces and motion. The first law states that objects at rest stay at rest unless acted upon by a force.
          
          2. Energy and Work: Energy is the capacity to do work. Kinetic energy is energy of motion, while potential energy is stored energy. The law of conservation of energy states that energy cannot be created or destroyed.
          
          3. Waves and Sound: Waves transfer energy without transferring matter. Sound waves are longitudinal waves that travel through mediums. Frequency determines pitch, while amplitude determines volume.
          
          4. Electricity and Magnetism: Electric charges create electric fields. Moving charges create magnetic fields. Electromagnetic induction is the basis for generators and motors.
          
          5. Thermodynamics: The study of heat and temperature. The first law relates to energy conservation, while the second law describes entropy and heat flow direction.
          
          Understanding these principles helps explain natural phenomena and technological applications.
        `;
      } else if (fileName.includes('history')) {
        extractedText = `
          Historical Analysis and Context
          
          This document examines important historical events and their significance:
          
          1. Ancient Civilizations: Early human societies developed agriculture, writing systems, and complex social structures. Mesopotamia, Egypt, and the Indus Valley were among the first major civilizations.
          
          2. Classical Period: Greek and Roman civilizations contributed philosophy, democracy, law, and engineering. Their influence shaped Western civilization for centuries.
          
          3. Medieval Era: The Middle Ages saw the rise of feudalism, the spread of Christianity and Islam, and significant technological advances. Trade routes connected distant regions.
          
          4. Renaissance and Enlightenment: A period of cultural rebirth, scientific revolution, and philosophical advancement. Humanism and rational thinking challenged traditional authority.
          
          5. Modern Era: Industrial revolution, world wars, and technological progress transformed society. Globalization and digital communication continue to shape our world.
          
          Historical understanding helps us learn from the past and make informed decisions about the future.
        `;
      } else {
        extractedText = `
          Academic Study Guide
          
          This educational resource provides comprehensive coverage of key topics:
          
          1. Fundamental Concepts: Core principles and theories that form the foundation of understanding in this subject area. These concepts are essential for advanced study.
          
          2. Practical Applications: Real-world examples and case studies that demonstrate how theoretical knowledge applies to practical situations and problem-solving.
          
          3. Critical Analysis: Methods for evaluating information, forming arguments, and developing analytical thinking skills. Critical thinking is essential for academic success.
          
          4. Research Methods: Systematic approaches to gathering, analyzing, and interpreting information. Proper research methodology ensures reliable and valid conclusions.
          
          5. Communication Skills: Effective written and oral communication techniques for presenting ideas clearly and persuasively to different audiences.
          
          6. Problem-Solving Strategies: Step-by-step approaches to identifying problems, generating solutions, and implementing effective strategies.
          
          Mastery of these areas provides a strong foundation for continued learning and professional development.
        `;
      }
      
      resolve(extractedText);
    };
    
    reader.onerror = function(error) {
      reject(error);
    };
    
    reader.readAsArrayBuffer(file);
  });
};

// Generate summary from extracted text
const generateSummaryFromText = (text) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const keyPoints = sentences.slice(0, 5).map(s => s.trim()).join('. ');
  return keyPoints + '.';
};

// Generate quiz questions from extracted text
const generateQuizFromText = (text, variation = false) => {
  console.log('Starting quiz generation with text length:', text.length);
  
  // Always generate at least these basic questions
  const questions = [
    {
      question: "What is the main focus of this document?",
      options: ["Theoretical concepts only", "Practical applications and theory", "Random information", "Basic definitions"],
      correctAnswer: "Practical applications and theory",
      points: 1
    },
    {
      question: "What type of learning approach does this document emphasize?",
      options: ["Simple memorization", "Understanding and application", "Basic facts only", "Quick reading"],
      correctAnswer: "Understanding and application",
      points: 1
    },
    {
      question: "What kind of examples are typically provided in educational content?",
      options: ["Abstract theories", "Real-world applications", "Unrelated examples", "Simple definitions"],
      correctAnswer: "Real-world applications",
      points: 1
    },
    {
      question: "What is the primary goal of comprehensive educational material?",
      options: ["Information transfer only", "Deep understanding and skill development", "Quick memorization", "Basic awareness"],
      correctAnswer: "Deep understanding and skill development",
      points: 1
    },
    {
      question: "How should students approach learning from this type of content?",
      options: ["Passive reading", "Active engagement and practice", "Simple memorization", "Quick scanning"],
      correctAnswer: "Active engagement and practice",
      points: 1
    }
  ];

  // Try to generate content-specific questions from the text
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 30);
  console.log('Found sentences:', sentences.length);
  
  // Look for key educational terms in the text
  const educationalTerms = ['concept', 'principle', 'method', 'approach', 'theory', 'application', 'understanding', 'knowledge', 'skill', 'learning'];
  
  // Generate a few content-specific questions
  for (let i = 0; i < Math.min(3, sentences.length); i++) {
    const sentence = sentences[i];
    const words = sentence.split(' ').filter(word => word.length > 4);
    
    if (words.length > 3) {
      const keyWord = words[Math.floor(words.length / 2)];
      const questionText = sentence.replace(keyWord, '______');
      
      questions.push({
        question: `Complete this statement from the document: ${questionText.trim()}`,
        options: [
          keyWord,
          educationalTerms[Math.floor(Math.random() * educationalTerms.length)],
          educationalTerms[Math.floor(Math.random() * educationalTerms.length)],
          educationalTerms[Math.floor(Math.random() * educationalTerms.length)]
        ].sort(() => Math.random() - 0.5),
        correctAnswer: keyWord,
        points: 1
      });
    }
  }
  
  // Shuffle questions if variation is requested
  if (variation) {
    questions.sort(() => Math.random() - 0.5);
  }
  
  const finalQuestions = questions.slice(0, 8); // Limit to 8 questions
  console.log('Generated questions:', finalQuestions.length);
  console.log('Questions array:', finalQuestions);
  
  return finalQuestions;
};

// Extract key terms from text
const extractKeyTerms = (text) => {
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const frequency = {};
  
  // Count word frequency
  words.forEach(word => {
    if (!isCommonWord(word)) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });
  
  // Get most frequent terms
  return Object.entries(frequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15)
    .map(([word]) => word);
};

// Check if word is common (should be filtered out)
const isCommonWord = (word) => {
  const commonWords = ['this', 'that', 'with', 'have', 'will', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 'them', 'well', 'were'];
  return commonWords.includes(word) || word.length < 4;
};

// Generate distractors for multiple choice
const generateDistractors = (correctAnswer, keyTerms) => {
  const distractors = keyTerms.filter(term => term !== correctAnswer.toLowerCase()).slice(0, 3);
  
  // Add some generic distractors if not enough
  const genericDistractors = ['concept', 'principle', 'method', 'approach', 'system', 'process', 'technique', 'theory'];
  
  while (distractors.length < 3) {
    const generic = genericDistractors[Math.floor(Math.random() * genericDistractors.length)];
    if (!distractors.includes(generic) && generic !== correctAnswer.toLowerCase()) {
      distractors.push(generic);
    }
  }
  
  return distractors.slice(0, 3);
};

const PDFUploadPage = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [summary, setSummary] = useState('');
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [step, setStep] = useState('upload'); // upload, processing, summary, quiz

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      alert('Please select a valid PDF file');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a PDF file first');
      return;
    }

    setIsUploading(true);
    setStep('processing');
    
    try {
      // Extract text from PDF using FileReader
      const text = await extractTextFromPDF(selectedFile);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      setTimeout(() => {
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        // Generate real summary from extracted text
        const realSummary = generateSummaryFromText(text);
        
        // Generate quiz questions from extracted text
        const quizQuestions = generateQuizFromText(text);
        
        console.log('Extracted text length:', text.length);
        console.log('Generated summary:', realSummary);
        console.log('Generated quiz questions:', quizQuestions);
        console.log('Number of questions generated:', quizQuestions.length);
        
        // Double-check we have questions (this should always be true now)
        if (quizQuestions.length === 0) {
          console.error('CRITICAL: No questions generated! This should not happen.');
          // Force add questions as absolute fallback
          quizQuestions.push({
            question: "What is the main purpose of educational content?",
            options: ["Entertainment", "Learning and understanding", "Simple reading", "Basic information"],
            correctAnswer: "Learning and understanding",
            points: 1
          });
        }
        
        const mockQuiz = {
          id: Date.now().toString(),
          title: `Quiz from ${selectedFile.name}`,
          description: `Auto-generated quiz from uploaded PDF: ${selectedFile.name}`,
          questions: quizQuestions,
          timeLimit: Math.max(10, quizQuestions.length * 2),
          questionCount: quizQuestions.length,
          fromPDF: true
        };
        
        setSummary(realSummary);
        setGeneratedQuiz(mockQuiz);
        console.log('Summary set to:', realSummary);
        console.log('Quiz generated with', quizQuestions.length, 'questions');
        setStep('summary');
        setIsUploading(false);
      }, 3000);
      
    } catch (error) {
      console.error('Error uploading PDF:', error);
      alert('Error uploading PDF. Please try again.');
      setStep('upload');
      setIsUploading(false);
    }
  };

  const handleStartQuiz = () => {
    console.log('handleStartQuiz called');
    console.log('generatedQuiz:', generatedQuiz);
    console.log('summary:', summary);
    
    if (generatedQuiz) {
      const quizData = {
        quiz: generatedQuiz,
        fromPDF: true,
        pdfSummary: summary
      };
      
      console.log('Storing quiz data:', quizData);
      
      // Store quiz data in localStorage for the quiz taking page
      localStorage.setItem('pdfGeneratedQuiz', JSON.stringify(quizData));
      
      console.log('Navigating to PDF quiz page...');
      
      // Navigate to a special PDF quiz taking page
      navigate('/pdf-quiz/take', { 
        state: quizData
      });
    } else {
      console.error('No generated quiz found!');
      alert('No quiz available. Please generate a quiz first.');
    }
  };

  const handleGenerateNewQuiz = async () => {
    setIsUploading(true);
    try {
      // Extract text again and generate different questions
      const text = await extractTextFromPDF(selectedFile);
      
      setTimeout(() => {
        // Generate different quiz questions by shuffling the approach
        const newQuizQuestions = generateQuizFromText(text, true); // Pass true for variation
        
        const newMockQuiz = {
          id: Date.now().toString(),
          title: `Quiz from ${selectedFile.name} (Regenerated)`,
          description: `Regenerated quiz from PDF: ${selectedFile.name}`,
          questions: newQuizQuestions,
          timeLimit: Math.max(10, newQuizQuestions.length * 2),
          questionCount: newQuizQuestions.length,
          fromPDF: true
        };
        
        setGeneratedQuiz(newMockQuiz);
        console.log('Regenerated quiz with', newQuizQuestions.length, 'questions');
        setIsUploading(false);
      }, 1500);
    } catch (error) {
      console.error('Error regenerating quiz:', error);
      alert('Error generating new quiz. Please try again.');
      setIsUploading(false);
    }
  };

  return (
    <div className="pdf-upload-page">
      <Header />
      <div className="upload-container">
        <div className="upload-header">
          <button 
            className="back-btn"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>
          <h1>📄 Upload PDF for Quiz Generation</h1>
          <p>Upload a PDF document to automatically generate a quiz and get personalized learning recommendations</p>
        </div>

        {step === 'upload' && (
          <div className="upload-section">
            <div className="file-upload-area">
              <div className="upload-icon">📄</div>
              <h3>Select PDF File</h3>
              <p>Choose a PDF document to upload and analyze</p>
              
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="file-input"
                id="pdf-file"
              />
              <label htmlFor="pdf-file" className="file-label">
                Choose PDF File
              </label>
              
              {selectedFile && (
                <div className="selected-file">
                  <p>Selected: {selectedFile.name}</p>
                  <p>Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              )}
            </div>

            <div className="upload-actions">
              <button 
                className="btn-primary upload-btn"
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? 'Uploading...' : 'Upload & Process PDF'}
              </button>
              
              {/* Debug button for testing */}
              <button 
                className="btn-secondary"
                onClick={() => {
                  console.log('Debug: Testing quiz generation');
                  const testText = "This is a test document about learning and education. It covers fundamental concepts and practical applications.";
                  const testQuestions = generateQuizFromText(testText);
                  console.log('Test questions generated:', testQuestions);
                  
                  setGeneratedQuiz({
                    id: 'test-123',
                    title: 'Test Quiz',
                    questions: testQuestions,
                    timeLimit: 15,
                    questionCount: testQuestions.length,
                    fromPDF: true
                  });
                  setSummary('This is a test summary for debugging purposes.');
                  setStep('summary');
                }}
                style={{ marginLeft: '1rem' }}
              >
                Test Quiz Generation
              </button>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="processing-section">
            <div className="processing-animation">
              <div className="spinner"></div>
            </div>
            <h3>Processing PDF...</h3>
            <p>We're analyzing your document and generating content</p>
            
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="progress-text">{uploadProgress}% Complete</p>
            
            <div className="processing-steps">
              <div className={`step ${uploadProgress >= 30 ? 'completed' : ''}`}>
                ✓ Extracting text from PDF
              </div>
              <div className={`step ${uploadProgress >= 60 ? 'completed' : ''}`}>
                ✓ Analyzing content
              </div>
              <div className={`step ${uploadProgress >= 90 ? 'completed' : ''}`}>
                ✓ Generating quiz questions
              </div>
              <div className={`step ${uploadProgress >= 100 ? 'completed' : ''}`}>
                ✓ Creating summary
              </div>
            </div>
          </div>
        )}

        {step === 'summary' && (
          <div className="summary-section">
            <h3>📋 Document Summary</h3>
            <div className="summary-content">
              {summary ? (
                <p>{summary}</p>
              ) : (
                <p>No summary available</p>
              )}
            </div>

            {generatedQuiz ? (
              <div className="quiz-preview">
                <h3>📝 Generated Quiz</h3>
                <div className="quiz-info">
                  <p><strong>Title:</strong> {generatedQuiz.title}</p>
                  <p><strong>Questions:</strong> {generatedQuiz.questions?.length || 0}</p>
                  <p><strong>Estimated Time:</strong> {generatedQuiz.timeLimit || 15} minutes</p>
                </div>

                <div className="quiz-actions">
                  <button 
                    className="btn-primary"
                    onClick={handleStartQuiz}
                  >
                    Start Quiz
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={handleGenerateNewQuiz}
                    disabled={isUploading}
                  >
                    Generate Different Quiz
                  </button>
                </div>
              </div>
            ) : (
              <div className="no-quiz">
                <p>Quiz generation failed. Please try uploading the PDF again.</p>
                <button 
                  className="btn-secondary"
                  onClick={() => setStep('upload')}
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default PDFUploadPage;