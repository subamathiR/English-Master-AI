import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { User, Shield, Key, Bell, Volume2, Award, CheckCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import DashboardLayout from '../components/DashboardLayout';

const ALL_POSSIBLE_BADGES = [
  { key: 'first_lesson', name: 'First Lesson', desc: 'Completed your first lesson.', icon: '🎓' },
  { key: 'first_steps', name: 'First Steps', desc: 'Progressed past Level A1.', icon: '🚶' },
  { key: 'week_streak', name: 'Super Streak', desc: 'Maintained a 10+ day streak.', icon: '🔥' },
  { key: 'vocab_master', name: 'Vocab Master', desc: 'Reached 80% vocabulary score.', icon: '📚' },
  { key: 'grammar_guru', name: 'Grammar Guru', desc: 'Reached 80% grammar score.', icon: '📐' },
  { key: 'speaker', name: 'Speaker', desc: 'Reached 80% speaking score.', icon: '🗣️' },
  { key: 'writer', name: 'Writer', desc: 'Reached 80% writing score.', icon: '✍️' }
];

export default function ProfilePage() {
  const { user, updateProfileDetails } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('settings');

  // Form states
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [emailAlerts, setEmailAlerts] = useState(true);

  useEffect(() => {
    if (user) {
      setFullName(user.name);
      setGender(user.gender || '');
    }
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const unlockedCount = (user.badges || []).length;

  const handleSaveSettings = () => {
    updateProfileDetails({
      name: fullName,
      gender: gender
    });
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
        <div>
          <h1 className="page-title">👤 Student Profile</h1>
          <p className="page-subtitle">Manage your personal settings, learning configurations, and view earned achievement badges</p>
        </div>

        {/* Profile Card Header */}
        <div className="card-gradient" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--bg-glass)', width: 100, height: 100, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            {user.avatar && user.avatar.startsWith('http') ? (
              <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                <User size={48} />
              </div>
            )}
          </div>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)' }}>{user.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Email: {user.email}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">Level {user.level}</span>
              <span className="badge badge-gold">🔥 {user.streak}-day streak</span>
              <span className="badge badge-green">XP: {user.xp.toLocaleString()}</span>
              <span className="badge badge-cyan">🪙 {user.coins || 0} coins</span>
            </div>
          </div>
        </div>

        {/* Tab switch */}
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('settings')}
            style={{
              padding: '0.5rem 1rem', background: 'none', border: 'none',
              color: activeTab === 'settings' ? 'var(--primary-light)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'settings' ? '2px solid var(--primary)' : 'none',
              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            Preferences
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            style={{
              padding: '0.5rem 1rem', background: 'none', border: 'none',
              color: activeTab === 'badges' ? 'var(--primary-light)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'badges' ? '2px solid var(--primary)' : 'none',
              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            Badges & Awards ({unlockedCount} / {ALL_POSSIBLE_BADGES.length})
          </button>
        </div>

        {activeTab === 'settings' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
            {/* General Preferences */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Preferences
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Gender</label>
                <select
                  className="input-field"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male (Boy Illustration)</option>
                  <option value="female">Female (Girl Illustration)</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>

              {/* Theme toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0' }}>
                <div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>Interface Theme</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Toggle between light and dark backgrounds</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={toggleTheme}>
                  Change to {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>

              {/* Speech rate slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Audio Playback Speed</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{speechRate}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  style={{ accentColor: 'var(--primary)' }}
                />
              </div>

              <button className="btn btn-primary btn-sm" onClick={handleSaveSettings} style={{ alignSelf: 'flex-start' }}>
                Save Preferences
              </button>
            </div>

            {/* Account & Notifications */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Account Safety & Alerts
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input
                  type="checkbox"
                  id="emailAlerts"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: 18, height: 18 }}
                />
                <label htmlFor="emailAlerts" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  Enable daily reminders and streak notifications
                </label>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>Change Password</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <input type="password" placeholder="Current Password" className="input-field" />
                  <input type="password" placeholder="New Password" className="input-field" />
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => alert('Password updated successfully!')} style={{ alignSelf: 'flex-start' }}>
                  Update Password
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Badges Grid */
          <div className="card">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.25rem' }}>
              {ALL_POSSIBLE_BADGES.map(b => {
                const isUnlocked = (user.badges || []).includes(b.key);
                return (
                  <div
                    key={b.key}
                    style={{
                      padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)',
                      background: isUnlocked ? 'var(--bg-glass)' : 'rgba(255,255,255,0.01)',
                      textAlign: 'center', opacity: isUnlocked ? 1 : 0.45,
                      display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center'
                    }}
                  >
                    <div style={{ fontSize: '3rem', marginBottom: '0.25rem' }}>{b.icon}</div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>{b.name}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{b.desc}</p>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: isUnlocked ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {isUnlocked ? 'Unlocked ✓' : 'Locked 🔒'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
