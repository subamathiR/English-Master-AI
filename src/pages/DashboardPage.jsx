import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flame, Zap, Trophy, BookOpen, Mic, Star, PenTool,
  Headphones, Brain, Target, TrendingUp, Award, ArrowRight,
  CheckCircle, Clock, Calendar, Gamepad2, ChevronRight, Play
} from 'lucide-react';
import {
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { Navigate } from 'react-router-dom';
import './DashboardPage.css';

const weeklyData = [
  { day: 'Mon', xp: 120 }, { day: 'Tue', xp: 85 }, { day: 'Wed', xp: 200 },
  { day: 'Thu', xp: 150 }, { day: 'Fri', xp: 300 }, { day: 'Sat', xp: 180 }, { day: 'Sun', xp: 250 }
];

const recentLessons = [
  { title: 'Past Perfect Tense', level: 'B1', xp: 80, completed: true, time: '2h ago' },
  { title: 'Business Email Writing', level: 'B2', xp: 120, completed: true, time: '1d ago' },
  { title: 'IELTS Reading — News Article', level: 'C1', xp: 150, completed: false, time: 'In progress' },
  { title: 'Phrasal Verbs Mastery', level: 'B1', xp: 90, completed: true, time: '2d ago' },
];

const challenges = [
  { title: 'Learn 20 New Words', icon: Star, progress: 14, total: 20, xp: 100, color: '#f59e0b' },
  { title: 'Speak for 10 Minutes', icon: Mic, progress: 7, total: 10, xp: 150, color: '#06b6d4' },
  { title: 'Complete Grammar Quiz', icon: BookOpen, progress: 0, total: 1, xp: 80, color: '#7c3aed' },
  { title: 'Write a Paragraph', icon: PenTool, progress: 1, total: 1, xp: 120, color: '#10b981' },
];

// Badges dictionary mapping keys to details
const BADGE_DETAILS = {
  first_lesson: { emoji: '🎓', name: 'First Lesson', desc: 'Completed your first lesson' },
  first_steps: { emoji: '🚶', name: 'First Steps', desc: 'Progressed past Level A1' },
  week_streak: { emoji: '🔥', name: 'Super Streak', desc: 'Maintained a 10+ day streak' },
  vocab_master: { emoji: '📚', name: 'Vocab Master', desc: 'Reached 80% vocabulary score' },
  grammar_guru: { emoji: '📐', name: 'Grammar Guru', desc: 'Reached 80% grammar score' },
  speaker: { emoji: '🗣️', name: 'Speaker', desc: 'Reached 80% speaking score' },
  writer: { emoji: '✍️', name: 'Writer', desc: 'Reached 80% writing score' }
};

const quickActions = [
  { label: 'AI Tutor', href: '/ai-tutor', icon: Brain, color: '#7c3aed' },
  { label: 'Speaking', href: '/speaking', icon: Mic, color: '#06b6d4' },
  { label: 'Vocabulary', href: '/vocabulary', icon: Star, color: '#f59e0b' },
  { label: 'Games', href: '/games', icon: Gamepad2, color: '#ec4899' },
  { label: 'Grammar', href: '/grammar', icon: BookOpen, color: '#10b981' },
  { label: 'Interview', href: '/interview', icon: Target, color: '#f97316' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  const xpPercent = Math.round((user.xp / user.maxXp) * 100);

  const radarData = [
    { skill: 'Speaking', score: user.speakingScore || 0 },
    { skill: 'Grammar', score: user.grammarScore || 0 },
    { skill: 'Vocabulary', score: user.vocabularyScore || 0 },
    { skill: 'Reading', score: user.readingScore || 0 },
    { skill: 'Writing', score: user.writingScore || 0 },
    { skill: 'Listening', score: user.listeningScore || 74 },
  ];


  return (
    <DashboardLayout>
      <div className="dashboard-page">
        {/* ── HEADER ── */}
        <motion.div
          className="dash-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="dash-welcome">Good evening, {user.name.split(' ')[0]}! 👋</h1>
            <p className="dash-sub">You're on a {user.streak}-day streak. Keep it up! 🔥</p>
          </div>
          <div className="dash-header-actions">
            <Link to="/challenges" className="btn btn-primary btn-sm">
              <Target size={14} />
              Daily Challenges
            </Link>
            <Link to="/learn" className="btn btn-secondary btn-sm">
              <Play size={14} />
              Continue Learning
            </Link>
          </div>
        </motion.div>

        {/* ── STAT CARDS ── */}
        <div className="dash-stats-row">
          {[
            { label: 'Current Level', value: user.level, sub: 'CEFR Scale', icon: TrendingUp, color: '#7c3aed', href: '/learn' },
            { label: 'XP Points', value: user.xp.toLocaleString(), sub: `${xpPercent}% to next level`, icon: Zap, color: '#06b6d4', href: '/analytics' },
            { label: 'Streak', value: `${user.streak} Days`, sub: 'Keep going!', icon: Flame, color: '#f97316', href: '/challenges' },
            { label: 'Lessons Done', value: user.lessonsCompleted, sub: 'This month: 12', icon: BookOpen, color: '#10b981', href: '/learn' },
            { label: 'Certificates', value: user.certificates, sub: 'Earned so far', icon: Award, color: '#f59e0b', href: '/certificates' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link to={stat.href} className="dash-stat-card" style={{ '--stat-color': stat.color }}>
                <div className="dash-stat-icon" style={{ background: stat.color + '20', color: stat.color }}>
                  <stat.icon size={20} />
                </div>
                <div className="dash-stat-info">
                  <p className="dash-stat-value">{stat.value}</p>
                  <p className="dash-stat-label">{stat.label}</p>
                  <p className="dash-stat-sub">{stat.sub}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* XP Progress Bar */}
        <motion.div
          className="xp-progress-card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="xp-progress-header">
            <div className="flex items-center gap-md">
              <Zap size={18} color="#7c3aed" />
              <span className="font-semibold">Level {user.level} Progress</span>
            </div>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {user.xp.toLocaleString()} / {user.maxXp.toLocaleString()} XP
            </span>
          </div>
          <div className="xp-bar-outer">
            <motion.div
              className="xp-bar-inner"
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 1.2, delay: 0.5 }}
            />
          </div>
          <div className="xp-bar-labels">
            <span>0</span>
            <span className="xp-milestone">🏆 {user.maxXp.toLocaleString()} XP → Level {String.fromCharCode(user.level.charCodeAt(0))}{parseInt(user.level[1]) + 1}</span>
          </div>
        </motion.div>

        {/* ── MAIN GRID ── */}
        <div className="dash-main-grid">
          {/* Left Column */}
          <div className="dash-left">
            {/* Skill Radar */}
            <motion.div
              className="card dash-radar-card"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="card-header">
                <h3 className="card-title">🎯 Skills Overview</h3>
                <Link to="/analytics" className="card-link">View All <ArrowRight size={12} /></Link>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#7c3aed"
                    fill="#7c3aed"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
              <div className="skills-scores">
                {radarData.map((d) => (
                  <div key={d.skill} className="skill-score-row">
                    <span className="skill-name">{d.skill}</span>
                    <div className="skill-bar">
                      <div className="skill-bar-fill" style={{ width: `${d.score}%` }} />
                    </div>
                    <span className="skill-pct">{d.score}%</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Weekly XP Chart */}
            <motion.div
              className="card"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="card-header">
                <h3 className="card-title">📈 Weekly XP</h3>
                <span className="badge badge-green">This Week</span>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: '10px', color: 'var(--text-primary)' }}
                  />
                  <Area type="monotone" dataKey="xp" stroke="#7c3aed" fill="url(#xpGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="dash-right">
            {/* Quick Actions */}
            <motion.div
              className="card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>⚡ Quick Actions</h3>
              <div className="quick-actions-grid">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    to={action.href}
                    className="quick-action-btn"
                    style={{ '--qa-color': action.color }}
                  >
                    <div className="qa-icon" style={{ background: action.color + '20', color: action.color }}>
                      <action.icon size={20} />
                    </div>
                    <span>{action.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Daily Challenges */}
            <motion.div
              className="card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="card-header">
                <h3 className="card-title">🎯 Today's Challenges</h3>
                <Link to="/challenges" className="card-link">All <ArrowRight size={12} /></Link>
              </div>
              <div className="challenges-list">
                {[
                  { title: 'Earn 500 XP', progress: user.xp, total: 500, xp: 100, color: '#f59e0b', icon: Zap },
                  { title: 'Complete 3 Lessons', progress: user.lessonsCompleted || 0, total: 3, xp: 150, color: '#06b6d4', icon: BookOpen },
                  { title: 'Pass Grammar Benchmark (80%)', progress: user.grammarScore || 0, total: 80, xp: 80, color: '#7c3aed', icon: Star },
                  { title: 'Pass Speaking Benchmark (80%)', progress: user.speakingScore || 0, total: 80, xp: 120, color: '#10b981', icon: Mic }
                ].map((ch) => {
                  const prog = Math.min(100, Math.round((ch.progress / ch.total) * 100));
                  const done = ch.progress >= ch.total;
                  return (
                    <div key={ch.title} className={`challenge-item ${done ? 'challenge-done' : ''}`}>
                      <div className="challenge-icon" style={{ background: ch.color + '20', color: ch.color }}>
                        <ch.icon size={16} />
                      </div>
                      <div className="challenge-info">
                        <p className="challenge-name">{ch.title}</p>
                        <div className="challenge-bar">
                          <div className="challenge-bar-fill" style={{ width: `${prog}%`, background: ch.color }} />
                        </div>
                        <p className="challenge-prog">{ch.progress}/{ch.total}</p>
                      </div>
                      <div className="challenge-xp">
                        {done ? <CheckCircle size={18} color="#10b981" /> : (
                          <span style={{ color: ch.color }}>+{ch.xp} XP</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Recent Lessons */}
            <motion.div
              className="card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="card-header">
                <h3 className="card-title">📚 Recent Lessons</h3>
                <Link to="/learn" className="card-link">All <ArrowRight size={12} /></Link>
              </div>
              <div className="lessons-list">
                {recentLessons.map((lesson) => (
                  <div key={lesson.title} className="lesson-row">
                    <div className={`lesson-status-dot ${lesson.completed ? 'dot-done' : 'dot-progress'}`} />
                    <div className="lesson-info">
                      <p className="lesson-title">{lesson.title}</p>
                      <div className="lesson-meta">
                        <span className={`badge level-${lesson.level.toLowerCase().replace('-', '')}`}>{lesson.level}</span>
                        <span className="lesson-time">
                          <Clock size={11} /> {lesson.time}
                        </span>
                      </div>
                    </div>
                    <span className="lesson-xp">+{lesson.xp} XP</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Badges */}
            <motion.div
              className="card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="card-header">
                <h3 className="card-title">🏅 Recent Badges</h3>
                <Link to="/profile" className="card-link">All <ArrowRight size={12} /></Link>
              </div>
              <div className="badges-row">
                {(user.badges || []).map((badgeKey) => {
                  const badge = BADGE_DETAILS[badgeKey];
                  if (!badge) return null;
                  return (
                    <div key={badgeKey} className="badge-item" title={badge.desc}>
                      <div className="badge-emoji">{badge.emoji}</div>
                      <p className="badge-name">{badge.name}</p>
                    </div>
                  );
                })}
                {(!user.badges || user.badges.length === 0) && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No badges unlocked yet. Keep studying!</p>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
