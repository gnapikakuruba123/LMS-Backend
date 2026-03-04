import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Header, Footer } from '../components';
import './PDFQuizTakingPage.css';

const PDFQuizTakingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    console.log('PDFQuizTakingPage: Loading quiz data...');
    console.log('Location state:', location.state);
    
    // Try to get quiz data from location state first
    let quizData = location.state;
    
    // If no location state, try localStorage
    if (!quizData) {
      const storedData = localStorage.getItem('pdfGeneratedQuiz');
      console.log('Stored data from localStorage:', storedData);
      
      if (storedData) {
        try {
          quizData = JSON.parse(storedData);
        } catch (error) {
          console.error('Error parsing stored quiz data:', error);
        }
      }
    }
    
    console.log('Final quiz data:', quizData);
    
    if (quizData && quizData.quiz) {
      console.log('Setting quiz with questions:', quizData.quiz.questions);
      setQuiz(quizData.quiz);
      setTimeLeft(quizData.quiz.timeLimit * 60);
    } else {
      console.log('No valid quiz data found, redirecting...');
      alert('No quiz data found. Please generate a quiz first.');
      navigate('/pdf-upload');
    }
  }, [location.state, navigate]);

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isSubmitted) {
      handleSubmitQuiz();
    }
  }, [timeLeft, isSubmitted]);

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    console.log(`Answer selected: Question ${questionIndex}, Option ${optionIndex}`);
    setAnswers({
      ...answers,
      [questionIndex]: optionIndex
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = () => {
    console.log('Submitting quiz with answers:', answers);
    
    let correctAnswers = 0;
    let totalQuestions = quiz.questions.length;

    quiz.questions.forEach((question, index) => {
      const userAnswerIndex = answers[index];
      if (userAnswerIndex !== undefined) {
        const userAnswer = question.options[userAnswerIndex];
        if (userAnswer === question.correctAnswer) {
          correctAnswers++;
        }
      }
    });

    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    
    setScore({ correct: correctAnswers, total: totalQuestions, percentage });
    setIsSubmitted(true);
    setShowResults(true);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Loading state
  if (!quiz) {
    return (
      <div className="pdf-quiz-page">
        <Header />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading quiz...</div>
          <div className="debug-info">
            <h4>Debug Information:</h4>
            <p><strong>Location state:</strong> {JSON.stringify(location.state)}</p>
            <p><strong>LocalStorage:</strong> {localStorage.getItem('pdfGeneratedQuiz')}</p>
            <button onClick={() => navigate('/pdf-upload')} className="btn-secondary">
              Go Back to PDF Upload
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Results state
  if (showResults) {
    const recommendations = [
      {
        title: "Understanding Key Concepts - Complete Guide",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        description: "Comprehensive overview of fundamental concepts",
        duration: "15:30"
      },
      {
        title: "Advanced Problem Solving Techniques",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        description: "Deep dive into advanced methodologies",
        duration: "22:45"
      },
      {
        title: "Practice Problems and Solutions",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        description: "Step-by-step problem solving",
        duration: "18:20"
      }
    ];
    
    return (
      <div className="pdf-quiz-page">
        <Header />
        <div className="quiz-results">
          <div className="results-container">
            <div className="results-header">
              <h1>🎉 Quiz Completed!</h1>
              <div className="score-display">
                <div className="score-circle">
                  <span className="score-number">{score.percentage}%</span>
                  <span className="score-text">{score.correct}/{score.total} Correct</span>
                </div>
              </div>
            </div>

            <div className="performance-message">
              <h3>
                {score.percentage >= 80 ? "🌟 Excellent Work!" :
                 score.percentage >= 60 ? "👍 Good Job!" :
                 "📚 Keep Learning!"}
              </h3>
              <p>
                {score.percentage >= 80 ? "You've mastered the concepts! Here are some advanced topics:" :
                 score.percentage >= 60 ? "Good progress! Here are some additional resources:" :
                 "Keep going! Here are some helpful resources:"}
              </p>
            </div>

            <div className="youtube-recommendations">
              <h3>📺 Recommended Learning Videos</h3>
              <div className="video-grid">
                {recommendations.map((video, index) => (
                  <div key={index} className="video-card">
                    <div className="video-info">
                      <h4>{video.title}</h4>
                      <p>{video.description}</p>
                      <span>⏱️ {video.duration}</span>
                    </div>
                    <a href={video.url} target="_blank" rel="noopener noreferrer" className="watch-btn">
                      📺 Watch Now
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="results-actions">
              <button onClick={() => navigate('/pdf-upload')} className="btn-secondary">
                Upload Another PDF
              </button>
              <button onClick={() => navigate('/dashboard')} className="btn-primary">
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Main quiz interface
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  console.log('Rendering quiz interface');
  console.log('Current question:', currentQuestion);
  console.log('Total questions:', quiz.questions.length);

  return (
    <div className="pdf-quiz-page">
      <Header />
      
      <div className="quiz-container">
        <div className="quiz-header">
          <div className="quiz-info">
            <h1>{quiz.title}</h1>
            <div className="quiz-meta">
              <span>Question {currentQuestionIndex + 1} of {quiz.questions.length}</span>
              <span>•</span>
              <span>Time Left: {formatTime(timeLeft)}</span>
            </div>
          </div>
          
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="question-container">
          <div className="question-header">
            <h2 className="question-text">{currentQuestion.question}</h2>
            <div className="question-points">{currentQuestion.points} point(s)</div>
          </div>

          <div className="options-container">
            {currentQuestion.options.map((option, index) => (
              <label
                key={index}
                className={`option-label ${
                  answers[currentQuestionIndex] === index ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestionIndex}`}
                  value={index}
                  checked={answers[currentQuestionIndex] === index}
                  onChange={() => handleAnswerSelect(currentQuestionIndex, index)}
                  className="option-input"
                />
                <span className="option-text">{option}</span>
              </label>
            ))}
          </div>

          <div className="navigation-controls">
            <button
              className="nav-btn"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              ← Previous
            </button>
            
            <div className="question-indicators">
              {quiz.questions.map((_, index) => (
                <button
                  key={index}
                  className={`indicator ${
                    index === currentQuestionIndex ? 'current' : ''
                  } ${
                    answers[index] !== undefined ? 'answered' : ''
                  }`}
                  onClick={() => setCurrentQuestionIndex(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            
            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <button
                className="submit-btn"
                onClick={handleSubmitQuiz}
              >
                Submit Quiz
              </button>
            ) : (
              <button
                className="nav-btn"
                onClick={handleNextQuestion}
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PDFQuizTakingPage;