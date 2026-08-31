import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user profile on mount if token exists
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('em-token');
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          // Token is expired or invalid
          localStorage.removeItem('em-token');
        }
      } catch (error) {
        console.error('Auth verification failed:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credentials.email.trim(),
          password: credentials.password
        })
      });

      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || 'Login failed.');
        return { success: false, error: data.message };
      }

      localStorage.setItem('em-token', data.token);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Network error during login.');
      return { success: false, error: 'Network error.' };
    }
  };

  const register = async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email.trim(),
          password: data.password,
          level: data.level ? data.level.split(' ')[0] : 'A1'
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        toast.error(resData.message || 'Registration failed.');
        return { success: false, error: resData.message };
      }

      localStorage.setItem('em-token', resData.token);
      setUser(resData.user);
      toast.success(`Account created! Welcome, ${data.name}!`);
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Network error during registration.');
      return { success: false, error: 'Network error.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('em-token');
    toast.success('Logged out successfully.');
  };

  const completeActivity = async (activityType, details = {}) => {
    const token = localStorage.getItem('em-token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ activityType, details })
      });

      if (!response.ok) {
        const data = await response.json();
        console.error('Activity update failed:', data.message);
        return;
      }

      const data = await response.json();
      setUser(data.user);

      // Trigger toasts from response data
      if (data.leveledUp) {
        toast.success(`🎉 Level Up! You reached Level ${data.newLevel}!`, {
          duration: 5000,
          icon: '🏆',
          style: {
            border: '2px solid var(--accent-gold)',
            padding: '16px',
            fontWeight: 800,
          }
        });
      }

      if (data.newBadges && data.newBadges.length > 0) {
        data.newBadges.forEach(badge => {
          let emoji = '🏅';
          let badgeName = badge.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
          if (badge === 'first_steps') emoji = '👏';
          if (badge === 'grammar_guru') emoji = '📐';
          if (badge === 'speaker') emoji = '🗣️';
          if (badge === 'writer') emoji = '✍️';
          if (badge === 'vocab_master') emoji = '📚';
          if (badge === 'week_streak') {
            emoji = '🔥';
            badgeName = 'Super Streak';
          }
          toast(`🏅 Unlocked Badge: ${badgeName}!`, { icon: emoji });
        });
      }

      if (data.xpAwarded > 0) {
        toast.success(`Completed! +${data.xpAwarded} XP awarded!`, {
          icon: '✨',
          style: {
            background: 'var(--bg-glass)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)'
          }
        });
      }
    } catch (error) {
      console.error('completeActivity error:', error);
    }
  };

  const updateProfileDetails = async (newData) => {
    const token = localStorage.getItem('em-token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newData)
      });

      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || 'Failed to update profile.');
        return;
      }

      setUser(data.user);
      toast.success('Profile details updated successfully.');
    } catch (error) {
      console.error('updateProfileDetails error:', error);
      toast.error('Network error updating profile.');
    }
  };

  const loginWithGoogle = async (googleData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleData)
      });

      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || 'Google login failed.');
        return { success: false, error: data.message };
      }

      localStorage.setItem('em-token', data.token);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      return { success: true, user: data.user, isNewUser: data.isNewUser };
    } catch (error) {
      console.error('Google login error:', error);
      toast.error('Network error during Google login.');
      return { success: false, error: 'Network error.' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, completeActivity, updateProfileDetails, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
