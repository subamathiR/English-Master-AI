import React, { useState } from 'react';
import { Award, BookOpen, Clock, Play, CheckCircle, HelpCircle, AlertCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const modules = [
  { id: 'listening', name: 'IELTS Listening Practice', time: '30 mins', questions: 3, icon: '🎧', status: 'Ready' },
  { id: 'reading', name: 'IELTS Reading Section', time: '60 mins', questions: 3, icon: '📖', status: 'Ready' },
  { id: 'writing', name: 'IELTS Writing Tasks', time: '60 mins', questions: 2, icon: '✍️', status: 'Ready' },
  { id: 'speaking', name: 'IELTS Speaking Partner', time: '14 mins', questions: 3, icon: '🗣️', status: 'Mock AI Active' }
];

const mockQuestionsByModule = {
  listening: [
    {
      q: 'You will hear a telephone conversation about a booking. What is the customer\'s main requirement?',
      options: ['A double room with a sea view', 'An extra bed for a child', 'A quiet room near the elevator', 'A room with wheelchair access'],
      answer: 'A double room with a sea view',
      explanation: 'In the audio transcript, the client says: "I absolutely need a double room facing the ocean."'
    },
    {
      q: 'What is the date of the booking?',
      options: ['12th of September', '20th of September', '22nd of September', '24th of September'],
      answer: '22nd of September',
      explanation: 'The clerk confirms: "So that will be for three nights starting from the twenty-second of September."'
    },
    {
      q: 'How will the customer pay the deposit?',
      options: ['Credit card', 'Cash on arrival', 'Bank transfer', 'PayPal'],
      answer: 'Credit card',
      explanation: 'The caller states: "I\'ll give you my credit card details now to secure the room."'
    }
  ],
  reading: [
    {
      q: 'According to the reading passage, what is the main reason for the decline in wild bee populations?',
      options: ['Pesticide usage and habitat fragmentation', 'A sudden decrease in global temperatures', 'Increased competition from domestic hives', 'The expansion of natural forest reserves'],
      answer: 'Pesticide usage and habitat fragmentation',
      explanation: 'Paragraph 3 states that agricultural pesticide runoff coupled with forest clearing for urban development are the primary drivers of wild bee declines.'
    },
    {
      q: 'Which of the following is a synonym of "conundrum" as used in the context of paragraph 5?',
      options: ['Solution', 'Enigma / Riddle', 'Simplicity', 'Agreement'],
      answer: 'Enigma / Riddle',
      explanation: 'A conundrum is a confusing and difficult problem or question, making "enigma" or "riddle" the correct synonym.'
    },
    {
      q: 'What is the author\'s attitude towards modern conservation projects?',
      options: ['Strongly pessimistic', 'Cautiously optimistic', 'Completely indifferent', 'Skeptical and critical'],
      answer: 'Cautiously optimistic',
      explanation: 'The author concludes that while challenges are massive, early success in urban reforestation suggests a sustainable future is still achievable.'
    }
  ],
  writing: [
    {
      q: 'In IELTS Writing Task 2, which of the following is the most appropriate way to introduce your opinion in a formal essay?',
      options: ['In my honest opinion, I think that...', 'This essay will argue that...', 'I believe that it is a bad thing because...', 'To be frank, it is clear that...'],
      answer: 'This essay will argue that...',
      explanation: 'Academic writing requires objective, structured phrasing. "This essay will argue that..." is far more appropriate than personal, informal phrases.'
    },
    {
      q: 'Which paragraph structure is recommended for a balanced "discuss both views" essay?',
      options: ['Introduction, 1 body paragraph supporting both sides, Conclusion', 'Introduction, Body paragraph for View A, Body paragraph for View B, Opinion/Conclusion', 'Introduction, 4 paragraphs of arbitrary ideas, Conclusion', 'No paragraphs needed, write a continuous essay'],
      answer: 'Introduction, Body paragraph for View A, Body paragraph for View B, Opinion/Conclusion',
      explanation: 'Structuring the essay into clear, dedicated body paragraphs for each perspective followed by a personal opinion and conclusion is standard for achieving high scores in Cohesion and Coherence.'
    }
  ],
  speaking: [
    {
      q: 'In the IELTS Speaking test, what should you do if you do not understand the examiner\'s question?',
      options: ['Stay silent until they ask a different question', 'Make up an answer about a completely different topic', 'Politely ask for clarification (e.g. "Could you please rephrase that?")', 'Guess what they said and hope for the best'],
      answer: 'Politely ask for clarification (e.g. "Could you please rephrase that?")',
      explanation: 'It is fully acceptable to ask the examiner to clarify or rephrase a word/question. This shows natural conversational and communication skills.'
    },
    {
      q: 'How long should a candidate speak in Speaking Part 2 (The Long Turn)?',
      options: ['30 seconds maximum', 'Exactly 5 minutes', '1 to 2 minutes', 'As long as they want until interrupted after 10 minutes'],
      answer: '1 to 2 minutes',
      explanation: 'In Part 2, you are given 1 minute to prepare and are expected to speak for 1 to 2 minutes on a given topic card.'
    },
    {
      q: 'Which of the following best demonstrates lexical resource in the speaking exam?',
      options: ['Repeating the same simple words throughout', 'Using a range of vocabulary and idiomatic expressions naturally', 'Speaking with a completely robotic accent', 'Using extremely complex words incorrectly'],
      answer: 'Using a range of vocabulary and idiomatic expressions naturally',
      explanation: 'Using a variety of words, synonyms, and natural collocations correctly scores high in Lexical Resource.'
    }
  ]
};

export default function IELTSPage() {
  const { user, completeActivity } = useAuth();
  const [activeModule, setActiveModule] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [testScore, setTestScore] = useState(0);
  const [xpClaimed, setXpClaimed] = useState(false);

  const activeQuestions = activeModule ? (mockQuestionsByModule[activeModule.id] || []) : [];

  const handleStart = (module) => {
    setActiveModule(module);
    setQIndex(0);
    setSelectedAns(null);
    setTestScore(0);
    setXpClaimed(false);
  };

  const handleAnswerSubmit = () => {
    if (selectedAns === activeQuestions[qIndex].answer) {
      setTestScore(s => s + 1);
    }
    if (qIndex + 1 < activeQuestions.length) {
      setQIndex(qIndex + 1);
      setSelectedAns(null);
    } else {
      setQIndex(-1); // Complete
    }
  };

  const handleClaimXP = () => {
    if (xpClaimed || !activeModule) return;
    const finalScore = testScore;
    const pct = Math.round((finalScore / activeQuestions.length) * 100);
    const xp = pct >= 80 ? 150 : pct >= 60 ? 100 : 50;
    completeActivity(activeModule.id, { xp, score: pct });
    setXpClaimed(true);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
        <div>
          <h1 className="page-title">🇬🇧 IELTS Preparation Hub</h1>
          <p className="page-subtitle">Simulate real IELTS test conditions, take full practice tests, and receive band score predictions</p>
        </div>

        {!activeModule ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Overview Banner */}
            <div className="card-gradient" style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>IELTS BAND PREDICTOR</span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  Your Current Estimated Band: {user?.xp > 2000 ? '7.5' : user?.xp > 800 ? '6.5' : '5.5'}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                  Based on your progress across Grammar, Listening, Speaking, and Reading, your predicted proficiency band is calculated in real-time. Complete mock sections below to level up!
                </p>
              </div>
              <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'var(--gradient-gold)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '2.5rem', boxShadow: 'var(--shadow-glow)' }}>
                {user?.xp > 2000 ? '7.5' : user?.xp > 800 ? '6.5' : '5.5'}
              </div>
            </div>

            {/* Modules Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              {modules.map(mod => (
                <div key={mod.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{mod.icon}</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{mod.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>⏱ {mod.time} · {mockQuestionsByModule[mod.id]?.length || 0} questions</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => handleStart(mod)} style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
                    <Play size={12} /> Start Mock Section
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <button className="btn btn-secondary" onClick={() => setActiveModule(null)} style={{ marginBottom: '1.5rem' }}>
              ← Return to IELTS Hub
            </button>

            {qIndex !== -1 ? (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 650, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary">{activeModule.name}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Question {qIndex + 1} of {activeQuestions.length}</span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {activeQuestions[qIndex].q}
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {activeQuestions[qIndex].options.map(opt => (
                    <button
                      key={opt}
                      onClick={() => setSelectedAns(opt)}
                      style={{
                        padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                        textAlign: 'left', cursor: 'pointer',
                        background: selectedAns === opt ? 'rgba(124,58,237,0.15)' : 'var(--bg-glass)',
                        color: 'var(--text-primary)',
                        borderColor: selectedAns === opt ? 'var(--primary)' : 'var(--border-color)',
                        fontWeight: 600, transition: 'all 0.2s'
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <button className="btn btn-primary" onClick={handleAnswerSubmit} disabled={!selectedAns}>
                  Submit Answer
                </button>
              </div>
            ) : (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
                <div style={{ alignSelf: 'center', background: 'var(--gradient-green)', padding: '1rem', borderRadius: '50%', color: 'white' }}>
                  <CheckCircle size={36} />
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Section Complete!</h3>
                <p style={{ color: 'var(--text-secondary)' }}>You scored <strong>{testScore} / {activeQuestions.length}</strong> on this mock evaluation.</p>

                <div style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.85rem', textAlign: 'left' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary-light)', display: 'block', marginBottom: '0.25rem' }}>Estimated Band Score:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                    {testScore === activeQuestions.length ? 'Band 8.5' : testScore > 0 ? 'Band 6.5' : 'Band 4.5'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  {!xpClaimed ? (
                    <button className="btn btn-gold" onClick={handleClaimXP}>
                      🎉 Claim {Math.round((testScore / activeQuestions.length) * 100) >= 80 ? 150 : 80} XP
                    </button>
                  ) : (
                    <span className="badge badge-green" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ XP Claimed!</span>
                  )}
                  <button className="btn btn-secondary" onClick={() => handleStart(activeModule)}>
                    Retry
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveModule(null)}>
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
