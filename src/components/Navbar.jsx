import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Sun, Moon, Menu, X, ChevronDown,
  BookOpen, Mic, MessageSquare, Gamepad2, Trophy,
  BarChart3, User, LogOut, Star, Flame, Zap
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const navItems = [
  {
    label: 'Learn',
    href: '/learn',
    dropdown: [
      { label: 'Learning Paths', href: '/learn', icon: BookOpen },
      { label: 'Grammar', href: '/grammar', icon: BookOpen },
      { label: 'Vocabulary', href: '/vocabulary', icon: Star },
      { label: 'Reading', href: '/reading', icon: BookOpen },
      { label: 'Listening', href: '/listening', icon: Mic },
    ]
  },
  {
    label: 'Practice',
    href: '/speaking',
    dropdown: [
      { label: 'Speaking', href: '/speaking', icon: Mic },
      { label: 'Writing', href: '/writing', icon: BookOpen },
      { label: 'Pronunciation', href: '/pronunciation', icon: Mic },
      { label: 'AI Tutor', href: '/ai-tutor', icon: MessageSquare },
    ]
  },
  {
    label: 'Prepare',
    href: '/interview',
    dropdown: [
      { label: 'Interview Prep', href: '/interview', icon: User },
      { label: 'IELTS Prep', href: '/ielts', icon: Star },
      { label: 'TOEFL Prep', href: '/toefl', icon: Star },
    ]
  },
  { label: 'Games', href: '/games' },
  { label: 'Community', href: '/community' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-icon">
            <Brain size={22} />
          </div>
          <span className="logo-text">
            English<span className="logo-accent">Master</span>
            <span className="logo-ai"> AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links">
          {navItems.map((item) => (
            <div
              key={item.label}
              className="nav-item"
              onMouseEnter={() => item.dropdown && setActiveDropdown(item.label)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                to={item.href}
                className={`nav-link ${location.pathname.startsWith(item.href) && item.href !== '/' ? 'nav-link-active' : ''}`}
              >
                {item.label}
                {item.dropdown && <ChevronDown size={14} className="nav-chevron" />}
              </Link>

              <AnimatePresence>
                {item.dropdown && activeDropdown === item.label && (
                  <motion.div
                    className="nav-dropdown"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    {item.dropdown.map((sub) => (
                      <Link key={sub.label} to={sub.href} className="dropdown-item">
                        <sub.icon size={15} />
                        {sub.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="navbar-actions">
          <button
            id="theme-toggle"
            className="btn-icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="user-menu-wrapper">
              <button
                className="user-avatar-btn"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                id="user-menu-btn"
              >
                <div className="user-stats-mini">
                  <span className="mini-stat">
                    <Flame size={12} className="stat-icon-fire" />
                    {user.streak}
                  </span>
                  <span className="mini-stat">
                    <Zap size={12} className="stat-icon-xp" />
                    {user.xp.toLocaleString()}
                  </span>
                </div>
                <div className="avatar-circle" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {user.avatar && user.avatar.startsWith('http') ? (
                    <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                      <User size={16} />
                    </div>
                  )}
                </div>
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    className="user-dropdown"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="user-dropdown-header">
                      <div className="avatar-circle avatar-circle-lg" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {user.avatar && user.avatar.startsWith('http') ? (
                          <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                            <User size={24} />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="user-name">{user.name}</p>
                        <p className="user-email">{user.email}</p>
                        <span className={`badge badge-primary level-badge`}>Level {user.level}</span>
                      </div>
                    </div>
                    <div className="user-dropdown-links">
                      <Link to="/dashboard" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <BarChart3 size={15} /> Dashboard
                      </Link>
                      <Link to="/profile" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <User size={15} /> Profile
                      </Link>
                      <Link to="/certificates" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <Trophy size={15} /> Certificates
                      </Link>
                      <Link to="/analytics" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <BarChart3 size={15} /> Analytics
                      </Link>
                    </div>
                    <button className="dropdown-logout" onClick={handleLogout}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm" id="login-btn">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" id="register-btn">Get Started</Link>
            </div>
          )}

          {/* Mobile Toggle */}
          <button
            className="btn-icon mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            id="mobile-menu-btn"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navItems.map((item) => (
              <div key={item.label}>
                <Link to={item.href} className="mobile-nav-link">{item.label}</Link>
                {item.dropdown && item.dropdown.map((sub) => (
                  <Link key={sub.label} to={sub.href} className="mobile-nav-sub">{sub.label}</Link>
                ))}
              </div>
            ))}
            {!user && (
              <div className="mobile-auth">
                <Link to="/login" className="btn btn-secondary">Login</Link>
                <Link to="/register" className="btn btn-primary">Get Started Free</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
