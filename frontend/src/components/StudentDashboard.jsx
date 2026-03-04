import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';

const StudentDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    // Load student data (placeholder for now)
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      // Placeholder data - will be replaced with real API calls
      setCourses([
        { id: 1, name: 'Mathematics 101', instructor: 'Dr. Smith', progress: 75 },
        { id: 2, name: 'Physics 201', instructor: 'Prof. Johnson', progress: 60 },
        { id: 3, name: 'Chemistry 101', instructor: 'Dr. Brown', progress: 85 }
      ]);

      setQuizzes([
        { id: 1, title: 'Math Quiz 1', course: 'Mathematics 101', dueDate: '2024-02-15', status: 'pending' },
        { id: 2, title: 'Physics Quiz 2', course: 'Physics 201', dueDate: '2024-02-20', status: 'completed' }
      ]);

      setAssignments([
        { id: 1, title: 'Calculus Problem Set', course: 'Mathematics 101', dueDate: '2024-02-18', status: 'pending' },
        { id: 2, title: 'Lab Report', course: 'Physics 201', dueDate: '2024-02-25', status: 'submitted' }
      ]);

      setProgress({
        overallGPA: 3.7,
        completedCourses: 8,
        totalCredits: 24
      });
    } catch (error) {
      console.error('Error loading student data:', error);
    }
  };

  const handleTakeQuiz = (quizId) => {
    navigate(`/quiz/${quizId}/start`);
  };

  const handleViewCourse = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  const handleSubmitAssignment = (assignmentId) => {
    navigate(`/assignment/${assignmentId}/submit`);
  };

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <p>Welcome back, {user.fullName}!</p>
      </div>

      <div className="dashboard-grid">
        {/* My Courses Section */}
        <div className="dashboard-section">
          <h2>📚 My Courses</h2>
          <div className="courses-list">
            {courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-info">
                  <h3>{course.name}</h3>
                  <p>Instructor: {course.instructor}</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">{course.progress}% Complete</span>
                </div>
                <button 
                  className="btn-primary"
                  onClick={() => handleViewCourse(course.id)}
                >
                  View Course
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Content Section */}
        <div className="dashboard-section">
          <h2>📖 Learning Content</h2>
          <div className="content-grid">
            <div className="content-card">
              <h3>📄 Reading Materials</h3>
              <p>Access course readings and documents</p>
              <button className="btn-secondary">View Readings</button>
            </div>
            <div className="content-card">
              <h3>🎥 Video Lectures</h3>
              <p>Watch recorded lectures and tutorials</p>
              <button className="btn-secondary">Watch Videos</button>
            </div>
            <div className="content-card">
              <h3>📄 Upload PDF</h3>
              <p>Upload PDF to generate quiz and get personalized learning</p>
              <button 
                className="btn-primary"
                onClick={() => navigate('/pdf-upload')}
              >
                Upload PDF
              </button>
            </div>
          </div>
        </div>

        {/* Quizzes Section */}
        <div className="dashboard-section">
          <h2>📝 Quizzes</h2>
          <div className="quizzes-list">
            {quizzes.map(quiz => (
              <div key={quiz.id} className="quiz-card">
                <div className="quiz-info">
                  <h3>{quiz.title}</h3>
                  <p>Course: {quiz.course}</p>
                  <p>Due: {quiz.dueDate}</p>
                  <span className={`status-badge ${quiz.status}`}>
                    {quiz.status.charAt(0).toUpperCase() + quiz.status.slice(1)}
                  </span>
                </div>
                {quiz.status === 'pending' && (
                  <button 
                    className="btn-primary"
                    onClick={() => handleTakeQuiz(quiz.id)}
                  >
                    Take Quiz
                  </button>
                )}
                {quiz.status === 'completed' && (
                  <button 
                    className="btn-secondary"
                    onClick={() => navigate(`/quiz/${quiz.id}/results`)}
                  >
                    View Results
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Assignments Section */}
        <div className="dashboard-section">
          <h2>📋 Assignments</h2>
          <div className="assignments-list">
            {assignments.map(assignment => (
              <div key={assignment.id} className="assignment-card">
                <div className="assignment-info">
                  <h3>{assignment.title}</h3>
                  <p>Course: {assignment.course}</p>
                  <p>Due: {assignment.dueDate}</p>
                  <span className={`status-badge ${assignment.status}`}>
                    {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                  </span>
                </div>
                {assignment.status === 'pending' && (
                  <button 
                    className="btn-primary"
                    onClick={() => handleSubmitAssignment(assignment.id)}
                  >
                    Submit Assignment
                  </button>
                )}
                {assignment.status === 'submitted' && (
                  <button className="btn-secondary" disabled>
                    Submitted ✓
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Progress Section */}
        <div className="dashboard-section">
          <h2>📊 Progress</h2>
          <div className="progress-grid">
            <div className="progress-card">
              <h3>Overall GPA</h3>
              <div className="progress-value">{progress.overallGPA}</div>
            </div>
            <div className="progress-card">
              <h3>Completed Courses</h3>
              <div className="progress-value">{progress.completedCourses}</div>
            </div>
            <div className="progress-card">
              <h3>Total Credits</h3>
              <div className="progress-value">{progress.totalCredits}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;