import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Clock, Star, ChevronRight, Volume2, HelpCircle, Award, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const levelColors = { A1: '#10b981', A2: '#06b6d4', B1: '#3b82f6', B2: '#8b5cf6', C1: '#f59e0b', C2: '#ef4444' };

const articles = [
  {
    id: 1,
    title: 'The Future of Artificial Intelligence',
    level: 'C1',
    time: '8 min',
    category: 'Technology',
    preview: 'Artificial intelligence is rapidly transforming every sector of the economy...',
    words: 650,
    text: `Artificial intelligence is rapidly transforming every sector of the economy. From healthcare to finance, from education to transportation, AI systems are beginning to perform tasks that once required human expertise and judgment.

The technology behind modern AI, particularly deep learning and neural networks, has advanced dramatically over the past decade. Systems can now recognize faces, translate languages, compose music, and even write articles — all with impressive accuracy.

However, this progress raises important questions. Will AI replace human workers? How do we ensure AI systems are fair and unbiased? Who is responsible when an AI makes a mistake?

Experts are divided on these issues. Some believe AI will create more jobs than it destroys, pointing to historical examples of how technology has always created new industries. Others warn that this time is different — that AI's capabilities are broad enough to disrupt nearly every profession.

What seems certain is that the future will belong to those who can work alongside AI effectively. The skills that will matter most are not the ones machines can easily replicate — creativity, emotional intelligence, critical thinking, and human connection.`,
    quiz: [
      { q: 'What technology has advanced dramatically over the past decade?', options: ['Quantum computing', 'Deep learning and neural networks', 'Robotics and sensors', 'Supercomputing databases'], correct: 1 },
      { q: 'What skills are highlighted as crucial for the future alongside AI?', options: ['Advanced coding and database design', 'Mathematical calculations', 'Creativity and emotional intelligence', 'Financial management'], correct: 2 },
      { q: 'What is the main debate among experts regarding AI?', options: ['The power requirements of AI models', 'The speed of AI translations', 'Whether AI will create or destroy jobs', 'Who will own the major AI databases'], correct: 2 }
    ]
  },
  {
    id: 2,
    title: 'Climate Change: What We Can Do',
    level: 'B2',
    time: '6 min',
    category: 'Environment',
    preview: 'Scientists warn that climate change poses one of the greatest threats...',
    words: 480,
    text: `Scientists warn that climate change poses one of the greatest threats to the future of our planet. Glaciers are melting, sea levels are rising, and extreme weather events are becoming more frequent and severe.

While large-scale political and industrial actions are critical, individual decisions also play an important role. Reducing our carbon footprint can be achieved through small daily habits: eating less meat, saving water, recycling, and switching to public transportation or electric vehicles.

Education and awareness are the first steps to real change. By spreading the message and electing representatives who prioritize climate policies, communities can work together toward sustainable energy alternatives.`,
    quiz: [
      { q: 'What extreme events are becoming more frequent?', options: ['Solar flares', 'Extreme weather events', 'Earthquakes', 'Volcanic eruptions'], correct: 1 },
      { q: 'How can individuals help reduce their carbon footprint?', options: ['Buying more goods online', 'Eating less meat and recycling', 'Increasing household heating', 'Using more single-use plastics'], correct: 1 }
    ]
  },
  {
    id: 3,
    title: 'My First Day at a New Job',
    level: 'A2',
    time: '3 min',
    category: 'Daily Life',
    preview: 'It was a Monday morning when I walked through the office doors for the first time...',
    words: 280,
    text: `It was a Monday morning when I walked through the office doors for the first time. I felt a mix of excitement and anxiety. I was wearing my best professional clothes and holding a cup of coffee.

My manager, Sarah, met me at the reception desk. She gave me a warm smile and a tour of the building. I met many team members, but I could not remember all of their names. 

By lunchtime, I had my computer set up and a stack of training documents. I knew this job would be a great challenge, but I felt ready.`,
    quiz: [
      { q: 'Who met the narrator at the reception desk?', options: ['A colleague named John', 'The security officer', 'The manager named Sarah', 'The CEO'], correct: 2 },
      { q: 'How did the narrator feel on the first day?', options: ['Bored and tired', 'Excited and anxious', 'Angry and confused', 'Completely relaxed'], correct: 1 }
    ]
  },
  {
    id: 4,
    title: 'How to Write a Perfect Email',
    level: 'B1',
    time: '5 min',
    category: 'Business',
    preview: 'Professional email writing is a crucial skill in today\'s workplace...',
    words: 420,
    text: `Professional email writing is a crucial skill in today's workplace. An email is often the first impression you make on a client or colleague.

First, always use a clear and concise subject line. It should tell the reader exactly what the email is about. Second, start with a professional greeting, such as "Dear Mr. Smith" or "Hello team". Avoid informal expressions like "Hey guys" in formal business contexts.

Keep your message short and to the point. Use bullet points if you are presenting lists. Finally, end with a polite closing, like "Best regards" or "Sincerely", followed by your name and contact details.`,
    quiz: [
      { q: 'What is recommended for presenting lists in an email?', options: ['Using bold capital letters', 'Writing one long paragraph', 'Using bullet points', 'Adding color highlights'], correct: 2 },
      { q: 'Which greeting should be avoided in formal business emails?', options: ['Dear Mr. Smith', 'Hey guys', 'Hello team', 'Dear colleague'], correct: 1 }
    ]
  }
];

export default function ReadingPage() {
  const { completeActivity } = useAuth();
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [xpClaimed, setXpClaimed] = useState(false);
  const [filterLevel, setFilterLevel] = useState('All');

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const handleSelectAnswer = (qi, oi) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qi]: oi }));
  };

  const handleSubmitQuiz = () => {
    if (!selected) return;
    const totalQ = selected.quiz.length;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < totalQ) {
      alert(`Please answer all ${totalQ} questions before submitting.`);
      return;
    }
    setSubmitted(true);
  };

  const handleClaimXP = () => {
    if (xpClaimed || !selected || !submitted) return;
    let correctCount = 0;
    selected.quiz.forEach((q, qi) => {
      if (answers[qi] === q.correct) correctCount++;
    });
    const pct = Math.round((correctCount / selected.quiz.length) * 100);
    const xp = pct >= 80 ? 100 : pct >= 60 ? 60 : 30;

    completeActivity('reading', { xp, score: pct });
    setXpClaimed(true);
  };

  const handleBack = () => {
    setSelected(null);
    setAnswers({});
    setSubmitted(false);
    setXpClaimed(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Level classification filter helper
  const filteredArticles = articles.filter(a => {
    if (filterLevel === 'All') return true;
    if (filterLevel === 'Beginner' && (a.level.startsWith('A'))) return true;
    if (filterLevel === 'Intermediate' && (a.level.startsWith('B'))) return true;
    if (filterLevel === 'Advanced' && (a.level.startsWith('C'))) return true;
    return false;
  });

  if (selected) {
    let scorePct = 0;
    let correctCount = 0;
    if (submitted) {
      selected.quiz.forEach((q, qi) => {
        if (answers[qi] === q.correct) correctCount++;
      });
      scorePct = Math.round((correctCount / selected.quiz.length) * 100);
    }

    return (
      <DashboardLayout>
        <div style={{ maxWidth: 800, margin: '0 auto', paddingBottom: '3rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleBack} style={{ marginBottom: '1.5rem' }}>
            ← Back to Articles
          </button>
          
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', flex: 1 }}>{selected.title}</h1>
              <span className="badge badge-primary">{selected.level}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> {selected.time}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => speak(selected.text)}>
                <Volume2 size={14} /> Read Aloud
              </button>
            </div>
            <div style={{ fontSize: '1.0625rem', lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-line', marginBottom: '1rem' }}>
              {selected.text}
            </div>
          </div>

          {/* Quiz */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <HelpCircle size={18} />
              Comprehension Quiz
            </h3>
            {selected.quiz.map((q, qi) => (
              <div key={qi} style={{ marginBottom: '1.5rem', borderBottom: qi < selected.quiz.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: '1rem' }}>
                <p style={{ fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>{qi + 1}. {q.q}</p>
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
                          padding: '0.85rem 1.125rem', borderRadius: '10px', textAlign: 'left', cursor: submitted ? 'default' : 'pointer',
                          border: `1px solid ${borderCol}`,
                          background: bg,
                          color: isSelected && !submitted ? 'var(--primary-light)' : 'var(--text-secondary)',
                          fontSize: '0.9rem', transition: 'all 0.2s',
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
              <button className="btn btn-primary" onClick={handleSubmitQuiz}>
                Submit Answers
              </button>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  Quiz Finished! Score: {correctCount}/{selected.quiz.length} ({scorePct}%)
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1rem' }}>
                  {!xpClaimed ? (
                    <button className="btn btn-gold" onClick={handleClaimXP}>
                      <Award size={16} /> Claim {scorePct >= 80 ? 100 : scorePct >= 60 ? 60 : 30} XP
                    </button>
                  ) : (
                    <span className="badge badge-green" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ XP Claimed!</span>
                  )}
                  <button className="btn btn-secondary" onClick={handleBack}>
                    Go Back
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="learn-page" style={{ paddingBottom: '3rem' }}>
        <div className="page-header">
          <h1 className="page-title">📰 Reading Practice</h1>
          <p className="page-subtitle">Stories, news articles, and essays with comprehension quizzes</p>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(l => (
            <button
              key={l}
              onClick={() => setFilterLevel(l)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '100px',
                background: filterLevel === l ? 'var(--gradient-primary)' : 'var(--bg-glass)',
                border: '1px solid var(--border-color)',
                color: filterLevel === l ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 600,
                transition: 'all 0.2s'
              }}
            >
              {l}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredArticles.map((a, i) => (
            <motion.div
              key={a.id}
              className="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1.25rem' }}
              onClick={() => setSelected(a)}
            >
              <div style={{ width: 56, height: 56, borderRadius: '14px', background: levelColors[a.level] + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BookOpen size={22} style={{ color: levelColors[a.level] }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{a.title}</h3>
                  <span className="badge" style={{ background: levelColors[a.level] + '20', color: levelColors[a.level], border: `1px solid ${levelColors[a.level]}40` }}>{a.level}</span>
                  <span style={{ fontSize: '0.75rem', background: 'var(--bg-tertiary)', padding: '0.2rem 0.625rem', borderRadius: '100px', color: 'var(--text-muted)' }}>{a.category}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{a.preview}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span><Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{a.time}</span>
                  <span><BookOpen size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{a.words} words</span>
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
