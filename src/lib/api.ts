import { Project, Task, User, Comment } from '../types';

const BASE = '/api';

async function req<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = 'Erro de comunicação com o servidor';
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // mantém mensagem padrão
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const api = {
  // Auth / users
  getUsers: () => req<User[]>('GET', '/users'),
  login: (identifier: string, password: string) =>
    req<User>('POST', '/login', { identifier, password }),
  addUser: (
    name: string,
    password: string,
    role: string,
    projectIds: string[],
    username?: string
  ) => req<User>('POST', '/users', { name, username, password, role, projectIds }),
  updateUser: (user: User) => req<User>('PUT', `/users/${user.id}`, user),
  clearUsers: (keepId: string) => req<User[]>('DELETE', `/users?keep=${keepId}`),

  // Projects
  getProjects: () => req<Project[]>('GET', '/projects'),
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) =>
    req<Project>('POST', '/projects', project),
  updateProject: (project: Project) => req<Project>('PUT', `/projects/${project.id}`, project),
  deleteProject: (id: string) => req<boolean>('DELETE', `/projects/${id}`),

  // Tasks
  getTasks: () => req<Task[]>('GET', '/tasks'),
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => req<Task>('POST', '/tasks', task),
  updateTask: (task: Task) => req<Task>('PUT', `/tasks/${task.id}`, task),
  deleteTask: (id: string) => req<boolean>('DELETE', `/tasks/${id}`),

  // Comments
  getTaskComments: (taskId: string) => req<Comment[]>('GET', `/tasks/${taskId}/comments`),
  addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => req<Comment>('POST', `/tasks/${comment.taskId}/comments`, comment),
};