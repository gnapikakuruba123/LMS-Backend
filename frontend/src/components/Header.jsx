import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <div className="logo-icon">📚</div>
          <span className="logo-text">Learning Management System</span>
        </div>
      </div>
    </header>
  );
};

export default Header;