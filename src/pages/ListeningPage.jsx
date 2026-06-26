import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, Play, Pause, Volume2, Clock, ChevronRight, SkipForward, SkipBack, Award, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const lessons = [
  {
    id: 1,
    title: 'Daily English Podcast — Episode 1',
    topic: 'Morning Routines',
    level: 'A2',
    duration: '2:15',
    plays: 4820,
    transcript: `[00:00] Welcome to EnglishMaster AI Daily Podcast, Episode 1.
[00:05] Today we're talking about morning routines — how successful people start their day.
[00:12] Host: Good morning everyone! I'm your host, Sarah. Today we have a special guest, James, who is going to share his morning routine.
[00:22] James: Thanks Sarah. I wake up at 5:30 AM. First, I meditate for 10 minutes, and then I write down three things I am grateful for.`,
    textToSpeak: `Welcome to EnglishMaster AI Daily Podcast, Episode 1. Today we are talking about morning routines. Host: Good morning everyone! I'm your host, Sarah. Today we have a special guest, James, who is going to share his morning routine. James: Thanks Sarah. I wake up at 5:30 AM. First, I meditate for 10 minutes, and then I write down three things I am grateful for.`,
    quiz: [
      { q: 'What time does James wake up?', options: ['5:00 AM', '5:30 AM', '6:00 AM', '6:30 AM'], correct: 1 },
      { q: 'What does James do first after waking up?', options: ['Eats breakfast', 'Exercises', 'Meditates for 10 minutes', 'Drinks coffee'], correct: 2 }
    ]
  },
  {
    id: 2,
    title: 'Business English Conversation',
    topic: 'Office Meetings',
    level: 'B2',
    duration: '2:40',
    plays: 3201,
    transcript: `[00:00] Mr. Davis: Welcome everyone to our weekly project sync. Let's look at the launch dates.
[00:10] Linda: The development phase is completed, but we need another week for final QA checks.
[00:20] Mr. Davis: Okay, let's postpone the launch to July 15th to ensure everything is perfect.`,
    textToSpeak: `Mr. Davis: Welcome everyone to our weekly project sync. Let's look at the launch dates. Linda: The development phase is completed, but we need another week for final QA checks. Mr. Davis: Okay, let's postpone the launch to July 15th to ensure everything is perfect.`,
    quiz: [
      { q: 'Why is the project launch postponed?', options: ['Lack of budget', 'Need another week for final QA checks', 'Client requested changes', 'Team members are on holiday'], correct: 1 },
      { q: 'What is the new launch date set by Mr. Davis?', options: ['July 1st', 'July 10th', 'July 15th', 'August 1st'], correct: 2 }
    ]
  },
  {
    id: 3,
    title: 'IELTS Listening Practice — Test 1',
    topic: 'Academic',
    level: 'C1',
    duration: '3:05',
    plays: 5671,
    transcript: `[00:00] Speaker: Today we will analyze the migration patterns of butterflies, focusing on the Monarch butterfly.
[00:15] Monarch butterflies travel up to three thousand miles from North America to Mexico.
[00:30] This incredible journey takes multiple generations to complete, raising questions about genetic navigation.`,
    textToSpeak: `Today we will analyze the migration patterns of butterflies, focusing on the Monarch butterfly. Monarch butterflies travel up to three thousand miles from North America to Mexico. This incredible journey takes multiple generations to complete, raising questions about genetic navigation.`,
    quiz: [
      { q: 'How far do Monarch butterflies travel during migration?', options: ['1,000 miles', '2,000 miles', '3,000 miles', '5,000 miles'], correct: 2 },
      { q: 'Where do the butterflies migrate to?', options: ['Canada', 'Mexico', 'Brazil', 'Florida'], correct: 1 }
    ]
  }
];

const speeds = [0.75, 1.0, 1.25, 1.5];

export default function ListeningPage() {
  const { completeActivity } = useAuth();
  const [selected, setSelected] = useState(lessons[0]);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [xpClaimed, setXpClaimed] = useState(false);

  useEffect(() => {
    // Reset states when switching lessons
    setPlaying(false);
    setProgress(0);
    setShowTranscript(false);
    setAnswers({});
    setSubmitted(false);
    setXpClaimed(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [selected]);

  // Audio synthesis tick simulator
  useEffect(() => {
    let interval;
    if (playing) {
      interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            setPlaying(false);
            if ('speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
            return 100;
          }
          return p + (1.5 * speed);
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [playing, speed]);

  const handlePlayToggle = () => {
    if (playing) {
      setPlaying(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
    } else {
      setPlaying(true);
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        } else {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(selected.textToSpeak);
          u.lang = 'en-US';
          u.rate = speed * 0.9;
          u.onend = () => setPlaying(false);
          window.speechSynthesis.speak(u);
        }
      }
    }
  };

  const handleSelectAnswer = (qi, oi) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qi]: oi }));
  };

  const handleSubmitQuiz = () => {
    const totalQ = selected.quiz.length;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < totalQ) {
      alert(`Please answer all ${totalQ} questions before submitting.`);
      return;
    }
    setSubmitted(true);
  };

  const handleClaimXP = () => {
    if (xpClaimed || !submitted) return;
    let correctCount = 0;
    selected.quiz.forEach((q, qi) => {
      if (answers[qi] === q.correct) correctCount++;
    });
    const pct = Math.round((correctCount / selected.quiz.length) * 100);
    const xp = pct >= 80 ? 80 : pct >= 60 ? 50 : 25;

    completeActivity('listening', { xp, score: pct });
    setXpClaimed(true);
  };

  return (
    <DashboardLayout>
      <div className="learn-page" style={{ paddingBottom: '3rem' }}>
        <div className="page-header">
          <h1 className="page-title">🎧 Listening Practice</h1>
          <p className="page-subtitle">Audio lessons, podcasts, and interviews to sharpen your listening skills</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
          {/* Player Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.06))', borderColor: 'rgba(124,58,237,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
                <div style={{ width: 72, height: 72, borderRadius: '16px', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)' }}>
                  <Headphones size={32} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{selected.title}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{selected.topic} · Level {selected.level}</p>
                </div>
                <span className={`badge level-${selected.level.toLowerCase()}`}>{selected.level}</span>
              </div>

              {/* Progress Bar */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: '100px', overflow: 'hidden', cursor: 'pointer', marginBottom: '0.5rem' }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                  }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--gradient-primary)', borderRadius: '100px', transition: 'width 0.1s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>Simulated Audio Playback</span>
                  <span>{selected.duration}</span>
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setProgress(Math.max(0, progress - 10))}>
                  <SkipBack size={24} />
                </button>
                <motion.button
                  onClick={handlePlayToggle}
                  id="play-btn"
                  style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--gradient-primary)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)', color: 'white' }}
                  whileTap={{ scale: 0.9 }}
                >
                  {playing ? <Pause size={26} /> : <Play size={26} />}
                </motion.button>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setProgress(Math.min(100, progress + 10))}>
                  <SkipForward size={24} />
                </button>
              </div>

              {/* Speed controls */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Speed:</span>
                {speeds.map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      setSpeed(s);
                      if (playing) {
                        // Restart speaking with new speed
                        window.speechSynthesis.cancel();
                        const u = new SpeechSynthesisUtterance(selected.textToSpeak);
                        u.lang = 'en-US';
                        u.rate = s * 0.9;
                        u.onend = () => setPlaying(false);
                        window.speechSynthesis.speak(u);
                      }
                    }}
                    style={{
                      padding: '0.3rem 0.625rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600,
                      border: `1px solid ${speed === s ? 'var(--primary)' : 'var(--border-color)'}`,
                      background: speed === s ? 'rgba(124,58,237,0.2)' : 'var(--bg-glass)',
                      color: speed === s ? 'var(--primary-light)' : 'var(--text-muted)',
                      cursor: 'pointer',
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Transcript Card */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>📝 Transcript</h3>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowTranscript(!showTranscript)}>
                  {showTranscript ? 'Hide' : 'Show'} Transcript
                </button>
              </div>
              {showTranscript && (
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-line', fontFamily: 'monospace' }}>
                  {selected.transcript}
                </div>
              )}
            </div>

            {/* Quiz Card */}
            <div className="card">
              <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Comprehension Check
              </h3>
              {selected.quiz.map((q, qi) => (
                <div key={qi} style={{ marginBottom: '1.5rem', borderBottom: qi < selected.quiz.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: '1rem' }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.625rem', color: 'var(--text-primary)' }}>{qi + 1}. {q.q}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {q.options.map((opt, oi) => {
                      const isSelected = answers[qi] === oi;
                      const isCorrect = q.correct === oi;
                      let borderCol = 'var(--border-color)';
                      let bg = 'var(--bg-glass)';

                      if (submitted) {
                        if (isCorrect) {
                          borderCol = '#10b981';
                          bg = 'rgba(16,185,129,0.12)';
                        } else if (isSelected) {
                          borderCol = '#ef4444';
                          bg = 'rgba(239,68,68,0.12)';
                        } else {
                          bg = 'rgba(255,255,255,0.01)';
                        }
                      } else if (isSelected) {
                        borderCol = 'var(--primary)';
                        bg = 'rgba(124,58,237,0.08)';
                      }

                      return (
                        <button
                          key={oi}
                          onClick={() => handleSelectAnswer(qi, oi)}
                          disabled={submitted}
                          style={{
                            padding: '0.625rem 0.875rem', borderRadius: '8px', textAlign: 'left', cursor: submitted ? 'default' : 'pointer',
                            border: `1px solid ${borderCol}`,
                            background: bg,
                            color: isSelected && !submitted ? 'var(--primary-light)' : 'var(--text-secondary)',
                            fontSize: '0.875rem', transition: 'all 0.2s',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <span>{String.fromCharCode(65 + oi)}. {opt}</span>
                          {submitted && isCorrect && <CheckCircle size={16} color="#10b981" />}
                          {submitted && isSelected && !isCorrect && <XCircle size={16} color="#ef4444" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {!submitted ? (
                <button className="btn btn-primary btn-sm" onClick={handleSubmitQuiz}>
                  Submit Answers
                </button>
              ) : (
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1rem' }}>
                    {!xpClaimed ? (
                      <button className="btn btn-gold" onClick={handleClaimXP}>
                        <Award size={16} /> Claim Reward
                      </button>
                    ) : (
                      <span className="badge badge-green" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ XP Claimed!</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lesson List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>🎵 All Lessons</h3>
            {lessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => setSelected(lesson)}
                style={{
                  display: 'flex', flexDirection: 'column', gap: '0.375rem', padding: '1rem',
                  background: selected.id === lesson.id ? 'rgba(124,58,237,0.12)' : 'var(--bg-card)',
                  border: `1px solid ${selected.id === lesson.id ? 'var(--primary)' : 'var(--border-color)'}`,
                  borderRadius: '14px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  width: '100%'
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{lesson.title}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lesson.topic}</span>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span><Clock size={11} style={{ verticalAlign: 'middle' }} /> {lesson.duration}</span>
                  <span className={`badge level-${lesson.level.toLowerCase()}`}>{lesson.level}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
