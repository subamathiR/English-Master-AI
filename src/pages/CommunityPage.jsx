import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Share2, Send, Filter, Search, Sparkles, User } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const initialPosts = [
  {
    id: 1,
    author: 'Alex Johnson',
    avatar: '👨‍💻',
    level: 'B2',
    time: '2 hours ago',
    title: 'Looking for an A2-B1 Speaking Partner! 🗣️',
    content: 'Hi everyone! I want to practice my conversational English daily for about 15 minutes. We can talk about hobbies, work, or daily routines. Let me know if you are interested!',
    likes: 8,
    replies: 4,
    hasLiked: false
  },
  {
    id: 2,
    author: 'Emma Watson',
    avatar: '👩‍🏫',
    level: 'C1',
    time: '5 hours ago',
    title: 'Tips for IELTS Essay Writing Task 2 📝',
    content: 'Always spend the first 5 minutes planning your paragraphs. Use transition words like "Furthermore", "In contrast", and "Consequently" to boost your coherence and cohesion score!',
    likes: 24,
    replies: 9,
    hasLiked: true
  }
];

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('em-community-posts');
    return saved ? JSON.parse(saved) : initialPosts;
  });

  const [search, setSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  // Persist posts
  useEffect(() => {
    localStorage.setItem('em-community-posts', JSON.stringify(posts));
  }, [posts]);

  const handleLike = (id) => {
    setPosts(prev => prev.map(post => {
      if (post.id === id) {
        return {
          ...post,
          likes: post.hasLiked ? post.likes - 1 : post.likes + 1,
          hasLiked: !post.hasLiked
        };
      }
      return post;
    }));
  };

  const handlePostSubmit = () => {
    if (!newTitle.trim() || !newContent.trim() || !user) return;
    const newPost = {
      id: posts.length + 1,
      author: user.name,
      avatar: user.avatar || '👩‍🎤',
      level: user.level || 'A1',
      time: 'Just now',
      title: newTitle,
      content: newContent,
      likes: 0,
      replies: 0,
      hasLiked: false
    };
    setPosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(search.toLowerCase()) ||
    post.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', alignItems: 'start', paddingBottom: '3rem' }}>
        {/* Main Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h1 className="page-title">👥 Student Community Forum</h1>
            <p className="page-subtitle">Connect with other students, ask questions, and share learning tips</p>
          </div>

          {/* Search bar */}
          <div className="card" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              className="input-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts, topics, or keywords..."
              style={{ border: 'none', background: 'transparent', padding: 0 }}
            />
          </div>

          {/* Feed Posts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredPosts.map(post => (
              <div key={post.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {post.avatar && post.avatar.startsWith('http') ? (
                      <img src={post.avatar} alt={post.author} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                        <User size={18} />
                      </div>
                    )}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{post.author}</span>
                        <span className={`badge level-${post.level.toLowerCase()}`} style={{ fontSize: '0.65rem' }}>{post.level}</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{post.time}</span>
                    </div>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                  {post.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.25rem', whiteSpace: 'pre-line' }}>
                  {post.content}
                </p>

                {/* Actions row */}
                <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <button
                    onClick={() => handleLike(post.id)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      color: post.hasLiked ? 'var(--accent-red)' : 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.85rem', transition: 'color 0.2s'
                    }}
                  >
                    <Heart size={16} fill={post.hasLiked ? 'var(--accent-red)' : 'none'} /> {post.likes} Likes
                  </button>

                  <button
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      color: 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.85rem'
                    }}
                  >
                    <MessageSquare size={16} /> {post.replies} Replies
                  </button>
                </div>
              </div>
            ))}
            {filteredPosts.length === 0 && (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>No discussions found matching "{search}".</p>
            )}
          </div>
        </div>

        {/* Sidebar panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Create Post */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Create New Post</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input
                type="text"
                className="input-field"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Topic Title..."
              />
              <textarea
                className="input-field"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Write description..."
                style={{ height: 100, resize: 'none' }}
              />
              <button className="btn btn-primary" onClick={handlePostSubmit} disabled={!newTitle.trim() || !newContent.trim()}>
                <Send size={12} /> Post Discussion
              </button>
            </div>
          </div>

          {/* Guild Card */}
          <div className="card-gradient" style={{ border: '1px solid rgba(124,58,237,0.3)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={16} color="var(--primary-light)" /> Study Clubs
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.4, marginBottom: '1rem' }}>
              Join structured study clubs to participate in weekly voice calls and group drills with other users.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {['Speaking Practice Club', 'IELTS 7.5+ Achievers', 'Daily Vocabulary Drillers'].map(club => (
                <button
                  key={club}
                  onClick={() => alert(`Joined ${club}!`)}
                  style={{
                    padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                    background: 'var(--bg-glass)', color: 'var(--text-primary)', cursor: 'pointer',
                    fontSize: '0.8rem', textAlign: 'left', fontWeight: 600, transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  Join {club}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
