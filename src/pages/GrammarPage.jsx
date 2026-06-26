import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronDown, ChevronRight, CheckCircle, Lightbulb, XCircle, ArrowRight, RotateCcw, Award, Trophy, Star } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { grammarQuestions } from '../data/grammarQuestions';

const grammarTopics = [
  {
    category: 'Parts of Speech',
    color: '#7c3aed',
    topics: [
      { name: 'Nouns', desc: 'Names of persons, places, things', lessons: 4 },
      { name: 'Pronouns', desc: 'Words replacing nouns', lessons: 3 },
      { name: 'Verbs', desc: 'Action and state words', lessons: 6 },
      { name: 'Adjectives', desc: 'Words describing nouns', lessons: 4 },
      { name: 'Adverbs', desc: 'Words modifying verbs and adjectives', lessons: 3 },
    ]
  },
  {
    category: 'Tenses',
    color: '#06b6d4',
    topics: [
      { name: 'Present Simple', desc: 'Habits, facts, routines', lessons: 5 },
      { name: 'Past Simple', desc: 'Completed past actions', lessons: 5 },
      { name: 'Future Simple', desc: 'Future plans and predictions', lessons: 4 },
      { name: 'Present Perfect', desc: 'Past actions with present relevance', lessons: 6 },
      { name: 'Past Perfect', desc: 'Actions before another past action', lessons: 5 },
      { name: 'Continuous Tenses', desc: 'Ongoing actions', lessons: 8 },
    ]
  },
  {
    category: 'Advanced Grammar',
    color: '#10b981',
    topics: [
      { name: 'Active & Passive Voice', desc: 'Transforming sentence structure', lessons: 5 },
      { name: 'Direct & Indirect Speech', desc: 'Reported speech transformations', lessons: 6 },
      { name: 'Modals', desc: 'Can, could, may, might, must...', lessons: 5 },
      { name: 'Conditionals', desc: 'If clauses (0, 1st, 2nd, 3rd)', lessons: 8 },
      { name: 'Articles', desc: 'A, an, the — when to use them', lessons: 4 },
      { name: 'Prepositions', desc: 'In, on, at, by, for, with...', lessons: 5 },
      { name: 'Conjunctions', desc: 'And, but, or, because, although...', lessons: 4 },
      { name: 'Punctuation', desc: 'Commas, colons, semicolons', lessons: 3 },
    ]
  },
];

// Shuffle array utility — Fisher-Yates
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ─────────── Interactive Quiz Modal ─────────── */
function QuizModal({ topicName, mode, onClose }) {
  const { completeActivity } = useAuth();
  const questions = grammarQuestions[topicName];

  // Pick 5 random non-repeating questions, shuffled
  const [quizQuestions] = useState(() => {
    if (!questions || questions.length === 0) return [];
    return shuffle(questions).slice(0, 5);
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <motion.div className="quiz-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="quiz-modal">
          <h2>No questions available yet for "{topicName}".</h2>
          <button className="btn btn-primary" onClick={onClose}>Close</button>
        </div>
      </motion.div>
    );
  }

  const q = quizQuestions[currentIdx];
  const totalQ = quizQuestions.length;
  const pct = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;

  const handleCheck = () => {
    if (!selected) return;
    const isCorrect = selected === q.answer;
    setCorrect(isCorrect);
    setAnswered(true);
    if (isCorrect) setScore(s => s + 1);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= totalQ) {
      setFinished(true);
      return;
    }
    setCurrentIdx(i => i + 1);
    setSelected(null);
    setAnswered(false);
    setCorrect(null);
  };

  const handleAwardXP = () => {
    if (xpAwarded) return;
    const xpEarned = pct >= 80 ? 100 : pct >= 60 ? 60 : 30;
    completeActivity('grammar', { xp: xpEarned, score: pct });
    setXpAwarded(true);
  };

  return (
    <motion.div className="quiz-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="quiz-modal" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }}>
        {/* Header */}
        <div className="quiz-modal-header">
          <div>
            <span className="badge badge-primary">{mode === 'practice' ? '📝 Practice' : '🏆 Quiz'}</span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.5rem' }}>{topicName}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.5rem', fontWeight: 700 }}>✕</button>
        </div>

        {!finished ? (
          <>
            {/* Progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ flex: 1, height: 6, background: 'var(--bg-tertiary)', borderRadius: 100, overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: 'var(--gradient-primary)', borderRadius: 100 }}
                  animate={{ width: `${((currentIdx + 1) / totalQ) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                {currentIdx + 1} / {totalQ}
              </span>
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  {q.q}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {q.options.map((opt) => {
                    let cls = 'quiz-option';
                    if (answered) {
                      if (opt === q.answer) cls += ' quiz-option-correct';
                      else if (opt === selected) cls += ' quiz-option-incorrect';
                      else cls += ' quiz-option-disabled';
                    } else if (opt === selected) {
                      cls += ' quiz-option-selected';
                    }

                    return (
                      <button
                        key={opt}
                        className={cls}
                        onClick={() => !answered && setSelected(opt)}
                        disabled={answered}
                      >
                        <span>{opt}</span>
                        {answered && opt === q.answer && <CheckCircle size={16} color="#10b981" />}
                        {answered && opt === selected && opt !== q.answer && <XCircle size={16} color="#ef4444" />}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback */}
                {answered && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`quiz-feedback ${correct ? 'quiz-feedback-correct' : 'quiz-feedback-incorrect'}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      {correct ? <CheckCircle size={18} color="#10b981" /> : <XCircle size={18} color="#ef4444" />}
                      <strong>{correct ? 'Correct! Well done.' : `Incorrect. The answer is "${q.answer}".`}</strong>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{q.explanation}</p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              {!answered ? (
                <button className="btn btn-primary" onClick={handleCheck} disabled={!selected}>
                  Check Answer
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleNext}>
                  {currentIdx + 1 >= totalQ ? 'See Results' : 'Next Question'} <ArrowRight size={14} />
                </button>
              )}
            </div>
          </>
        ) : (
          /* ─── Results Screen ─── */
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              {pct >= 80 ? (
                <Trophy size={56} color="#f59e0b" style={{ marginBottom: '0.75rem' }} />
              ) : pct >= 60 ? (
                <Star size={56} color="#06b6d4" style={{ marginBottom: '0.75rem' }} />
              ) : (
                <BookOpen size={56} color="#7c3aed" style={{ marginBottom: '0.75rem' }} />
              )}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              {pct >= 80 ? 'Excellent Work!' : pct >= 60 ? 'Good Job!' : 'Keep Practicing!'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              You scored <strong style={{ color: pct >= 80 ? '#10b981' : pct >= 60 ? '#06b6d4' : '#f59e0b' }}>{score}/{totalQ} ({pct}%)</strong> on {topicName}.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ padding: '1rem 1.5rem', background: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Score</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 900, color: pct >= 80 ? '#10b981' : '#f59e0b' }}>{pct}%</p>
              </div>
              <div style={{ padding: '1rem 1.5rem', background: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>XP Earned</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--accent-gold)' }}>+{pct >= 80 ? 100 : pct >= 60 ? 60 : 30}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1.5rem' }}>
              {!xpAwarded ? (
                <button className="btn btn-gold" onClick={handleAwardXP}>
                  <Award size={16} /> Claim XP Reward
                </button>
              ) : (
                <span className="badge badge-green" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ XP Claimed!</span>
              )}
              <button className="btn btn-secondary" onClick={onClose}>
                <RotateCcw size={14} /> Done
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ─────────── Grammar Lesson Card ─────────── */
const GrammarLesson = ({ topic, color }) => {
  const [expanded, setExpanded] = useState(false);
  const [quizMode, setQuizMode] = useState(null); // 'practice' | 'quiz' | null

  const questions = grammarQuestions[topic.name];
  const hasQuestions = questions && questions.length > 0;

  const explanation = {
    'Present Simple': {
      rule: 'Use: subject + base verb (+ s/es for he/she/it)',
      examples: ['I eat breakfast at 7 AM.', 'She works at a hospital.', 'They play football every day.'],
      tip: 'Add -s or -es after the verb when the subject is he, she, or it.',
    },
    'Past Simple': {
      rule: 'Use: subject + past form of verb (regular: +ed)',
      examples: ['I visited my grandmother yesterday.', 'She called me last night.', 'They watched a movie.'],
      tip: 'Irregular verbs have special forms: go → went, eat → ate, see → saw.',
    },
    'Future Simple': {
      rule: 'Use: subject + will + base verb OR be going to + base verb',
      examples: ['I will help you tomorrow.', 'She is going to buy a car.', 'We will visit London next year.'],
      tip: 'Use "will" for spontaneous decisions and "going to" for planned actions.',
    },
    'Present Perfect': {
      rule: 'Use: subject + have/has + past participle',
      examples: ['I have visited Paris twice.', 'She has finished her homework.', 'They have been friends since childhood.'],
      tip: 'Use present perfect for experiences, changes, or actions with present relevance. Never with specific past times.',
    },
    'Past Perfect': {
      rule: 'Use: subject + had + past participle',
      examples: ['They had left before I arrived.', 'She had studied French before moving to Paris.', 'I had never seen snow before that trip.'],
      tip: 'Use past perfect for the "earlier" of two past actions.',
    },
    'Continuous Tenses': {
      rule: 'Use: be + verb-ing (present/past/future continuous)',
      examples: ['I am studying right now.', 'They were playing when it rained.', 'We will be traveling at this time tomorrow.'],
      tip: 'Continuous tenses describe ongoing or in-progress actions.',
    },
    'Nouns': {
      rule: 'Nouns name people, places, things, or ideas. Types: Common, Proper, Abstract, Collective, Compound.',
      examples: ['Dog (common), London (proper), Freedom (abstract)', 'A flock of birds (collective)', 'Notebook (compound)'],
      tip: 'Proper nouns are always capitalized. Abstract nouns represent ideas you cannot touch.',
    },
    'Pronouns': {
      rule: 'Pronouns replace nouns. Types: Personal, Possessive, Reflexive, Relative, Demonstrative.',
      examples: ['She went to the store. (personal)', 'The book is mine. (possessive)', 'He hurt himself. (reflexive)'],
      tip: 'Use "who/whom" for people and "which/that" for things in relative clauses.',
    },
    'Verbs': {
      rule: 'Verbs express actions or states. Types: Transitive, Intransitive, Auxiliary, Phrasal.',
      examples: ['She wrote a letter. (transitive)', 'The baby slept. (intransitive)', 'I have been waiting. (auxiliary)'],
      tip: 'Transitive verbs need a direct object; intransitive verbs do not.',
    },
    'Adjectives': {
      rule: 'Adjectives describe or modify nouns. Order: Opinion, Size, Age, Shape, Color, Origin, Material, Purpose.',
      examples: ['A beautiful old Italian painting.', 'That was the tallest building.', 'Those shoes are comfortable.'],
      tip: 'Comparative: -er/more. Superlative: -est/most. Irregular: good → better → best.',
    },
    'Adverbs': {
      rule: 'Adverbs modify verbs, adjectives, or other adverbs. Types: Manner, Frequency, Degree, Time, Place.',
      examples: ['She sings beautifully. (manner)', 'He always arrives on time. (frequency)', 'It is extremely hot. (degree)'],
      tip: 'Most adverbs of manner end in -ly. Frequency adverbs go before the main verb.',
    },
    'Active & Passive Voice': {
      rule: 'Active: Subject does the action. Passive: Subject receives the action (be + past participle).',
      examples: ['Active: The cat chased the mouse.', 'Passive: The mouse was chased by the cat.', 'Passive: The report was completed yesterday.'],
      tip: 'Use passive voice when the action or result is more important than who does it.',
    },
    'Direct & Indirect Speech': {
      rule: 'Direct speech quotes exact words. Indirect speech reports words with tense backshift.',
      examples: ['Direct: He said, "I am happy."', 'Indirect: He said that he was happy.', 'Direct: "Where do you live?" → Indirect: She asked where I lived.'],
      tip: 'Backshift: am/is → was, will → would, have → had, can → could.',
    },
    'Modals': {
      rule: 'Modals express ability, permission, obligation, or possibility: can, could, may, might, must, should, will, would.',
      examples: ['You must wear a helmet. (obligation)', 'She can swim fast. (ability)', 'It might rain. (possibility)'],
      tip: 'Must = strong obligation. Should = advice. Might = weak possibility. Can = ability/permission.',
    },
    'Conditionals': {
      rule: 'Zero: If + present, present. First: If + present, will + verb. Second: If + past, would + verb. Third: If + past perfect, would have + past participle.',
      examples: ['If you heat ice, it melts. (zero)', 'If it rains, I will stay home. (first)', 'If I were rich, I would travel. (second)'],
      tip: 'Use "were" (not "was") in second conditional for formal English: "If I were you..."',
    },
    'Articles': {
      rule: '"A/an" = indefinite (first mention, general). "The" = definite (specific, known). No article = general plurals/uncountable.',
      examples: ['A cat sat on the wall. (first mention → specific)', 'The sun rises in the east. (unique)', 'I like music. (general, no article)'],
      tip: 'Use "an" before vowel sounds (not just vowel letters): "an hour", "a university".',
    },
    'Prepositions': {
      rule: 'Prepositions show relationships of time (at, on, in), place (at, on, in), and movement (to, into, onto).',
      examples: ['at 5 PM / on Monday / in January', 'at the station / on the table / in the room', 'Walk to school / Jump into the pool'],
      tip: 'AT = specific time/place. ON = days/surfaces. IN = months/years/enclosed spaces.',
    },
    'Conjunctions': {
      rule: 'Coordinating: and, but, or, so. Subordinating: because, although, if, when. Correlative: either...or, neither...nor.',
      examples: ['I was tired, but I kept working.', 'Although it rained, we went out.', 'Either you come or I go.'],
      tip: 'Use a comma before coordinating conjunctions joining independent clauses.',
    },
    'Punctuation': {
      rule: 'Period (.) = end statement. Comma (,) = separate items/clauses. Semicolon (;) = connect related clauses. Colon (:) = introduce lists.',
      examples: ['I bought apples, bananas, and oranges.', 'He was tired; however, he continued.', "The children's playground is open."],
      tip: 'Apostrophes show possession (John\'s) or contractions (don\'t). Use semicolons before conjunctive adverbs.',
    },
  };

  const info = explanation[topic.name] || {
    rule: `${topic.name}: ${topic.desc}. Practice with interactive exercises below.`,
    examples: ['Example sentence 1 here.', 'Example sentence 2 here.', 'Example sentence 3 here.'],
    tip: 'Practice regularly to master this grammar point!',
  };

  return (
    <>
      <div className="grammar-topic-card" style={{ '--gcolor': color }}>
        <button className="grammar-topic-header" onClick={() => setExpanded(!expanded)}>
          <div className="grammar-topic-info">
            <h4>{topic.name}</h4>
            <p>{topic.desc} · {topic.lessons} lessons{hasQuestions ? ` · ${questions.length} questions` : ''}</p>
          </div>
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>

        {expanded && (
          <motion.div
            className="grammar-topic-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <div className="grammar-rule">
              <strong>📐 Rule:</strong> {info.rule}
            </div>
            <div className="grammar-examples">
              <strong>💬 Examples:</strong>
              <ul>
                {info.examples.map((ex, i) => (
                  <li key={i}><CheckCircle size={12} color="#10b981" /> {ex}</li>
                ))}
              </ul>
            </div>
            <div className="grammar-tip">
              <Lightbulb size={14} color="#f59e0b" />
              <span><strong>Tip:</strong> {info.tip}</span>
            </div>
            <div className="grammar-actions">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setQuizMode('practice')}
                disabled={!hasQuestions}
              >
                {hasQuestions ? 'Practice Exercises' : 'Coming Soon'}
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setQuizMode('quiz')}
                disabled={!hasQuestions}
              >
                {hasQuestions ? 'Take Quiz' : 'Coming Soon'}
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {quizMode && (
          <QuizModal
            topicName={topic.name}
            mode={quizMode}
            onClose={() => setQuizMode(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default function GrammarPage() {
  return (
    <DashboardLayout>
      <div className="learn-page">
        <div className="page-header">
          <h1 className="page-title">📖 Grammar Course</h1>
          <p className="page-subtitle">Complete English grammar from basics to advanced, with exercises and quizzes</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {grammarTopics.map((group) => (
            <div key={group.category}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ width: 4, height: 24, borderRadius: 4, background: group.color }} />
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>{group.category}</h2>
                <span className="badge badge-primary">{group.topics.length} topics</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {group.topics.map((topic) => (
                  <GrammarLesson key={topic.name} topic={topic} color={group.color} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .grammar-topic-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-left: 3px solid var(--gcolor);
          border-radius: 14px;
          overflow: hidden;
          backdrop-filter: blur(20px);
          transition: border-color 0.2s;
        }
        .grammar-topic-card:hover { border-color: var(--gcolor); }
        .grammar-topic-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 1.125rem 1.25rem;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-primary);
          text-align: left;
        }
        .grammar-topic-header:hover { background: var(--bg-glass); }
        .grammar-topic-info h4 { font-weight: 600; margin-bottom: 0.2rem; }
        .grammar-topic-info p { font-size: 0.8125rem; color: var(--text-muted); }
        .grammar-topic-body {
          padding: 0 1.25rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow: hidden;
        }
        .grammar-rule {
          padding: 0.875rem;
          background: rgba(124,58,237,0.08);
          border-radius: 10px;
          font-size: 0.9rem;
          color: var(--text-secondary);
          border: 1px solid rgba(124,58,237,0.15);
          line-height: 1.6;
        }
        .grammar-examples ul {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          margin-top: 0.5rem;
        }
        .grammar-examples li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
          font-style: italic;
        }
        .grammar-tip {
          display: flex;
          align-items: flex-start;
          gap: 0.625rem;
          padding: 0.875rem;
          background: rgba(245,158,11,0.08);
          border-radius: 10px;
          font-size: 0.875rem;
          color: var(--text-secondary);
          border: 1px solid rgba(245,158,11,0.15);
        }
        .grammar-actions { display: flex; gap: 0.75rem; }

        /* ── Quiz Modal ── */
        .quiz-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
        }
        .quiz-modal {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          padding: 2rem;
          width: 100%;
          max-width: 640px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0,0,0,0.4);
        }
        .quiz-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }
        .quiz-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 0.875rem 1.125rem;
          border-radius: 10px;
          border: 1px solid var(--border-color);
          background: var(--bg-glass);
          color: var(--text-primary);
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          text-align: left;
          transition: all 0.2s;
        }
        .quiz-option:hover:not(:disabled) {
          border-color: var(--primary);
          background: rgba(124,58,237,0.08);
        }
        .quiz-option-selected {
          border-color: var(--primary) !important;
          background: rgba(124,58,237,0.15) !important;
          font-weight: 600;
        }
        .quiz-option-correct {
          border-color: #10b981 !important;
          background: rgba(16,185,129,0.12) !important;
          color: #10b981 !important;
          font-weight: 700;
        }
        .quiz-option-incorrect {
          border-color: #ef4444 !important;
          background: rgba(239,68,68,0.1) !important;
          color: #ef4444 !important;
          text-decoration: line-through;
        }
        .quiz-option-disabled {
          opacity: 0.55;
          cursor: default;
        }
        .quiz-feedback {
          margin-top: 1rem;
          padding: 1rem;
          border-radius: 10px;
          overflow: hidden;
        }
        .quiz-feedback-correct {
          background: rgba(16,185,129,0.08);
          border: 1px solid rgba(16,185,129,0.2);
        }
        .quiz-feedback-incorrect {
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.2);
        }
      `}</style>
    </DashboardLayout>
  );
}
