import React, { useState, useEffect } from 'react';
import { BookOpen, UserCheck, Calendar, Send, Plus, CheckCircle, Video } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

export default function TeacherPage() {
  const [students, setStudents] = useState([]);
  const [lessonName, setLessonName] = useState('');
  const [level, setLevel] = useState('A1');
  const [category, setCategory] = useState('Grammar');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const savedUsers = JSON.parse(localStorage.getItem('em-users') || '[]');
    const mapped = savedUsers.map((u, index) => {
      const isMockActive = u.streak > 5 ? 'Active' : 'Path';
      return {
        id: u.id || index,
        name: u.name || 'Student',
        progress: `${u.level || 'A1'} ${isMockActive}`,
        lastActive: u.joinedDate ? `Joined ${u.joinedDate}` : 'Recently active',
        xp: u.xp || 0
      };
    });

    if (mapped.length === 0) {
      setStudents([
        { id: 1, name: 'Sarah Connor', progress: 'A2 Completed, B1 Active', lastActive: '10 mins ago', xp: 2150 },
        { id: 2, name: 'Alex Johnson', progress: 'B2 Path', lastActive: '2 hours ago', xp: 2850 },
        { id: 3, name: 'Lucas Silva', progress: 'A1 Completed', lastActive: '1 day ago', xp: 2420 }
      ]);
    } else {
      setStudents(mapped);
    }
  }, []);

  const handleLessonSubmit = (e) => {
    e.preventDefault();
    if (!lessonName.trim()) return;

    const newLesson = {
      id: `custom-${Date.now()}`,
      title: lessonName,
      level: level,
      category: category,
      xp: 80,
      lessons: 1,
      publishedDate: new Date().toISOString().split('T')[0]
    };

    const existingCustom = JSON.parse(localStorage.getItem('em-custom-lessons') || '[]');
    existingCustom.push(newLesson);
    localStorage.setItem('em-custom-lessons', JSON.stringify(existingCustom));

    setSuccess(true);
    setLessonName('');
    setTimeout(() => {
      setSuccess(false);
    }, 3000);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h1 className="page-title">👩‍🏫 Teacher Workspace</h1>
          <p className="page-subtitle">Build curriculum lessons, analyze student performance, and organize scheduled video classes</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Student Progress Monitoring */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCheck size={18} color="var(--primary-light)" /> Enrolled Student Progress
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {students.map(student => (
                <div key={student.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div>
                    <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{student.name}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.15rem' }}>Status: {student.progress}</p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last active: {student.lastActive}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{student.xp} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum Builder Form */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={18} color="var(--primary-light)" /> Build Custom Lesson
            </h3>

            <form onSubmit={handleLessonSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Lesson Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={lessonName}
                  onChange={(e) => setLessonName(e.target.value)}
                  placeholder="e.g. Present Perfect Continuous tense..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Level Path</label>
                  <select
                    className="input-field"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', height: '46px' }}
                  >
                    {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Topic Category</label>
                  <select
                    className="input-field"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', height: '46px' }}
                  >
                    {['Grammar', 'Vocabulary', 'Speaking', 'Listening', 'Reading', 'Writing'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                Publish Lesson Content
              </button>

              {success && (
                <div style={{
                  padding: '0.85rem', borderRadius: '8px',
                  background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
                  color: 'var(--accent-green)', fontWeight: 700, textAlign: 'center',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <CheckCircle size={16} /> Lesson published successfully to curriculum feed!
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Live Classes Grid */}
        <div className="card">
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Video size={18} color="var(--secondary-light)" /> Scheduled Live Zoom Classes
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {[
              { topic: 'Conversational Fluency Workshop', date: 'Tomorrow at 4:00 PM', duration: '60 mins', students: 12 },
              { topic: 'Grammar Q&A: Prepositions & Phrasal Verbs', date: 'June 27 at 10:00 AM', duration: '45 mins', students: 8 }
            ].map((room, idx) => (
              <div key={idx} style={{ padding: '1.25rem', background: 'var(--bg-glass)', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', gap: '0.75rem' }}>
                <div>
                  <h4 style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1rem', lineHeight: 1.3 }}>{room.topic}</h4>
                  <p style={{ color: 'var(--primary-light)', fontSize: '0.8rem', marginTop: '0.25rem' }}>📅 {room.date} · ⏱ {room.duration}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered: {room.students} students</span>
                  <button className="btn btn-secondary btn-sm" onClick={() => alert('Starting Zoom stream session...')}>
                    Launch Stream
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
