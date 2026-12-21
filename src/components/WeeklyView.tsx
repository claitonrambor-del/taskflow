import React, { useState, useEffect } from 'react';
import { Task, Project } from '../types';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

interface WeeklyViewProps {
  projectId?: string;
  onClose: () => void;
}

const STATUS_COLORS = {
  todo: 'bg-gray-300',
  in_progress: 'bg-blue-400',
  review: 'bg-purple-400',
  done: 'bg-green-400',
};

const PRIORITY_COLORS = {
  low: 'bg-slate-400',
  medium: 'bg-blue-400',
  high: 'bg-orange-400',
  urgent: 'bg-red-500',
}

export default function WeeklyView({ projectId, onClose }: WeeklyViewProps) {
  const { tasks, projects } = useData();
  const { user } = useAuth();

  // Filtrar tarefas pelo projeto (se especificado) e usuário
  const allTasks = projectId
    ? tasks.filter((t) => t.projectId === projectId)
    : tasks;

  const userTasks = allTasks.filter((t) => t.assignee === user?.name);

  // Get the start of the week (Monday)
  const TODAY = new Date();
  const day = TODAY.getDay();
  const monday = new Date(TODAY);
  monday.setDate(TODAY.getDate() - (day === 0 ? 6 : day - 1));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  // Generate day headers (Monday to Sunday)
  const days: Array<{ date: Date; label: string; dayNumber: number }> = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    days.push({
      date,
      label: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
      dayNumber: date.getDate(),
    });
  }

  // Group tasks by their end date falling on each day
  const tasksByDay: Array<{ day: typeof days[0]; tasks: Task[] }> = days.map((day) => {
    const dayStart = new Date(day.date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day.date);
    dayEnd.setHours(23, 59, 59, 999);

    const dayTasks = userTasks.filter((t) => {
      if (!t.endDate) return false;
      const taskDate = new Date(`${t.endDate}T00:00:00`);
      return taskDate >= dayStart && taskDate <= dayEnd;
    });

    return {
      day,
      tasks: dayTasks,
    };
  });

  const totalTasks = tasksByDay.reduce((sum, d) => sum + d.tasks.length, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {projectId ? 'Semana de ' : ''}Visão Semanal
        </h1>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition"
          title="Fechar"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 bg-gray-200 mb-4">
        {days.map((day) => (
          <div
            key={day.dayNumber}
            className="py-2 text-xs font-medium text-gray-600 border border-gray-200"
          >
            {day.label}
          </div>
        ))}
      </div>

      {/* Tasks per day */}
      {tasksByDay.length > 0 ? (
        tasksByDay.map((dayData) => {
          const day = dayData.day;
          const dayTasks = dayData.tasks;

          return (
            <div key={day.dayNumber} className="grid grid-cols-7 gap-2 pb-4">
              <div key="header" className="col-span-7 py-2 text-xs font-medium text-gray-600 border border-gray-200 bg-gray-50">
                {day.label} {day.dayNumber}
              </div>
              {days.map((d) => {
                const matchingTasks = dayTasks.filter((t) => {
                  if (!t.endDate) return false;
                  const taskDate = new Date(`${t.endDate}T00:00:00`);
                  return d.dayNumber === taskDate.getDate() && d.label === day.label;
                });

                return matchingTasks.length > 0 ? (
                  <div
                    key={d.dayNumber}
                    className="col-span-1 rounded-t border"
                  >
                    {matchingTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`bg-white rounded-b p-1 shadow-sm cursor-pointer hover:bg-gray-100 transition ${PRIORITY_COLORS[task.priority]}`}
                      >
                        <div className="text-xs line-clamp-1">{task.title}</div>
                        <div className="text-caption text-xs text-gray-500">
                          {task.sector} • {task.assignee}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null;
              })}
            </div>
          );
        })
      ) : (
        <div className="col-span-7 py-8 text-center text-gray-400">
          {projectId ? 'Nenhuma tarefa neste projeto' : 'Nenhuma tarefa atribuída'}
        </div>
      )}
    </div>
  );
}