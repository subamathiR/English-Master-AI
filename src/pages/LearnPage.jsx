import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Lock, CheckCircle, ChevronRight, Star, Play, Award } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import './LearnPage.css';

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const baseLevels = [
  {
    code: 'A1', name: 'Beginner', color: '#10b981',
    topics: [
      { name: 'Alphabet & Sounds', lessons: 5 },
      { name: 'Numbers & Counting', lessons: 4 },
      { name: 'Greetings & Introductions', lessons: 6 },
      { name: 'Family & Relationships', lessons: 5 },
      { name: 'Colors & Shapes', lessons: 4 },
      { name: 'Days, Months & Seasons', lessons: 5 },
      { name: 'Basic Vocabulary', lessons: 8 },
      { name: 'Basic Sentences', lessons: 6 },
      { name: 'Simple Questions', lessons: 4 },
    ]
  },
  {
    code: 'A2', name: 'Elementary', color: '#06b6d4',
    topics: [
      { name: 'Daily Routine', lessons: 7 },
      { name: 'Shopping & Money', lessons: 6 },
      { name: 'Food & Restaurants', lessons: 8 },
      { name: 'Travel & Transport', lessons: 7 },
      { name: 'School & Education', lessons: 5 },
      { name: 'Work & Jobs', lessons: 6 },
      { name: 'Basic Grammar', lessons: 10 },
    ]
  },
  {
    code: 'B1', name: 'Intermediate', color: '#3b82f6',
    topics: [
      { name: 'Story Writing', lessons: 8 },
      { name: 'Email Writing', lessons: 6 },
      { name: 'Opinion Sharing', lessons: 5 },
      { name: 'Conversations', lessons: 10 },
      { name: 'Reading Practice', lessons: 8 },
      { name: 'Tenses & Grammar', lessons: 12 },
    ]
  },
  {
    code: 'B2', name: 'Upper Intermediate', color: '#8b5cf6',
    topics: [
      { name: 'Business English', lessons: 10 },
      { name: 'Public Speaking', lessons: 7 },
      { name: 'Presentation Skills', lessons: 8 },
      { name: 'Advanced Writing', lessons: 9 },
    ]
  },
  {
    code: 'C1', name: 'Advanced', color: '#f59e0b',
    topics: [
      { name: 'Professional Communication', lessons: 10 },
      { name: 'Debate Skills', lessons: 8 },
      { name: 'Academic Writing', lessons: 12 },
    ]
  },
  {
    code: 'C2', name: 'Expert', color: '#ef4444',
    topics: [
      { name: 'Native Level Fluency', lessons: 15 },
      { name: 'Corporate Communication', lessons: 10 },
      { name: 'Advanced Interview Skills', lessons: 8 },
      { name: 'International Exams', lessons: 20 },
    ]
  },
];

export default function LearnPage() {
  const { user } = useAuth();
  const [activeLevel, setActiveLevel] = useState('A1');
  const [customLessons, setCustomLessons] = useState([]);

  useEffect(() => {
    if (user && user.level) {
      setActiveLevel(user.level);
    }
    const savedCustom = JSON.parse(localStorage.getItem('em-custom-lessons') || '[]');
    setCustomLessons(savedCustom);
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const currentLevelIdx = LEVEL_ORDER.indexOf(user.level);

  // Compute levels with real user completion progress and lock status
  const levels = baseLevels.map((lvl) => {
    const isLocked = LEVEL_ORDER.indexOf(lvl.code) > currentLevelIdx;
    
    // Check which topics are completed
    const completedList = user.completedTopics || [];

    // Find custom lessons for this level
    const levelCustomLessons = customLessons.filter(cl => cl.level.toUpperCase() === lvl.code.toUpperCase());

    // Append them to the topics list
    const combinedTopics = [
      ...lvl.topics.map(t => ({ ...t, isCustom: false })),
      ...levelCustomLessons.map(cl => ({
        name: cl.title,
        lessons: cl.lessons || 1,
        isCustom: true,
        category: cl.category,
        xp: cl.xp
      }))
    ];

    const topicsWithStatus = combinedTopics.map(topic => {
      // Normalize comparison key
      const isCompleted = completedList.some(
        name => {
          const parts = name.toLowerCase().split('/');
          const cleanName = parts[parts.length - 1].replace(/ /g, '-');
          const cleanTopic = topic.name.toLowerCase().replace(/ /g, '-');
          return cleanName === cleanTopic;
        }
      );
      return { ...topic, completed: isCompleted };
    });

    const completedCount = topicsWithStatus.filter(t => t.completed).length;
    const progress = topicsWithStatus.length > 0 ? Math.round((completedCount / topicsWithStatus.length) * 100) : 0;

    return {
      ...lvl,
      locked: isLocked,
      progress,
      topics: topicsWithStatus
    };
  });

  const currentLevel = levels.find(l => l.code === activeLevel) || levels[0];

  return (
    <DashboardLayout>
      <div className="learn-page" style={{ paddingBottom: '3rem' }}>
        <div className="page-header">
          <h1 className="page-title">📚 Learning Paths</h1>
          <p className="page-subtitle">Your structured journey from A1 Beginner to C2 Expert</p>
        </div>

        {/* Level Selector */}
        <div className="level-tabs">
          {levels.map((level) => (
            <button
              key={level.code}
              className={`level-tab ${activeLevel === level.code ? 'level-tab-active' : ''} ${level.locked ? 'level-tab-locked' : ''}`}
              onClick={() => !level.locked && setActiveLevel(level.code)}
              style={{ '--level-color': level.color }}
            >
              {level.locked ? (
                <Lock size={12} style={{ marginRight: '4px' }} />
              ) : null}
              <span className="level-tab-code">{level.code}</span>
              <span className="level-tab-name">{level.name}</span>
              {!level.locked && (
                <div className="level-tab-progress">
                  <div style={{ width: `${level.progress}%`, background: level.color }} />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Level Header */}
        <motion.div
          key={activeLevel}
          className="level-header-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ borderColor: currentLevel.color + '40' }}
        >
          <div className="level-code-badge" style={{ background: currentLevel.color + '20', color: currentLevel.color }}>
            {currentLevel.code}
          </div>
          <div className="level-header-info">
            <h2 style={{ color: currentLevel.color }}>{currentLevel.name}</h2>
            <p>{currentLevel.topics.length} Topics · {currentLevel.topics.reduce((a, t) => a + t.lessons, 0)} Lessons</p>
          </div>
          <div className="level-header-progress">
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${currentLevel.progress}%`, background: currentLevel.color }} />
            </div>
            <span>{currentLevel.progress}% Complete</span>
          </div>
          {currentLevel.progress === 100 && (
            <div className="level-badge-earned">
              <Award size={20} color="#f59e0b" />
              <span>Completed!</span>
            </div>
          )}
        </motion.div>

        {/* Topics Grid */}
        <motion.div
          key={activeLevel + '-topics'}
          className="topics-grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {currentLevel.topics.map((topic, i) => {
            const isUnlocked = i === 0 || currentLevel.topics[i - 1]?.completed;
            const linkDestination = `/learn/${activeLevel.toLowerCase()}/${topic.name.toLowerCase().replace(/ /g, '-')}`;

            return (
              <div key={topic.name}>
                {isUnlocked ? (
                  <Link
                    to={linkDestination}
                    className={`topic-card ${topic.completed ? 'topic-completed' : ''}`}
                    style={{ '--level-color': currentLevel.color }}
                  >
                    <div className="topic-number">
                      {topic.completed ? (
                        <CheckCircle size={20} color={currentLevel.color} />
                      ) : (
                        <span style={{ color: currentLevel.color }}>{String(i + 1).padStart(2, '0')}</span>
                      )}
                    </div>
                    <div className="topic-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 className="topic-name">{topic.name}</h3>
                        {topic.isCustom && (
                          <span className="badge badge-gold" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>👩‍🏫 Teacher's Special ({topic.category})</span>
                        )}
                      </div>
                      <p className="topic-lessons">{topic.lessons} lessons</p>
                    </div>
                    <div className="topic-action">
                      {topic.completed ? (
                        <span className="topic-review">Review</span>
                      ) : (
                        <div className="topic-start">
                          <Play size={14} />
                          Start
                        </div>
                      )}
                      <ChevronRight size={16} />
                    </div>
                  </Link>
                ) : (
                  <div
                    className="topic-card topic-locked-disabled"
                    style={{
                      '--level-color': '#475569',
                      cursor: 'not-allowed',
                      opacity: 0.5,
                      pointerEvents: 'none'
                    }}
                  >
                    <div className="topic-number">
                      <Lock size={20} color="#64748b" />
                    </div>
                    <div className="topic-info">
                      <h3 className="topic-name" style={{ color: 'var(--text-muted)' }}>{topic.name}</h3>
                      <p className="topic-lessons">{topic.lessons} lessons</p>
                    </div>
                    <div className="topic-action">
                      <Lock size={16} color="var(--text-muted)" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
