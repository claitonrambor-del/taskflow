import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import TaskForm from './TaskForm';
import KanbanBoard from './KanbanBoard';

export default function Tasks() {
  const { tasks, projects, updateTask, deleteTask } = useData();
  const { user } = useAuth();
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const myTasks = tasks.filter((t) => t.assignee === user?.name);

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

  const getProjectName = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.name || 'Projeto removido';
  };

  const getProjectColor = (projectId: string) => {
    const index = projects.findIndex((p) => p.id === projectId);
    if (index < 0) return 'border-gray-200';
    return borderColors[index % borderColors.length];
  };

  const handleSaveTask = (data: Omit<Task, 'id' | 'createdAt'>) => {
    if (editingTask) {
      updateTask({ ...editingTask, ...data });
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Minhas Tarefas</h1>
        <p className="text-gray-500 mt-1">
          Tarefas atribuídas a você em todos os projetos
        </p>
      </div>

      {myTasks.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="text-4xl mb-4">✅</div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">Nenhuma tarefa atribuída</h3>
          <p className="text-gray-500 text-sm">Você não possui tarefas no momento.</p>
        </div>
      ) : (
        <KanbanBoard
          tasks={myTasks}
          onStatusChange={handleStatusChange}
          onEditTask={(task) => { setEditingTask(task); setShowTaskForm(true); }}
          onDeleteTask={handleDeleteTask}
          getProjectName={getProjectName}
          getProjectColor={getProjectColor}
        />
      )}

      {showTaskForm && editingTask && (
        <TaskForm
          projectId={editingTask.projectId}
          task={editingTask}
          onSave={handleSaveTask}
          onCancel={() => { setShowTaskForm(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}