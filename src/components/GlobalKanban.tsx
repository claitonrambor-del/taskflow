import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Task } from '../types';

const columns: { key: Task['status']; label: string; color: string; bgColor: string }[] = [
  { key: 'todo', label: 'A Fazer', color: 'border-gray-300', bgColor: 'bg-gray-50' },
  { key: 'in_progress', label: 'Em Andamento', color: 'border-blue-400', bgColor: 'bg-blue-50' },
  { key: 'review', label: 'Em Revisão', color: 'border-purple-400', bgColor: 'bg-purple-50' },
  { key: 'done', label: 'Concluída', color: 'border-green-400', bgColor: 'bg-green-50' },
];

export default function GlobalKanban() {
  const { tasks, projects, updateTask } = useData();
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

  const sectors = [...new Set(tasks.map((t) => t.sector))].sort();

  const filteredTasks =
    selectedSectors.length === 0
      ? tasks
      : tasks.filter((t) => selectedSectors.includes(t.sector));

  // Clique normal seleciona só o setor; Ctrl/Cmd/Shift+clique soma ou remove setores
  const toggleSector = (sector: string, multi: boolean) => {
    if (multi) {
      setSelectedSectors((prev) =>
        prev.includes(sector) ? prev.filter((s) => s !== sector) : [...prev, sector]
      );
      return;
    }
    setSelectedSectors((prev) => (prev.length === 1 && prev[0] === sector ? [] : [sector]));
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      updateTask({ ...task, status });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const getProjectName = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.name || 'Projeto removido';
  };

  const getPriorityIndicator = (priority: Task['priority']) => {
    const colors = { low: 'bg-slate-400', medium: 'bg-blue-400', high: 'bg-orange-400', urgent: 'bg-red-500' };
    return colors[priority];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Quadro Kanban</h1>
          <p className="text-gray-500 mt-1">Visão geral de todas as tarefas por setor</p>
          <p className="text-xs text-gray-400 mt-1">Ctrl+clique (ou Cmd/Shift) nos setores para filtrar por vários ao mesmo tempo</p>
        </div>
        {sectors.length > 0 && (
          <select
            value={selectedSectors.length === 1 ? selectedSectors[0] : 'all'}
            onChange={(e) => setSelectedSectors(e.target.value === 'all' ? [] : [e.target.value])}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="all">
              {selectedSectors.length > 1 ? `${selectedSectors.length} setores selecionados` : 'Todos os setores'}
            </option>
            {sectors.map((sector) => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>
        )}
      </div>

      {/* Sector Summary */}
      {sectors.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedSectors([])}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              selectedSectors.length === 0
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300'
            }`}
          >
            Todos ({tasks.filter((t) => t.status === 'done').length}/{tasks.length})
          </button>
          {sectors.map((sector) => {
            const sectorTasks = tasks.filter((t) => t.sector === sector);
            const doneTasks = sectorTasks.filter((t) => t.status === 'done').length;
            return (
              <button
                key={sector}
                onClick={(e) => toggleSector(sector, e.ctrlKey || e.metaKey || e.shiftKey)}
                title="Ctrl+clique para selecionar vários setores"
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                  selectedSectors.includes(sector)
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300'
                }`}
              >
                {sector} ({doneTasks}/{sectorTasks.length})
              </button>
            );
          })}
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="text-4xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">Nenhuma tarefa cadastrada</h3>
          <p className="text-gray-500 text-sm">Crie tarefas dentro dos projetos para visualizá-las aqui.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter((t) => t.status === column.key);

            return (
              <div
                key={column.key}
                className={`rounded-xl border-t-4 ${column.color} ${column.bgColor} p-3 min-h-[400px]`}
                onDrop={(e) => handleDrop(e, column.key)}
                onDragOver={handleDragOver}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-700 text-sm">{column.label}</h3>
                  <span className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-600 font-medium shadow-sm">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {columnTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-xs">
                      Sem tarefas
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 hover:shadow-md transition cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="text-sm font-medium text-gray-800 line-clamp-2">{task.title}</h4>
                          <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${getPriorityIndicator(task.priority)}`} />
                        </div>

                        <p className="text-xs text-gray-500 mb-2">📁 {getProjectName(task.projectId)}</p>

                        {(task.endDate || task.value != null) && (
                          <div className="flex flex-wrap items-center gap-1.5 mb-2">
                            {task.endDate && (
                              <span className="text-xs text-gray-600 bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded">
                                📅 {new Date(`${task.endDate}T00:00:00`).toLocaleDateString('pt-BR')}
                              </span>
                            )}
                            {task.value != null && (
                              <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                💰 {task.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            {task.sector}
                          </span>
                          <span className="text-xs text-gray-500">👤 {task.assignee}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
