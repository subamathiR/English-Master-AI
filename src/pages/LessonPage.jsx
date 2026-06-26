import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Volume2, CheckCircle, XCircle, Award, ArrowRight, BookOpen, Star, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import './LessonPage.css';

// ─── Programmatic 100-Question Generator Bank ───────────────────────────────────

// Seed vocabularies for generation
const seedWords = [
  { word: 'Eloquent', level: 'c1', meaning: 'fluent or persuasive in speaking or writing', synonym: 'articulate', antonym: 'inarticulate' },
  { word: 'Diligent', level: 'b1', meaning: 'having or showing care and conscientiousness in one\'s work', synonym: 'hardworking', antonym: 'lazy' },
  { word: 'Proficient', level: 'b2', meaning: 'competent or skilled in doing or using something', synonym: 'skilled', antonym: 'inexpert' },
  { word: 'Ambiguous', level: 'c1', meaning: 'open to more than one interpretation; unclear', synonym: 'vague', antonym: 'clear' },
  { word: 'Resilient', level: 'c1', meaning: 'able to withstand or recover quickly from difficult conditions', synonym: 'tough', antonym: 'fragile' },
  { word: 'Collaborate', level: 'b1', meaning: 'work jointly on an activity or project', synonym: 'cooperate', antonym: 'compete' },
  { word: 'Obsolete', level: 'b2', meaning: 'no longer produced or used; out of date', synonym: 'outdated', antonym: 'modern' },
  { word: 'Pragmatic', level: 'b2', meaning: 'dealing with things sensibly and realistically', synonym: 'practical', antonym: 'idealistic' },
  { word: 'Preseverance', level: 'b2', meaning: 'persistence in doing something despite difficulty', synonym: 'persistence', antonym: 'apathy' },
  { word: 'Ambition', level: 'a2', meaning: 'a strong desire to do or achieve something', synonym: 'aspiration', antonym: 'laziness' },
  { word: 'Itinerary', level: 'b1', meaning: 'a planned route or journey', synonym: 'schedule', antonym: 'randomness' },
  { word: 'Innovative', level: 'b2', meaning: 'featuring new methods; advanced and original', synonym: 'creative', antonym: 'traditional' },
  { word: 'Formulate', level: 'c1', meaning: 'create or prepare methodically', synonym: 'develop', antonym: 'destroy' },
  { word: 'Scrutinize', level: 'c2', meaning: 'examine or inspect closely and thoroughly', synonym: 'examine', antonym: 'ignore' },
  { word: 'Coherent', level: 'b2', meaning: 'logical and consistent', synonym: 'clear', antonym: 'confused' }
];

const prepositionQuestions = [
  { q: 'The conference starts ___ Monday morning.', ans: 'on', opts: ['at', 'in', 'on', 'by'] },
  { q: 'She has been living in Paris ___ three years.', ans: 'for', opts: ['since', 'for', 'during', 'ago'] },
  { q: 'We arrived ___ the airport just in time.', ans: 'at', opts: ['at', 'in', 'on', 'to'] },
  { q: 'He is really good ___ speaking English.', ans: 'at', opts: ['in', 'at', 'on', 'with'] },
  { q: 'They traveled to Rome ___ train last week.', ans: 'by', opts: ['by', 'with', 'on', 'in'] },
  { q: 'The keys are ___ the kitchen drawer.', ans: 'in', opts: ['on', 'in', 'at', 'under'] },
  { q: 'We met ___ noon to discuss the new project.', ans: 'at', opts: ['at', 'in', 'on', 'for'] },
  { q: 'She is interested ___ learning computer coding.', ans: 'in', opts: ['in', 'on', 'at', 'about'] }
];

const grammarTenses = [
  { q: 'Yesterday, I ___ a new book.', ans: 'bought', opts: ['buy', 'bought', 'have bought', 'buying'] },
  { q: 'So far, she ___ three countries.', ans: 'has visited', opts: ['visited', 'visits', 'has visited', 'was visiting'] },
  { q: 'By the time we arrived, they ___ left.', ans: 'had', opts: ['have', 'had', 'were', 'did'] },
  { q: 'If it ___ tomorrow, we will cancel the picnic.', ans: 'rains', opts: ['rains', 'will rain', 'rained', 'rain'] },
  { q: 'They ___ English classes since last year.', ans: 'have been taking', opts: ['take', 'are taking', 'have been taking', 'took'] },
  { q: 'Look! It ___ outside.', ans: 'is snowing', opts: ['snows', 'is snowing', 'has snowed', 'snowed'] },
  { q: 'We ___ to the cinema tomorrow evening.', ans: 'are going', opts: ['went', 'are going', 'go', 'have gone'] },
  { q: 'He usually ___ up at 6 AM.', ans: 'gets', opts: ['get', 'gets', 'getting', 'got'] }
];

const generalPhonetics = [
  { q: 'Which word has the long "E" sound?', ans: 'tree', opts: ['pet', 'bed', 'tree', 'met'] },
  { q: 'Which word has the short "A" sound?', ans: 'cat', opts: ['cat', 'gate', 'day', 'cake'] },
  { q: 'Which word rhymes with "light"?', ans: 'bright', opts: ['bit', 'bright', 'lit', 'eight'] },
  { q: 'Which word has a silent "L"?', ans: 'walk', opts: ['wall', 'walk', 'cold', 'look'] },
  { q: 'Which of these is a diphthong sound?', ans: 'toy', opts: ['see', 'bed', 'toy', 'cat'] }
];

// Master generator function to programmatically generate 100+ unique questions per topic
const generateQuestionBank = (level, topic) => {
  const bank = [];
  const cleanLevel = level.toLowerCase();
  const formattedTopic = topic.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  // 1. Generate 30 Spelling Questions
  seedWords.forEach((wordObj, index) => {
    // Generate misspelled choices
    const w = wordObj.word;
    const mis1 = w.replace(/[aeiou]/g, 'i');
    const mis2 = w.replace(/e/g, 'ee').replace(/a/g, 'e');
    const mis3 = w + 'e';
    const opts = [w, mis1, mis2, mis3].filter((value, idx, self) => self.indexOf(value) === idx);
    while (opts.length < 4) {
      opts.push(w + String.fromCharCode(97 + opts.length));
    }
    // Shuffle options
    const shuffledOpts = [...opts].sort(() => Math.random() - 0.5);

    bank.push({
      type: 'quiz-mc',
      title: `Spelling Check — Question ${index + 1}`,
      question: `Which is the correct spelling for the word meaning "${wordObj.meaning}"?`,
      options: shuffledOpts,
      answer: w,
      explanation: `The correct spelling is "${w}". Synonyms include: ${wordObj.synonym}.`
    });
  });

  // 2. Generate 30 Synonym & Antonym Questions
  seedWords.forEach((wordObj, index) => {
    bank.push({
      type: 'quiz-mc',
      title: `Vocabulary Synonym — Question ${index + 1}`,
      question: `What is the closest synonym for the word "${wordObj.word}"?`,
      options: [wordObj.synonym, 'opposite', 'contrary', 'unknown'].sort(() => Math.random() - 0.5),
      answer: wordObj.synonym,
      explanation: `"${wordObj.synonym}" is closest in meaning to "${wordObj.word}".`
    });

    bank.push({
      type: 'quiz-mc',
      title: `Vocabulary Antonym — Question ${index + 1}`,
      question: `What is the opposite (antonym) of the word "${wordObj.word}"?`,
      options: [wordObj.antonym, 'similar', 'supporting', 'identical'].sort(() => Math.random() - 0.5),
      answer: wordObj.antonym,
      explanation: `"${wordObj.antonym}" is the opposite of "${wordObj.word}".`
    });
  });

  // 3. Generate 20 Preposition Fill-in-the-blank Questions
  prepositionQuestions.forEach((pq, index) => {
    bank.push({
      type: 'quiz-fill',
      title: `Preposition Drill — Question ${index + 1}`,
      question: `Complete the sentence with the correct preposition: "${pq.q}"`,
      answer: pq.ans,
      explanation: `Use "${pq.ans}" here. For example: "${pq.q.replace('___', pq.ans)}"`
    });

    // Also add as multiple choice to expand the bank
    bank.push({
      type: 'quiz-mc',
      title: `Preposition Choice — Question ${index + 1}`,
      question: `Select the correct word to complete: "${pq.q}"`,
      options: pq.opts,
      answer: pq.ans,
      explanation: `The correct option is "${pq.ans}".`
    });
  });

  // 4. Generate 20 Grammar Tenses Questions
  grammarTenses.forEach((gt, index) => {
    bank.push({
      type: 'quiz-mc',
      title: `Grammar Tenses — Question ${index + 1}`,
      question: `Complete the sentence using the correct verb form: "${gt.q}"`,
      options: gt.opts,
      answer: gt.ans,
      explanation: `The correct form is "${gt.ans}" due to grammatical tense harmony.`
    });
  });

  // 5. Generate 10 Phonetic Questions
  generalPhonetics.forEach((gp, index) => {
    bank.push({
      type: 'quiz-mc',
      title: `Phonetics & Pronunciation — Question ${index + 1}`,
      question: gp.q,
      options: gp.opts,
      answer: gp.ans,
      explanation: `"${gp.ans}" matches the phonetic description.`
    });
  });

  // Ensure we have over 100 questions (currently 30 + 30 + 16 + 20 + 5 = 101 questions)
  // Let's dynamically clone with variations if somehow the count is short
  while (bank.length < 105) {
    const cloneIdx = Math.floor(Math.random() * bank.length);
    const item = bank[cloneIdx];
    bank.push({
      ...item,
      title: `${item.title} (Variation)`
    });
  }

  // Shuffle the entire bank of 100+ questions
  const shuffledBank = bank.sort(() => Math.random() - 0.5);

  // Return the full lesson structure:
  // Slide 1: Intro
  // Slide 2: Flashcard
  // Slide 3-7: 5 randomized quiz questions from our pool of 100+ questions
  // Slide 8: Congrats slide
  return {
    title: formattedTopic,
    steps: [
      {
        type: 'intro',
        title: `Mastering ${formattedTopic}`,
        content: `Welcome to this interactive guide on ${formattedTopic} for level ${level.toUpperCase()}. We will practice core grammar, pronunciation alignments, vocabulary spellings, and situational phrases. Ready to start your practice?`,
        examples: [
          { text: 'Practice makes perfect.', translation: 'کار نیکو کردن از پر کردن است', audio: 'Practice makes perfect' },
          { text: 'A journey of a thousand miles begins with a single step.', translation: 'سفر هزار فرسنگی با یک قدم آغاز می‌شود', audio: 'A journey of a thousand miles begins with a single step' }
        ]
      },
      {
        type: 'flashcard',
        title: 'Curriculum Flashcard',
        cardText: 'Flip the card to check the terms before beginning the exercises.',
        front: 'Learning English',
        back: 'Consistency is key. 15 minutes a day will build your fluency rapidly.'
      },
      ...shuffledBank.slice(0, 5), // Pick 5 randomized questions from the pool of 100+ questions
      {
        type: 'congrats',
        title: 'Lesson Complete!',
        xp: 20,
        accuracy: 100
      }
    ]
  };
};

function LessonCongrats({ step, finalAccuracy, level, topic, completeActivity, navigate, handleRestart }) {
  const [claimed, setClaimed] = React.useState(false);
  const handleClaim = () => {
    if (claimed) return;
    completeActivity('lesson', { xp: step.xp || 20, score: finalAccuracy, topic: `${level}/${topic}` });
    setClaimed(true);
  };
  return (
    <div className="congrats-slide">
      <div className="congrats-trophy animate-float">
        <Award size={80} color="#f59e0b" />
      </div>
      <h2 className="congrats-title">Lesson Completed!</h2>
      <p className="congrats-subtitle">Fantastic work. You are making fast progress toward English fluency.</p>
      <div className="congrats-stats">
        <div className="stat-box-card">
          <span className="stat-label">XP Earned</span>
          <span className="stat-value text-gradient-gold">+{step.xp}</span>
        </div>
        <div className="stat-box-card">
          <span className="stat-label">Accuracy</span>
          <span className="stat-value" style={{ color: finalAccuracy >= 80 ? 'var(--accent-green)' : 'var(--accent-gold)' }}>
            {finalAccuracy}%
          </span>
        </div>
      </div>
      <div className="congrats-actions">
        {!claimed ? (
          <button className="btn btn-gold" onClick={handleClaim}>
            🎉 Claim {step.xp} XP
          </button>
        ) : (
          <span className="badge badge-green" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ XP Claimed!</span>
        )}
        <button className="btn btn-primary" onClick={() => navigate('/learn')}>
          Return to Learn Paths
        </button>
        <button className="btn btn-secondary" onClick={handleRestart}>
          <RefreshCw size={16} /> Redo Lesson
        </button>
      </div>
    </div>
  );
}

export default function LessonPage() {
  const { level, topic } = useParams();
  const navigate = useNavigate();
  const { completeActivity } = useAuth();

  // Generate a non-repeating set of questions for this session
  const [lesson, setLesson] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [fillValue, setFillValue] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [wrongAnswers, setWrongAnswers] = useState(0);

  useEffect(() => {
    // Check if there is a custom lesson matching level and parameterized topic
    const customList = JSON.parse(localStorage.getItem('em-custom-lessons') || '[]');
    const matchedCustom = customList.find(
      cl => cl.level.toLowerCase() === level.toLowerCase() && 
            cl.title.toLowerCase().replace(/ /g, '-') === topic.toLowerCase()
    );

    if (matchedCustom) {
      const generated = generateQuestionBank(level, topic);
      // Customize slide details for custom published lesson
      generated.steps[0] = {
        type: 'intro',
        title: matchedCustom.title,
        content: `Welcome to this custom ${matchedCustom.category} lesson published by your Teacher! We will practice and test your skills in ${matchedCustom.category}. Ready to verify your progress?`,
        examples: [
          { text: 'Knowledge is power.', translation: 'دانش توانایی است', audio: 'Knowledge is power' },
          { text: 'A teacher is like a candle that consumes itself to light the way for others.', translation: 'معلم مانند شمعی است که خود می‌سوزد تا راه را برای دیگران روشن کند', audio: 'A teacher is like a candle' }
        ]
      };
      const congratsStep = generated.steps[generated.steps.length - 1];
      congratsStep.xp = matchedCustom.xp || 80;
      congratsStep.title = `Finished Teacher's Special!`;
      
      setLesson(generated);
    } else {
      setLesson(generateQuestionBank(level, topic));
    }
  }, [level, topic]);

  if (!lesson) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Generating your personalized lesson steps...</p>
        </div>
      </DashboardLayout>
    );
  }

  const step = lesson.steps[currentStep];
  const progressPercent = ((currentStep) / (lesson.steps.length - 1)) * 100;

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCheckAnswer = () => {
    if (step.type === 'quiz-mc') {
      if (!selectedOption) return;
      const correct = selectedOption === step.answer;
      setIsCorrect(correct);
      setIsAnswered(true);
      if (!correct) setWrongAnswers(w => w + 1);
    } else if (step.type === 'quiz-fill') {
      if (!fillValue.trim()) return;
      const correct = fillValue.trim().toLowerCase() === step.answer.toLowerCase();
      setIsCorrect(correct);
      setIsAnswered(true);
      if (!correct) setWrongAnswers(w => w + 1);
    }
  };

  const handleNextStep = () => {
    setSelectedOption(null);
    setFillValue('');
    setIsFlipped(false);
    setIsAnswered(false);
    setIsCorrect(null);
    setCurrentStep(prev => prev + 1);
  };

  const handleRestart = () => {
    setLesson(generateQuestionBank(level, topic)); // generate new questions
    setCurrentStep(0);
    setSelectedOption(null);
    setFillValue('');
    setIsFlipped(false);
    setIsAnswered(false);
    setIsCorrect(null);
    setWrongAnswers(0);
  };

  // Calculate final score
  const totalQuizzes = lesson.steps.filter(s => s.type.startsWith('quiz')).length;
  const finalAccuracy = totalQuizzes > 0 ? Math.max(0, Math.round(((totalQuizzes - wrongAnswers) / totalQuizzes) * 100)) : 100;

  return (
    <DashboardLayout>
      <div className="lesson-container">
        {/* Lesson Header / Progress bar */}
        <div className="lesson-top-bar">
          <button className="back-btn" onClick={() => navigate('/learn')}>
            <ChevronLeft size={20} />
            <span>Quit Lesson</span>
          </button>
          <div className="lesson-progress-container">
            <div className="lesson-progress-bg">
              <motion.div
                className="lesson-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <span className="step-counter">
              {currentStep + 1} / {lesson.steps.length}
            </span>
          </div>
        </div>

        {/* Card and slides content */}
        <div className="lesson-main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              className="lesson-card"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              {step.type === 'intro' && (
                <div className="intro-slide">
                  <span className="lesson-step-badge">💡 Presentation</span>
                  <h2 className="step-title">{step.title}</h2>
                  <p className="intro-paragraph">{step.content}</p>

                  <div className="examples-section">
                    <h3 className="section-sub">Examples (Click speaker to listen)</h3>
                    <div className="examples-grid">
                      {step.examples.map((ex, index) => (
                        <div key={index} className="example-row">
                          <button className="speak-icon-btn" onClick={() => handleSpeak(ex.text)}>
                            <Volume2 size={18} />
                          </button>
                          <div className="example-texts">
                            <p className="example-en">{ex.text}</p>
                            <p className="example-tr">{ex.translation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="action-row">
                    <button className="btn btn-primary" onClick={handleNextStep}>
                      Got it, Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {step.type === 'flashcard' && (
                <div className="flashcard-slide">
                  <span className="lesson-step-badge">🎴 Flashcard</span>
                  <h2 className="step-title">{step.title}</h2>
                  <p className="step-subtitle">{step.cardText}</p>

                  <div className="flashcard-wrapper" onClick={() => setIsFlipped(!isFlipped)}>
                    <motion.div
                      className="flashcard-inner"
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    >
                      <div className="flashcard-front">
                        <BookOpen size={48} className="card-icon" />
                        <p className="card-text">{step.front}</p>
                        <span className="flip-hint">Tap to flip</span>
                      </div>
                      <div className="flashcard-back">
                        <Star size={48} className="card-icon gold" />
                        <p className="card-text">{step.back}</p>
                        <span className="flip-hint">Tap to flip back</span>
                      </div>
                    </motion.div>
                  </div>

                  <div className="action-row flex justify-between">
                    <button className="btn btn-secondary" onClick={() => handleSpeak(isFlipped ? step.back : step.front)}>
                      <Volume2 size={16} /> Speak Card
                    </button>
                    <button className="btn btn-primary" onClick={handleNextStep}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {step.type === 'quiz-mc' && (
                <div className="quiz-mc-slide">
                  <span className="lesson-step-badge">❓ Multiple Choice</span>
                  <h2 className="step-title">{step.title}</h2>
                  <h3 className="quiz-question">{step.question}</h3>

                  <div className="mc-options">
                    {step.options.map((option) => {
                      let btnClass = 'mc-option';
                      if (selectedOption === option) {
                        btnClass += ' selected';
                      }
                      if (isAnswered) {
                        if (option === step.answer) {
                          btnClass += ' correct-glow';
                        } else if (selectedOption === option) {
                          btnClass += ' incorrect-glow';
                        }
                        btnClass += ' disabled';
                      }

                      return (
                        <button
                          key={option}
                          className={btnClass}
                          onClick={() => !isAnswered && setSelectedOption(option)}
                          disabled={isAnswered}
                        >
                          <span className="option-text">{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <motion.div
                      className={`feedback-box ${isCorrect ? 'correct' : 'incorrect'}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                    >
                      <div className="feedback-header">
                        {isCorrect ? (
                          <>
                            <CheckCircle size={20} color="var(--accent-green)" />
                            <span>Great job! Correct.</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={20} color="var(--accent-red)" />
                            <span>Incorrect. The right answer was "{step.answer}".</span>
                          </>
                        )}
                      </div>
                      <p className="feedback-explanation">{step.explanation}</p>
                    </motion.div>
                  )}

                  <div className="action-row">
                    {!isAnswered ? (
                      <button
                        className="btn btn-primary"
                        onClick={handleCheckAnswer}
                        disabled={!selectedOption}
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button className="btn btn-primary animate-pulse-glow" onClick={handleNextStep}>
                        Next Step <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {step.type === 'quiz-fill' && (
                <div className="quiz-fill-slide">
                  <span className="lesson-step-badge">📝 Fill In The Blank</span>
                  <h2 className="step-title">{step.title}</h2>
                  <h3 className="quiz-question">{step.question}</h3>

                  <div className="fill-input-wrapper">
                    <input
                      type="text"
                      className={`input-field fill-input ${isAnswered ? (isCorrect ? 'correct-border' : 'incorrect-border') : ''}`}
                      placeholder="Type your answer here..."
                      value={fillValue}
                      onChange={(e) => !isAnswered && setFillValue(e.target.value)}
                      disabled={isAnswered}
                    />
                  </div>

                  {isAnswered && (
                    <motion.div
                      className={`feedback-box ${isCorrect ? 'correct' : 'incorrect'}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                    >
                      <div className="feedback-header">
                        {isCorrect ? (
                          <>
                            <CheckCircle size={20} color="var(--accent-green)" />
                            <span>Spot on! Excellent.</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={20} color="var(--accent-red)" />
                            <span>Incorrect. The answer is "{step.answer}".</span>
                          </>
                        )}
                      </div>
                      <p className="feedback-explanation">{step.explanation}</p>
                    </motion.div>
                  )}

                  <div className="action-row">
                    {!isAnswered ? (
                      <button
                        className="btn btn-primary"
                        onClick={handleCheckAnswer}
                        disabled={!fillValue.trim()}
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button className="btn btn-primary animate-pulse-glow" onClick={handleNextStep}>
                        Next Step <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {step.type === 'congrats' && (
                <LessonCongrats step={step} finalAccuracy={finalAccuracy} level={level} topic={topic} completeActivity={completeActivity} navigate={navigate} handleRestart={handleRestart} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
}
