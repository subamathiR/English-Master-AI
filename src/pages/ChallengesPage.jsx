import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Award, CheckCircle, Zap, Star, Clock, Trophy } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

export default function ChallengesPage() {
  const { user, completeActivity } = useAuth();
  const [claimedList, setClaimedList] = useState(() => {
    const saved = localStorage.getItem('em-claimed-challenges');
    return saved ? JSON.parse(saved) : {};
  });

  // Save claimed state
  useEffect(() => {
    localStorage.setItem('em-claimed-challenges', JSON.stringify(claimedList));
  }, [claimedList]);

  if (!user) return <Navigate to="/login" replace />;

  // Derive progress from real user metrics
  const dailyChallenges = [
    {
      id: 'd1',
      title: 'Vocabulary Explorer',
      desc: 'Increase your Vocabulary Score to at least 70% in Games or Vocab.',
      progress: user.vocabularyScore || 0,
      target: 70,
      reward: 50
    },
    {
      id: 'd2',
      title: 'Speech Champion',
      desc: 'Complete speaking exercises and maintain an average score of at least 80%.',
      progress: user.speakingScore || 0,
      target: 80,
      reward: 80
    },
    {
      id: 'd3',
      title: 'Creative Writer',
      desc: 'Deliver a high-quality written draft scoring 80% or better on AI evaluation.',
      progress: user.writingScore || 0,
      target: 80,
      reward: 100
    }
  ];

  const weeklyChallenges = [
    {
      id: 'w1',
      title: 'Ultimate Streak',
      desc: 'Maintain a 5-day learning streak.',
      progress: user.streak || 1,
      target: 5,
      reward: 200
    },
    {
      id: 'w2',
      title: 'Polyglot Quest',
      desc: 'Complete at least 5 structured learning lessons.',
      progress: user.lessonsCompleted || 0,
      target: 5,
      reward: 250
    }
  ];

  const claimReward = (id, xp) => {
    if (claimedList[id]) return;
    completeActivity('challenge', { xp });
    setClaimedList(prev => ({ ...prev, [id]: true }));
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">🏆 Daily & Weekly Challenges</h1>
            <p className="page-subtitle">Complete daily missions to earn bonus XP and boost your rank on the leaderboard</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-glass)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <Clock size={16} color="var(--primary-light)" />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: <strong>Real-time</strong></span>
          </div>
        </div>

        {/* Dailies Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={18} color="var(--primary-light)" /> Daily Missions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {dailyChallenges.map(c => {
              const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
              const isDone = c.progress >= c.target;
              const hasClaimed = !!claimedList[c.id];

              return (
                <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{c.title}</h3>
                      {isDone && <CheckCircle size={16} color="#10b981" />}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem', lineHeight: 1.4 }}>{c.desc}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="progress-bar" style={{ width: '60%', height: 6 }}>
                        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{c.progress} / {c.target} ({pct}%)</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Reward</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-gold)' }}>+{c.reward} XP</span>
                    </div>
                    {isDone ? (
                      <button
                        className="btn btn-gold btn-sm"
                        disabled={hasClaimed}
                        onClick={() => claimReward(c.id, c.reward)}
                        style={{ opacity: hasClaimed ? 0.6 : 1 }}
                      >
                        {hasClaimed ? 'Claimed' : 'Claim Reward'}
                      </button>
                    ) : (
                      <button className="btn btn-secondary btn-sm" disabled style={{ opacity: 0.5 }}>
                        In Progress
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weeklies Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={18} color="var(--accent-gold)" /> Weekly Milestones
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {weeklyChallenges.map(c => {
              const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
              const isDone = c.progress >= c.target;
              const hasClaimed = !!claimedList[c.id];

              return (
                <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{c.title}</h3>
                      {isDone && <CheckCircle size={16} color="#10b981" />}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem', lineHeight: 1.4 }}>{c.desc}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="progress-bar" style={{ width: '60%', height: 6 }}>
                        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{c.progress} / {c.target} ({pct}%)</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Reward</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-gold)' }}>+{c.reward} XP</span>
                    </div>
                    {isDone ? (
                      <button
                        className="btn btn-gold btn-sm"
                        disabled={hasClaimed}
                        onClick={() => claimReward(c.id, c.reward)}
                        style={{ opacity: hasClaimed ? 0.6 : 1 }}
                      >
                        {hasClaimed ? 'Claimed' : 'Claim Reward'}
                      </button>
                    ) : (
                      <button className="btn btn-secondary btn-sm" disabled style={{ opacity: 0.5 }}>
                        In Progress
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
