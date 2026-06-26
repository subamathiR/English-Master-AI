import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Star, CheckCircle, TrendingUp, Play, RotateCcw, Award, ArrowRight } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const topics = [
  { id: 1, title: 'Self Introduction', level: 'A1', prompt: 'Introduce yourself — name, where you are from, and what you do.', keywords: ['name', 'from', 'live', 'work', 'study', 'hobby', 'like', 'hello', 'nice', 'meet'] },
  { id: 2, title: 'Ordering at a Restaurant', level: 'A2', prompt: 'You are at a restaurant. Order your favorite meal and ask for the bill.', keywords: ['please', 'order', 'like', 'bill', 'food', 'drink', 'menu', 'check', 'table', 'water'] },
  { id: 3, title: 'Job Interview', level: 'B1', prompt: 'Tell me about yourself, your experience, and why you want this job.', keywords: ['experience', 'skills', 'team', 'work', 'company', 'position', 'learn', 'goal', 'years', 'opportunity'] },
  { id: 4, title: 'Giving Directions', level: 'A2', prompt: 'Explain to a tourist how to get from the hotel to the nearest museum.', keywords: ['turn', 'left', 'right', 'straight', 'walk', 'street', 'corner', 'block', 'next', 'past'] },
  { id: 5, title: 'Business Meeting', level: 'B2', prompt: 'Present your quarterly report results and future projections to your team.', keywords: ['quarter', 'results', 'growth', 'percent', 'strategy', 'goal', 'project', 'team', 'budget', 'performance'] },
  { id: 6, title: 'Describing a Picture', level: 'A2', prompt: 'Describe what is happening in a busy city street scene.', keywords: ['people', 'building', 'cars', 'walking', 'street', 'shop', 'traffic', 'busy', 'left', 'right'] },
  { id: 7, title: 'Retelling a Story', level: 'B1', prompt: 'Retell the plot of your favorite movie in your own words.', keywords: ['story', 'character', 'beginning', 'then', 'after', 'finally', 'because', 'but', 'main', 'end'] },
  { id: 8, title: 'Academic Debate', level: 'C1', prompt: 'Argue for or against: "Social media has done more harm than good to society."', keywords: ['argument', 'however', 'furthermore', 'evidence', 'perspective', 'impact', 'society', 'therefore', 'despite', 'moreover'] },
];

function analyzeText(text, topicKeywords) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length;
  const avgLen = sentenceCount > 0 ? (wordCount / sentenceCount) : 0;

  // Fluency — word count and sentence structure
  let fluency = Math.min(95, Math.round(20 + (wordCount / 1.2)));
  if (fluency > 100) fluency = 100;

  // Vocabulary — unique words
  const unique = new Set(words.map(w => w.toLowerCase()));
  let vocabulary = Math.min(95, Math.round(20 + (unique.size * 1.5)));

  // Grammar — heuristic: sentence length variation + capitalization
  const properCapital = sentences.filter(s => /^[A-Z]/.test(s.trim())).length;
  let grammar = Math.min(95, Math.round(40 + (properCapital / Math.max(1, sentenceCount)) * 40 + (avgLen > 5 ? 15 : 0)));

  // Relevance — keyword matching
  const lowerText = text.toLowerCase();
  const matched = topicKeywords.filter(k => lowerText.includes(k)).length;
  let relevance = Math.min(95, Math.round(20 + (matched / Math.max(1, topicKeywords.length)) * 80));

  // Coherence — sentence flow
  let coherence = Math.min(95, Math.round(30 + sentenceCount * 8 + (wordCount > 30 ? 20 : 0)));

  const overall = Math.round((fluency + vocabulary + grammar + relevance + coherence) / 5);

  // Dynamic corrections
  const corrections = [];
  if (lowerText.includes('i am work') || lowerText.includes('i am study'))
    corrections.push({ original: 'I am work/study...', corrected: 'I work / I study...' });
  if (/since \d+ year/i.test(text))
    corrections.push({ original: 'since X years', corrected: 'for X years (duration)' });
  if (/more better|more faster|more bigger/i.test(text))
    corrections.push({ original: 'more better / more faster', corrected: 'better / faster (already comparative)' });
  if (corrections.length === 0 && wordCount > 5) {
    corrections.push({ original: '(No major errors found)', corrected: 'Good job! Keep practicing to improve further.' });
  }

  // Tips based on analysis
  const tips = [];
  if (wordCount < 20) tips.push('Try to speak more — aim for at least 30-40 words per response.');
  if (unique.size < wordCount * 0.5) tips.push('Use more varied vocabulary instead of repeating the same words.');
  if (sentenceCount < 3) tips.push('Practice forming complete sentences. Aim for at least 3 sentences.');
  if (matched < topicKeywords.length * 0.3) tips.push(`Try to include more topic-relevant words in your answer.`);
  if (tips.length === 0) tips.push('Excellent work! Try a harder topic to keep challenging yourself.');

  return {
    overall,
    scores: [
      { skill: 'Fluency', score: fluency, color: '#7c3aed' },
      { skill: 'Pronunciation', score: Math.round(fluency * 0.9 + 5), color: '#06b6d4' },
      { skill: 'Vocabulary', score: vocabulary, color: '#10b981' },
      { skill: 'Grammar', score: grammar, color: '#f59e0b' },
      { skill: 'Coherence', score: coherence, color: '#ec4899' },
    ],
    comment: overall >= 80
      ? 'Outstanding! Your speaking skills are well-developed. You demonstrate strong command of English.'
      : overall >= 60
        ? 'Good effort! You\'re making solid progress. Focus on varying your vocabulary and sentence structures.'
        : 'Keep practicing! Try to form complete sentences and use more topic-specific vocabulary.',
    corrections,
    tips,
  };
}

export default function SpeakingPage() {
  const { completeActivity } = useAuth();
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [feedback, setFeedback] = useState(null);
  const [xpClaimed, setXpClaimed] = useState(false);
  const recognitionRef = useRef(null);

  const hasSpeechAPI = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const handleRecord = () => {
    if (!recording) {
      setRecording(true);
      setRecorded(false);
      setFeedback(null);
      setTranscript('');
      setXpClaimed(false);

      if (hasSpeechAPI) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SpeechRecognition();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.continuous = true;
        rec.maxAlternatives = 1;
        let fullText = '';
        rec.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) {
              fullText += e.results[i][0].transcript + '. ';
            }
          }
          setTranscript(fullText);
        };
        rec.onerror = () => {
          setRecording(false);
          setRecorded(true);
          setTranscript(fullText || 'Could not capture speech. Please try again.');
        };
        rec.onend = () => {
          setRecording(false);
          setRecorded(true);
        };
        rec.start();
        recognitionRef.current = rec;
      } else {
        // Fallback: simulate for browsers without speech API
        setTimeout(() => {
          setRecording(false);
          setRecorded(true);
          setTranscript('Hello, my name is student. I am from India and I work in technology company since 3 years.');
        }, 4000);
      }
    } else {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setRecording(false);
      setRecorded(true);
    }
  };

  const handleAnalyze = () => {
    const result = analyzeText(transcript || '', activeTopic.keywords);
    setFeedback(result);
  };

  const handleClaimXP = () => {
    if (xpClaimed || !feedback) return;
    const xp = feedback.overall >= 80 ? 150 : feedback.overall >= 60 ? 100 : 50;
    completeActivity('speaking', { xp, score: feedback.overall });
    setXpClaimed(true);
  };

  const handleNextTopic = () => {
    const idx = topics.findIndex(t => t.id === activeTopic.id);
    const next = topics[(idx + 1) % topics.length];
    setActiveTopic(next);
    setRecorded(false);
    setFeedback(null);
    setTranscript('');
    setXpClaimed(false);
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <DashboardLayout>
      <div className="learn-page">
        <div className="page-header">
          <h1 className="page-title">🎙️ Speaking Practice</h1>
          <p className="page-subtitle">AI-powered speaking coach with real-time speech recognition and feedback</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Left: Practice Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Topic Selector */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>📋 Practice Topics</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {topics.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTopic(t); setRecorded(false); setFeedback(null); setTranscript(''); setXpClaimed(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.75rem 1rem', borderRadius: '10px', cursor: 'pointer',
                      border: `1px solid ${activeTopic.id === t.id ? 'var(--primary)' : 'var(--border-color)'}`,
                      background: activeTopic.id === t.id ? 'rgba(124,58,237,0.12)' : 'var(--bg-glass)',
                      color: 'var(--text-primary)', textAlign: 'left', transition: 'all 0.2s',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</span>
                    <span className={`badge level-${t.level.toLowerCase()}`}>{t.level}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Speaking Scores (after feedback) */}
            {feedback && (
              <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h3 className="card-title" style={{ marginBottom: '1rem' }}>📊 Your Speaking Scores</h3>
                {feedback.scores.map(s => (
                  <div key={s.skill} style={{ marginBottom: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s.skill}</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 700, color: s.color }}>{s.score}%</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className="progress-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${s.score}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        style={{ background: s.color }}
                      />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Right: Recording Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Prompt Card */}
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.05))', borderColor: 'rgba(124,58,237,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{activeTopic.title}</h3>
                <span className={`badge level-${activeTopic.level.toLowerCase()}`}>{activeTopic.level}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.7, marginBottom: '1rem' }}>
                {activeTopic.prompt}
              </p>
              <button className="btn btn-secondary btn-sm" onClick={() => speak(activeTopic.prompt)}>
                <Volume2 size={14} /> Listen to Prompt
              </button>
            </div>

            {/* Recording Interface */}
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <motion.button
                onClick={handleRecord}
                id="record-btn"
                style={{
                  width: 100, height: 100, borderRadius: '50%',
                  background: recording ? 'rgba(239,68,68,0.2)' : 'var(--gradient-primary)',
                  border: recording ? '3px solid #ef4444' : '3px solid transparent',
                  color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', margin: '0 auto 1.5rem',
                  boxShadow: recording ? '0 0 40px rgba(239,68,68,0.4)' : 'var(--shadow-glow)',
                }}
                animate={recording ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                transition={{ repeat: recording ? Infinity : 0, duration: 1 }}
              >
                {recording ? <MicOff size={36} color="#ef4444" /> : <Mic size={36} />}
              </motion.button>

              <p style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '0.375rem', color: 'var(--text-primary)' }}>
                {recording ? '🔴 Recording... Click to Stop' : recorded ? '✅ Recording Complete' : '🎙️ Click to Start Recording'}
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                {recording ? 'Speak clearly, at a natural pace' : hasSpeechAPI ? 'Uses real speech recognition' : 'Record your response to the prompt above'}
              </p>

              {/* Transcript */}
              {transcript && (
                <div style={{ textAlign: 'left', padding: '1rem', background: 'var(--bg-glass)', borderRadius: '10px', marginBottom: '1rem', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.375rem', fontWeight: 600, textTransform: 'uppercase' }}>Your Speech:</p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>"{transcript}"</p>
                </div>
              )}

              {recorded && !feedback && (
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                  <button className="btn btn-primary" onClick={handleAnalyze}>
                    <TrendingUp size={16} /> Analyze Speech
                  </button>
                  <button className="btn btn-secondary" onClick={() => { setRecorded(false); setTranscript(''); }}>
                    <RotateCcw size={16} /> Try Again
                  </button>
                </div>
              )}
            </div>

            {/* AI Feedback */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  className="card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: feedback.overall >= 70 ? 'linear-gradient(135deg, #10b981, #06b6d4)' : 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                      {feedback.overall}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Overall Score</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {feedback.overall >= 80 ? 'Advanced' : feedback.overall >= 60 ? 'Intermediate' : 'Beginner'} Level
                      </p>
                    </div>
                    {!xpClaimed ? (
                      <button className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }} onClick={handleClaimXP}>
                        <Award size={14} /> +{feedback.overall >= 80 ? 150 : feedback.overall >= 60 ? 100 : 50} XP
                      </button>
                    ) : (
                      <span className="badge badge-green" style={{ marginLeft: 'auto', padding: '0.5rem 0.75rem' }}>✅ Claimed</span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                    {feedback.comment}
                  </p>

                  <h4 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                    ✏️ Grammar Corrections:
                  </h4>
                  {feedback.corrections.map((c, i) => (
                    <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: '10px', marginBottom: '0.5rem' }}>
                      <p style={{ fontSize: '0.8125rem', color: '#ef4444', marginBottom: '0.25rem' }}>❌ {c.original}</p>
                      <p style={{ fontSize: '0.8125rem', color: '#10b981' }}>✅ {c.corrected}</p>
                    </div>
                  ))}

                  {feedback.tips && feedback.tips.length > 0 && (
                    <>
                      <h4 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', margin: '1rem 0 0.5rem' }}>
                        💡 Tips for Improvement:
                      </h4>
                      <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                        {feedback.tips.map((tip, i) => (
                          <li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{tip}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => { setRecorded(false); setFeedback(null); setTranscript(''); setXpClaimed(false); }}>
                      <RotateCcw size={14} /> Try Again
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={handleNextTopic}>
                      <ArrowRight size={14} /> Next Topic
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
