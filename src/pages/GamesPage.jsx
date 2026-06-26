import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, HelpCircle, RefreshCw, Star, Play, Award, Zap, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const gameHub = [
  { id: 'scramble', name: 'Word Scramble', desc: 'Unscramble the letters to find the correct word. Earn +10 XP per word!', emoji: '🔠' },
  { id: 'match', name: 'Word Matcher', desc: 'Match vocabulary terms with their definitions. Test your speed!', emoji: '🧩' },
  { id: 'hangman', name: 'Hangman Master', desc: 'Guess the word letter by letter before running out of attempts.', emoji: '🤠' }
];

const scrambleWords = [
  { word: 'DEVELOPER', hint: 'A person who writes computer code.' },
  { word: 'LANGUAGE', hint: 'The system of communication used by a community.' },
  { word: 'VOCABULARY', hint: 'The body of words used in a particular language.' },
  { word: 'GRAMMAR', hint: 'The system and structure of a language.' },
  { word: 'FLUENCY', hint: 'The quality of being able to speak or write easily and accurately.' }
];

const matcherWords = [
  { term: 'Aesthetic', def: 'Concerned with beauty or the appreciation of beauty.' },
  { term: 'Fluency', def: 'Ability to express oneself easily and articulately.' },
  { term: 'Obsolete', def: 'No longer produced or used; out of date.' },
  { term: 'Pragmatic', def: 'Dealing with things sensibly and realistically.' }
];

const hangmanWords = [
  { word: 'SYNONYM', hint: 'A word having the same or nearly the same meaning as another.' },
  { word: 'PHONETICS', hint: 'The study and classification of speech sounds.' },
  { word: 'CONJUNCTION', hint: 'A word used to connect clauses or sentences (e.g., and, but, if).' },
  { word: 'LITERATURE', hint: 'Written works, especially those considered of superior or lasting artistic merit.' },
  { word: 'PUNCTUATION', hint: 'The marks, such as period, comma, and parentheses, used in writing.' }
];

export default function GamesPage() {
  const { completeActivity } = useAuth();
  const [activeGame, setActiveGame] = useState(null);

  // Scramble Game State
  const [scrambleIndex, setScrambleIndex] = useState(0);
  const [scrambleInput, setScrambleInput] = useState('');
  const [scrambleScore, setScrambleScore] = useState(0);
  const [scrambleFeedback, setScrambleFeedback] = useState(null);

  // Matcher Game State
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedDef, setSelectedDef] = useState(null);
  const [matches, setMatches] = useState({}); // { Term: Def }
  const [matcherScore, setMatcherScore] = useState(0);

  // Hangman Game State
  const [hangmanIndex, setHangmanIndex] = useState(0);
  const [guessedLetters, setGuessedLetters] = useState(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [hangmanFeedback, setHangmanFeedback] = useState(null); // 'win' | 'lose' | null
  const [hangmanScore, setHangmanScore] = useState(0);

  // Scramble helpers
  const getCurrentScramble = () => scrambleWords[scrambleIndex];
  
  const getScrambledWord = (word) => {
    const arr = word.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const scrambled = arr.join('');
    if (scrambled === word) return getScrambledWord(word);
    return scrambled;
  };

  const [currentScrambled, setCurrentScrambled] = useState(() => getScrambledWord(scrambleWords[0].word));

  const handleScrambleSubmit = () => {
    const current = getCurrentScramble();
    if (scrambleInput.trim().toUpperCase() === current.word) {
      setScrambleScore(s => s + 10);
      completeActivity('game', { xp: 10 });
      setScrambleFeedback({ correct: true, msg: 'Correct! +10 XP awarded.' });
    } else {
      setScrambleFeedback({ correct: false, msg: `Incorrect. The word was ${current.word}.` });
    }
  };

  const handleScrambleNext = () => {
    setScrambleFeedback(null);
    setScrambleInput('');
    const nextIdx = (scrambleIndex + 1) % scrambleWords.length;
    setScrambleIndex(nextIdx);
    setCurrentScrambled(getScrambledWord(scrambleWords[nextIdx].word));
  };

  // Matcher helper
  const handleTermClick = (term) => {
    if (matches[term]) return;
    setSelectedTerm(term);
    if (selectedDef) {
      const correctDef = matcherWords.find(w => w.term === term).def;
      if (selectedDef === correctDef) {
        setMatches(prev => ({ ...prev, [term]: selectedDef }));
        setMatcherScore(s => s + 15);
        completeActivity('game', { xp: 15 });
      }
      setSelectedTerm(null);
      setSelectedDef(null);
    }
  };

  const handleDefClick = (def) => {
    if (Object.values(matches).includes(def)) return;
    setSelectedDef(def);
    if (selectedTerm) {
      const correctDef = matcherWords.find(w => w.term === selectedTerm).def;
      if (def === correctDef) {
        setMatches(prev => ({ ...prev, [selectedTerm]: def }));
        setMatcherScore(s => s + 15);
        completeActivity('game', { xp: 15 });
      }
      setSelectedTerm(null);
      setSelectedDef(null);
    }
  };

  const handleResetMatcher = () => {
    setMatches({});
    setSelectedTerm(null);
    setSelectedDef(null);
    setMatcherScore(0);
  };

  // Hangman helpers
  const currentHangman = hangmanWords[hangmanIndex];
  
  const getDisplayWord = () => {
    return currentHangman.word.split('').map(letter => guessedLetters.has(letter) ? letter : '_').join(' ');
  };

  const handleGuess = (letter) => {
    if (guessedLetters.has(letter) || hangmanFeedback) return;
    
    const newGuessed = new Set(guessedLetters);
    newGuessed.add(letter);
    setGuessedLetters(newGuessed);

    if (!currentHangman.word.includes(letter)) {
      const wrongs = wrongGuesses + 1;
      setWrongGuesses(wrongs);
      if (wrongs >= 6) {
        setHangmanFeedback('lose');
      }
    } else {
      // Check win
      const won = currentHangman.word.split('').every(l => newGuessed.has(l));
      if (won) {
        setHangmanFeedback('win');
        setHangmanScore(s => s + 30);
        completeActivity('game', { xp: 30 });
      }
    }
  };

  const handleNextHangman = () => {
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setHangmanFeedback(null);
    setHangmanIndex((hangmanIndex + 1) % hangmanWords.length);
  };

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // ASCII drawing of hangman based on wrong guesses
  const renderHangmanGraphic = () => {
    const parts = [
      `
       +---+
       |   |
           |
           |
           |
           |
      =========`,
      `
       +---+
       |   |
       O   |
           |
           |
           |
      =========`,
      `
       +---+
       |   |
       O   |
       |   |
           |
           |
      =========`,
      `
       +---+
       |   |
      /O   |
       |   |
           |
           |
      =========`,
      `
       +---+
       |   |
      /O\\  |
       |   |
           |
           |
      =========`,
      `
       +---+
       |   |
      /O\\  |
       |   |
      /    |
           |
      =========`,
      `
       +---+
       |   |
      /O\\  |
       |   |
      / \\  |
           |
      =========`
    ];
    return parts[Math.min(wrongGuesses, 6)];
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
        <div>
          <h1 className="page-title">🎮 Gamified Arcade</h1>
          <p className="page-subtitle">Learn vocabulary, spellings, and definitions through fun, interactive games</p>
        </div>

        {!activeGame ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {gameHub.map(game => (
              <div key={game.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{game.emoji}</div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{game.name}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{game.desc}</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setActiveGame(game.id); handleResetMatcher(); }} style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>
                  <Play size={14} /> Start Playing
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <button className="btn btn-secondary" onClick={() => setActiveGame(null)} style={{ marginBottom: '1.5rem' }}>
              ← Return to Arcade
            </button>

            {activeGame === 'scramble' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 600, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary">Scramble Challenge</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-gold)' }}>XP Earned: {scrambleScore}</span>
                </div>

                <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Unscramble these letters:</p>
                  <h2 style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '0.1em', margin: '0.5rem 0' }}>
                    {currentScrambled}
                  </h2>
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    💡 <strong>Hint:</strong> {getCurrentScramble().hint}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <input
                    type="text"
                    className="input-field"
                    value={scrambleInput}
                    onChange={(e) => setScrambleInput(e.target.value)}
                    placeholder="Enter unscrambled word..."
                    disabled={scrambleFeedback !== null}
                    style={{ textTransform: 'uppercase', fontSize: '1.1rem' }}
                    onKeyDown={(e) => e.key === 'Enter' && scrambleFeedback === null && handleScrambleSubmit()}
                  />
                  {scrambleFeedback === null ? (
                    <button className="btn btn-primary" onClick={handleScrambleSubmit} disabled={!scrambleInput.trim()}>
                      Submit
                    </button>
                  ) : (
                    <button className="btn btn-gold animate-pulse-glow" onClick={handleScrambleNext}>
                      Next Word
                    </button>
                  )}
                </div>

                {scrambleFeedback && (
                  <div style={{
                    padding: '1rem', borderRadius: '8px',
                    background: scrambleFeedback.correct ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    border: scrambleFeedback.correct ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(239,68,68,0.2)',
                    textAlign: 'center', fontWeight: 700, color: scrambleFeedback.correct ? 'var(--accent-green)' : 'var(--accent-red)'
                  }}>
                    {scrambleFeedback.msg}
                  </div>
                )}
              </div>
            )}

            {activeGame === 'match' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 800, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-gold">Word Matcher</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-gold)' }}>Score: {matcherScore} XP</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  {/* Terms */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Terms</h4>
                    {matcherWords.map(w => {
                      const isMatched = !!matches[w.term];
                      const isSelected = selectedTerm === w.term;
                      return (
                        <button
                          key={w.term}
                          onClick={() => handleTermClick(w.term)}
                          disabled={isMatched}
                          style={{
                            padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                            textAlign: 'left', cursor: isMatched ? 'default' : 'pointer',
                            background: isMatched ? 'rgba(16,185,129,0.15)' : isSelected ? 'rgba(124,58,237,0.2)' : 'var(--bg-glass)',
                            color: isMatched ? 'var(--accent-green)' : 'var(--text-primary)',
                            borderColor: isMatched ? 'var(--accent-green)' : isSelected ? 'var(--primary)' : 'var(--border-color)',
                            fontWeight: 600, transition: 'all 0.2s'
                          }}
                        >
                          {w.term} {isMatched && '✓'}
                        </button>
                      );
                    })}
                  </div>

                  {/* Definitions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Definitions</h4>
                    {matcherWords.map(w => w.def).sort().map(def => {
                      const isMatched = Object.values(matches).includes(def);
                      const isSelected = selectedDef === def;
                      return (
                        <button
                          key={def}
                          onClick={() => handleDefClick(def)}
                          disabled={isMatched}
                          style={{
                            padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                            textAlign: 'left', cursor: isMatched ? 'default' : 'pointer',
                            background: isMatched ? 'rgba(16,185,129,0.15)' : isSelected ? 'rgba(124,58,237,0.2)' : 'var(--bg-glass)',
                            color: isMatched ? 'var(--accent-green)' : 'var(--text-primary)',
                            borderColor: isMatched ? 'var(--accent-green)' : isSelected ? 'var(--primary)' : 'var(--border-color)',
                            fontSize: '0.85rem', transition: 'all 0.2s', lineHeight: 1.4
                          }}
                        >
                          {def} {isMatched && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {Object.keys(matches).length === matcherWords.length && (
                  <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <h3 style={{ color: 'var(--accent-green)', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <CheckCircle size={20} /> Perfect Match! You completed the puzzle.
                    </h3>
                    <button className="btn btn-primary" onClick={handleResetMatcher} style={{ marginTop: '1rem' }}>
                      <RefreshCw size={14} /> Play Again
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeGame === 'hangman' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-cyan">Hangman Master</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-gold)' }}>Score: {hangmanScore} XP</span>
                </div>

                <div style={{ margin: '1rem 0' }}>
                  <pre style={{ fontSize: '1.1rem', lineHeight: 1.2, color: 'var(--text-primary)', fontFamily: 'monospace', whiteSpace: 'pre' }}>
                    {renderHangmanGraphic()}
                  </pre>
                  <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '0.15em', margin: '1.5rem 0', fontFamily: 'monospace', color: 'var(--text-primary)' }}>
                    {getDisplayWord()}
                  </h2>
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    💡 <strong>Hint:</strong> {currentHangman.hint}
                  </p>
                </div>

                {/* Virtual Keyboard */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: '0.5rem', marginTop: '1rem' }}>
                  {alphabet.map((letter) => {
                    const guessed = guessedLetters.has(letter);
                    return (
                      <button
                        key={letter}
                        disabled={guessed || !!hangmanFeedback}
                        onClick={() => handleGuess(letter)}
                        style={{
                          padding: '0.5rem',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: guessed ? 'rgba(255,255,255,0.05)' : 'var(--bg-glass)',
                          color: guessed ? 'var(--text-muted)' : 'var(--text-primary)',
                          fontWeight: 700,
                          cursor: guessed ? 'default' : 'pointer',
                          transition: 'all 0.1s'
                        }}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>

                {hangmanFeedback && (
                  <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    {hangmanFeedback === 'win' ? (
                      <h3 style={{ color: 'var(--accent-green)', fontWeight: 800 }}>
                        🎉 Correct! The word was "{currentHangman.word}". (+30 XP)
                      </h3>
                    ) : (
                      <h3 style={{ color: 'var(--accent-red)', fontWeight: 800 }}>
                        💀 Game Over! The word was "{currentHangman.word}".
                      </h3>
                    )}
                    <button className="btn btn-primary" onClick={handleNextHangman} style={{ marginTop: '1rem' }}>
                      Next Word
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
