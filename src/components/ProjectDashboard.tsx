import React from 'react';
import { Task } from '../types';

interface ProjectDashboardProps {
  tasks: Task[];
}

const TODAY = new Date().setHours(0, 0, 0, 0);

const parseDate = (value?: string) =>
  value ? new Date(`${value}T00:00:00`).getTime() : null;

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const STATUS_META: Record<Task['status'], { label: string; bar: string; dot: string; text: string; bg: string }> = {
  todo: { label: 'A Fazer', bar: 'bg-gray-400', dot: 'bg-gray-400', text: 'text-gray-700', bg: 'bg-gray-50' },
  in_progress: { label: 'Em Andamento', bar: 'bg-blue-500', dot: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
  review: { label: 'Em Revisão', bar: 'bg-purple-500', dot: 'bg-purple-500', text: 'text-purple-700', bg: 'bg-purple-50' },
  done: { label: 'Concluída', bar: 'bg-green-500', dot: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50' },
};

const PRIORITY_LABEL: Record<Task['priority'], string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  urgent: 'Urgente',
};

const PRIORITY_COLOR: Record<Task['priority'], string> = {
  low: 'bg-slate-400',
  medium: 'bg-blue-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500',
};

export default function ProjectDashboard({ tasks }: ProjectDashboardProps) {
  const totalTasks = tasks.length;
  const countByStatus = (status: Task['status']) => tasks.filter((t) => t.status === status).length;

  const doneTasks = countByStatus('done');
  const inProgressTasks = countByStatus('in_progress');
  const reviewTasks = countByStatus('review');
  const todoTasks = countByStatus('todo');

  const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const overdueTasks = tasks.filter((t) => {
    const due = parseDate(t.endDate);
    return due !== null && due < TODAY && t.status !== 'done';
  });

  const totalValue = tasks.reduce((sum, t) => sum + (t.value ?? 0), 0);
  const doneValue = tasks
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.value ?? 0), 0);
  const pendingValue = totalValue - doneValue;

  const priorityOrder: Task['priority'][] = ['urgent', 'high', 'medium', 'low'];
  const priorityCounts = priorityOrder.map((priority) => ({
    priority,
    count: tasks.filter((t) => t.priority === priority).length,
  }));

  // Distribuição por setor
  const sectors = Object.values(
    tasks.reduce((acc, task) => {
      const sector = task.sector || 'Sem setor';
      if (!acc[sector]) {
        acc[sector] = { name: sector, total: 0, done: 0 };
      }
      acc[sector].total += 1;
      if (task.status === 'done') acc[sector].done += 1;
      return acc;
    }, {} as Record<string, { name: string; total: number; done: number }>)
  ).sort((a, b) => b.total - a.total);

  // Próximos prazos (tarefas não concluídas com data final)
  const upcoming = tasks
    .filter((t) => t.status !== 'done' && t.endDate)
    .sort((a, b) => (parseDate(a.endDate) ?? 0) - (parseDate(b.endDate) ?? 0))
    .slice(0, 6);

  const kpis = [
    { label: 'Total de Tarefas', value: totalTasks, hint: `${todoTasks + inProgressTasks + reviewTasks} em aberto`, icon: '📋', color: 'bg-blue-500' },
    { label: 'Concluídas', value: doneTasks, hint: `${progress}% do total`, icon: '✅', color: 'bg-green-500' },
    { label: 'Em Andamento', value: inProgressTasks, hint: `${reviewTasks} em revisão`, icon: '🔄', color: 'bg-cyan-500' },
    { label: 'Atrasadas', value: overdueTasks.length, hint: overdueTasks.length === 0 ? 'Nenhum atraso' : 'Requer atenção', icon: '⚠️', color: 'bg-red-500' },
    { label: 'Valor Total', value: formatCurrency(totalValue), hint: `Concluído: ${formatCurrency(doneValue)} | Pendente: ${formatCurrency(pendingValue)}`, icon: '💰', color: 'bg-emerald-500' },
  ];

  // Função para exportar dados do dashboard
  const exportDashboardData = () => {
    const data = {
      totalTasks,
      doneTasks,
      inProgressTasks,
      reviewTasks,
      todoTasks,
      progress,
      overdueTasks: overdueTasks.length,
      totalValue,
      doneValue,
      pendingValue,
      kpis,
      sectors,
      priorityCounts,
      upcoming,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-dashboard-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (totalTasks === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
        <div className="text-4xl mb-3">📊</div>
        <h3 className="text-lg font-medium text-gray-800 mb-1">Dashboard do projeto</h3>
        <p className="text-gray-500 text-sm">
          Cadastre tarefas neste projeto para acompanhar os indicadores aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Export button */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={exportDashboardData}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition shadow-sm"
          aria-label="Exportar dados do dashboard"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14-4a2 2 0 002 2v4a2 2 0 01-2 2m0-6a2 2 0 01-2-2H7a2 2 0 01-2-2v4a2 2 0 012 2m7-3a2 2 0 012 2h2a2 2 0 012-2m-7 3a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 012 2" />
          </svg>
          Exportar
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition">
            <div className="flex items-start justify-between">
              <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center text-lg">
                {kpi.icon}
              </div>
              <div className={`w-2 h-2 rounded-full ${kpi.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-800 mt-3">{kpi.value}</div>
            <div className="text-xs font-medium text-gray-600 mt-0.5">{kpi.label}</div>
            <div className="text-xs text-gray-400 mt-1">{kpi.hint}</div>
          </div>
        ))}
      </div>

      {/* Progresso */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Progresso das Tarefas</h2>
          <span className="text-2xl font-bold text-gray-800">{progress}%</span>
        </div>
        <div className="flex gap-1 h-4 rounded-full overflow-hidden bg-gray-100">
          {(['done', 'in_progress', 'review', 'todo'] as Task['status'][]).map((status) => {
            const count = countByStatus(status);
            if (count === 0) return null;
            return (
              <div
                key={status}
                className={`${STATUS_META[status].bar} transition-all`}
                style={{ width: `${(count / totalTasks) * 100}%` }}
                title={`${STATUS_META[status].label}: ${count}`}
              />
            );
          })}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {(['todo', 'in_progress', 'review', 'done'] as Task['status'][]).map((status) => (
            <div key={status} className={`${STATUS_META[status].bg} rounded-lg px-3 py-2`}>
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${STATUS_META[status].dot}`} />
                <span className="text-xs text-gray-600">{STATUS_META[status].label}</span>
              </div>
              <div className={`text-lg font-bold ${STATUS_META[status].text}`}>
                {countByStatus(status)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Tarefas por setor */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Tarefas por Setor</h2>
          {sectors.length === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">Nenhum setor registrado</p>
          ) : (
            <div className="space-y-4">
              {sectors.map((sector) => {
                const sectorProgress = sector.total > 0 ? Math.round((sector.done / sector.total) * 100) : 0;
                return (
                  <div key={sector.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">{sector.name}</span>
                      <span className="text-gray-500">
                        {sector.done}/{sector.total} • {sectorProgress}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${sectorProgress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <h3 className="text-sm font-semibold text-gray-800 mt-6 mb-3">Prioridades</h3>
          <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-gray-100">
            {priorityCounts.map(({ priority, count }) => {
              if (count === 0) return null;
              return (
                <div
                  key={priority}
                  className={`${PRIORITY_COLOR[priority]} transition-all`}
                  style={{ width: `${(count / totalTasks) * 100}%` }}
                  title={`${PRIORITY_LABEL[priority]}: ${count}`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
            {priorityCounts.map(({ priority, count }) => (
              <div key={priority} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${PRIORITY_COLOR[priority]}`} />
                <span className="text-xs text-gray-600">
                  {PRIORITY_LABEL[priority]} ({count})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Financeiro */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Valores do Projeto</h2>
          {totalValue === 0 ? (
            <p className="text-gray-400 text-sm py-4 text-center">
              Nenhuma tarefa com valor informado
            </p>
          ) : (
            <>
              <div className="text-3xl font-bold text-gray-800">{formatCurrency(totalValue)}</div>
              <p className="text-xs text-gray-500 mt-1">Total estimado nas tarefas</p>

              <div className="mt-4 h-3 rounded-full overflow-hidden bg-gray-100 flex">
                <div
                  className="bg-green-500 transition-all"
                  style={{ width: `${(doneValue / totalValue) * 100}%` }}
                  title={`Concluído: ${formatCurrency(doneValue)}`}
                />
                <div
                  className="bg-blue-500 transition-all"
                  style={{ width: `${(pendingValue / totalValue) * 100}%` }}
                  title={`Pendente: ${formatCurrency(pendingValue)}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="rounded-lg bg-green-50 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                    <span className="text-xs text-gray-600">Concluído</span>
                  </div>
                  <div className="text-sm font-semibold text-green-700 mt-1">
                    {formatCurrency(doneValue)}
                  </div>
                </div>
                <div className="rounded-lg bg-blue-50 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="text-xs text-gray-600">Pendente</span>
                  </div>
                  <div className="text-sm font-semibold text-blue-700 mt-1">
                    {formatCurrency(pendingValue)}
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Próximos prazos */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Próximos Prazos</h2>
          <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">
            {upcoming.length}
          </span>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-gray-400 text-sm py-4 text-center">
            Nenhuma tarefa em aberto com data final definida
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {upcoming.map((task) => {
              const due = parseDate(task.endDate)!;
              const days = Math.round((due - TODAY) / 86400000);
              const overdue = days < 0;
              return (
                <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-800 text-sm truncate">{task.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_META[task.status].bg} ${STATUS_META[task.status].text}`}>
                        {STATUS_META[task.status].label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {task.sector} • {task.assignee}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-medium ${overdue ? 'text-red-600' : 'text-gray-800'}`}>
                      {new Date(due).toLocaleDateString('pt-BR')}
                    </p>
                    <p className={`text-xs ${overdue ? 'text-red-500' : 'text-gray-500'}`}>
                      {overdue
                        ? `${Math.abs(days)} dia(s) em atraso`
                        : days === 0
                          ? 'Vence hoje'
                          : `Em ${days} dia(s)`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}