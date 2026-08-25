import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE } from '../config';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Faculty' | 'Club Coordinator' | 'Admin';
  department: string;
  year?: string;
  clubName?: string;
  skills: string[];
  certificates?: string[];
  attendance?: number;
  completedAssignments?: number;
  totalAssignments?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Record<string, unknown>) => Promise<void>;
  logout: () => void;
  updateUserLocal: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !!localStorage.getItem('unisphere_token'));

  useEffect(() => {
    // Migrate old token key from campushub_token → unisphere_token
    const oldToken = localStorage.getItem('campushub_token');
    if (oldToken && !localStorage.getItem('unisphere_token')) {
      localStorage.setItem('unisphere_token', oldToken);
      localStorage.removeItem('campushub_token');
    }

    const storedToken = localStorage.getItem('unisphere_token');
    if (!storedToken) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${storedToken}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Token verification failed');
        return res.json();
      })
      .then(data => {
        setToken(storedToken);
        setUser(data);
      })
      .catch(() => {
        localStorage.removeItem('unisphere_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    localStorage.setItem('unisphere_token', data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (userData: Record<string, unknown>) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    localStorage.setItem('unisphere_token', data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('unisphere_token');
    setToken(null);
    setUser(null);
  };

  const updateUserLocal = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUserLocal }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

