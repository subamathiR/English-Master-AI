import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Mic, BookOpen, Star, Trophy, Zap, Play, ChevronRight,
  CheckCircle, Globe, Users, Award, TrendingUp, Flame, MessageSquare,
  Headphones, PenTool, Target, Sparkles, ArrowRight, Quote, Gamepad2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './LandingPage.css';

// ─── Data ───────────────────────────────────────────────────────────────────

const features = [
  {
    icon: Brain,
    title: 'AI Personal Tutor',
    desc: 'Get a 24/7 AI tutor that answers questions, corrects grammar, and creates personalized lessons just for you.',
    color: '#7c3aed',
    gradient: 'linear-gradient(135deg, #7c3aed20, #7c3aed05)',
    link: '/ai-tutor',
  },
  {
    icon: Mic,
    title: 'Speaking Practice',
    desc: 'Practice pronunciation with real-time AI feedback. Get fluency scores and accent improvement tips.',
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, #06b6d420, #06b6d405)',
    link: '/speaking',
  },
  {
    icon: Star,
    title: 'Vocabulary Builder',
    desc: '10,000+ words with synonyms, antonyms, examples, and daily word challenges to expand your vocabulary.',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b20, #f59e0b05)',
    link: '/vocabulary',
  },
  {
    icon: BookOpen,
    title: 'Grammar Mastery',
    desc: 'Complete grammar course from basics to advanced. Interactive exercises, quizzes, and instant feedback.',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b98120, #10b98105)',
    link: '/grammar',
  },
  {
    icon: Zap,
    title: 'Pronunciation Coach',
    desc: 'IPA learning, sound recognition, mouth position guides, and audio comparison for perfect pronunciation.',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec489920, #ec489905)',
    link: '/pronunciation',
  },
  {
    icon: Target,
    title: 'Interview Preparation',
    desc: 'AI-powered mock interviews with HR questions, technical rounds, and instant evaluation & scoring.',
    color: '#f97316',
    gradient: 'linear-gradient(135deg, #f9731620, #f9731605)',
    link: '/interview',
  },
  {
    icon: Trophy,
    title: 'Daily Challenges',
    desc: 'Complete fun daily challenges, earn XP, badges, and climb the global leaderboard.',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f120, #6366f105)',
    link: '/challenges',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    desc: 'Visual dashboards showing your growth in speaking, writing, grammar, vocabulary and more.',
    color: '#14b8a6',
    gradient: 'linear-gradient(135deg, #14b8a620, #14b8a605)',
    link: '/analytics',
  },
];

const levels = [
  { code: 'A1', name: 'Beginner', desc: 'Alphabet, greetings, basic vocabulary', color: '#10b981', topics: 9 },
  { code: 'A2', name: 'Elementary', desc: 'Daily routines, shopping, travel basics', color: '#06b6d4', topics: 7 },
  { code: 'B1', name: 'Intermediate', desc: 'Story writing, email, conversations', color: '#3b82f6', topics: 6 },
  { code: 'B2', name: 'Upper-Int', desc: 'Business English, presentations', color: '#8b5cf6', topics: 4 },
  { code: 'C1', name: 'Advanced', desc: 'Professional communication, debate', color: '#f59e0b', topics: 3 },
  { code: 'C2', name: 'Expert', desc: 'Native fluency, international exams', color: '#ef4444', topics: 4 },
];

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Software Engineer, Mumbai',
    text: 'EnglishMaster AI transformed my English. I went from B1 to C1 in just 4 months! The AI tutor and speaking practice are incredible.',
    avatar: 'P',
    rating: 5,
    level: 'C1',
  },
  {
    name: 'Mohammed Al-Hassan',
    role: 'Business Analyst, Dubai',
    text: 'The interview preparation module helped me ace my job interview at a Fortune 500 company. Absolutely worth every minute!',
    avatar: 'M',
    rating: 5,
    level: 'B2',
  },
  {
    name: 'Li Wei',
    role: 'University Student, Shanghai',
    text: 'I scored 7.5 in IELTS using the IELTS prep module. The practice tests and band score predictions were spot on!',
    avatar: 'L',
    rating: 5,
    level: 'C1',
  },
  {
    name: 'Ana García',
    role: 'Marketing Manager, Madrid',
    text: 'The gamification keeps me motivated. I have a 90-day streak and my vocabulary has grown by 3000+ words. Amazing platform!',
    avatar: 'A',
    rating: 5,
    level: 'B2',
  },
];

const stats = [
  { number: '500K+', label: 'Active Learners', icon: Users },
  { number: '2M+', label: 'Lessons Completed', icon: BookOpen },
  { number: '50K+', label: 'Certificates Awarded', icon: Award },
  { number: '98%', label: 'Success Rate', icon: TrendingUp },
];

const gameTypes = [
  { name: 'Word Puzzle', icon: '🧩', color: '#7c3aed' },
  { name: 'Hangman', icon: '🎮', color: '#06b6d4' },
  { name: 'Word Search', icon: '🔍', color: '#10b981' },
  { name: 'Crossword', icon: '📝', color: '#f59e0b' },
  { name: 'Vocab Match', icon: '🃏', color: '#ec4899' },
  { name: 'Sentence Builder', icon: '🏗️', color: '#f97316' },
];

// ─── Animation Variants ─────────────────────────────────────────────────────
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

// ─── Component ──────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [count, setCount] = useState({ learners: 0, lessons: 0, certs: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial(i => (i + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="landing">
      <Navbar />

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="hero-section">
        <div className="hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 500, height: 500, top: -100, left: -100 }} />
          <div className="glow-orb glow-orb-cyan" style={{ width: 400, height: 400, bottom: -50, right: 100 }} />
          <div className="grid-pattern" />
        </div>

        <div className="container hero-content">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Sparkles size={14} />
            <span>AI-Powered English Learning Platform</span>
          </motion.div>

          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Learn English Faster
            <br />
            <span className="gradient-text">with AI Superpowers</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Master English from Beginner (A1) to Expert (C2) with personalized AI lessons,
            real-time speaking feedback, gamified challenges, and 10,000+ vocabulary words.
            Join <strong>500,000+ learners</strong> already transforming their English.
          </motion.p>

          <motion.div
            className="hero-cta"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <Link to="/register" className="btn btn-primary btn-lg" id="hero-start-btn">
              <Zap size={18} />
              Start Learning Free
            </Link>
            <Link to="/dashboard" className="btn btn-secondary btn-lg" id="hero-demo-btn">
              <Play size={18} />
              Watch Demo
            </Link>
          </motion.div>

          <motion.div
            className="hero-trust"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
          >
            <div className="trust-avatars">
              {['P', 'M', 'L', 'A', 'R'].map((letter, i) => (
                <div key={i} className="trust-avatar" style={{ zIndex: 5 - i }}>
                  {letter}
                </div>
              ))}
            </div>
            <p className="trust-text">
              <strong>4.9/5</strong> rating from 50,000+ students
            </p>
            <div className="trust-stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────── */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="stat-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="stat-icon-wrap">
                  <stat.icon size={22} />
                </div>
                <p className="stat-number gradient-text">{stat.number}</p>
                <p className="stat-label">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section className="features-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-tag">
              <Sparkles size={12} />
              Everything You Need
            </div>
            <h2 className="section-title">
              Supercharged Features for
              <br />
              <span className="gradient-text">Rapid English Mastery</span>
            </h2>
            <p className="section-subtitle">
              From AI tutoring to gamified games, every tool you need to become
              fluent in English is right here.
            </p>
          </motion.div>

          <motion.div
            className="features-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                className="feature-card"
                variants={fadeInUp}
                style={{ '--feature-color': feature.color }}
              >
                <div className="feature-icon-wrap" style={{ background: feature.gradient }}>
                  <feature.icon size={24} style={{ color: feature.color }} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
                <Link to={feature.link} className="feature-link">
                  Explore <ArrowRight size={14} />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── LEARNING LEVELS ───────────────────────────────── */}
      <section className="levels-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-tag">
              <Trophy size={12} />
              Learning Journey
            </div>
            <h2 className="section-title">
              Your Path from
              <span className="gradient-text"> A1 to C2</span>
            </h2>
            <p className="section-subtitle">
              Structured learning paths for every level, with AI-personalized lessons
              and exercises designed for your specific goals.
            </p>
          </motion.div>

          <div className="levels-path">
            {levels.map((level, i) => (
              <motion.div
                key={level.code}
                className="level-node"
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="level-connector" style={{ background: level.color }} />
                <Link to={`/learn`} className="level-card" style={{ '--level-color': level.color }}>
                  <div className="level-badge-code" style={{ background: level.color + '20', color: level.color }}>
                    {level.code}
                  </div>
                  <div className="level-info">
                    <h3 className="level-name">{level.name}</h3>
                    <p className="level-desc">{level.desc}</p>
                    <span className="level-topics">{level.topics} Topics</span>
                  </div>
                  <ChevronRight size={18} style={{ color: level.color }} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI FEATURES HIGHLIGHT ─────────────────────────── */}
      <section className="ai-section">
        <div className="container">
          <div className="ai-content">
            <motion.div
              className="ai-text"
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="section-tag">
                <Brain size={12} />
                Powered by AI
              </div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                Your Personal AI
                <br />
                <span className="gradient-text">English Coach</span>
              </h2>
              <p className="ai-desc">
                Our advanced AI doesn't just teach — it learns about your strengths,
                weaknesses, and learning style to create a completely personalized experience.
              </p>
              <div className="ai-features-list">
                {[
                  'Real-time grammar correction',
                  'Fluency scoring & prediction',
                  'Personalized study plans',
                  'AI interview simulator',
                  'Story & essay generation',
                  'Accent detection & improvement',
                ].map((item) => (
                  <div key={item} className="ai-feature-item">
                    <CheckCircle size={16} color="#10b981" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <Link to="/ai-tutor" className="btn btn-primary btn-lg" id="ai-tutor-btn">
                <Brain size={18} />
                Meet Your AI Tutor
              </Link>
            </motion.div>

            <motion.div
              className="ai-visual"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="ai-chat-mockup">
                <div className="chat-header">
                  <div className="chat-avatar">
                    <Brain size={18} />
                  </div>
                  <div>
                    <p className="chat-name">EnglishMaster AI</p>
                    <p className="chat-status">🟢 Online — Personalized for you</p>
                  </div>
                </div>
                <div className="chat-messages">
                  <div className="chat-msg ai-msg">
                    Hello Alex! 👋 Based on your progress, I recommend practicing past perfect tense today. Ready to start?
                  </div>
                  <div className="chat-msg user-msg">
                    Yes! But can you explain it simply?
                  </div>
                  <div className="chat-msg ai-msg">
                    Sure! Past perfect = had + past participle. Use it for actions that happened <em>before</em> another past action. <br /><br />
                    Example: "I <strong>had eaten</strong> before she arrived." 🍽️<br /><br />
                    Want to try an exercise?
                  </div>
                  <div className="chat-msg user-msg">
                    I had finished my work before the meeting started. ✓
                  </div>
                  <div className="chat-msg ai-msg">
                    ✅ <strong>Perfect!</strong> Excellent use of past perfect. Your grammar score just went up! +50 XP 🎉
                  </div>
                </div>
                <div className="chat-input-mock">
                  <span>Ask anything about English...</span>
                  <div className="chat-send-btn">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── GAMES ─────────────────────────────────────────── */}
      <section className="games-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-tag">
              <Gamepad2 size={12} />
              Learn Through Play
            </div>
            <h2 className="section-title">
              Fun <span className="gradient-text">English Games</span>
            </h2>
            <p className="section-subtitle">
              Learning doesn't have to be boring. Play engaging games that build your vocabulary, grammar, and speed.
            </p>
          </motion.div>

          <div className="games-grid">
            {gameTypes.map((game, i) => (
              <Link to="/games" key={game.name} style={{ textDecoration: 'none' }}>
                <motion.div
                  className="game-chip"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ scale: 1.05, y: -4 }}
                >
                  <span className="game-emoji">{game.icon}</span>
                  <span style={{ color: game.color }}>{game.name}</span>
                </motion.div>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/games" className="btn btn-outline btn-lg" id="games-explore-btn">
              Play All Games <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────── */}
      <section className="testimonials-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-tag">
              <Quote size={12} />
              Student Success Stories
            </div>
            <h2 className="section-title">
              Loved by
              <span className="gradient-text"> 500,000+ Learners</span>
            </h2>
          </motion.div>

          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className={`testimonial-card ${i === activeTestimonial ? 'testimonial-active' : ''}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="stars-row">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={14} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.avatar}</div>
                  <div>
                    <p className="author-name">{t.name}</p>
                    <p className="author-role">{t.role}</p>
                  </div>
                  <span className="author-level" style={{ marginLeft: 'auto' }}>
                    {t.level}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────── */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            className="cta-card"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="cta-glow" />
            <div className="section-tag" style={{ margin: '0 auto 1.5rem' }}>
              <Sparkles size={12} />
              Start Today — It's Free
            </div>
            <h2 className="cta-title">
              Ready to Master English?
              <br />
              <span className="gradient-text">Start Your Journey Now</span>
            </h2>
            <p className="cta-subtitle">
              Join 500,000+ learners. No credit card required. Start free forever.
            </p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg" id="cta-register-btn">
                <Zap size={18} />
                Get Started Free
              </Link>
              <Link to="/learn" className="btn btn-secondary btn-lg" id="cta-explore-btn">
                Explore Courses
              </Link>
            </div>
            <div className="cta-trust">
              <CheckCircle size={14} color="#10b981" /> Free forever plan available
              <CheckCircle size={14} color="#10b981" style={{ marginLeft: '1.5rem' }} /> No credit card
              <CheckCircle size={14} color="#10b981" style={{ marginLeft: '1.5rem' }} /> Cancel anytime
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
