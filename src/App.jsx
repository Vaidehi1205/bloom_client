import React, { createContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OnboardingFlow from './pages/OnboardingFlow';
import Dashboard from './pages/Dashboard';
import CycleTracker from './pages/CycleTracker';
import PlanView from './pages/PlanView';
import Insights from './pages/Insights';
import Community from './pages/Community';
import ProfilePage from './pages/ProfilePage';

// Components
import NavBar from './components/NavBar';
import ChatWidget from './components/ChatWidget';

// Create Global Auth Context
export const AuthContext = createContext();

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('bloom_token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { i18n } = useTranslation();

  // On initial load, verify token or parse from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('bloom_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        if (parsed.locale) {
          i18n.changeLanguage(parsed.locale);
        }
      } catch (e) {
        localStorage.removeItem('bloom_user');
      }
    }
    setLoading(false);
  }, [i18n]);

  const login = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('bloom_token', newToken);
    localStorage.setItem('bloom_user', JSON.stringify(newUser));
    if (newUser.locale) {
      i18n.changeLanguage(newUser.locale);
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('bloom_token');
    localStorage.removeItem('bloom_user');
  };

  const updateLocale = (newLocale) => {
    if (user) {
      const updatedUser = { ...user, locale: newLocale };
      setUser(updatedUser);
      localStorage.setItem('bloom_user', JSON.stringify(updatedUser));
    }
    i18n.changeLanguage(newLocale);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  // Route protector middleware
  const ProtectedRoute = ({ children }) => {
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateLocale }}>
      <Router>
        <div className="min-h-screen flex flex-col bg-bloom-bg text-bloom-charcoal">
          <NavBar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={token ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
              <Route path="/login" element={<AuthPage isSignup={false} />} />
              <Route path="/signup" element={<AuthPage isSignup={true} />} />

              {/* Private Protected Routes */}
              <Route path="/onboarding" element={
                <ProtectedRoute>
                  <OnboardingFlow />
                </ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/tracker" element={
                <ProtectedRoute>
                  <CycleTracker />
                </ProtectedRoute>
              } />
              <Route path="/plan" element={
                <ProtectedRoute>
                  <PlanView />
                </ProtectedRoute>
              } />
              <Route path="/insights" element={
                <ProtectedRoute>
                  <Insights />
                </ProtectedRoute>
              } />
              <Route path="/community" element={
                <ProtectedRoute>
                  <Community />
                </ProtectedRoute>
              } />

              {/* Catch-all fallback redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Floating AI Chatbot Widget (Only shown when authenticated) */}
          {token && <ChatWidget />}
        </div>
      </Router>
    </AuthContext.Provider>
  );
}
