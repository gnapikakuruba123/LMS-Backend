import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import apiService from '../services/api';
import './QuizResultsPage.css';

const QuizResultsPage = () => {
  const { quizId, attemptId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetailedResults, setShowDetailedResults] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const isAutoSubmitted = location.state?.autoSubmitted;
  const isSubmitted = location.state?.submitted;

  useEffect(() => {
    const loadResults = async () => {
      try {
        setLoading(true);
        
        // Check authentication
        if (!apiService.isAuthenticated()) {
          navigate('/');
          return;
        }

        const response = await apiService.getAttemptResults(attemptId);
        
        if (response.success) {
          setResults(response.data);
          
          // If this is a PDF-generated quiz, load recommendations
          if (response.data.quiz.fromPDF) {
            loadRecommendations();
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load quiz results');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [attemptId, navigate]);

  const loadRecommendations = async () => {
    try {
      setLoadingRecommendations(true);
      
      // Mock recommendations for demo
      setTimeout(() => {
        const mockRecommendations = {
          performance: Math.floor(Math.random() * 100),
          recommendations: [
            {
              title: "Understanding Key Concepts",
              url: "https://youtube.com/watch?v=dQw4w9WgXcQ",
              description: "Comprehensive overview of fundamental concepts covered in your quiz",
              duration: "15:30"
            },
            {
              title: "Advanced Problem Solving Techniques", 
              url: "https://youtube.com/watch?v=dQw4w9WgXcQ",
              description: "Deep dive into advanced methodologies and problem-solving approaches",
              duration: "22:45"
            },
            {
              title: "Practice Problems and Solutions",
              url: "https://youtube.com/watch?v=dQw4w9WgXcQ",
              description: "Step-by-step solutions to common problems in this subject area",
              duration: "18:20"
            }
          ],
          message: "Based on your performance, here are some personalized learning resources:"
        };
        
        setRecommendations(mockRecommendations);
        setLoadingRecommendations(false);
      }, 1500);
      
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      setLoadingRecommendations(false);
    }
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return '#16a34a'; // Green
    if (percentage >= 60) return '#d97706'; // Orange
    return '#dc2626'; // Red
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const handleRetakeQuiz = () => {
    navigate(`/quiz/${quizId}/start`);
  };

  const handleViewQuizzes = () => {
    navigate('/quizzes');
  };

  const handleViewMyAttempts = () => {
    navigate('/my-attempts');
  };

  if (loading) {
    return (
      <div className="quiz-results-page">
        <Header />
        <main className="quiz-results-main">
          <div className="loading-message">Loading results...</div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-results-page">
        <Header />
        <main className="quiz-results-main">
          <div className="error-container">
            <div className="error-message">{error}</div>
            <button className="back-btn" onClick={handleViewQuizzes}>
              Back to Quizzes
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="quiz-results-page">
        <Header />
        <main className="quiz-results-main">
          <div className="error-message">Results not found</div>
        </main>
      </div>
    );
  }

  const { attempt, quiz, results: scoreResults, detailedResults } = results;
  const percentage = scoreResults.percentage || 0;
  const grade = getGrade(percentage);

  return (
    <div className="quiz-results-page">
      <Header />
      
      <main className="quiz-results-main">
        <div className="results-container">
          {/* Results Header */}
          <div className="results-header">
            {isAutoSubmitted && (
              <div className="auto-submit-notice">
                ⏰ Quiz was automatically submitted due to time expiry
              </div>
            )}
            
            {isSubmitted && (
              <div className="submit-notice">
                ✅ Quiz submitted successfully
              </div>
            )}

            <div className="quiz-info">
              <h1 className="quiz-title">{quiz.title}</h1>
              <div className="quiz-meta">
                <span>Attempt #{attempt.attemptNumber}</span>
                <span>•</span>
                <span>{quiz.subject}</span>
                <span>•</span>
                <span>Completed on {new Date(attempt.endTime).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Score Summary */}
          <div className="score-summary">
            <div className="score-circle">
              <div 
                className="score-value" 
                style={{ color: getScoreColor(percentage) }}
              >
                {Math.round(percentage)}%
              </div>
              <div className="score-grade">{grade}</div>
            </div>
            
            <div className="score-details">
              <div className="score-item">
                <span className="score-label">Your Score:</span>
                <span className="score-number">
                  {scoreResults.score} / {quiz.totalMarks}
                </span>
              </div>
              <div className="score-item">
                <span className="score-label">Time Taken:</span>
                <span className="score-number">
                  {formatTime(attempt.timeSpent)}
                </span>
              </div>
              <div className="score-item">
                <span className="score-label">Status:</span>
                <span className={`score-status ${attempt.status}`}>
                  {attempt.status === 'completed' ? 'Completed' : 
                   attempt.status === 'time-expired' ? 'Time Expired' : 
                   attempt.status}
                </span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="statistics-grid">
            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-value">{scoreResults.totalQuestions}</div>
              <div className="stat-label">Total Questions</div>
            </div>
            <div className="stat-card correct">
              <div className="stat-icon">✅</div>
              <div className="stat-value">{scoreResults.correctAnswers}</div>
              <div className="stat-label">Correct</div>
            </div>
            <div className="stat-card incorrect">
              <div className="stat-icon">❌</div>
              <div className="stat-value">{scoreResults.incorrectAnswers}</div>
              <div className="stat-label">Incorrect</div>
            </div>
            <div className="stat-card unanswered">
              <div className="stat-icon">⏭️</div>
              <div className="stat-value">{scoreResults.unanswered}</div>
              <div className="stat-label">Unanswered</div>
            </div>
          </div>

          {/* Detailed Results */}
          {detailedResults && (
            <div className="detailed-results">
              <div className="detailed-header">
                <h3>Question Review</h3>
                <button 
                  className="toggle-details-btn"
                  onClick={() => setShowDetailedResults(!showDetailedResults)}
                >
                  {showDetailedResults ? 'Hide Details' : 'Show Details'}
                </button>
              </div>

              {showDetailedResults && (
                <div className="questions-review">
                  {detailedResults.map((question, index) => (
                    <div key={question.questionId} className="question-review">
                      <div className="question-review-header">
                        <div className="question-info">
                          <span className="question-num">Question {index + 1}</span>
                          <span className={`question-result ${question.isCorrect ? 'correct' : 'incorrect'}`}>
                            {question.isCorrect ? '✅ Correct' : '❌ Incorrect'}
                          </span>
                        </div>
                        <div className="question-score">
                          {question.earnedPoints} / {question.points} marks
                        </div>
                      </div>

                      <div className="question-text">
                        {question.questionText}
                      </div>

                      <div className="options-review">
                        {question.options.map((option, optionIndex) => (
                          <div 
                            key={optionIndex}
                            className={`option-review ${
                              optionIndex === question.correctOptionIndex ? 'correct-answer' : ''
                            } ${
                              optionIndex === question.userSelectedIndex ? 'user-answer' : ''
                            }`}
                          >
                            <span className="option-indicator">
                              {optionIndex === question.correctOptionIndex && '✅'}
                              {optionIndex === question.userSelectedIndex && 
                               optionIndex !== question.correctOptionIndex && '❌'}
                              {optionIndex !== question.correctOptionIndex && 
                               optionIndex !== question.userSelectedIndex && '⚪'}
                            </span>
                            <span className="option-text">{option}</span>
                          </div>
                        ))}
                      </div>

                      {question.explanation && (
                        <div className="question-explanation">
                          <strong>Explanation:</strong> {question.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* YouTube Recommendations for PDF Quizzes */}
          {quiz.fromPDF && (
            <div className="recommendations-section">
              <h3>📺 Personalized Learning Recommendations</h3>
              
              {loadingRecommendations ? (
                <div className="loading-recommendations">
                  <div className="spinner"></div>
                  <p>Loading personalized recommendations...</p>
                </div>
              ) : recommendations ? (
                <div className="recommendations-container">
                  <div className="performance-message">
                    <p>{recommendations.message}</p>
                    <div className="performance-score">
                      Your Performance: {recommendations.performance}%
                    </div>
                  </div>
                  
                  <div className="youtube-recommendations">
                    {recommendations.recommendations.map((video, index) => (
                      <div key={index} className="video-recommendation">
                        <div className="video-info">
                          <h4 className="video-title">{video.title}</h4>
                          <p className="video-description">{video.description}</p>
                          <div className="video-meta">
                            <span className="video-duration">⏱️ {video.duration}</span>
                          </div>
                        </div>
                        <div className="video-actions">
                          <a 
                            href={video.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="watch-btn"
                          >
                            📺 Watch Video
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="no-recommendations">
                  <p>Unable to load recommendations at this time.</p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="results-actions">
            <button className="action-btn secondary" onClick={handleViewQuizzes}>
              View All Quizzes
            </button>
            <button className="action-btn secondary" onClick={handleViewMyAttempts}>
              My Attempts
            </button>
            <button className="action-btn primary" onClick={handleRetakeQuiz}>
              Retake Quiz
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizResultsPage;