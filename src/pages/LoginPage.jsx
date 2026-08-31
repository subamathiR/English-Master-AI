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
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  // Modals for Google Auth Simulation
  const [showSandbox, setShowSandbox] = useState(false);
  const [showGenderPrompt, setShowGenderPrompt] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);

  const [sandboxName, setSandboxName] = useState('');
  const [sandboxEmail, setSandboxEmail] = useState('');
  const [sandboxGender, setSandboxGender] = useState('male');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login({ email, password });
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleGoogleAuth = async (googleData) => {
    setLoading(true);
    const result = await loginWithGoogle(googleData);
    setLoading(false);
    if (result.success) {
      if (result.isNewUser && !result.user.gender) {
        setPendingGoogleUser(googleData);
        setShowGenderPrompt(true);
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleGoogleLogin = () => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (googleClientId && window.google) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse.access_token) {
              setLoading(true);
              try {
                const userRes = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${tokenResponse.access_token}`);
                const googleUser = await userRes.json();
                
                await handleGoogleAuth({
                  email: googleUser.email,
                  name: googleUser.name,
                  avatar: googleUser.picture,
                  googleId: googleUser.sub
                });
              } catch (e) {
                console.error(e);
                toast.error('Failed to get Google profile.');
              } finally {
                setLoading(false);
              }
            }
          }
        });
        client.requestAccessToken();
      } catch (err) {
        console.error(err);
        setShowSandbox(true);
      }
    } else {
      setShowSandbox(true);
    }
  };

  const selectSandboxUser = async (preset) => {
    setShowSandbox(false);
    let name = 'Alex Mercer';
    let email = 'alex.mercer@gmail.com';
    let gender = 'male';
    let avatar = 'https://avatar.iran.liara.run/public/boy';

    if (preset === 'female') {
      name = 'Sarah Connor';
      email = 'sarah.connor@gmail.com';
      gender = 'female';
      avatar = 'https://avatar.iran.liara.run/public/girl';
    }

    await handleGoogleAuth({
      email,
      name,
      avatar,
      gender,
      googleId: `sandbox_${preset}`
    });
  };

  const handleCustomSandboxSubmit = async (e) => {
    e.preventDefault();
    if (!sandboxEmail) {
      toast.error('Email is required.');
      return;
    }
    setShowSandbox(false);
    
    let avatar = 'https://avatar.iran.liara.run/public/boy';
    if (sandboxGender === 'female') {
      avatar = 'https://avatar.iran.liara.run/public/girl';
    }

    await handleGoogleAuth({
      email: sandboxEmail,
      name: sandboxName || 'Sandbox User',
      avatar,
      gender: sandboxGender,
      googleId: `sandbox_custom_${Date.now()}`
    });
  };

  const handleGenderPromptSubmit = async (genderValue) => {
    setShowGenderPrompt(false);
    if (pendingGoogleUser) {
      setLoading(true);
      const updatedData = { ...pendingGoogleUser, gender: genderValue };
      const result = await loginWithGoogle(updatedData);
      setLoading(false);
      if (result.success) {
        navigate('/dashboard');
      }
    }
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
          <button className="google-btn" onClick={handleGoogleLogin} id="google-login-btn" type="button">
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

      {/* Google Sandbox Modal */}
      {showSandbox && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card"
            style={{ maxWidth: 450, width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-color)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🔑 Google Sign-In Simulator
              </h2>
              <button type="button" onClick={() => setShowSandbox(false)} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem' }}>✕</button>
            </div>
            
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Since Google OAuth is not configured locally, this developer simulator allows you to sign in instantly with mock Google accounts to verify the gender profile picture features.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Select a Preset Account:</span>
              
              <button
                type="button"
                onClick={() => selectSandboxUser('male')}
                className="btn btn-secondary w-full"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img src="https://avatar.iran.liara.run/public/boy" alt="Alex" style={{ width: 32, height: 32 }} />
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Alex Mercer (Male)</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>alex.mercer@gmail.com</p>
                  </div>
                </div>
                <span className="badge badge-primary">Male</span>
              </button>

              <button
                type="button"
                onClick={() => selectSandboxUser('female')}
                className="btn btn-secondary w-full"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img src="https://avatar.iran.liara.run/public/girl" alt="Sarah" style={{ width: 32, height: 32 }} />
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Sarah Connor (Female)</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>sarah.connor@gmail.com</p>
                  </div>
                </div>
                <span className="badge badge-gold">Female</span>
              </button>
            </div>

            <div style={{ position: 'relative', textAlign: 'center', margin: '0.5rem 0' }}>
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--border-color)' }} />
              <span style={{ position: 'relative', background: 'var(--bg-secondary)', padding: '0 0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>OR USE CUSTOM PROFILE</span>
            </div>

            <form onSubmit={handleCustomSandboxSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Name</label>
                <input
                  type="text"
                  placeholder="Google User Name"
                  className="input-field"
                  value={sandboxName}
                  onChange={(e) => setSandboxName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Email Address</label>
                <input
                  type="email"
                  placeholder="user@gmail.com"
                  className="input-field"
                  value={sandboxEmail}
                  onChange={(e) => setSandboxEmail(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Gender</label>
                <select
                  className="input-field"
                  value={sandboxGender}
                  onChange={(e) => setSandboxGender(e.target.value)}
                >
                  <option value="male">Male (Boy Avatar)</option>
                  <option value="female">Female (Girl Avatar)</option>
                  <option value="other">Other / No Illustration</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '0.5rem' }}>
                Simulate Sign-In
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Google New User Gender Prompt Modal */}
      {showGenderPrompt && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001,
          padding: '1rem'
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card"
            style={{ maxWidth: 400, width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center', border: '1px solid var(--border-color)' }}
          >
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Welcome to EnglishMaster! 🎉</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Please select your gender to personalize your learning profile and illustration:
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => handleGenderPromptSubmit('male')}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem',
                  padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <img src="https://avatar.iran.liara.run/public/boy" alt="Boy" style={{ width: 64, height: 64 }} />
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Male (Boy)</span>
              </button>

              <button
                type="button"
                onClick={() => handleGenderPromptSubmit('female')}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem',
                  padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <img src="https://avatar.iran.liara.run/public/girl" alt="Girl" style={{ width: 64, height: 64 }} />
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Female (Girl)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleGenderPromptSubmit('')}
              className="btn btn-secondary w-full"
            >
              Skip / Select Later
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
