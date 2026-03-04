import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Learning Management System</h3>
            <p>Empowering education through technology</p>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/dashboard">Dashboard</a></li>
              <li><a href="/quizzes">Quizzes</a></li>
              <li><a href="/my-attempts">My Attempts</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Features</h4>
            <ul>
              <li>PDF Quiz Generation</li>
              <li>Personalized Learning</li>
              <li>Performance Analytics</li>
              <li>YouTube Recommendations</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li>Help Center</li>
              <li>Contact Us</li>
              <li>Documentation</li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>&copy; 2024 Learning Management System. All rights reserved.</p>
          </div>
          <div className="footer-social">
            <span>Follow us:</span>
            <a href="#" aria-label="Facebook">📘</a>
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="LinkedIn">💼</a>
            <a href="#" aria-label="YouTube">📺</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;