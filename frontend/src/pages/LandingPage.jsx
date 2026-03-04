import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import RoleCard from '../components/RoleCard';
import './LandingPage.css';

const LandingPage = () => {
  const roles = [
    {
      icon: '👨‍💼',
      title: 'Admin',
      description: 'Manage users, courses, and system settings',
      buttonText: 'Sign Up as Admin',
      route: '/signup/admin'
    },
    {
      icon: '👨‍🏫',
      title: 'Faculty',
      description: 'Create quizzes, manage courses, and track student progress',
      buttonText: 'Login as Faculty',
      route: '/login/faculty'
    },
    {
      icon: '👨‍🎓',
      title: 'Student',
      description: 'Access courses, take quizzes, and view your progress',
      buttonText: 'Login as Student',
      route: '/login/student'
    }
  ];

  return (
    <div className="landing-page">
      <Header />
      <main className="landing-main">
        <div className="landing-content">
          <div className="landing-hero">
            <h1 className="landing-title">Learning Management System</h1>
            <p className="landing-subtitle">
              A web-based platform for learning, quizzes, and progress tracking
            </p>
          </div>
          
          <div className="roles-grid">
            {roles.map((role, index) => (
              <RoleCard
                key={index}
                icon={role.icon}
                title={role.title}
                description={role.description}
                buttonText={role.buttonText}
                route={role.route}
              />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;