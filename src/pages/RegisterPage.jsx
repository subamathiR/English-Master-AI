import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Mail, Lock, User, Eye, EyeOff, Zap, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

const levels = ['A1 - Beginner', 'A2 - Elementary', 'B1 - Intermediate', 'B2 - Upper-Int', 'C1 - Advanced', 'C2 - Expert'];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', level: 'A1 - Beginner' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await register(form);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleGoogle = () => {
    toast('Google sign-up coming soon!', { icon: '🔜' });
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -100, right: -100 }} />
        <div className="glow-orb glow-orb-cyan" style={{ width: 300, height: 300, bottom: -50, left: -50 }} />
        <div className="grid-pattern" />
      </div>

      <div className="auth-container auth-container-wide">
        <motion.div
          className="auth-side auth-side-left"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="auth-side-content">
            <div className="auth-side-badge">
              <Globe size={14} />
              Free Forever Plan Available
            </div>
            <h2 className="auth-side-title">Start Your English<br />Journey Today</h2>
            <p className="auth-side-desc">
              Join 500,000+ learners who are already mastering English
              with the power of AI. It's 100% free to start!
            </p>
            <div className="auth-stats-mini">
              <div className="mini-stat-card">
                <span className="mini-stat-num gradient-text">500K+</span>
                <span className="mini-stat-label">Learners</span>
              </div>
              <div className="mini-stat-card">
                <span className="mini-stat-num gradient-text">2M+</span>
                <span className="mini-stat-label">Lessons</span>
              </div>
              <div className="mini-stat-card">
                <span className="mini-stat-num gradient-text">50K+</span>
                <span className="mini-stat-label">Certificates</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/" className="auth-logo">
            <div className="auth-logo-icon">
              <Brain size={22} />
            </div>
            <span className="auth-logo-text">
              English<span className="logo-accent">Master</span>
              <span className="gradient-text"> AI</span>
            </span>
          </Link>

          <h1 className="auth-title">Create Free Account 🚀</h1>
          <p className="auth-subtitle">Start learning in under 2 minutes</p>

          <button className="google-btn" onClick={handleGoogle} id="google-register-btn">
            <img src="https://www.google.com/favicon.ico" alt="Google" width={18} height={18} />
            Sign up with Google
          </button>

          <div className="auth-divider"><span>or register with email</span></div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">Full Name</label>
              <div className="input-wrapper">
                <User size={16} className="input-icon" />
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  className="input-field with-icon"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">Email Address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  className="input-field with-icon"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  className="input-field with-icon with-icon-right"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-level" className="form-label">Current English Level</label>
              <select
                id="reg-level"
                name="level"
                className="input-field"
                value={form.level}
                onChange={handleChange}
              >
                {levels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              id="register-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span>Creating account...</span>
              ) : (
                <>
                  <Zap size={16} />
                  Create Free Account
                </>
              )}
            </button>

            <p className="auth-terms">
              By signing up, you agree to our{' '}
              <Link to="/" className="auth-switch-link">Terms</Link> and{' '}
              <Link to="/" className="auth-switch-link">Privacy Policy</Link>
            </p>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
