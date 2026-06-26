import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PenTool, Send, RefreshCw, AlertCircle, CheckCircle, BookOpen, Star, Sparkles, HelpCircle, Award } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const promptTemplates = [
  {
    id: 'essay',
    title: 'Opinion Essay',
    topic: 'Should social media platforms be regulated to protect children?',
    minWords: 200,
    maxWords: 400,
    keywords: ['regulate', 'children', 'social media', 'protection', 'online', 'harm', 'mental health', 'safety']
  },
  {
    id: 'email',
    title: 'Formal Email',
    topic: 'Write an email to your manager requesting a meeting to discuss your career progression and salary review.',
    minWords: 80,
    maxWords: 150,
    keywords: ['manager', 'meeting', 'career', 'salary', 'progression', 'review', 'performance', 'discuss', 'request']
  },
  {
    id: 'ielts',
    title: 'IELTS Academic Writing Task 2',
    topic: 'Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer. Discuss both views and give your opinion.',
    minWords: 250,
    maxWords: 400,
    keywords: ['university', 'skills', 'workplace', 'employer', 'career', 'knowledge', 'opinion', 'discuss', 'education']
  }
];

// Heuristic-based essay analyser
function analyzeWriting(text, prompt) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Task Achievement Score
  let taskScore = 50;
  if (wordCount >= prompt.minWords && wordCount <= prompt.maxWords) {
    taskScore = 95;
  } else if (wordCount >= prompt.minWords * 0.8) {
    taskScore = 75;
  } else if (wordCount > 10) {
    taskScore = Math.min(60, Math.round((wordCount / prompt.minWords) * 90));
  }

  // 2. Coherence & Cohesion
  // Look for linking words
  const linkingWords = ['however', 'therefore', 'furthermore', 'consequently', 'in addition', 'moreover', 'nevertheless', 'on the other hand', 'firstly', 'secondly', 'finally', 'as a result', 'in conclusion', 'first and foremost', 'consequently'];
  const lowerText = text.toLowerCase();
  let linkCount = 0;
  linkingWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) linkCount += matches.length;
  });
  const cohesionScore = Math.min(95, 40 + (linkCount * 12));

  // 3. Lexical Resource (Vocabulary)
  // Check unique words ratio & keyword matches
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const uniqueRatio = wordCount > 0 ? (uniqueWords.size / wordCount) : 0;
  let keywordMatches = 0;
  prompt.keywords.forEach(kw => {
    if (lowerText.includes(kw)) keywordMatches++;
  });
  const kwRatio = keywordMatches / prompt.keywords.length;
  const vocabScore = Math.min(95, Math.round(40 + (uniqueRatio * 35) + (kwRatio * 25)));

  // 4. Grammar Range & Accuracy
  // Search for typical common mistakes and check structure
  const mistakes = [];
  
  // Check lowercase "i"
  if (/\bi\b/.test(text)) {
    mistakes.push({
      original: 'i',
      corrected: 'I',
      type: 'Capitalization',
      description: 'The personal pronoun "I" should always be capitalized.'
    });
  }
  // Check "i have went"
  if (/i have went/i.test(text)) {
    mistakes.push({
      original: 'have went',
      corrected: 'have gone / went',
      type: 'Verb Tense Error',
      description: 'Use the past participle "gone" with the auxiliary verb "have" (present perfect), or use "went" without "have" (past simple).'
    });
  }
  // Check "he do not" or "she do not" or "it do not"
  if (/\b(he|she|it)\s+do\b/i.test(text)) {
    mistakes.push({
      original: 'do',
      corrected: 'does',
      type: 'Subject-Verb Agreement',
      description: 'Third-person singular subjects (he, she, it) require the singular verb form "does".'
    });
  }
  // Check double spaces
  if (/\s{2,}/.test(text)) {
    mistakes.push({
      original: '(double spaces)',
      corrected: '(single space)',
      type: 'Typography',
      description: 'Remove consecutive spaces to keep the formatting professional.'
    });
  }
  // Check "because of he" or "because of they"
  if (/because of (he|she|they|we)/i.test(text)) {
    mistakes.push({
      original: 'because of ' + text.match(/because of (he|she|they|we)/i)[1],
      corrected: 'because of ' + (text.match(/because of (he|she|they|we)/i)[1] === 'he' ? 'him' : text.match(/because of (he|she|they|we)/i)[1] === 'she' ? 'her' : text.match(/because of (he|she|they|we)/i)[1] === 'they' ? 'them' : 'us'),
      type: 'Pronoun Case Error',
      description: 'Prepositions like "because of" must be followed by an object pronoun.'
    });
  }

  let grammarScore = Math.max(40, 95 - (mistakes.length * 10));
  if (wordCount < 30) grammarScore = Math.max(30, grammarScore - 20);

  // Overall IELTS score calculation (out of 9)
  const averagePercentage = (taskScore + cohesionScore + vocabScore + grammarScore) / 4;
  // Convert percent to IELTS Band (e.g. 90%+ = 9.0, 80% = 7.5, etc.)
  let ieltsScore = 4.0;
  if (averagePercentage >= 90) ieltsScore = 8.5;
  else if (averagePercentage >= 80) ieltsScore = 7.5;
  else if (averagePercentage >= 70) ieltsScore = 6.5;
  else if (averagePercentage >= 60) ieltsScore = 5.5;
  else if (averagePercentage >= 50) ieltsScore = 4.5;
  
  // Add minor variations based on exact scores
  const bonus = (averagePercentage % 10) >= 5 ? 0.5 : 0;
  ieltsScore = Math.min(9.0, ieltsScore + bonus);

  const level = ieltsScore >= 7.5 ? 'C1/C2 Advanced' : ieltsScore >= 6.0 ? 'B2 Upper-Intermediate' : ieltsScore >= 4.5 ? 'B1 Intermediate' : 'A2 Beginner';

  const strengths = [];
  if (cohesionScore >= 70) strengths.push('Excellent use of transition signals and conjunctions.');
  if (vocabScore >= 70) strengths.push('Good range of topic-specific vocabulary.');
  if (wordCount >= prompt.minWords) strengths.push('Excellent task completion and length compliance.');
  if (strengths.length === 0) strengths.push('Your writing structure is clear and understandable.');

  const suggestions = [];
  if (wordCount < prompt.minWords) suggestions.push(`Write more to meet the minimum word requirement of ${prompt.minWords} words.`);
  if (linkCount < 3) suggestions.push('Incorporate more discourse markers (e.g., Furthermore, However, Consequently) to link your arguments.');
  if (mistakes.length > 0) suggestions.push('Review the highlighted grammatical errors and subject-verb agreements.');
  if (suggestions.length === 0) suggestions.push('Try using more sophisticated grammatical structures like relative clauses and passive voice.');

  return {
    score: ieltsScore,
    level,
    metrics: [
      { name: 'Task Achievement', score: taskScore },
      { name: 'Coherence & Cohesion', score: cohesionScore },
      { name: 'Vocabulary & Lexis', score: vocabScore },
      { name: 'Grammar & Accuracy', score: grammarScore }
    ],
    mistakes: mistakes.length > 0 ? mistakes : [{ original: '(No major mistakes)', corrected: '(Well written)', type: 'Info', description: 'Excellent spelling and basic grammatical alignment.' }],
    strengths,
    suggesions: suggestions
  };
}

export default function WritingPage() {
  const { completeActivity } = useAuth();
  const [selectedPrompt, setSelectedPrompt] = useState(promptTemplates[0]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [xpClaimed, setXpClaimed] = useState(false);

  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const characterCount = text.length;

  const handlePromptChange = (promptId) => {
    const prompt = promptTemplates.find(p => p.id === promptId);
    setSelectedPrompt(prompt);
    setText('');
    setFeedback(null);
    setXpClaimed(false);
  };

  const handleClear = () => {
    setText('');
    setFeedback(null);
    setXpClaimed(false);
  };

  const handleSubmit = () => {
    if (wordCount < 10) {
      alert('Please write at least 10 words before submitting for evaluation.');
      return;
    }
    setLoading(true);
    setXpClaimed(false);

    // Simulate AI response evaluation
    setTimeout(() => {
      const results = analyzeWriting(text, selectedPrompt);
      setFeedback(results);
      setLoading(false);
    }, 1500);
  };

  const handleClaimXP = () => {
    if (xpClaimed || !feedback) return;
    // Calculate XP based on ielts score
    const xp = feedback.score >= 7.5 ? 200 : feedback.score >= 6.0 ? 150 : 80;
    completeActivity('writing', { xp, score: Math.round(feedback.score * 10) });
    setXpClaimed(true);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 className="page-title">✍️ Writing Practice & Evaluation</h1>
          <p className="page-subtitle">Write essays or emails and get real-time IELTS-aligned AI scoring</p>
        </div>

        {/* Prompt Selector */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Select Writing Prompt</label>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              {promptTemplates.map(p => (
                <button
                  key={p.id}
                  onClick={() => handlePromptChange(p.id)}
                  style={{
                    padding: '0.6rem 1.2rem',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-color)',
                    background: selectedPrompt.id === p.id ? 'var(--gradient-primary)' : 'var(--bg-glass)',
                    color: selectedPrompt.id === p.id ? 'white' : 'var(--text-secondary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--primary)', borderRadius: '4px' }}>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Prompt Topic:</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>{selectedPrompt.topic}</p>
            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Target: <strong>{selectedPrompt.minWords} - {selectedPrompt.maxWords} words</strong>
            </div>
          </div>
        </div>

        {/* Editor and Feedback Area */}
        <div style={{ display: 'grid', gridTemplateColumns: feedback ? '1fr 1fr' : '1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Writing Editor */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1.1rem' }}>Write Here</span>
              <span style={{ fontSize: '0.85rem', color: wordCount < selectedPrompt.minWords ? 'var(--accent-gold)' : 'var(--accent-green)' }}>
                {wordCount} / {selectedPrompt.minWords} words
              </span>
            </div>

            <textarea
              className="input-field"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing your response here. Try to use rich vocabulary, paragraphs, and solid grammar..."
              style={{
                height: 300,
                resize: 'vertical',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                padding: '1.25rem'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Characters: {characterCount}
              </span>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-secondary" onClick={handleClear}>
                  <RefreshCw size={14} /> Clear
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={loading || wordCount === 0}
                >
                  {loading ? (
                    <>
                      <Sparkles size={16} className="animate-spin" /> Analyzing Essay...
                    </>
                  ) : (
                    <>
                      <Send size={16} /> Evaluate Writing
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Feedback Section */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
              >
                {/* Score Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                  <div style={{
                    width: 70, height: 70, borderRadius: '16px',
                    background: 'var(--gradient-gold)', display: 'flex',
                    flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 800, border: '1px solid rgba(245,158,11,0.2)'
                  }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.8 }}>Band</span>
                    <span style={{ fontSize: '1.75rem', marginTop: -4 }}>{feedback.score}</span>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>AI Score Feedback</h3>
                    <p style={{ color: 'var(--accent-green)', fontSize: '0.9rem', fontWeight: 600 }}>{feedback.level}</p>
                  </div>

                  {!xpClaimed ? (
                    <button className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }} onClick={handleClaimXP}>
                      <Award size={14} /> +{feedback.score >= 7.5 ? 200 : feedback.score >= 6.0 ? 150 : 80} XP
                    </button>
                  ) : (
                    <span className="badge badge-green" style={{ marginLeft: 'auto', padding: '0.5rem 0.75rem' }}>✅ Claimed</span>
                  )}
                </div>

                {/* Submetrics progress bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {feedback.metrics.map(m => (
                    <div key={m.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{m.name}</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.score}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-bar-fill" style={{ width: `${m.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Detailed Corrections */}
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Sparkles size={16} color="var(--primary-light)" /> Grammar & Vocab Corrections
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {feedback.mistakes.map((m, idx) => (
                      <div key={idx} style={{
                        padding: '0.85rem', background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-color)', borderRadius: '8px'
                      }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                          <span style={{ textDecoration: m.type !== 'Info' ? 'line-through' : 'none', color: m.type !== 'Info' ? 'var(--accent-red)' : 'var(--accent-green)', fontSize: '0.85rem', fontWeight: 600 }}>
                            {m.original}
                          </span>
                          <span style={{ color: 'var(--accent-green)', fontSize: '0.85rem', fontWeight: 600 }}>
                            → {m.corrected}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          <strong>{m.type}:</strong> {m.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tips */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ background: 'rgba(16,185,129,0.05)', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid var(--accent-green)' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Strengths</p>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div style={{ background: 'rgba(245,158,11,0.05)', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid var(--accent-gold)' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Suggestions to Improve</p>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {feedback.suggesions.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <style>{`
        .grammar-error {
          color: var(--accent-red);
          text-decoration: underline;
          font-weight: 600;
        }
        .vocab-suggestion {
          color: var(--accent-gold);
          text-decoration: underline;
          font-weight: 600;
        }
        .correct-border {
          border-color: var(--accent-green) !important;
        }
        .incorrect-border {
          border-color: var(--accent-red) !important;
        }
      `}</style>
    </DashboardLayout>
  );
}
