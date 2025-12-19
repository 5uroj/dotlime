import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import About from './pages/About';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';

// Feature Pages
import Failures from './pages/Failures';
import FailureDetails from './pages/FailureDetails';
import Contribute from './pages/Contribute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import Notification from './pages/Notification';
import Placeholder from './pages/Placeholder';

import { Theme } from './types';
import { toggleThemeApi } from './api';

// Inner Layout Component to hold header/footer structure
import Header from './components/Header';
import Footer from './components/Footer';

const PageWrapper: React.FC<{ theme: Theme; toggleTheme: () => void; children: React.ReactNode }> = ({ theme, toggleTheme, children }) => (
  <>
    <Header theme={theme} toggleTheme={toggleTheme} />
    <main className="flex-grow flex flex-col">
      {children}
    </main>
    <Footer />
  </>
);

const App: React.FC = () => {
  // Theme State
  const [theme, setTheme] = useState<Theme>('dark');

  // Initialize Theme based on preference or default to dark
  useEffect(() => {
    // Check local storage or system preference, default to dark as per requirements
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme('dark');
    }
  }, []);

  // Update HTML class when theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    try {
      // Fire and forget API call to sync theme preference
      await toggleThemeApi();
    } catch (error) {
      console.error("Failed to sync theme preference", error);
    }
  };

  return (
    <Router>
      <PageWrapper theme={theme} toggleTheme={toggleTheme}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/failures" element={<Failures />} />
          <Route path="/failures/:id" element={<FailureDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contribute" element={<Contribute />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/user/:username" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/notification" element={<Notification />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/tos" element={<TermsOfService />} />
        </Routes>
      </PageWrapper>
    </Router>
  );
};

export default App;