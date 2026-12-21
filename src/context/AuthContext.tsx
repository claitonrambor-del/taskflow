import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Role } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: User | null;
  users: User[];
  loading: boolean;
  login: (identifier: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, password: string) => Promise<boolean>;
  addUser: (
    name: string,
    password: string,
    role: Role,
    projectIds?: string[],
    username?: string
  ) => Promise<boolean>;
  updateUser: (user: User) => Promise<void>;
  clearUsers: () => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .getUsers()
      .then((list) => {
        if (!cancelled) setUsers(list);
      })
      .catch(() => {
        if (!cancelled) setUsers([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (identifier: string, password: string): Promise<boolean> => {
    try {
      const found = await api.login(identifier, password);
      setUser(found);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
  };

  const addUser = async (
    name: string,
    password: string,
    role: Role,
    projectIds: string[] = [],
    username?: string
  ): Promise<boolean> => {
    try {
      const created = await api.addUser(name, password, role, projectIds, username);
      setUsers((prev) => [...prev, created]);
      return true;
    } catch {
      return false;
    }
  };

  const updateUser = async (updated: User) => {
    const saved = await api.updateUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
    if (user && user.id === saved.id) {
      setUser(saved);
    }
  };

  const register = async (name: string, password: string): Promise<boolean> => {
    try {
      const created = await api.addUser(name, password, 'user', [], name);
      setUsers((prev) => [...prev, created]);
      setUser(created);
      return true;
    } catch {
      return false;
    }
  };

  const refreshUsers = useCallback(async () => {
    try {
      const list = await api.getUsers();
      setUsers(list);
    } catch {
      // mantém a lista atual em caso de falha
    }
  }, []);

  const clearUsers = async () => {
    if (!user) return;
    const keep = { ...user, role: 'admin' as Role };
    await api.updateUser(keep);
    const remaining = await api.clearUsers(keep.id);
    setUsers(remaining);
    setUser(keep);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        loading,
        login,
        logout,
        register,
        addUser,
        updateUser,
        clearUsers,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}