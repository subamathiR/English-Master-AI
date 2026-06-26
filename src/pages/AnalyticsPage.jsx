import React from 'react';
import { Navigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, Legend } from 'recharts';
import { TrendingUp, Clock, Award, Target, BookOpen, Star, HelpCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const timeData = [
  { day: 'Mon', mins: 25 },
  { day: 'Tue', mins: 45 },
  { day: 'Wed', mins: 15 },
  { day: 'Thu', mins: 50 },
  { day: 'Fri', mins: 30 },
  { day: 'Sat', mins: 60 },
  { day: 'Sun', mins: 40 }
];

const xpData = [
  { day: 'Mon', xp: 120 },
  { day: 'Tue', xp: 230 },
  { day: 'Wed', xp: 80 },
  { day: 'Thu', xp: 260 },
  { day: 'Fri', xp: 150 },
  { day: 'Sat', xp: 320 },
  { day: 'Sun', xp: 200 }
];

export default function AnalyticsPage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  const skillData = [
    { subject: 'Grammar', A: user.grammarScore || 0, fullMark: 100 },
    { subject: 'Vocabulary', A: user.vocabularyScore || 0, fullMark: 100 },
    { subject: 'Speaking', A: user.speakingScore || 0, fullMark: 100 },
    { subject: 'Listening', A: user.listeningScore || 0, fullMark: 100 },
    { subject: 'Reading', A: user.readingScore || 0, fullMark: 100 },
    { subject: 'Writing', A: user.writingScore || 0, fullMark: 100 }
  ];

  const avgScore = Math.round(
    skillData.reduce((sum, s) => sum + s.A, 0) / skillData.length
  );

  // Find weakest skill for a personalized tip
  const weakest = [...skillData].sort((a, b) => a.A - b.A)[0];

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
        <div>
          <h1 className="page-title">📈 Learning Analytics</h1>
          <p className="page-subtitle">Track your study time, skill proficiency, and XP gains over time</p>
        </div>

        {/* Highlight Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(124, 58, 237, 0.15)', color: 'var(--primary-light)' }}>
              <Clock size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Lessons Completed</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{user.lessonsCompleted || 0}</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-gold)' }}>
              <Star size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Total XP Earned</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{user.xp.toLocaleString()} XP</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-green)' }}>
              <Target size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Avg. Skill Score</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{avgScore}%</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--secondary-light)' }}>
              <Award size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Current Level</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{user.level} Pathway</strong>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Main Area and Bar charts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Study Time Chart */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={16} color="var(--primary-light)" /> Study Duration (Minutes / Day)
              </h3>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={timeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMins" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: 8, color: 'var(--text-primary)' }} />
                    <Area type="monotone" dataKey="mins" stroke="var(--primary)" fillOpacity={1} fill="url(#colorMins)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* XP Chart */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                XP Gains (Daily Score)
              </h3>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer>
                  <BarChart data={xpData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: 8 }} />
                    <Bar dataKey="xp" fill="var(--gradient-gold)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Radar Skill Proficiency Chart */}
          <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
              Skill Balance
            </h3>
            <div style={{ width: '100%', height: 320, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={skillData}>
                  <PolarGrid stroke="var(--border-color)" />
                  <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="var(--text-muted)" fontSize={9} />
                  <Radar name="Proficiency" dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.3} />
                  <Tooltip contentStyle={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Skill score breakdowns */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
              {skillData.map(s => (
                <div key={s.subject} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                  <span style={{ width: 70, color: 'var(--text-muted)' }}>{s.subject}</span>
                  <div style={{ flex: 1, height: 5, background: 'var(--bg-tertiary)', borderRadius: 3 }}>
                    <div style={{ width: `${s.A}%`, height: '100%', background: 'var(--primary)', borderRadius: 3, transition: 'width 0.5s' }} />
                  </div>
                  <span style={{ width: 30, textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)' }}>{s.A}%</span>
                </div>
              ))}
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.4, marginTop: '1rem' }}>
              💡 {weakest.A > 0
                ? `Focus on improving your **${weakest.subject}** (${weakest.A}%) to balance your English skills.`
                : 'Start practicing different skills to see your radar chart fill up!'
              }
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
