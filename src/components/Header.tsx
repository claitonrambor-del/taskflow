import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Page } from '../types';

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<string>('dark');

  useEffect(() => {
    const html = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const stored = localStorage.getItem('theme');
    const initial = stored || (prefersDark ? 'dark' : 'light');
    setTheme(initial);
    html.classList.remove('light', 'dark');
    html.classList.add(initial);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <button
              onClick={() => onNavigate('projects')}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-800">TaskFlow</span>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => onNavigate('projects')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  currentPage === 'projects'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Projetos
              </button>
              <button
                onClick={() => onNavigate('tasks')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  currentPage === 'tasks'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Tarefas
              </button>
              <button
                onClick={() => onNavigate('kanban')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  currentPage === 'kanban'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Quadro Kanban
              </button>
              {(user?.role === 'admin' || user?.role === 'manager') && (
                <button
                  onClick={() => onNavigate('settings')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    currentPage === 'settings'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Configurações
                </button>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center">
                <img
                  src={user?.avatarUrl || 'https://ui-avatars.com/api?name=' + encodeURIComponent(user?.name || 'User') + '&background=6e40c2&color=fff&size=40'}
                  alt={user?.name || 'Usuário'}
                  className="w-full h-full object-cover"
                />
                {!(user?.avatarUrl && user?.avatarUrl.includes('placeholder')) && (
                  <span className="text-xs font-medium text-gray-800">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-700 font-medium">{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="text-gray-500 hover:text-red-600 transition p-2 rounded-lg hover:bg-red-50"
              title="Sair"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg hover:bg-gray-100 transition"
              title="Alternar tema"
            >
              <svg
                className={`w-5 h-5 ${
                  theme === 'dark' ? 'text-yellow-300' : 'text-gray-400'
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.33 3.33a.75.75 0 011.06 0l2.14 2.14a.75.75 0 010 1.06l-1.585 1.586m10.66 0a.75.75 0 010 1.06l-1.585 1.586a.75.75 0 010-1.06l2.14-2.14m-7.48 1.51a7 7 0 00-1.15 2.97L12.19 15H3m9.94-6.37A7.01 7.01 0 0115 5.28a7.01 7.01 0 01-1.1 5.68l-1.61-.53a2.5 2.5 0 00-.31-.06l-.04-.15a7.01 7.01 0 00-1.1-5.68 7.01 7.01 0 00-1.15-2.97L3.5 3.52m11.42-1.67a4.5 4.5 0 10-6.36 6.36M9 10.5 6.22 7.78m5.66 2.28a2.5 2.5 0 11.5 5v1.2m0 0v.2m-.41-.21h.41M9 15H7m5 0h3m-3-3h3m-3-3H7m3 3c0 1.4-.7 2.5-2 2s-2-.7-2-2 .7-2 2-2 2 .7 2 2z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex gap-1 pb-3 overflow-x-auto">
          <button
            onClick={() => onNavigate('projects')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              currentPage === 'projects'
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Projetos
          </button>
          <button
            onClick={() => onNavigate('tasks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              currentPage === 'tasks'
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Tarefas
          </button>
          <button
            onClick={() => onNavigate('kanban')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              currentPage === 'kanban'
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Quadro Kanban
          </button>
          {(user?.role === 'admin' || user?.role === 'manager') && (
            <button
              onClick={() => onNavigate('settings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                currentPage === 'settings'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Configurações
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
