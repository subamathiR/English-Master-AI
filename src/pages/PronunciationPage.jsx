import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, CheckCircle, AlertCircle, Sparkles, RefreshCw, Star, Info } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const ipaSounds = [
  // Vowels
  { symbol: 'iː', example: 'see', type: 'Vowels' },
  { symbol: 'ɪ', example: 'sit', type: 'Vowels' },
  { symbol: 'ʊ', example: 'good', type: 'Vowels' },
  { symbol: 'uː', example: 'two', type: 'Vowels' },
  { symbol: 'e', example: 'bed', type: 'Vowels' },
  { symbol: 'ə', example: 'about', type: 'Vowels' },
  { symbol: 'ɜː', example: 'bird', type: 'Vowels' },
  { symbol: 'ɔː', example: 'door', type: 'Vowels' },
  { symbol: 'æ', example: 'cat', type: 'Vowels' },
  { symbol: 'ʌ', example: 'cup', type: 'Vowels' },
  { symbol: 'ɑː', example: 'father', type: 'Vowels' },
  { symbol: 'ɒ', example: 'hot', type: 'Vowels' },
  // Consonants
  { symbol: 'p', example: 'pen', type: 'Consonants' },
  { symbol: 'b', example: 'bad', type: 'Consonants' },
  { symbol: 't', example: 'tea', type: 'Consonants' },
  { symbol: 'd', example: 'did', type: 'Consonants' },
  { symbol: 'k', example: 'cat', type: 'Consonants' },
  { symbol: 'g', example: 'got', type: 'Consonants' },
  { symbol: 'f', example: 'fall', type: 'Consonants' },
  { symbol: 'v', example: 'van', type: 'Consonants' },
  { symbol: 'θ', example: 'thin', type: 'Consonants' },
  { symbol: 'ð', example: 'this', type: 'Consonants' },
  { symbol: 'ʃ', example: 'she', type: 'Consonants' },
  { symbol: 'ʒ', example: 'measure', type: 'Consonants' }
];

const challengingWords = [
  { word: 'Squirrel', ipa: '/ˈskwɪr.əl/', difficulty: 'Hard', tip: 'Pronounce the "skw-" clearly, followed by a short "i" sound and a soft "rul".' },
  { word: 'Colonel', ipa: '/ˈkɜː.nəl/', difficulty: 'Hard', tip: 'Sounds exactly like "kernel". The "o" and first "l" are pronounced like "er".' },
  { word: 'Comfortable', ipa: '/ˈkʌm.f.tə.bəl/', difficulty: 'Medium', tip: 'Don\'t say "com-fort-able". Say "cumf-ta-bul" (three/four syllables condensed).' },
  { word: 'Schedule', ipa: '/ˈʃed.juːl/ or /ˈsked.juːl/', difficulty: 'Medium', tip: 'British English starts with "shed-", American starts with "sked-". Both are correct!' },
  { word: 'Anemone', ipa: '/əˈnem.ə.ni/', difficulty: 'Hard', tip: 'Pronounce it as "uh-nem-uh-nee". Pay attention to the alternating "n" and "m" sounds.' },
  { word: 'Rural', ipa: '/ˈrʊə.rəl/', difficulty: 'Medium', tip: 'Focus on transitioning between the two "r" sounds. It sounds like "roo-ruhl".' },
  { word: 'Worcestershire', ipa: '/ˈwʊs.tə.ʃə/', difficulty: 'Hard', tip: 'Ignore the "ce" and "ester". Pronounce it as "Woos-ter-sheer".' },
  { word: 'Brewery', ipa: '/ˈbruː.ə.ri/', difficulty: 'Hard', tip: 'Pronounce the "bruo" first, then a quick "uh" and "ree". It has three distinct syllables.' },
  { word: 'Choir', ipa: '/ˈkwaɪ.ə/', difficulty: 'Medium', tip: 'Sounds exactly like "quire" or "kwire". Do not say "choy-er".' },
  { word: 'Phenomenon', ipa: '/fəˈnɒm.ɪ.nən/', difficulty: 'Medium', tip: 'Pronounce it as "fuh-nom-uh-non". Watch the rhythm of the syllables.' },
  { word: 'Mischievous', ipa: '/ˈmɪs.tʃɪ.vəs/', difficulty: 'Hard', tip: 'It has three syllables: "mis-chiv-us". Do not say "mis-chee-vee-us".' },
  { word: 'Paradigm', ipa: '/ˈpær.ə.daɪm/', difficulty: 'Medium', tip: 'The "g" is completely silent. Pronounce it as "para-dime".' }
];

export default function PronunciationPage() {
  const { completeActivity } = useAuth();
  const [activeTab, setActiveTab] = useState('words');
  const [selectedWord, setSelectedWord] = useState(challengingWords[0]);
  const [isRecording, setIsRecording] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [spokenText, setSpokenText] = useState('');
  const [phonemeFilter, setPhonemeFilter] = useState('All');

  const handlePlayTTS = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your browser. Please try Chrome, Edge, or Safari.');
      return;
    }

    setFeedback(null);
    setSpokenText('');
    setIsRecording(true);

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      setSpokenText(transcript);

      // Simple similarity calculation
      const cleanTarget = selectedWord.word.toLowerCase().replace(/[^a-z]/g, '');
      const cleanSpoken = transcript.toLowerCase().replace(/[^a-z]/g, '');

      let score = 0;
      if (cleanSpoken === cleanTarget) {
        score = Math.round(confidence * 100);
      } else if (cleanSpoken.includes(cleanTarget) || cleanTarget.includes(cleanSpoken)) {
        score = Math.round(confidence * 85);
      } else {
        // Basic Levenshtein distance-like scoring
        const commonLetters = [...new Set(cleanTarget)].filter(l => cleanSpoken.includes(l)).length;
        score = Math.round((commonLetters / cleanTarget.length) * 50);
      }

      // Add a bit of natural variance
      score = Math.min(100, Math.max(10, score));

      setFeedback({
        score,
        accuracy: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Practice',
        spoken: transcript
      });

      // Award XP and update speaking score in real-time
      const earnedXp = score >= 80 ? 25 : score >= 60 ? 15 : 5;
      completeActivity('speaking', { score, xp: earnedXp });
    };

    recognition.onerror = () => {
      setIsRecording(false);
      alert('Could not capture speech. Please check your mic permissions and try again.');
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const filteredPhonemes = ipaSounds.filter(p => phonemeFilter === 'All' || p.type === phonemeFilter);

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1 className="page-title">🗣️ Pronunciation Lab</h1>
          <p className="page-subtitle">Learn the International Phonetic Alphabet (IPA) and master tricky English words</p>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('words')}
            style={{
              padding: '0.5rem 1rem', background: 'none', border: 'none',
              color: activeTab === 'words' ? 'var(--primary-light)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'words' ? '2px solid var(--primary)' : 'none',
              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            Tricky Words
          </button>
          <button
            onClick={() => setActiveTab('ipa')}
            style={{
              padding: '0.5rem 1rem', background: 'none', border: 'none',
              color: activeTab === 'ipa' ? 'var(--primary-light)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'ipa' ? '2px solid var(--primary)' : 'none',
              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            IPA Phoneme Sounds
          </button>
        </div>

        {activeTab === 'words' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'stretch' }}>
            {/* Word list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {challengingWords.map(item => (
                <button
                  key={item.word}
                  onClick={() => { setSelectedWord(item); setFeedback(null); setSpokenText(''); }}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', textAlign: 'left',
                    background: selectedWord.word === item.word ? 'var(--bg-glass-hover)' : 'var(--bg-card)',
                    border: selectedWord.word === item.word ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{item.word}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{item.ipa}</p>
                  </div>
                  <span className={`badge ${item.difficulty === 'Hard' ? 'badge-gold' : 'badge-cyan'}`}>
                    {item.difficulty}
                  </span>
                </button>
              ))}
            </div>

            {/* Practice Pad */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Practice Word</span>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{selectedWord.word}</h2>
                <p style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>{selectedWord.ipa}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', margin: '1rem 0' }}>
                <button
                  className="btn btn-secondary btn-lg"
                  onClick={() => handlePlayTTS(selectedWord.word)}
                  style={{ borderRadius: '50%', width: 64, height: 64, padding: 0 }}
                  title="Listen"
                >
                  <Volume2 size={24} />
                </button>

                <button
                  onClick={startSpeechRecognition}
                  disabled={isRecording}
                  style={{
                    width: 72, height: 72, borderRadius: '50%', border: 'none',
                    background: isRecording ? 'var(--accent-red)' : 'var(--gradient-primary)',
                    color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', boxShadow: 'var(--shadow-glow)', transition: 'all 0.2s'
                  }}
                  title="Record Pronunciation"
                >
                  {isRecording ? <MicOff size={28} className="animate-pulse" /> : <Mic size={28} />}
                </button>
              </div>

              {/* Feedback */}
              <AnimatePresence>
                {isRecording && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}
                  >
                    Listening... Speak the word clearly.
                  </motion.p>
                )}

                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                      padding: '1.25rem', borderRadius: 'var(--radius-md)',
                      background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)',
                      textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                      {feedback.score >= 80 ? (
                        <CheckCircle size={20} color="var(--accent-green)" />
                      ) : (
                        <Info size={20} color="var(--accent-gold)" />
                      )}
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        You said: "{feedback.spoken}"
                      </span>
                    </div>

                    <div style={{ fontSize: '2rem', fontWeight: 900, color: feedback.score >= 80 ? 'var(--accent-green)' : 'var(--accent-gold)' }}>
                      {feedback.score}% Match
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedWord.tip}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Click a Phoneme to Hear standard IPA Sounds</h3>
              <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-tertiary)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                {['All', 'Vowels', 'Consonants'].map(t => (
                  <button
                    key={t}
                    onClick={() => setPhonemeFilter(t)}
                    style={{
                      padding: '0.35rem 0.75rem', border: 'none', borderRadius: '6px', cursor: 'pointer',
                      background: phonemeFilter === t ? 'var(--primary)' : 'transparent',
                      color: phonemeFilter === t ? 'white' : 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.2s'
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
              {filteredPhonemes.map(v => (
                <button
                  key={v.symbol}
                  onClick={() => handlePlayTTS(v.example)}
                  style={{
                    padding: '1.25rem', background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s', gap: '0.5rem'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-light)', fontFamily: 'monospace' }}>
                    /{v.symbol}/
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    like in: <strong>{v.example}</strong>
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.25rem' }}>
                    <span className="badge badge-cyan" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>{v.type}</span>
                    <Volume2 size={12} color="var(--text-muted)" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

