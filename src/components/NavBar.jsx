import React, { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../App';
import { Menu, X, Globe, LogOut, Sparkles } from 'lucide-react';

export default function NavBar() {
  const { token, user, logout, updateLocale } = useContext(AuthContext);
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [mobileOpen, setMobileOpen] = useState(false);

  // Switch locale handler
  const handleLocaleChange = async (e) => {
    const newLocale = e.target.value;
    updateLocale(newLocale);

    if (token) {
      try {
        await fetch('http://localhost:5000/api/settings/locale', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ locale: newLocale })
        });
      } catch (err) {
        console.error('Failed to save locale settings on server:', err);
      }
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const activeStyle = ({ isActive }) => 
    `px-4 py-2 rounded-full font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-bloom-pink text-bloom-charcoal border border-bloom-tan' 
        : 'text-bloom-charcoal/80 hover:bg-bloom-pink/30 hover:text-bloom-charcoal'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-bloom-bg/95 backdrop-blur-md border-b border-bloom-tan/30 py-4 px-6 md:px-12 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-bloom-charcoal focus:outline-none">
          <span className="text-3xl animate-pulse-ring">🌸</span>
          <span className="font-bold text-2xl tracking-tight bg-gradient-to-r from-bloom-charcoal to-bloom-charcoal/80 bg-clip-text">
            {t('appName')}
          </span>
        </Link>

        {/* Desktop Navigation */}
        {token && (
          <nav className="hidden md:flex items-center gap-2">
            <NavLink to="/dashboard" className={activeStyle}>{t('nav_home')}</NavLink>
            <NavLink to="/profile" className={activeStyle}>Profile</NavLink>
            <NavLink to="/tracker" className={activeStyle}>{t('nav_tracker')}</NavLink>
            <NavLink to="/plan" className={activeStyle}>{t('nav_plan')}</NavLink>
            <NavLink to="/insights" className={activeStyle}>{t('nav_insights')}</NavLink>
            <NavLink to="/community" className={activeStyle}>{t('nav_community')}</NavLink>
          </nav>
        )}

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-bloom-peach/70 border border-bloom-tan/40 px-3 py-1.5 rounded-full">
            <Globe className="h-4 w-4 text-bloom-charcoal/70" />
            <select
              value={i18nLanguage(user)}
              onChange={handleLocaleChange}
              className="bg-transparent text-xs font-semibold text-bloom-charcoal focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </div>

          {token ? (
            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-1 text-sm font-semibold text-bloom-charcoal/80 hover:text-bloom-charcoal hover:bg-bloom-pink/40 px-4 py-2 rounded-full border border-transparent hover:border-bloom-tan/40 transition-all"
            >
              <LogOut className="h-4 w-4" />
              {t('btn_logout')}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="bloom-btn-secondary px-5 py-2 text-sm">{t('btn_login')}</Link>
              <Link to="/signup" className="bloom-btn-primary px-5 py-2 text-sm">{t('btn_signup')}</Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button 
          className="md:hidden p-2 text-bloom-charcoal hover:bg-bloom-peach rounded-full transition-all"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-bloom-bg border-b border-bloom-tan/40 p-6 flex flex-col gap-4 shadow-lg animate-fade-in">
          {token && (
            <nav className="flex flex-col gap-2">
              <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={activeStyle}>{t('nav_home')}</NavLink>
              <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={activeStyle}>Profile</NavLink>
              <NavLink to="/tracker" onClick={() => setMobileOpen(false)} className={activeStyle}>{t('nav_tracker')}</NavLink>
              <NavLink to="/plan" onClick={() => setMobileOpen(false)} className={activeStyle}>{t('nav_plan')}</NavLink>
              <NavLink to="/insights" onClick={() => setMobileOpen(false)} className={activeStyle}>{t('nav_insights')}</NavLink>
              <NavLink to="/community" onClick={() => setMobileOpen(false)} className={activeStyle}>{t('nav_community')}</NavLink>
            </nav>
          )}

          <div className="h-px bg-bloom-tan/20 my-2"></div>

          <div className="flex flex-col gap-3">
            {/* Locale Selector */}
            <div className="flex items-center justify-between bg-bloom-peach/70 border border-bloom-tan/40 px-4 py-2.5 rounded-full">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Globe className="h-4 w-4" /> Language
              </span>
              <select
                value={i18nLanguage(user)}
                onChange={handleLocaleChange}
                className="bg-transparent text-sm font-bold text-bloom-charcoal focus:outline-none"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </div>

            {token ? (
              <button
                onClick={handleLogoutClick}
                className="flex items-center justify-center gap-2 bloom-btn-secondary py-2.5 text-sm"
              >
                <LogOut className="h-4 w-4" />
                {t('btn_logout')}
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="bloom-btn-secondary text-center py-2.5 text-sm">{t('btn_login')}</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="bloom-btn-primary text-center py-2.5 text-sm">{t('btn_signup')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function i18nLanguage(user) {
  return (user && user.locale) || 'en';
}
