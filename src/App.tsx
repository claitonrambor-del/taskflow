import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Page } from './types';
import Login from './components/Login';
import Header from './components/Header';
import ProjectList from './components/ProjectList';
import ProjectDetail from './components/ProjectDetail';
import Tasks from './components/Tasks';
import GlobalKanban from './components/GlobalKanban';
import Settings from './components/Settings';
import WeeklyView from './components/WeeklyView';
import { useHotkey } from './hooks/useHotkey';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  // Hooks devem ser chamados sempre, antes de qualquer return condicional.
  useHotkey('mod+n', () => {
    if (currentPage === 'projects') {
      setCurrentPage('project-detail');
    }
  });

  useHotkey('mod+w', () => {
    if (currentPage !== 'kanban') {
      setCurrentPage('kanban');
    }
  });

  useHotkey('mod+s', () => {
    // Open settings
    if (currentPage !== 'settings') {
      setCurrentPage('settings');
    }
  });

  useHotkey('mod+e', () => {
    // Open weekly view from projects
    if (currentPage === 'projects') {
      setCurrentPage('kanban');
    }
  });

  useHotkey('esc', () => {
    // Close any open modals - handled by component state
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500 text-sm">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const handleNavigate = (page: Page, projectId?: string) => {
    setCurrentPage(page);
    if (projectId) {
      setSelectedProjectId(projectId);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'projects':
        return <ProjectList onNavigate={handleNavigate} />;
      case 'project-detail':
        return <ProjectDetail key={selectedProjectId} projectId={selectedProjectId} onNavigate={handleNavigate} />;
      case 'tasks':
        return <Tasks />;
      case 'kanban':
        return <GlobalKanban />;
      case 'settings':
        return <Settings />;
      case 'weekly':
        return <WeeklyView projectId={selectedProjectId} onClose={() => setCurrentPage('projects')} />;
      default:
        return <ProjectList onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      {renderPage()}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}
