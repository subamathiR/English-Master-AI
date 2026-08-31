import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Send, User, Sparkles, RotateCcw, Copy, ThumbsUp, ThumbsDown, Lightbulb } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

const suggestions = [
  'Correct my sentence: "I have went to school yesterday"',
  'Explain the difference between "affect" and "effect"',
  'Give me 5 ways to say "I understand"',
  'How do I use "however" in a sentence?',
  'Create a speaking exercise for me',
  'What is the difference between past simple and present perfect?',
];

const initialMessages = [
  {
    id: 1,
    role: 'ai',
    content: `Hello! 👋 I'm your **EnglishMaster AI Tutor**. I'm here to help you improve your English at every level!\n\nHere's what I can do for you:\n- ✅ Correct your grammar and sentences\n- 📚 Explain vocabulary and idioms\n- 🎯 Create personalized exercises\n- 🗣️ Practice conversation with you\n- 📝 Give your writing a score\n\nWhat would you like to work on today?`,
  }
];

function MessageBubble({ msg }) {
  const isAI = msg.role === 'ai';
  return (
    <motion.div
      className={`chat-bubble ${isAI ? 'bubble-ai' : 'bubble-user'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {isAI && (
        <div className="chat-avatar-ai">
          <Brain size={16} />
        </div>
      )}
      <div className={`bubble-content ${isAI ? 'bubble-content-ai' : 'bubble-content-user'}`}>
        <div
          className="bubble-text"
          dangerouslySetInnerHTML={{
            __html: msg.content
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/\n/g, '<br/>')
          }}
        />
        {isAI && (
          <div className="bubble-actions">
            <button className="bubble-action-btn" title="Helpful"><ThumbsUp size={12} /></button>
            <button className="bubble-action-btn" title="Not helpful"><ThumbsDown size={12} /></button>
            <button className="bubble-action-btn" title="Copy" onClick={() => navigator.clipboard.writeText(msg.content)}>
              <Copy size={12} />
            </button>
          </div>
        )}
      </div>
      {!isAI && (
        <div className="chat-avatar-user">
          <User size={16} />
        </div>
      )}
    </motion.div>
  );
}

export default function AITutorPage() {
  const { completeActivity } = useAuth();
  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chat history on page mount
  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem('em-token');
      if (!token) return;
      try {
        const response = await fetch(`${API_BASE_URL}/api/ai/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.chats && data.chats.length > 0) {
            // Load the most recent chat session
            const latestChat = data.chats[0];
            setChatId(latestChat._id);
            const formattedMsgs = latestChat.messages.map((m, idx) => ({
              id: m._id || idx,
              role: m.role,
              content: m.content
            }));
            setMessages(formattedMsgs.length > 0 ? formattedMsgs : initialMessages);
          }
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    fetchHistory();
  }, []);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const token = localStorage.getItem('em-token');
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: text, chatId })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      if (data.chatId) {
        setChatId(data.chatId);
      }

      const aiMsg = { id: Date.now() + 1, role: 'ai', content: data.response };
      setMessages(prev => [...prev, aiMsg]);
      completeActivity('speaking', { score: 90, xp: 15 });
    } catch (err) {
      console.error(err);
      const errorMsg = {
        id: Date.now() + 1,
        role: 'ai',
        content: `⚠️ **Failed to connect to AI Tutor:** ${err.message || 'Please check your connection and try again later.'}`
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = async () => {
    const token = localStorage.getItem('em-token');
    if (window.confirm('Are you sure you want to clear your conversation history?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/ai/history`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setChatId(null);
          setMessages(initialMessages);
          toast.success('Conversation history cleared.');
        } else {
          toast.error('Failed to clear conversation history.');
        }
      } catch (err) {
        console.error('Failed to clear history:', err);
        toast.error('Network error clearing history.');
      }
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Brain size={20} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>AI English Tutor</h3>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#10b981' }}>
                  🟢 Online — Ready to teach
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { label: 'Grammar Expert', emoji: '📐' },
                { label: 'Vocabulary Helper', emoji: '📚' },
                { label: 'Conversation Partner', emoji: '🗣️' },
                { label: 'Writing Coach', emoji: '✍️' },
                { label: 'Exam Preparer', emoji: '🎓' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: 'var(--bg-glass)', borderRadius: '8px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  {f.emoji} {f.label}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
              <Lightbulb size={16} color="#f59e0b" />
              <h4 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Try Asking:</h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  style={{
                    padding: '0.625rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                    background: 'var(--bg-glass)', color: 'var(--text-secondary)', cursor: 'pointer',
                    fontSize: '0.8rem', textAlign: 'left', transition: 'all 0.2s', lineHeight: 1.4,
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '20px', overflow: 'hidden', backdropFilter: 'blur(20px)' }}>
          {/* Header */}
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-glass)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justify: 'center', color: 'white' }}>
                <Sparkles size={16} />
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>EnglishMaster AI Tutor</p>
                <p style={{ fontSize: '0.75rem', color: '#10b981' }}>🟢 Active · Real-time Groq Engine</p>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleNewChat}>
              <RotateCcw size={14} /> New Chat
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
            {loading && (
              <div className="chat-bubble bubble-ai">
                <div className="chat-avatar-ai"><Brain size={16} /></div>
                <div className="bubble-content bubble-content-ai">
                  <div style={{ display: 'flex', gap: '6px', padding: '4px 0' }}>
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-light)' }}
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', background: 'var(--bg-glass)' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
              <textarea
                id="ai-chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask me anything about English... (Press Enter to send)"
                rows={2}
                style={{
                  flex: 1, padding: '0.875rem 1.125rem', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)', borderRadius: '14px',
                  color: 'var(--text-primary)', fontSize: '0.9375rem',
                  resize: 'none', fontFamily: 'var(--font-sans)', outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
              />
              <button
                id="ai-send-btn"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                style={{
                  width: 48, height: 48, borderRadius: '14px',
                  background: input.trim() ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                  border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: input.trim() ? 'white' : 'var(--text-muted)',
                  transition: 'all 0.2s', flexShrink: 0,
                }}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .chat-bubble {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }
        .bubble-ai { flex-direction: row; }
        .bubble-user { flex-direction: row-reverse; }
        .chat-avatar-ai {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--gradient-primary);
          display: flex; align-items: center; justify-content: center;
          color: white; flex-shrink: 0;
        }
        .chat-avatar-user {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          display: flex; align-items: center; justify-content: center;
          color: var(--text-muted); flex-shrink: 0;
        }
        .bubble-content { max-width: 75%; display: flex; flex-direction: column; gap: 0.5rem; }
        .bubble-content-ai {
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: 4px 16px 16px 16px;
          padding: 1rem 1.125rem;
        }
        .bubble-content-user {
          background: var(--gradient-primary);
          border-radius: 16px 4px 16px 16px;
          padding: 0.875rem 1.125rem;
        }
        .bubble-text {
          font-size: 0.9rem;
          line-height: 1.65;
          color: var(--text-primary);
        }
        .bubble-content-user .bubble-text { color: white; }
        .bubble-actions { display: flex; gap: 0.375rem; margin-top: 0.375rem; }
        .bubble-action-btn {
          width: 24px; height: 24px; border-radius: 6px;
          background: none; border: 1px solid var(--border-color);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          color: var(--text-muted); transition: all 0.2s;
        }
        .bubble-action-btn:hover { background: var(--bg-glass); color: var(--text-primary); }
      `}</style>
    </DashboardLayout>
  );
}
