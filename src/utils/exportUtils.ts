import { useData } from '../context/DataContext';
import { jsPDF } from 'jspdf';

// Helper para formatar data pt-BR
const formatDateBR = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('pt-BR');
};

// Helper para formatar currency pt-BR
const formatCurrencyBR = (value?: number | null) => {
  if (value === null || value === undefined) return 'R$ 0,00';
  if (typeof value === 'number') return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return 'R$ 0,00';
};

// Export tasks to CSV
export function exportTasksToCSV() {
  const { tasks, projects } = useData();
  
  if (!tasks || tasks.length === 0) {
    alert('Nenhuma tarefa para exportar.');
    return;
  }

  // Cabeçalhos
  const headers = ['ID', 'Título', 'Projeto', 'Setor', 'Responsável', 'Status', 'Prioridade', 'Valor', 'Data Criação'];
  
  // Linhas de dados
  const rows = tasks.map((task) => [
    task.id,
    task.title,
    projects.find((p) => p.id === task.projectId)?.name || 'N/A',
    task.sector || '',
    task.assignee || '',
    task.status,
    task.priority || '',
    task.value !== null ? (typeof task.value === 'number' ? task.value.toLocaleString('pt-BR') : '') : '',
    new Date(task.createdAt).toLocaleDateString('pt-BR'),
  ]);

  // Converter para CSV
  const csvContent = [
    headers.join(';'),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(';'))
  ].join('\n');

  // Download usando anchor nativo
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `taskflow-tasks-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Export projects to CSV
export function exportProjectsToCSV() {
  const { projects, tasks } = useData();
  
  if (!projects || projects.length === 0) {
    alert('Nenhum projeto para exportar.');
    return;
  }

  const headers = ['ID', 'Nome', 'Cliente', 'Responsável', 'Status', 'Prioridade', 'Data Início', 'Data Fim', 'Tarefas Total', 'Tarefas Concluídas'];
  
  const rows = projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);
    return [
      project.id,
      project.name,
      project.client || '',
      project.responsible || '',
      project.status,
      project.priority || '',
      new Date(project.startDate).toLocaleDateString('pt-BR'),
      project.endDate ? new Date(project.endDate).toLocaleDateString('pt-BR') : 'Sem prazo',
      projectTasks.length,
      projectTasks.filter((t) => t.status === 'done').length,
    ];
  });

  const csvContent = [
    headers.join(';'),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(';'))
  ].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `taskflow-projects-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Export data to JSON (dashboard style)
export function exportDashboardToJSON() {
  const { tasks, projects } = useData();
  
  if (!tasks || tasks.length === 0) {
    alert('Nenhum dado para exportar.');
    return;
  }

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const reviewTasks = tasks.filter((t) => t.status === 'review').length;
  const todoTasks = tasks.filter((t) => t.status === 'todo').length;
  
  const totalValue = tasks.reduce((sum, t) => sum + (t.value ?? 0), 0);
  const doneValue = tasks
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.value ?? 0), 0);
  const pendingValue = totalValue - doneValue;

  const data = {
    exportInfo: {
      generatedAt: new Date().toISOString(),
      totalTasks,
      totalValue,
    },
    tasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      sector: t.sector,
      assignee: t.assignee,
      status: t.status,
      priority: t.priority,
      endDate: t.endDate,
      value: t.value,
      projectId: t.projectId,
      projectName: projects.find((p) => p.id === t.projectId)?.name,
    })),
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      client: p.client,
      responsible: p.responsible,
      status: p.status,
      priority: p.priority,
      startDate: p.startDate,
      endDate: p.endDate,
      infinite: p.infinite,
      description: p.description,
    })),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `taskflow-full-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// Export tasks to PDF
export function exportTasksToPDF() {
  const { tasks, projects } = useData();
  
  if (!tasks || tasks.length === 0) {
    alert('Nenhuma tarefa para exportar.');
    return;
  }

  const doc = new jsPDF();

  // Título
  doc.setFontSize(18);
  doc.setTextColor(0, 51, 102);
  doc.text('TaskFlow - Relatório de Tarefas', 14, 20);

  // Informações de resumo
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  doc.text(`Total: ${totalTasks} | Concluídas: ${doneTasks}`, 14, 30);

  // Cabeçalhos da tabela
  const headers = ['ID', 'Título', 'Projeto', 'Setor', 'Responsável', 'Status', 'Prioridade', 'Valor'];
  const colWidths = [12, 60, 35, 25, 25, 20, 18, 20];
  
  // Dados da tabela
  const rows = tasks.map((task) => [
    task.id.substring(0, 8),
    task.title.substring(0, 25),
    projects.find((p) => p.id === task.projectId)?.name || 'N/A',
    task.sector || '',
    task.assignee || '',
    task.status,
    task.priority || '',
    formatCurrencyBR(task.value),
  ]);

  // Adicionar tabela
  (doc as any).autoTable({
    head: [headers],
    body: rows,
    startY: 35,
    columnWidth: colWidths,
    theme: 'grid',
    margin: { left: 10, right: 10 },
  });

  // Salvar
  const pdfOutput = `taskflow-tasks-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(pdfOutput);
}

// Export projects to PDF
export function exportProjectsToPDF() {
  const { projects, tasks } = useData();
  
  if (!projects || projects.length === 0) {
    alert('Nenhum projeto para exportar.');
    return;
  }

  const doc = new jsPDF();

  // Título
  doc.setFontSize(18);
  doc.setTextColor(0, 51, 102);
  doc.text('TaskFlow - Relatório de Projetos', 14, 20);

  // Informações de resumo
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const totalProjects = projects.length;
  doc.text(`Total de Projetos: ${totalProjects}`, 14, 30);

  // Cabeçalhos da tabela
  const headers = ['ID', 'Nome', 'Cliente', 'Responsável', 'Status', 'Prioridade', 'Data Início', 'Tarefas'];
  const colWidths = [12, 60, 35, 30, 22, 18, 25, 15];
  
  // Dados da tabela
  const rows = projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);
    return [
      project.id.substring(0, 8),
      project.name.substring(0, 28),
      project.client || '',
      project.responsible || '',
      project.status,
      project.priority || '',
      formatDateBR(project.startDate),
      projectTasks.length,
    ];
  });

  // Adicionar tabela
  (doc as any).autoTable({
    head: [headers],
    body: rows,
    startY: 35,
    columnWidth: colWidths,
    theme: 'grid',
    margin: { left: 10, right: 10 },
  });

  // Salvar
  const pdfOutput = `taskflow-projects-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(pdfOutput);
}