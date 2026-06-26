import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Award, Download, Eye, ShieldCheck, Calendar, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const allCertificates = [
  { id: 'cert-a1', level: 'A1', name: 'Beginner English Certificate' },
  { id: 'cert-a2', level: 'A2', name: 'Elementary English Certificate' },
  { id: 'cert-b1', level: 'B1', name: 'Intermediate English Certificate' },
  { id: 'cert-b2', level: 'B2', name: 'Upper Intermediate Certificate' },
  { id: 'cert-c1', level: 'C1', name: 'Advanced English Certificate' },
  { id: 'cert-c2', level: 'C2', name: 'Expert / Mastery Certificate' }
];

export default function CertificatesPage() {
  const { user } = useAuth();
  const [selectedCert, setSelectedCert] = useState(null);

  if (!user) return <Navigate to="/login" replace />;

  const userLevelIdx = LEVEL_ORDER.indexOf(user.level);

  // A certificate is "Earned" if the user has surpassed that level
  // e.g., if user is B1, A1 and A2 are earned; B1 is "In Progress"; B2+ locked
  const certificates = allCertificates.map(cert => {
    const certLevelIdx = LEVEL_ORDER.indexOf(cert.level);
    let status = 'Locked';
    let progress = 0;

    if (certLevelIdx < userLevelIdx) {
      status = 'Earned';
    } else if (certLevelIdx === userLevelIdx) {
      status = 'In Progress';
      // Estimate progress based on XP percentage through current level
      progress = Math.min(99, Math.round((user.xp / user.maxXp) * 100));
    }

    return {
      ...cert,
      status,
      progress,
      credentialId: status === 'Earned' ? `EMAI-${cert.level}-${String(user.id).slice(-5).padStart(5, '0')}` : '--',
      date: status === 'Earned' ? user.joinedDate : '--'
    };
  });

  const earnedCount = certificates.filter(c => c.status === 'Earned').length;

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
        <div>
          <h1 className="page-title">🎓 Certificates & Achievements</h1>
          <p className="page-subtitle">Unlock and download verified certificates as you complete level paths and pass exam mock benchmarks</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <span className="badge badge-green">{earnedCount} Earned</span>
          <span className="badge badge-primary">{certificates.filter(c => c.status === 'In Progress').length} In Progress</span>
          <span className="badge badge-cyan">{certificates.filter(c => c.status === 'Locked').length} Locked</span>
        </div>

        {/* Certificates Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {certificates.map(cert => {
            const isEarned = cert.status === 'Earned';
            const isInProgress = cert.status === 'In Progress';
            return (
              <div
                key={cert.id}
                className="card"
                style={{
                  display: 'flex', flexDirection: 'column', gap: '1rem',
                  border: isEarned ? '1px solid rgba(16,185,129,0.3)' : isInProgress ? '1px solid rgba(124,58,237,0.3)' : '1px solid var(--border-color)',
                  background: isEarned ? 'linear-gradient(135deg, rgba(16,185,129,0.02) 0%, var(--bg-card) 100%)' : 'var(--bg-card)',
                  justifyContent: 'space-between',
                  opacity: cert.status === 'Locked' ? 0.6 : 1
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className={`badge ${isEarned ? 'badge-green' : isInProgress ? 'badge-primary' : 'badge-cyan'}`}>
                      {cert.level} Path
                    </span>
                    <span style={{ fontSize: '0.8rem', color: isEarned ? 'var(--accent-green)' : isInProgress ? 'var(--primary-light)' : 'var(--text-muted)', fontWeight: 600 }}>
                      {cert.status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{cert.name}</h3>
                  {isEarned ? (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Issued: {cert.date}</p>
                  ) : (
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                        <span>Path Progress</span>
                        <span>{cert.progress}%</span>
                      </div>
                      <div className="progress-bar" style={{ height: 6 }}>
                        <div className="progress-bar-fill" style={{ width: `${cert.progress}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                {isEarned ? (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setSelectedCert(cert)} style={{ flex: 1 }}>
                      <Eye size={12} /> Preview
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => alert('Certificate downloaded as PDF!')} style={{ flex: 1 }}>
                      <Download size={12} /> PDF
                    </button>
                  </div>
                ) : (
                  <button className="btn btn-secondary btn-sm" disabled style={{ opacity: 0.5, marginTop: '1rem', width: '100%' }}>
                    {isInProgress ? 'Complete Path to Unlock' : 'Reach Level to Unlock'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Certificate Preview Modal */}
        {selectedCert && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 99999, padding: '1rem'
          }}>
            <div className="card" style={{
              maxWidth: 700, width: '100%', padding: '3rem',
              background: '#090d16', border: '2px solid rgba(245,158,11,0.4)',
              textAlign: 'center', position: 'relative', display: 'flex', flexDirection: 'column', gap: '1.5rem'
            }}>
              {/* Gold borders/decorations */}
              <div style={{ border: '2px solid rgba(245,158,11,0.2)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <Award size={64} color="#f59e0b" style={{ alignSelf: 'center', filter: 'drop-shadow(0 0 10px rgba(245,158,11,0.3))' }} />

                <div>
                  <span style={{ fontSize: '0.85rem', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>Certificate of Completion</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color: 'white', marginTop: '0.5rem' }}>EnglishMaster AI</h2>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.95rem' }}>This is proudly presented to</p>

                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', borderBottom: '1px solid var(--border-color)', width: 'fit-content', margin: '0 auto', paddingBottom: '0.5rem' }}>
                  {user.name}
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
                  for successfully completing the structured curriculum path for <strong>{selectedCert.level} {selectedCert.name.split(' ')[0]}</strong> and passing all performance evaluation modules.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CREDENTIAL ID</p>
                    <p style={{ fontSize: '0.85rem', color: 'white', fontFamily: 'monospace', fontWeight: 600 }}>{selectedCert.credentialId}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DATE ISSUED</p>
                    <p style={{ fontSize: '0.85rem', color: 'white', fontWeight: 600 }}>{selectedCert.date}</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={() => alert('Certificate downloaded!')}>
                  <Download size={14} /> Download PDF
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedCert(null)}>
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
