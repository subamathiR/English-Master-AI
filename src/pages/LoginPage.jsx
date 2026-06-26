import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login({ email, password });
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleGoogleLogin = () => {
    toast('Google login coming soon!', { icon: '🔜' });
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -100, left: -100 }} />
        <div className="glow-orb glow-orb-cyan" style={{ width: 300, height: 300, bottom: -50, right: -50 }} />
        <div className="grid-pattern" />
      </div>

      <div className="auth-container">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <Link to="/" className="auth-logo">
            <div className="auth-logo-icon">
              <Brain size={22} />
            </div>
            <span className="auth-logo-text">
              English<span className="logo-accent">Master</span>
              <span className="gradient-text"> AI</span>
            </span>
          </Link>

          <h1 className="auth-title">Welcome Back! 👋</h1>
          <p className="auth-subtitle">Continue your English learning journey</p>

          {/* Google Login */}
          <button className="google-btn" onClick={handleGoogleLogin} id="google-login-btn">
            <img
              src="https://www.google.com/favicon.ico"
              alt="Google"
              width={18}
              height={18}
            />
            Continue with Google
          </button>

          <div className="auth-divider">
            <span>or sign in with email</span>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">Email Address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="input-field with-icon"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="login-password" className="form-label">Password</label>
                <Link to="/" className="forgot-link">Forgot password?</Link>
              </div>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field with-icon with-icon-right"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              id="login-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-dots">Signing in</span>
              ) : (
                <>
                  <Zap size={16} />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register" className="auth-switch-link">Create one free</Link>
          </p>


        </motion.div>

        {/* Side Info */}
        <motion.div
          className="auth-side"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="auth-side-content">
            <div className="auth-side-badge">
              <Zap size={14} />
              500,000+ Active Learners
            </div>
            <h2 className="auth-side-title">
              Your AI-Powered<br />English Coach
            </h2>
            <div className="auth-benefits">
              {[
                '🎯 Personalized learning path',
                '🗣️ AI speaking practice',
                '📚 10,000+ vocabulary words',
                '🏆 Gamified challenges & rewards',
                '📜 Verified certificates',
                '🌍 Learn anywhere, anytime',
              ].map((item) => (
                <div key={item} className="auth-benefit-item">{item}</div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
