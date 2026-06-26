import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Volume2, Star, BookOpen, ArrowRight, Sparkles, RefreshCw, CheckCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const categories = ['All', 'Daily Life', 'Business', 'Technology', 'Travel', 'Education', 'Interview', 'Academic'];

const words = [
  { word: 'Eloquent', meaning: 'Fluent or persuasive in speaking or writing', synonym: 'Articulate', antonym: 'Inarticulate', level: 'C1', category: 'Business', example: 'She gave an eloquent speech at the conference.', pronunciation: '/ˈɛl.ə.kwənt/' },
  { word: 'Perseverance', meaning: 'Continued effort despite difficulty or delay', synonym: 'Persistence', antonym: 'Giving up', level: 'B2', category: 'Daily Life', example: 'His perseverance helped him pass the exam.', pronunciation: '/ˌpɜː.sɪˈvɪər.əns/' },
  { word: 'Collaborate', meaning: 'Work jointly with others', synonym: 'Cooperate', antonym: 'Compete', level: 'B1', category: 'Business', example: 'The teams collaborated on the new project.', pronunciation: '/kəˈlæb.ər.eɪt/' },
  { word: 'Innovative', meaning: 'Featuring new methods; introducing new ideas', synonym: 'Creative', antonym: 'Traditional', level: 'B2', category: 'Technology', example: 'Their innovative approach solved the problem.', pronunciation: '/ˈɪn.ə.veɪ.tɪv/' },
  { word: 'Ambiguous', meaning: 'Open to more than one interpretation', synonym: 'Unclear', antonym: 'Clear', level: 'C1', category: 'Education', example: 'The question was ambiguous, causing confusion.', pronunciation: '/æmˈbɪɡ.ju.əs/' },
  { word: 'Proficient', meaning: 'Competent or skilled in doing something', synonym: 'Skilled', antonym: 'Unskilled', level: 'B2', category: 'Interview', example: 'She is proficient in three languages.', pronunciation: '/prəˈfɪʃ.ənt/' },
  { word: 'Itinerary', meaning: 'A planned route or journey', synonym: 'Schedule', antonym: 'Spontaneity', level: 'B1', category: 'Travel', example: 'We planned our itinerary for the Paris trip.', pronunciation: '/aɪˈtɪn.ər.ər.i/' },
  { word: 'Diligent', meaning: 'Having or showing care in work', synonym: 'Hardworking', antonym: 'Lazy', level: 'B1', category: 'Education', example: 'Diligent students usually succeed in exams.', pronunciation: '/ˈdɪl.ɪ.dʒənt/' },
  { word: 'Pragmatic', meaning: 'Dealing with things in a practical, realistic way', synonym: 'Practical', antonym: 'Idealistic', level: 'C1', category: 'Business', example: 'She took a pragmatic approach to the negotiation.', pronunciation: '/præɡˈmæt.ɪk/' },
  { word: 'Ubiquitous', meaning: 'Present, appearing, or found everywhere', synonym: 'Omnipresent', antonym: 'Rare', level: 'C1', category: 'Academic', example: 'Smartphones have become ubiquitous in daily life.', pronunciation: '/juːˈbɪk.wɪ.təs/' },
  { word: 'Alleviate', meaning: 'To make suffering, a problem, etc. less severe', synonym: 'Relieve', antonym: 'Aggravate', level: 'C1', category: 'Academic', example: 'The new policy aims to alleviate poverty.', pronunciation: '/əˈliː.vi.eɪt/' },
  { word: 'Meticulous', meaning: 'Showing great attention to detail; very careful', synonym: 'Thorough', antonym: 'Careless', level: 'B2', category: 'Interview', example: 'He is meticulous in his research methodology.', pronunciation: '/məˈtɪk.jə.ləs/' },
  { word: 'Versatile', meaning: 'Able to adapt or be adapted to many different functions', synonym: 'Adaptable', antonym: 'Limited', level: 'B2', category: 'Technology', example: 'Python is a versatile programming language.', pronunciation: '/ˈvɜː.sə.taɪl/' },
  { word: 'Candid', meaning: 'Truthful and straightforward; frank', synonym: 'Honest', antonym: 'Deceitful', level: 'B2', category: 'Daily Life', example: 'I appreciate your candid feedback on my essay.', pronunciation: '/ˈkæn.dɪd/' },
  { word: 'Arduous', meaning: 'Involving or requiring strenuous effort; difficult', synonym: 'Strenuous', antonym: 'Easy', level: 'C1', category: 'Education', example: 'The mountain trek was an arduous but rewarding journey.', pronunciation: '/ˈɑːr.dʒu.əs/' },
  { word: 'Benchmark', meaning: 'A standard or point of reference', synonym: 'Standard', antonym: 'Anomaly', level: 'B2', category: 'Business', example: 'This product sets a new benchmark for quality.', pronunciation: '/ˈbentʃ.mɑːrk/' },
  { word: 'Conducive', meaning: 'Making a certain situation or outcome likely or possible', synonym: 'Favorable', antonym: 'Hindering', level: 'C1', category: 'Education', example: 'A quiet environment is conducive to studying.', pronunciation: '/kənˈdjuː.sɪv/' },
  { word: 'Procrastinate', meaning: 'Delay or postpone action; put off doing something', synonym: 'Delay', antonym: 'Expedite', level: 'B2', category: 'Daily Life', example: 'Stop procrastinating and start your assignment today.', pronunciation: '/prəˈkræs.tɪ.neɪt/' },
  { word: 'Emulate', meaning: 'Match or surpass, typically by imitation', synonym: 'Imitate', antonym: 'Ignore', level: 'C1', category: 'Interview', example: 'She tries to emulate the leadership style of her mentor.', pronunciation: '/ˈem.jə.leɪt/' },
  { word: 'Expedite', meaning: 'Make an action or process happen sooner or faster', synonym: 'Accelerate', antonym: 'Delay', level: 'B2', category: 'Business', example: 'We need to expedite the shipping of these orders.', pronunciation: '/ˈek.spə.daɪt/' },
];

export default function VocabularyPage() {
  const { completeActivity } = useAuth();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [selectedWord, setSelectedWord] = useState(null);
  const [savedWords, setSavedWords] = useState(() => {
    const s = localStorage.getItem('em-saved-words');
    return s ? JSON.parse(s) : [];
  });
  const [dailyIdx, setDailyIdx] = useState(() => {
    // Pick a consistent daily word based on the day of the year
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    return dayOfYear % words.length;
  });

  const dailyWord = words[dailyIdx];

  const filtered = words.filter(w =>
    (cat === 'All' || w.category === cat) &&
    (w.word.toLowerCase().includes(search.toLowerCase()) || w.meaning.toLowerCase().includes(search.toLowerCase()))
  );

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      window.speechSynthesis.speak(u);
    }
  };

  const handleSaveWord = (word) => {
    if (savedWords.includes(word)) return;
    const newSaved = [...savedWords, word];
    setSavedWords(newSaved);
    localStorage.setItem('em-saved-words', JSON.stringify(newSaved));
    completeActivity('game', { xp: 5 });
  };

  const handleNewDaily = () => {
    setDailyIdx((dailyIdx + 1) % words.length);
  };

  return (
    <DashboardLayout>
      <div className="learn-page" style={{ paddingBottom: '3rem' }}>
        <div className="page-header">
          <h1 className="page-title">⭐ Vocabulary Builder</h1>
          <p className="page-subtitle">{words.length} words with meanings, synonyms, antonyms, and examples · {savedWords.length} saved</p>
        </div>

        {/* Daily Word */}
        <motion.div
          className="daily-word-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="daily-word-badge">
            <Sparkles size={12} /> Word of the Day
          </div>
          <h2 className="daily-word-text">{dailyWord.word}</h2>
          <p className="daily-word-pron">{dailyWord.pronunciation}</p>
          <p className="daily-word-meaning">{dailyWord.meaning}</p>
          <p className="daily-word-example">"{dailyWord.example}"</p>
          <div className="daily-word-footer">
            <span className="badge badge-primary">Level {dailyWord.level}</span>
            <button className="btn btn-secondary btn-sm" onClick={() => speak(dailyWord.word)}>
              <Volume2 size={14} /> Listen
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleNewDaily}>
              <RefreshCw size={14} /> New Word
            </button>
            <button
              className={`btn ${savedWords.includes(dailyWord.word) ? 'btn-gold' : 'btn-primary'} btn-sm`}
              onClick={() => handleSaveWord(dailyWord.word)}
              disabled={savedWords.includes(dailyWord.word)}
            >
              {savedWords.includes(dailyWord.word) ? <><CheckCircle size={14} /> Saved</> : <><Star size={14} /> Save Word</>}
            </button>
          </div>
        </motion.div>

        {/* Search & Filter */}
        <div className="vocab-controls">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: '2.75rem' }}
              placeholder="Search words..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="cat-filters">
            {categories.map(c => (
              <button
                key={c}
                className={`cat-btn ${cat === c ? 'cat-btn-active' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Words Grid */}
        <div className="words-grid">
          {filtered.map((word) => {
            const isSaved = savedWords.includes(word.word);
            return (
              <motion.div
                key={word.word}
                className="word-card"
                whileHover={{ y: -4 }}
                onClick={() => setSelectedWord(selectedWord?.word === word.word ? null : word)}
              >
                <div className="word-card-header">
                  <h3 className="word-text">{word.word}</h3>
                  <div className="word-actions">
                    <button onClick={(e) => { e.stopPropagation(); speak(word.word); }} className="word-speak-btn">
                      <Volume2 size={14} />
                    </button>
                    <span className={`badge level-${word.level.toLowerCase()}`}>{word.level}</span>
                  </div>
                </div>
                <p className="word-pron">{word.pronunciation}</p>
                <p className="word-meaning">{word.meaning}</p>

                {selectedWord?.word === word.word && (
                  <motion.div
                    className="word-expanded"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <div className="word-syn-ant">
                      <div className="syn-item">
                        <span>Synonym:</span>
                        <strong>{word.synonym}</strong>
                      </div>
                      <div className="syn-item">
                        <span>Antonym:</span>
                        <strong>{word.antonym}</strong>
                      </div>
                    </div>
                    <p className="word-example">📝 "{word.example}"</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                      <button
                        className={`btn ${isSaved ? 'btn-gold' : 'btn-primary'} btn-sm`}
                        onClick={(e) => { e.stopPropagation(); handleSaveWord(word.word); }}
                        disabled={isSaved}
                      >
                        {isSaved ? '✓ Saved' : 'Save to Flashcards'}
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); speak(`${word.word}. ${word.meaning}. Example: ${word.example}`); }}>
                        <Volume2 size={12} /> Full Audio
                      </button>
                    </div>
                  </motion.div>
                )}

                <div className="word-footer">
                  <span className="word-category">{word.category}</span>
                  {isSaved && <CheckCircle size={14} color="var(--accent-green)" />}
                  <ArrowRight size={14} color="var(--text-muted)" />
                </div>
              </motion.div>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No words match your search or filter.</p>
        )}
      </div>

      <style>{`
        .daily-word-card {
          background: linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.08));
          border: 1px solid rgba(124,58,237,0.3);
          border-radius: 20px;
          padding: 2rem;
          backdrop-filter: blur(20px);
        }
        .daily-word-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.3rem 0.875rem;
          background: rgba(124,58,237,0.2);
          border: 1px solid rgba(124,58,237,0.3);
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--primary-light);
          margin-bottom: 1rem;
        }
        .daily-word-text {
          font-family: var(--font-display);
          font-size: 2.5rem;
          font-weight: 900;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.25rem;
        }
        .daily-word-pron { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.75rem; font-style: italic; }
        .daily-word-meaning { font-size: 1.0625rem; color: var(--text-secondary); margin-bottom: 0.75rem; }
        .daily-word-example { font-size: 0.9375rem; color: var(--text-muted); font-style: italic; margin-bottom: 1.25rem; }
        .daily-word-footer { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem; }
        .vocab-controls { display: flex; flex-direction: column; gap: 0.75rem; }
        .cat-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .cat-btn {
          padding: 0.375rem 1rem;
          border-radius: 100px;
          background: var(--bg-glass);
          border: 1px solid var(--border-color);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .cat-btn-active, .cat-btn:hover {
          background: rgba(124,58,237,0.15);
          border-color: var(--primary);
          color: var(--primary-light);
        }
        .words-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }
        .word-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 1.25rem;
          cursor: pointer;
          transition: all 0.2s ease;
          backdrop-filter: blur(20px);
        }
        .word-card:hover { border-color: rgba(124,58,237,0.4); }
        .word-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.25rem; }
        .word-text { font-family: var(--font-display); font-size: 1.125rem; font-weight: 700; color: var(--text-primary); }
        .word-actions { display: flex; align-items: center; gap: 0.5rem; }
        .word-speak-btn { width: 28px; height: 28px; border-radius: 50%; background: rgba(6,182,212,0.15); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #06b6d4; transition: background 0.2s; }
        .word-speak-btn:hover { background: rgba(6,182,212,0.3); }
        .word-pron { font-size: 0.75rem; color: var(--text-muted); font-style: italic; margin-bottom: 0.625rem; }
        .word-meaning { font-size: 0.875rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 0.875rem; }
        .word-expanded { border-top: 1px solid var(--border-color); padding-top: 0.875rem; display: flex; flex-direction: column; gap: 0.625rem; overflow: hidden; }
        .word-syn-ant { display: flex; gap: 1rem; }
        .syn-item { display: flex; gap: 0.375rem; font-size: 0.8125rem; color: var(--text-secondary); }
        .syn-item span { color: var(--text-muted); }
        .word-example { font-size: 0.8125rem; color: var(--text-muted); font-style: italic; }
        .word-footer { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
        .word-category { font-size: 0.75rem; color: var(--text-muted); background: var(--bg-tertiary); padding: 0.2rem 0.625rem; border-radius: 100px; }
      `}</style>
    </DashboardLayout>
  );
}
