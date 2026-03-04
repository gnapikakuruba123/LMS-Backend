import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';

const FacultyDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [studentProgress, setStudentProgress] = useState([]);

  useEffect(() => {
    // Load faculty data (placeholder for now)
    loadFacultyData();
  }, []);

  const loadFacultyData = async () => {
    try {
      // Placeholder data - will be replaced with real API calls
      setCourses([
        { id: 1, name: 'Mathematics 101', students: 25, modules: 8 },
        { id: 2, name: 'Advanced Calculus', students: 18, modules: 12 },
        { id: 3, name: 'Statistics 201', students: 30, modules: 6 }
      ]);

      setQuizzes([
        { id: 1, title: 'Midterm Quiz', course: 'Mathematics 101', attempts: 23, avgScore: 78 },
        { id: 2, title: 'Chapter 5 Quiz', course: 'Advanced Calculus', attempts: 16, avgScore: 85 }
      ]);

      setAssignments([
        { id: 1, title: 'Problem Set 1', course: 'Mathematics 101', submitted: 20, pending: 5 },
        { id: 2, title: 'Research Paper', course: 'Statistics 201', submitted: 25, pending: 5 }
      ]);

      setStudentProgress([
        { id: 1, name: 'John Doe', course: 'Mathematics 101', progress: 85, grade: 'A' },
        { id: 2, name: 'Jane Smith', course: 'Mathematics 101', progress: 92, grade: 'A+' },
        { id: 3, name: 'Bob Johnson', course: 'Advanced Calculus', progress: 78, grade: 'B+' }
      ]);
    } catch (error) {
      console.error('Error loading faculty data:', error);
    }
  };

  const handleCreateQuiz = () => {
    navigate('/quiz/create');
  };

  const handleAddCourse = () => {
    navigate('/course/create');
  };

  const handleAddModule = (courseId) => {
    navigate(`/course/${courseId}/add-module`);
  };

  const handleViewQuiz = (quizId) => {
    navigate(`/quiz/${quizId}/manage`);
  };

  const handleEvaluateAssignment = (assignmentId) => {
    navigate(`/assignment/${assignmentId}/evaluate`);
  };

  return (
    <div className="faculty-dashboard">
      <div className="dashboard-header">
        <h1>Faculty Dashboard</h1>
        <p>Welcome back, {user.fullName}!</p>
      </div>

      <div className="dashboard-grid">
        {/* My Courses Section */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>📚 My Courses</h2>
            <button className="btn-primary" onClick={handleAddCourse}>
              Add Course
            </button>
          </div>
          <div className="courses-list">
            {courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-info">
                  <h3>{course.name}</h3>
                  <p>{course.students} Students • {course.modules} Modules</p>
                </div>
                <div className="course-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => handleAddModule(course.id)}
                  >
                    Add Module
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => navigate(`/course/${course.id}`)}
                  >
                    View Course
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Course Content Section */}
        <div className="dashboard-section">
          <h2>📖 Add Course Content</h2>
          <div className="content-actions">
            <div className="action-card">
              <h3>📄 Reading Material</h3>
              <p>Upload documents, PDFs, and reading materials</p>
              <button className="btn-secondary">Add Reading</button>
            </div>
            <div className="action-card">
              <h3>🎥 Video Material</h3>
              <p>Upload or link video lectures and tutorials</p>
              <button className="btn-secondary">Add Video</button>
            </div>
            <div className="action-card">
              <h3>📝 Module Content</h3>
              <p>Create structured learning modules</p>
              <button className="btn-secondary">Create Module</button>
            </div>
          </div>
        </div>

        {/* Create Quiz Section */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>📝 Quizzes</h2>
            <button className="btn-primary" onClick={handleCreateQuiz}>
              Create Quiz
            </button>
          </div>
          <div className="quizzes-list">
            {quizzes.map(quiz => (
              <div key={quiz.id} className="quiz-card">
                <div className="quiz-info">
                  <h3>{quiz.title}</h3>
                  <p>Course: {quiz.course}</p>
                  <p>Attempts: {quiz.attempts} • Avg Score: {quiz.avgScore}%</p>
                </div>
                <div className="quiz-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => handleViewQuiz(quiz.id)}
                  >
                    View Results
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => navigate(`/quiz/${quiz.id}/edit`)}
                  >
                    Edit Quiz
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create Assignment Section */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>📋 Assignments</h2>
            <button className="btn-primary">Create Assignment</button>
          </div>
          <div className="assignments-list">
            {assignments.map(assignment => (
              <div key={assignment.id} className="assignment-card">
                <div className="assignment-info">
                  <h3>{assignment.title}</h3>
                  <p>Course: {assignment.course}</p>
                  <p>Submitted: {assignment.submitted} • Pending: {assignment.pending}</p>
                </div>
                <div className="assignment-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => handleEvaluateAssignment(assignment.id)}
                  >
                    Evaluate ({assignment.submitted})
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => navigate(`/assignment/${assignment.id}`)}
                  >
                    View Assignment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Student Progress Section */}
        <div className="dashboard-section">
          <h2>📊 Student Progress</h2>
          <div className="progress-table">
            <div className="table-header">
              <span>Student</span>
              <span>Course</span>
              <span>Progress</span>
              <span>Grade</span>
            </div>
            {studentProgress.map(student => (
              <div key={student.id} className="table-row">
                <span>{student.name}</span>
                <span>{student.course}</span>
                <span>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${student.progress}%` }}
                    ></div>
                  </div>
                  {student.progress}%
                </span>
                <span className="grade-badge">{student.grade}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;