import React, { useState, useEffect } from 'react';
import { Trophy, Flame, TrendingUp, Sparkles, Award, RefreshCw, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { API_BASE_URL } from '../config';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    loadLeaderboard();
  }, [user]);

  // Compute countdown to next Sunday
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const nextSunday = new Date(now);
      nextSunday.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
      nextSunday.setHours(0, 0, 0, 0);
      const diff = nextSunday - now;
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadLeaderboard = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/leaderboard`);
      if (response.ok) {
        const data = await response.json();
        const ranked = data.leaderboard.map(u => ({
          ...u,
          active: user ? u.id === user.id || u.id === user._id : false,
        }));
        setLeaderboard(ranked);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const topThree = leaderboard.slice(0, 3);
  const rankMedals = ['👑', '🥈', '🥉'];

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">🏆 Global Leaderboard</h1>
            <p className="page-subtitle">Compete with English learners worldwide. Resets weekly on Sunday!</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-glass)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Ends in:</span>
              <strong style={{ color: 'var(--accent-gold)' }}>{timeLeft}</strong>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={loadLeaderboard} title="Refresh">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Podium for Top 3 */}
        {topThree.length >= 3 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '1rem', alignItems: 'end', margin: '1rem 0' }}>
            {/* Rank 2 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', textAlign: 'center', background: topThree[1].active ? 'linear-gradient(180deg, rgba(124,58,237,0.08) 0%, rgba(255,255,255,0.05) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 100%)', order: 1, border: topThree[1].active ? '1px solid var(--primary)' : undefined }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🥈</div>
              {topThree[1].avatar && topThree[1].avatar.startsWith('http') ? (
                <img src={topThree[1].avatar} alt={topThree[1].name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.25rem' }} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white', marginBottom: '0.25rem' }}>
                  <User size={20} />
                </div>
              )}
              <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }}>
                {topThree[1].name}{topThree[1].active ? ' (You)' : ''}
              </h4>
              <span style={{ color: 'var(--accent-gold)', fontWeight: 700, fontSize: '1rem', marginTop: '0.25rem' }}>{topThree[1].xp.toLocaleString()} XP</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px', marginTop: '0.25rem' }}>
                <Flame size={12} color="var(--accent-orange)" /> {topThree[1].streak} days
              </span>
            </div>

            {/* Rank 1 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem', textAlign: 'center', background: topThree[0].active ? 'linear-gradient(180deg, rgba(124,58,237,0.1) 0%, rgba(245,158,11,0.05) 100%)' : 'linear-gradient(180deg, rgba(245,158,11,0.05) 0%, rgba(255,255,255,0.05) 100%)', border: `1px solid ${topThree[0].active ? 'var(--primary)' : 'rgba(245,158,11,0.3)'}`, order: 2 }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem', filter: 'drop-shadow(0 0 10px rgba(245,158,11,0.4))' }}>👑</div>
              {topThree[0].avatar && topThree[0].avatar.startsWith('http') ? (
                <img src={topThree[0].avatar} alt={topThree[0].name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.25rem', border: '2px solid var(--accent-gold)' }} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white', marginBottom: '0.25rem', border: '2px solid var(--accent-gold)' }}>
                  <User size={24} />
                </div>
              )}
              <h4 style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }}>
                {topThree[0].name}{topThree[0].active ? ' (You)' : ''}
              </h4>
              <span style={{ color: 'var(--accent-gold)', fontWeight: 800, fontSize: '1.2rem', marginTop: '0.25rem' }}>{topThree[0].xp.toLocaleString()} XP</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px', marginTop: '0.25rem' }}>
                <Flame size={14} color="var(--accent-orange)" /> {topThree[0].streak} days
              </span>
            </div>

            {/* Rank 3 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', textAlign: 'center', background: topThree[2].active ? 'linear-gradient(180deg, rgba(124,58,237,0.08) 0%, rgba(255,255,255,0.05) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 100%)', order: 3, border: topThree[2].active ? '1px solid var(--primary)' : undefined }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🥉</div>
              {topThree[2].avatar && topThree[2].avatar.startsWith('http') ? (
                <img src={topThree[2].avatar} alt={topThree[2].name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.25rem' }} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white', marginBottom: '0.25rem' }}>
                  <User size={20} />
                </div>
              )}
              <h4 style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }}>
                {topThree[2].name}{topThree[2].active ? ' (You)' : ''}
              </h4>
              <span style={{ color: 'var(--accent-gold)', fontWeight: 700, fontSize: '1rem', marginTop: '0.25rem' }}>{topThree[2].xp.toLocaleString()} XP</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px', marginTop: '0.25rem' }}>
                <Flame size={12} color="var(--accent-orange)" /> {topThree[2].streak} days
              </span>
            </div>
          </div>
        )}

        {/* Full Ranking List */}
        <div className="card" style={{ padding: '1rem 0' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 100px 120px 80px', padding: '0.75rem 1.5rem', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <span>Rank</span>
            <span>Learner</span>
            <span style={{ textAlign: 'center' }}>Level</span>
            <span style={{ textAlign: 'center' }}>Weekly XP</span>
            <span style={{ textAlign: 'right' }}>Streak</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {leaderboard.map(u => (
              <div
                key={u.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '60px 1fr 100px 120px 80px',
                  padding: '1.25rem 1.5rem',
                  alignItems: 'center',
                  background: u.active ? 'rgba(124, 58, 237, 0.08)' : 'transparent',
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.2s'
                }}
              >
                <span style={{
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  color: u.rank === 1 ? 'var(--accent-gold)' : u.rank === 2 ? '#cbd5e1' : u.rank === 3 ? '#b45309' : 'var(--text-muted)'
                }}>
                  #{u.rank}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {u.avatar && u.avatar.startsWith('http') ? (
                    <img src={u.avatar} alt={u.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                      <User size={14} />
                    </div>
                  )}
                  <div>
                    <span style={{ fontWeight: u.active ? 800 : 600, color: u.active ? 'var(--primary-light)' : 'var(--text-primary)' }}>
                      {u.name}
                    </span>
                    {u.active && <span className="badge badge-primary" style={{ marginLeft: '0.5rem', fontSize: '0.65rem' }}>You</span>}
                  </div>
                </div>

                <span style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  <span className={`badge level-${u.level.toLowerCase()}`}>{u.level}</span>
                </span>

                <span style={{ textAlign: 'center', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {u.xp.toLocaleString()} XP
                </span>

                <span style={{ textAlign: 'right', fontWeight: 600, color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                  <Flame size={14} /> {u.streak}d
                </span>
              </div>
            ))}
            {leaderboard.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No learners found. Start learning to appear on the leaderboard!
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
