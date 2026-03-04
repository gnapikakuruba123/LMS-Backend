import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import DashboardPage from './pages/DashboardPage';
import QuizListPage from './pages/QuizListPage';
import CreateQuizPage from './pages/CreateQuizPage';
import QuizTakingPage from './pages/QuizTakingPage';
import QuizResultsPage from './pages/QuizResultsPage';
import MyAttemptsPage from './pages/MyAttemptsPage';
import PDFUploadPage from './pages/PDFUploadPage';
import PDFQuizTakingPage from './pages/PDFQuizTakingPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin-signup" element={<SignupPage />} />
          <Route path="/signup/:role" element={<SignupPage />} />
          <Route path="/login/:role" element={<LoginPage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/dashboard/:role" element={<DashboardPage />} />
          <Route path="/quizzes" element={<QuizListPage />} />
          <Route path="/quiz/create" element={<CreateQuizPage />} />
          <Route path="/quiz/:quizId/start" element={<QuizTakingPage />} />
          <Route path="/quiz/:quizId/results/:attemptId" element={<QuizResultsPage />} />
          <Route path="/my-attempts" element={<MyAttemptsPage />} />
          <Route path="/pdf-upload" element={<PDFUploadPage />} />
          <Route path="/pdf-quiz/take" element={<PDFQuizTakingPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
