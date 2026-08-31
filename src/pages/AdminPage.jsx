import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Server, Database, Activity, Search, Trash, MessageSquare, BookOpen, User } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalChats: 0,
    totalLessonsCompleted: 0
  });
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    const token = localStorage.getItem('em-token');
    if (!token) return;
    try {
      // 1. Fetch users list with search filter
      const usersRes = await fetch(`${API_BASE_URL}/api/admin/users?search=${encodeURIComponent(search)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData.users);
      }

      // 2. Fetch stats
      const statsRes = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      toast.error('Failed to load admin panel data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to suspend this user account?')) {
      const token = localStorage.getItem('em-token');
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          toast.success('User has been successfully deleted.');
          fetchData();
          if (user && (user.id === id || user._id === id)) {
            logout();
          }
        } else {
          const data = await response.json();
          toast.error(data.message || 'Failed to delete user.');
        }
      } catch (error) {
        console.error('Delete user error:', error);
        toast.error('Network error deleting user.');
      }
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h1 className="page-title">🛡️ Admin Administration Panel</h1>
          <p className="page-subtitle">Configure system options, audit student logs, monitor hosting metrics, and manage user roles</p>
        </div>

        {/* Status widgets */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-green)' }}>
              <Users size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Total Users</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{stats.totalUsers}</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(124, 58, 237, 0.15)', color: 'var(--primary-light)' }}>
              <MessageSquare size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>AI Chats</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{stats.totalChats}</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--secondary-light)' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Lessons Done</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{stats.totalLessonsCompleted}</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', color: 'var(--accent-red)' }}>
              <Activity size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Server Status</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--accent-green)' }}>Online</strong>
            </div>
          </div>
        </div>

        {/* User management table */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>User Account Management</h3>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'var(--bg-glass)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', minWidth: 280 }}>
              <Search size={16} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search user accounts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 600 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 700 }}>
                  <th style={{ padding: '1rem' }}>Name</th>
                  <th style={{ padding: '1rem' }}>Email</th>
                  <th style={{ padding: '1rem' }}>Role</th>
                  <th style={{ padding: '1rem' }}>Pathway Level</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {u.avatar && u.avatar.startsWith('http') ? (
                        <img src={u.avatar} alt={u.name} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: 'white' }}>
                          <User size={12} />
                        </div>
                      )}
                      {u.name}
                    </td>
                    <td style={{ padding: '1rem' }}>{u.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge ${u.role === 'admin' ? 'badge-gold' : u.role === 'teacher' ? 'badge-secondary' : 'badge-primary'}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge level-${u.level.toLowerCase()}`}>{u.level}</span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>● {u.status || 'Active'}</span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        disabled={user && (user.id === u.id || user._id === u.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: user && (user.id === u.id || user._id === u.id) ? 'var(--text-muted)' : 'var(--accent-red)',
                          cursor: user && (user.id === u.id || user._id === u.id) ? 'not-allowed' : 'pointer'
                        }}
                        title={user && (user.id === u.id || user._id === u.id) ? 'Cannot delete yourself' : 'Delete User'}
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {usersList.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
