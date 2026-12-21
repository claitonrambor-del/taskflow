import React from 'react';
import { Task } from '../types';

interface KanbanBoardProps {
  tasks: Task[];
  onStatusChange: (taskId: string, newStatus: Task['status']) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  getProjectName?: (projectId: string) => string;
  getProjectColor?: (projectId: string) => string;
}

const columns: { key: Task['status']; label: string; color: string; bgColor: string }[] = [
  { key: 'todo', label: 'A Fazer', color: 'border-gray-300', bgColor: 'bg-gray-50' },
  { key: 'in_progress', label: 'Em Andamento', color: 'border-blue-400', bgColor: 'bg-blue-50' },
  { key: 'review', label: 'Em Revisão', color: 'border-purple-400', bgColor: 'bg-purple-50' },
  { key: 'done', label: 'Concluída', color: 'border-green-400', bgColor: 'bg-green-50' },
];

export default function KanbanBoard({
  tasks,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  getProjectName,
  getProjectColor,
}: KanbanBoardProps) {
  const getPriorityIndicator = (priority: Task['priority']) => {
    const colors = {
      low: 'bg-slate-400',
      medium: 'bg-blue-400',
      high: 'bg-orange-400',
      urgent: 'bg-red-500',
    };
    return colors[priority];
  };

  const getPriorityLabel = (priority: Task['priority']) => {
    const labels = { low: 'Baixa', medium: 'Média', high: 'Alta', urgent: 'Urgente' };
    return labels[priority];
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onStatusChange(taskId, status);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {columns.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.key);

        return (
          <div
            key={column.key}
            className={`rounded-xl border-t-4 ${column.color} ${column.bgColor} p-3 min-h-[300px]`}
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
                  Arraste tarefas aqui
                </div>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className={`bg-white rounded-lg p-3 shadow-sm border-2 hover:shadow-md transition cursor-grab active:cursor-grabbing ${
                      getProjectColor ? getProjectColor(task.projectId) : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-sm font-medium text-gray-800 line-clamp-2">{task.title}</h4>
                      <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${getPriorityIndicator(task.priority)}`} title={getPriorityLabel(task.priority)} />
                    </div>

                    {getProjectName && (
                      <p className="text-xs text-gray-500 mb-2 line-clamp-1">📁 {getProjectName(task.projectId)}</p>
                    )}

                    {task.description && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">{task.description}</p>
                    )}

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
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                          {task.sector}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEditTask(task)}
                          className="p-1 text-gray-400 hover:text-blue-600 rounded transition"
                          title="Editar"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1 text-gray-400 hover:text-red-600 rounded transition"
                          title="Excluir"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-50">
                      <p className="text-xs text-gray-500">👤 {task.assignee}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
