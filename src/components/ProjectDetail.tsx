import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Task, Page } from '../types';
import TaskForm from './TaskForm';
import KanbanBoard from './KanbanBoard';
import ProjectDashboard from './ProjectDashboard';

interface ProjectDetailProps {
  projectId: string;
  onNavigate: (page: Page, projectId?: string) => void;
}

export default function ProjectDetail({ projectId, onNavigate }: ProjectDetailProps) {
  const { projects, getProjectTasks, addTask, updateTask, deleteTask, updateProject } = useData();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'manager';
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks'>('tasks');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const project = projects.find((p) => p.id === projectId);
  const tasks = getProjectTasks(projectId);

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <p className="text-gray-500">Projeto não encontrado.</p>
        <button onClick={() => onNavigate('projects')} className="mt-4 text-blue-600 hover:underline">
          Voltar para projetos
        </button>
      </div>
    );
  }

  const handleSaveTask = (data: Omit<Task, 'id' | 'createdAt'>) => {
    if (editingTask) {
      updateTask({ ...editingTask, ...data });
    } else {
      addTask(data);
    }
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('Excluir esta tarefa?')) {
      deleteTask(id);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      updateTask({ ...task, status: newStatus });
    }
  };

  const getStatusLabel = (status: Task['status']) => {
    const labels = { todo: 'A Fazer', in_progress: 'Em Andamento', review: 'Em Revisão', done: 'Concluída' };
    return labels[status];
  };

  const getStatusColor = (status: Task['status']) => {
    const colors = {
      todo: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-blue-100 text-blue-700',
      review: 'bg-purple-100 text-purple-700',
      done: 'bg-green-100 text-green-700',
    };
    return colors[status];
  };

  const getPriorityColor = (priority: Task['priority']) => {
    const colors = {
      low: 'bg-slate-100 text-slate-700',
      medium: 'bg-blue-100 text-blue-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-red-100 text-red-700',
    };
    return colors[priority];
  };

  // Group tasks by sector
  const tasksBySector = tasks.reduce((acc, task) => {
    if (!acc[task.sector]) acc[task.sector] = [];
    acc[task.sector].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => onNavigate('projects')}
        className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-4 text-sm transition"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Voltar para projetos
      </button>

      {/* Project Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{project.name}</h1>
            <p className="text-gray-500 mt-1">{project.client}</p>
          </div>
          <div className="flex items-center gap-3">
            {canManage && (
              <select
                value={project.status}
                onChange={(e) => updateProject({ ...project, status: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="planning">Planejamento</option>
                <option value="in_progress">Em Andamento</option>
                <option value="paused">Pausado</option>
                <option value="completed">Concluído</option>
                <option value="cancelled">Cancelado</option>
              </select>
            )}
            <button
              onClick={() => { setEditingTask(null); setShowTaskForm(true); }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nova Tarefa
            </button>
          </div>
        </div>

        {project.description && (
          <p className="text-sm text-gray-600 mt-3">{project.description}</p>
        )}
      </div>

      {/* Abas do projeto */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`pb-3 text-sm font-medium border-b-2 transition ${
              activeTab === 'dashboard'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`pb-3 text-sm font-medium border-b-2 transition ${
              activeTab === 'tasks'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            ✅ Tarefas ({tasks.length})
          </button>
        </nav>
      </div>

      {/* Aba Dashboard */}
      {activeTab === 'dashboard' && (
        <ProjectDashboard tasks={tasks} />
      )}

      {/* Aba Tarefas */}
      {activeTab === 'tasks' && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Tarefas ({tasks.length})</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                viewMode === 'kanban' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              Lista
            </button>
          </div>
        </div>
      )}

      {/* Kanban View */}
      {activeTab === 'tasks' && viewMode === 'kanban' && (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onEditTask={(task) => { setEditingTask(task); setShowTaskForm(true); }}
          onDeleteTask={handleDeleteTask}
        />
      )}

      {/* List View */}
      {activeTab === 'tasks' && viewMode === 'list' && (
        <div className="space-y-6">
          {Object.keys(tasksBySector).length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-3xl mb-3">📋</div>
              <p className="text-gray-500">Nenhuma tarefa cadastrada neste projeto.</p>
              <button
                onClick={() => { setEditingTask(null); setShowTaskForm(true); }}
                className="mt-3 text-blue-600 hover:underline text-sm font-medium"
              >
                Criar primeira tarefa
              </button>
            </div>
          ) : (
            Object.entries(tasksBySector).map(([sector, sectorTasks]) => (
              <div key={sector} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    {sector}
                    <span className="text-xs text-gray-500 font-normal">({sectorTasks.length} tarefas)</span>
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {sectorTasks.map((task) => (
                    <div key={task.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-800 text-sm truncate">{task.title}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}>
                            {getStatusLabel(task.status)}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                            {task.priority === 'urgent' ? 'Urgente' : task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Média' : 'Baixa'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">👤 {task.assignee}</p>
                        {(task.endDate || task.value != null) && (
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {task.endDate && (
                              <span className="text-xs text-gray-600">
                                📅 Data final: {new Date(`${task.endDate}T00:00:00`).toLocaleDateString('pt-BR')}
                              </span>
                            )}
                            {task.value != null && (
                              <span className="text-xs text-emerald-700 font-medium">
                                💰 {task.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 ml-4">
                        <button
                          onClick={() => { setEditingTask(task); setShowTaskForm(true); }}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showTaskForm && (
        <TaskForm
          projectId={projectId}
          task={editingTask}
          onSave={handleSaveTask}
          onCancel={() => { setShowTaskForm(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}
