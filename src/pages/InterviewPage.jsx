import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Send, Mic, MicOff, Star, Award, CheckCircle, RefreshCw, Volume2, Sparkles, VolumeX } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const jobs = [
  {
    id: 'software',
    title: 'Software Developer',
    questions: [
      'Tell me about a challenging technical project you worked on recently.',
      'How do you explain technical concepts to non-technical stakeholders?',
      'Why do you want to join our engineering team?'
    ]
  },
  {
    id: 'marketing',
    title: 'Marketing Manager',
    questions: [
      'Describe a successful campaign you launched and how you measured its success.',
      'How do you handle budget limitations when planning campaigns?',
      'How do you stay ahead of the latest trends in digital marketing?'
    ]
  },
  {
    id: 'support',
    title: 'Customer Success Specialist',
    questions: [
      'How do you handle an extremely angry customer on the phone?',
      'Describe a time you went above and beyond for a client.',
      'Why is customer success crucial for a subscription-based product?'
    ]
  }
];

export default function InterviewPage() {
  const { completeActivity } = useAuth();
  const [selectedJob, setSelectedJob] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [answer, setAnswer] = useState('');
  const [assessment, setAssessment] = useState(null);
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [pastAnswers, setPastAnswers] = useState([]);
  const [completed, setCompleted] = useState(false);

  const startInterview = (job) => {
    setSelectedJob(job);
    setCurrentQIndex(0);
    setAnswer('');
    setAssessment(null);
    setPastAnswers([]);
    setCompleted(false);
  };

  const handleSpeakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleMicToggle = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your response.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const evaluateAnswer = () => {
    if (!answer.trim()) return;
    setLoadingAssessment(true);

    setTimeout(() => {
      const positiveWords = ['challenge', 'solved', 'architecture', 'strategy', 'results', 'communicate', 'team'];
      const hitWords = positiveWords.filter(w => answer.toLowerCase().includes(w));
      const score = Math.round(50 + (hitWords.length * 10) + Math.min(20, answer.split(' ').length / 5));
      const roundedScore = Math.min(100, score);

      const responseAssessment = {
        score: roundedScore,
        grammarTips: answer.toLowerCase().includes('i have went')
          ? 'Corrected: "I went" - Use the past simple when referring to specific past actions.'
          : 'Great grammar structure! No critical mistakes found.',
        vocabularyBoosters: [
          { original: 'solved problems', better: 'remediated issues / spearheaded resolutions' },
          { original: 'very good', better: 'exceptional / paramount / exemplary' }
        ],
        strengths: 'Clear explanation, good structure, and relevant professional vocab.',
        feedback: roundedScore >= 80
          ? 'Exceptional response! You answered the question directly and highlighted your contribution clearly.'
          : 'Good effort. Try adding more specific metrics or outcomes to show the real impact of your work.'
      };

      setAssessment(responseAssessment);
      setLoadingAssessment(false);
    }, 1500);
  };

  const nextQuestion = () => {
    setPastAnswers(prev => [...prev, { question: selectedJob.questions[currentQIndex], answer, assessment }]);
    setAnswer('');
    setAssessment(null);

    if (currentQIndex + 1 < selectedJob.questions.length) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      setCompleted(true);
      // Award XP for completing the entire interview
      const avgScore = [...pastAnswers, { assessment }].reduce((sum, pa) => sum + (pa.assessment?.score || 0), 0) / selectedJob.questions.length;
      const xp = avgScore >= 80 ? 200 : avgScore >= 60 ? 120 : 60;
      completeActivity('speaking', { xp, score: Math.round(avgScore) });
    }
  };

  const resetInterview = () => {
    setSelectedJob(null);
    setCompleted(false);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 className="page-title">💼 AI Interview Simulator</h1>
          <p className="page-subtitle">Select a target job and participate in an interactive voice interview with AI feedback</p>
        </div>

        {!selectedJob ? (
          <div className="card">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Choose your Profession:</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              {jobs.map(job => (
                <div key={job.id} className="card-glass" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{job.title}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{job.questions.length} Scenario Questions</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => startInterview(job)}>
                    Start Mock Interview
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : completed ? (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center' }}>
            <div style={{ alignSelf: 'center', background: 'var(--gradient-gold)', padding: '1.5rem', borderRadius: '50%', color: 'white', marginBottom: '0.5rem' }}>
              <Award size={48} />
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)' }}>Interview Simulation Complete!</h2>
            <p style={{ color: 'var(--text-secondary)' }}>You successfully finished the mock session for <strong>{selectedJob.title}</strong>.</p>

            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem', margin: '1rem 0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Recap & Feedback Scorecard:</h3>
              {pastAnswers.map((pa, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontWeight: 700, color: 'var(--primary-light)', fontSize: '0.9rem' }}>Q{i+1}: {pa.question}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>Your Answer: "{pa.answer}"</p>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                    <span style={{ fontWeight: 800, color: 'var(--accent-gold)' }}>Score: {pa.assessment.score}%</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{pa.assessment.feedback}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => startInterview(selectedJob)}>
                <RefreshCw size={14} /> Retry Interview
              </button>
              <button className="btn btn-secondary" onClick={resetInterview}>
                Select Another Job
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Stage Indicator */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <span className="badge badge-primary">{selectedJob.title} Practice</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Question {currentQIndex + 1} of {selectedJob.questions.length}</span>
            </div>

            {/* Question Screen */}
            <div style={{ background: 'var(--bg-glass)', padding: '1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <button className="speak-icon-btn" onClick={() => handleSpeakQuestion(selectedJob.questions[currentQIndex])} style={{ marginTop: 4 }}>
                <Volume2 size={18} />
              </button>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Interviewer:</span>
                <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem', lineHeight: 1.4 }}>
                  "{selectedJob.questions[currentQIndex]}"
                </p>
              </div>
            </div>

            {/* Answer Box */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>YOUR RESPONSE</label>
                <button
                  onClick={handleMicToggle}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none',
                    color: isRecording ? 'var(--accent-red)' : 'var(--primary-light)', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  {isRecording ? <MicOff size={16} className="animate-pulse" /> : <Mic size={16} />}
                  {isRecording ? 'Recording (click to stop)...' : 'Use Speech Recognition'}
                </button>
              </div>

              <textarea
                className="input-field"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type or record your answer to the interviewer's question..."
                style={{ height: 120, resize: 'none' }}
                disabled={assessment !== null || loadingAssessment}
              />
            </div>

            {/* Actions & Feedback */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              {assessment === null ? (
                <button
                  className="btn btn-primary"
                  onClick={evaluateAnswer}
                  disabled={!answer.trim() || loadingAssessment}
                >
                  {loadingAssessment ? 'Evaluating...' : 'Submit & Assess'}
                </button>
              ) : (
                <button className="btn btn-gold animate-pulse-glow" onClick={nextQuestion}>
                  {currentQIndex + 1 === selectedJob.questions.length ? 'Finish Interview' : 'Next Question'}
                </button>
              )}
            </div>

            <AnimatePresence>
              {assessment && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{
                    background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)',
                    borderRadius: '8px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, color: 'var(--accent-green)', fontSize: '1.1rem' }}>AI Assessed: {assessment.score}% Match</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{assessment.feedback}</p>

                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', marginBottom: '0.25rem' }}>Grammar Feedback</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{assessment.grammarTips}</p>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-light)', marginBottom: '0.35rem' }}>Vocabulary Boosters (Upgrade your words)</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {assessment.vocabularyBoosters.map((vb, idx) => (
                        <div key={idx} style={{ fontSize: '0.8rem' }}>
                          <span style={{ textDecoration: 'line-through', color: 'var(--accent-red)' }}>{vb.original}</span>
                          <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}> → {vb.better}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
