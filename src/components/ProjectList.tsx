import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Project, Page } from '../types';
import ProjectForm from './ProjectForm';

interface ProjectListProps {
  onNavigate: (page: Page, projectId?: string) => void;
}

export default function ProjectList({ onNavigate }: ProjectListProps) {
  const { projects, addProject, updateProject, getProjectTasks } = useData();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'manager';
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [pageNumber, setPageNumber] = useState(1);
  const itemsPerPage = 10;

  const handleSave = (data: Omit<Project, 'id' | 'createdAt'>) => {
    if (editingProject) {
      updateProject({ ...editingProject, ...data });
    } else {
      addProject(data);
    }
    setShowForm(false);
    setEditingProject(null);
  };

  const handleDeactivate = (id: string) => {
    const project = projects.find((p) => p.id === id);
    if (!project) return;

    const password = prompt(
      `Para desativar o projeto "${project.name}", digite a senha.\n\nA senha é: alterar`
    );
    if (password === null) return;
    if (password.trim().toLowerCase() !== 'alterar') {
      alert('Senha incorreta. O projeto não foi desativado.');
      return;
    }

    // Desativa sem excluir: o projeto e as tarefas continuam salvos no banco
    updateProject({ ...project, status: 'cancelled' });
  };

  const filteredProjects = projects.filter((p) => {
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (filterPriority !== 'all' && p.priority !== filterPriority) return false;
    if (searchTerm && !p.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !p.client.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const pagedProjects = filteredProjects.slice((pageNumber - 1) * itemsPerPage, pageNumber * itemsPerPage);

  const getStatusLabel = (status: Project['status']) => {
    const labels = {
      planning: 'Planejamento',
      in_progress: 'Em Andamento',
      paused: 'Pausado',
      completed: 'Concluído',
      cancelled: 'Cancelado',
    };
    return labels[status];
  };

  const getStatusColor = (status: Project['status']) => {
    const colors = {
      planning: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-blue-100 text-blue-700',
      paused: 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status];
  };

  const getPriorityColor = (priority: Project['priority']) => {
    const colors = {
      low: 'bg-slate-100 text-slate-700',
      medium: 'bg-blue-100 text-blue-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-red-100 text-red-700',
    };
    return colors[priority];
  };

  const getPriorityLabel = (priority: Project['priority']) => {
    const labels = { low: 'Baixa', medium: 'Média', high: 'Alta', urgent: 'Urgente' };
    return labels[priority];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Projetos</h1>
          <p className="text-gray-500 mt-1">{projects.length} projeto(s) cadastrado(s)</p>
        </div>
        {canManage && (
          <button
            onClick={() => { setEditingProject(null); setShowForm(true); }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Novo Projeto
          </button>
        )}
        <div className="hidden sm:inline-flex items-center gap-2">
          <button
            onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
            className="px-2 py-1 rounded border border-gray-300 hover:bg-gray-100"
            disabled={pageNumber === 1}
          >
            Anterior
          </button>
          <span className="text-sm text-gray-500">
            Página {pageNumber} de {Math.ceil(projects.length / itemsPerPage)}
          </span>
          <button
            onClick={() => setPageNumber(pageNumber + 1)}
            className="px-2 py-1 rounded border border-gray-300 hover:bg-gray-100"
          >
            Próxima
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome ou cliente..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="all">Todos os status</option>
            <option value="planning">Planejamento</option>
            <option value="in_progress">Em Andamento</option>
            <option value="paused">Pausado</option>
            <option value="completed">Concluído</option>
            <option value="cancelled">Cancelado</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="all">Todas prioridades</option>
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
            <option value="urgent">Urgente</option>
          </select>
        </div>
      </div>

      {/* Project Cards */}
      {pagedProjects.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="text-4xl mb-4">📁</div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">Nenhum projeto encontrado</h3>
          <p className="text-gray-500 text-sm">
            {projects.length === 0 ? 'Comece criando seu primeiro projeto.' : 'Tente ajustar os filtros.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pagedProjects.map((project, index) => {
            const taskCount = getProjectTasks(project.id).length;
            const doneTasks = getProjectTasks(project.id).filter((t) => t.status === 'done').length;
            const progress = taskCount > 0 ? Math.round((doneTasks / taskCount) * 100) : 0;
            const borderColors = [
              'border-blue-300',
              'border-indigo-300',
              'border-purple-300',
              'border-teal-300',
              'border-emerald-300',
              'border-amber-300',
              'border-orange-300',
              'border-red-300',
              'border-cyan-300',
              'border-lime-300',
            ];
            const borderColor = borderColors[index % borderColors.length];

            return (
              <div
                key={project.id}
                className={`bg-white rounded-xl border-2 ${borderColor} p-5 hover:shadow-lg transition-all group`}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3
                    className="font-semibold text-gray-800 cursor-pointer hover:text-blue-600 transition line-clamp-1"
                    onClick={() => onNavigate('project-detail', project.id)}
                  >
                    {project.name}
                  </h3>
                  {canManage && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => { setEditingProject(project); setShowForm(true); }}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Editar"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeactivate(project.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Desativar"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.36 6.64a9 9 0 11-12.73 0M12 2v10" />
                      </svg>
                    </button>
                  </div>
                  )}
                </div>

                <p className="text-sm text-gray-500 mb-3 line-clamp-1">{project.client}</p>

                <div className="flex gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(project.status)}`}>
                    {getStatusLabel(project.status)}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(project.priority)}`}>
                    {getPriorityLabel(project.priority)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <span>👤 {project.responsible}</span>
                  <span>
                    📅{' '}
                    {project.infinite || !project.endDate
                      ? 'Sem prazo definido'
                      : new Date(project.endDate).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{doneTasks}/{taskCount} tarefas</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('project-detail', project.id)}
                  className="w-full text-center py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  Ver detalhes →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {canManage && showForm && (
        <ProjectForm
          project={editingProject}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingProject(null); }}
        />
      )}
    </div>
  );
}
