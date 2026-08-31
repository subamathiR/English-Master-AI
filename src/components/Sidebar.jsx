import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, Star, Mic, MessageSquare,
  Headphones, PenTool, Volume2, Gamepad2, Trophy, Users,
  BarChart3, User, Award, GraduationCap, ChevronLeft,
  ChevronRight, Target, Brain, Flame, Zap, Shield
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';

const navGroups = [
  {
    title: 'Main',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Learning Paths', href: '/learn', icon: BookOpen },
      { label: 'Daily Challenges', href: '/challenges', icon: Target },
    ]
  },
  {
    title: 'Skills',
    items: [
      { label: 'Grammar', href: '/grammar', icon: BookOpen },
      { label: 'Vocabulary', href: '/vocabulary', icon: Star },
      { label: 'Speaking', href: '/speaking', icon: Mic },
      { label: 'Reading', href: '/reading', icon: BookOpen },
      { label: 'Listening', href: '/listening', icon: Headphones },
      { label: 'Writing', href: '/writing', icon: PenTool },
      { label: 'Pronunciation', href: '/pronunciation', icon: Volume2 },
    ]
  },
  {
    title: 'AI Features',
    items: [
      { label: 'AI Tutor', href: '/ai-tutor', icon: Brain },
      { label: 'Interview Prep', href: '/interview', icon: Target },
    ]
  },
  {
    title: 'Exams',
    items: [
      { label: 'IELTS Prep', href: '/ielts', icon: GraduationCap },
      { label: 'TOEFL Prep', href: '/toefl', icon: GraduationCap },
    ]
  },
  {
    title: 'Social',
    items: [
      { label: 'Games', href: '/games', icon: Gamepad2 },
      { label: 'Leaderboard', href: '/leaderboard', icon: Trophy },
      { label: 'Community', href: '/community', icon: Users },
    ]
  },
  {
    title: 'Profile',
    items: [
      { label: 'My Progress', href: '/analytics', icon: BarChart3 },
      { label: 'Certificates', href: '/certificates', icon: Award },
      { label: 'Profile', href: '/profile', icon: User },
      { label: 'Admin Panel', href: '/admin', icon: Shield },
    ]
  }
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const xpPercent = Math.round((user.xp / user.maxXp) * 100);

  return (
    <motion.aside
      className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3 }}
    >
      {/* User Card */}
      <div className="sidebar-user">
        <div className="sidebar-avatar" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {user.avatar && user.avatar.startsWith('http') ? (
            <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
              <User size={18} />
            </div>
          )}
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              className="sidebar-user-info"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <p className="sidebar-name">{user.name.split(' ')[0]}</p>
              <div className="sidebar-stats">
                <span><Flame size={11} color="#f97316" /> {user.streak}</span>
                <span><Zap size={11} color="#7c3aed" /> {user.xp.toLocaleString()}</span>
              </div>
              <div className="sidebar-xp-bar">
                <div className="sidebar-xp-fill" style={{ width: `${xpPercent}%` }} />
              </div>
              <p className="sidebar-level">Level {user.level} · {xpPercent}%</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navGroups.map((group) => (
          <div key={group.title} className="sidebar-group">
            {!collapsed && (
              <p className="sidebar-group-title">{group.title}</p>
            )}
            {group.items.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                  title={collapsed ? item.label : ''}
                >
                  <item.icon size={18} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && <div className="sidebar-active-dot" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Collapse Button */}
      <button
        className="sidebar-collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
        aria-label="Toggle sidebar"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </motion.aside>
  );
}
