export type Role = 'admin' | 'manager' | 'director' | 'observer' | 'user';

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  password: string;
  role: Role;
  projectIds?: string[];
  avatarUrl?: string; // URL do avatar (Gravatar ou imagem personalizada)
}

export interface Project {
  id: string;
  name: string;
  client: string; // cliente interno ou área solicitante
  responsible: string; // responsável geral
  startDate: string;
  endDate: string;
  infinite: boolean; // prazo indeterminado/infinito
  status: 'planning' | 'in_progress' | 'paused' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  description?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  sector: string; // setor responsável
  assignee: string; // responsável pela execução
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  endDate?: string; // data final (opcional)
  value?: number | null; // valor em R$ (opcional)
  createdAt: string;
  comments?: Comment[];
  timeSpent?: number; // horas trabalhadas (opcional)
}

export interface Comment {
  id: string;
  taskId: string;
  author: string;
  text: string;
  createdAt: string;
}

export type Page = 'projects' | 'project-detail' | 'tasks' | 'kanban' | 'settings' | 'weekly';
