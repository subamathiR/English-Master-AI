import React, { useState } from 'react';
import { Award, BookOpen, Clock, Play, CheckCircle, HelpCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const modules = [
  { id: 'listening', name: 'TOEFL Listening Practice', time: '36 mins', questions: 3, icon: '🎧' },
  { id: 'reading', name: 'TOEFL Reading Section', time: '54 mins', questions: 3, icon: '📖' },
  { id: 'writing', name: 'TOEFL Writing tasks', time: '50 mins', questions: 2, icon: '✍️' },
  { id: 'speaking', name: 'TOEFL Speaking Coach', time: '16 mins', questions: 3, icon: '🗣️' }
];

const mockQuestionsByModule = {
  listening: [
    {
      q: 'Why does the professor discuss the hunting habits of owls?',
      options: ['To compare them with other nocturnal birds of prey', 'To introduce the concept of auditory localization', 'To explain why their population is increasing', 'To argue that they are highly intelligent creatures'],
      answer: 'To introduce the concept of auditory localization',
      explanation: 'The professor states that owls have offset ears, which serves as a prime example of how certain animals calculate sound coordinates.'
    },
    {
      q: 'According to the lecture, what is the main function of the facial disc in owls?',
      options: ['To protect the face from rain and cold', 'To funnel sound waves directly into the ear canals', 'To help the owl blend into bark surroundings', 'To scare off territorial predators'],
      answer: 'To funnel sound waves directly into the ear canals',
      explanation: 'The lecture describes the facial disc acting as a parabolic reflector that routes acoustic signals.'
    },
    {
      q: 'What can be inferred about the professor\'s opinion on early auditory research?',
      options: ['He believes it was largely flawed and unscientific', 'He thinks it was remarkably accurate despite crude equipment', 'He is indifferent to historical studies', 'He feels it focused too much on eagle vision instead'],
      answer: 'He thinks it was remarkably accurate despite crude equipment',
      explanation: 'He says: "What they managed to discover back then using simple tools is nothing short of incredible."'
    }
  ],
  reading: [
    {
      q: 'According to the passage, the word "ubiquitous" in paragraph 2 is closest in meaning to:',
      options: ['Rare', 'Omnipresent', 'Dangerous', 'Insignificant'],
      answer: 'Omnipresent',
      explanation: '"Ubiquitous" means present, appearing, or found everywhere, which makes "omnipresent" the exact definition match.'
    },
    {
      q: 'Why does the author mention the "Industrial Revolution" in the third paragraph?',
      options: ['To prove that steam engines were inefficient', 'To argue against rapid modernization', 'To illustrate the historic rise of carbon emissions', 'To show how workers transitioned from farms to factories'],
      answer: 'To illustrate the historic rise of carbon emissions',
      explanation: 'The author uses the Industrial Revolution as a baseline historical event that triggered carbon emission spikes.'
    },
    {
      q: 'Which of the following sentences best expresses the essential information in the highlighted sentence: "Although solar energy represents a clean alternative, high initial infrastructure cost limits its widespread deployment"?',
      options: ['Solar energy is clean but too expensive to set up widely.', 'Solar energy is very clean and cheap to deploy.', 'Nobody uses solar energy because of the terrible pollution.', 'Widespread deployment is impossible due to solar panel size.'],
      answer: 'Solar energy is clean but too expensive to set up widely.',
      explanation: 'This sentence retains the core contrast: clean but has high initial costs limiting deployment.'
    }
  ],
  writing: [
    {
      q: 'In the TOEFL Integrated Writing task, you are required to:',
      options: ['Write an imaginative story based on a picture', 'Summarize a lecture and relate it to a reading passage', 'Express a purely personal opinion about a random topic', 'Send a letter of complaint to a business manager'],
      answer: 'Summarize a lecture and relate it to a reading passage',
      explanation: 'The Integrated Writing task evaluates your ability to synthesize written information and lectures on the same academic topic.'
    },
    {
      q: 'What is the recommended length for the TOEFL Academic Discussion writing task?',
      options: ['At least 50 words', 'At least 100 words', 'At least 150 words', 'At least 300 words'],
      answer: 'At least 100 words',
      explanation: 'The TOEFL Academic Discussion writing task requires you to contribute to an online discussion, writing at least 100 words in 10 minutes.'
    }
  ],
  speaking: [
    {
      q: 'In the TOEFL Independent Speaking Task, how much preparation time are you given before you must start speaking?',
      options: ['15 seconds', '30 seconds', '45 seconds', '60 seconds'],
      answer: '15 seconds',
      explanation: 'You get 15 seconds to prepare your response and 45 seconds to speak.'
    },
    {
      q: 'Which of the following is NOT a graded criterion in the TOEFL speaking rubrics?',
      options: ['Delivery (pronunciation, pace, intonation)', 'Language Use (grammar, vocabulary)', 'Topic Development (structure, support)', 'Your personal stance or political opinions'],
      answer: 'Your personal stance or political opinions',
      explanation: 'TOEFL assessors care about how well you express yourself, not your personal opinions or stances.'
    },
    {
      q: 'What should you do during the 15-second preparation time?',
      options: ['Write down full paragraphs to read aloud', 'Formulate a clear main thesis and jot down two supporting keywords', 'Sit quietly and do nothing', 'Practice reading the prompt out loud'],
      answer: 'Formulate a clear main thesis and jot down two supporting keywords',
      explanation: 'Jotting down a main opinion and 2 simple supporting words is the most efficient way to utilize the short 15-second prep period.'
    }
  ]
};

export default function TOEFLPage() {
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
      setQIndex(-1);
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
          <h1 className="page-title">🇺🇸 TOEFL Preparation Hub</h1>
          <p className="page-subtitle">Interactive TOEFL iBT preparation, mock tests, and grading aligned with the 0-120 score scale</p>
        </div>

        {!activeModule ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Overview Banner */}
            <div className="card-gradient" style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap', border: '1px solid rgba(6,182,212,0.3)' }}>
              <div style={{ flex: 1 }}>
                <span className="badge badge-cyan" style={{ marginBottom: '0.5rem' }}>TOEFL iBT PREDICTOR</span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  Your Estimated TOEFL Score: {user?.xp > 2000 ? '112' : user?.xp > 800 ? '95' : '72'} / 120
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                  Your grammar, reading, and listening stats align with a TOEFL score of {user?.xp > 2000 ? '112' : user?.xp > 800 ? '95' : '72'}. Practice mock tests to cross the threshold for top-tier global universities (105+)!
                </p>
              </div>
              <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '2.2rem', boxShadow: 'var(--shadow-glow-cyan)' }}>
                {user?.xp > 2000 ? '112' : user?.xp > 800 ? '95' : '72'}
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
              ← Return to TOEFL Hub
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
                  <span style={{ fontWeight: 700, color: 'var(--primary-light)', display: 'block', marginBottom: '0.25rem' }}>Estimated Score:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                    {testScore === activeQuestions.length ? '115 / 120 (Advanced)' : testScore > 0 ? '90 / 120 (Intermediate)' : '60 / 120 (Beginner)'}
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
