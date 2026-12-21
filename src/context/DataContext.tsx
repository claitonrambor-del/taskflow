import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project, Task, Comment, User } from '../types';
import { api } from '../lib/api';

interface DataContextType {
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  users: User[];
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  getProjectTasks: (projectId: string) => Task[];
  getTaskComments: (taskId: string) => Comment[];
  addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Projetos padrão do sistema
const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Extrusora',
    client: 'Produção',
    responsible: 'Claiton Aquino',
    startDate: '2026-01-01',
    endDate: '',
    infinite: true,
    status: 'in_progress',
    priority: 'high',
    description: 'Projeto de manutenção e otimização da linha de extrusão de PVC.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'proj-2',
    name: 'Laminação',
    client: 'Produção',
    responsible: 'Claiton Aquino',
    startDate: '2026-02-01',
    endDate: '',
    infinite: true,
    status: 'in_progress',
    priority: 'high',
    description: 'Melhoria do processo de laminação.',
    createdAt: '2026-02-01T00:00:00.000Z',
  },
  {
    id: 'proj-3',
    name: 'Esquadrias',
    client: 'Produção',
    responsible: 'Claiton Aquino',
    startDate: '2026-01-15',
    endDate: '',
    infinite: true,
    status: 'in_progress',
    priority: 'medium',
    description: 'Melhoria do processo de Esquadrias.',
    createdAt: '2026-01-15T00:00:00.000Z',
  },
  {
    id: 'proj-4',
    name: 'Almoxarifado',
    client: 'Produção',
    responsible: 'Claiton Aquino',
    startDate: '2026-03-01',
    endDate: '',
    infinite: true,
    status: 'planning',
    priority: 'medium',
    description: 'Melhoria do processo de Almoxarifado.',
    createdAt: '2026-03-01T00:00:00.000Z',
  },
];

const DATA_VERSION = '4'; // Incrementar quando os dados padrão mudarem
const DEFAULT_PROJECT_IDS = ['proj-1', 'proj-2', 'proj-3', 'proj-4'];

const DEFAULT_TASKS: Task[] = [
  // Tarefas - Extrusora
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Revisão do plano de manutenção preventiva',
    description: 'Atualizar o cronograma de manutenção preventiva da extrusora principal.',
    sector: 'Manutenção',
    assignee: 'João Pereira',
    status: 'done',
    priority: 'high',
    createdAt: '2026-01-05T00:00:00.000Z',
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Troca de matriz de extrusão',
    description: 'Substituir matriz desgastada pela nova matriz de perfil 40x40mm.',
    sector: 'Produção',
    assignee: 'Marcos Lima',
    status: 'in_progress',
    priority: 'urgent',
    createdAt: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    title: 'Calibração do forno de aquecimento',
    description: 'Calibrar sensores de temperatura do forno de billet.',
    sector: 'Manutenção',
    assignee: 'Pedro Santos',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-01-12T00:00:00.000Z',
  },
  {
    id: 'task-4',
    projectId: 'proj-1',
    title: 'Relatório de produtividade mensal',
    description: 'Compilar dados de produção e gerar relatório de eficiência.',
    sector: 'Qualidade',
    assignee: 'Ana Rodrigues',
    status: 'review',
    priority: 'low',
    createdAt: '2026-01-15T00:00:00.000Z',
  },

  // Tarefas - Laminação
  {
    id: 'task-5',
    projectId: 'proj-2',
    title: 'Inspeção dos cilindros de laminação',
    description: 'Verificar desgaste e rugosidade dos cilindros do laminador.',
    sector: 'Manutenção',
    assignee: 'Ricardo Oliveira',
    status: 'in_progress',
    priority: 'high',
    createdAt: '2026-02-05T00:00:00.000Z',
  },
  {
    id: 'task-6',
    projectId: 'proj-2',
    title: 'Ajuste de espessura das chapas',
    description: 'Calibrar sistema de medição de espessura para tolerância de ±0.05mm.',
    sector: 'Qualidade',
    assignee: 'Luciana Ferreira',
    status: 'todo',
    priority: 'high',
    createdAt: '2026-02-08T00:00:00.000Z',
  },
  {
    id: 'task-7',
    projectId: 'proj-2',
    title: 'Teste de nova liga de alumínio',
    description: 'Realizar testes com liga 6063-T5 no processo de laminação a frio.',
    sector: 'Engenharia',
    assignee: 'Paulo Nascimento',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-02-10T00:00:00.000Z',
  },
  {
    id: 'task-8',
    projectId: 'proj-2',
    title: 'Lubrificação do redutor principal',
    description: 'Trocar óleo do redutor do laminador conforme plano de manutenção.',
    sector: 'Manutenção',
    assignee: 'João Pereira',
    status: 'done',
    priority: 'medium',
    createdAt: '2026-02-12T00:00:00.000Z',
  },

  // Tarefas - Esquadrias
  {
    id: 'task-9',
    projectId: 'proj-3',
    title: 'Desenvolvimento de novo perfil de janela',
    description: 'Criar desenho técnico do novo perfil para linha Premium.',
    sector: 'Engenharia',
    assignee: 'Fernanda Costa',
    status: 'in_progress',
    priority: 'high',
    createdAt: '2026-01-20T00:00:00.000Z',
  },
  {
    id: 'task-10',
    projectId: 'proj-3',
    title: 'Protótipo de porta de correr',
    description: 'Montar protótipo da nova porta de correr 3 folhas.',
    sector: 'Produção',
    assignee: 'Marcos Lima',
    status: 'review',
    priority: 'medium',
    createdAt: '2026-01-25T00:00:00.000Z',
  },
  {
    id: 'task-11',
    projectId: 'proj-3',
    title: 'Cotação de acessórios com fornecedores',
    description: 'Solicitar orçamentos de roldanas, fechaduras e borrachas.',
    sector: 'Compras',
    assignee: 'Camila Rocha',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-02-01T00:00:00.000Z',
  },
  {
    id: 'task-12',
    projectId: 'proj-3',
    title: 'Catálogo comercial atualizado',
    description: 'Atualizar catálogo com novos produtos e especificações técnicas.',
    sector: 'Marketing',
    assignee: 'Juliana Martins',
    status: 'todo',
    priority: 'low',
    createdAt: '2026-02-05T00:00:00.000Z',
  },

  // Tarefas - Almoxarifado
  {
    id: 'task-13',
    projectId: 'proj-4',
    title: 'Inventário geral de matérias-primas',
    description: 'Realizar contagem física de todo estoque de alumínio e insumos.',
    sector: 'Logística',
    assignee: 'André Souza',
    status: 'todo',
    priority: 'high',
    createdAt: '2026-03-05T00:00:00.000Z',
  },
  {
    id: 'task-14',
    projectId: 'proj-4',
    title: 'Implantação de código de barras',
    description: 'Instalar sistema de identificação por código de barras nas prateleiras.',
    sector: 'TI',
    assignee: 'Thiago Barbosa',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-03-08T00:00:00.000Z',
  },
  {
    id: 'task-15',
    projectId: 'proj-4',
    title: 'Reorganização do layout do estoque',
    description: 'Redesenhar layout para otimizar fluxo de entrada e saída de materiais.',
    sector: 'Logística',
    assignee: 'André Souza',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-03-10T00:00:00.000Z',
  },
  {
    id: 'task-16',
    projectId: 'proj-4',
    title: 'Definição de estoque mínimo por item',
    description: 'Estabelecer ponto de pedido e estoque de segurança para cada SKU.',
    sector: 'Logística',
    assignee: 'Patrícia Gomes',
    status: 'todo',
    priority: 'high',
    createdAt: '2026-03-12T00:00:00.000Z',
  },
];

export function DataProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      const [dbProjects, dbTasks] = await Promise.all([api.getProjects(), api.getTasks()]);
      if (cancelled) return;

      let nextProjects = dbProjects ?? [];
      let nextTasks = dbTasks ?? [];
      let nextComments: Comment[] = [];

      // Se o servidor ainda não tiver projetos, semeia os padrões
      if (nextProjects.length === 0) {
        nextProjects = DEFAULT_PROJECTS;
        nextTasks = DEFAULT_TASKS;
        nextComments = [];
        await Promise.all(
          nextProjects.map((p) =>
            api.addProject({
              name: p.name,
              client: p.client,
              responsible: p.responsible,
              startDate: p.startDate,
              endDate: p.endDate,
              infinite: p.infinite,
              status: p.status,
              priority: p.priority,
              description: p.description,
            })
          )
        );
        const created = await api.getProjects();
        const byName = new Map(created.map((p) => [p.name, p.id]));
        const seededTasks = DEFAULT_TASKS.map((t) => ({
          projectId: byName.get(DEFAULT_PROJECTS.find((p) => p.id === t.projectId)?.name ?? '') ?? t.projectId,
          title: t.title,
          description: t.description,
          sector: t.sector,
          assignee: t.assignee,
          status: t.status,
          priority: t.priority,
        }));
        await Promise.all(seededTasks.map((t) => api.addTask(t)));
        const createdTasks = await api.getTasks();
        if (cancelled) return;
        setProjects(created);
        setTasks(createdTasks);
        setInitialized(true);
        return;
      }

      setProjects(nextProjects);
      setTasks(nextTasks);
      setInitialized(true);
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const addProject = (project: Omit<Project, 'id' | 'createdAt'>) => {
    void api.addProject(project).then((saved) => {
      setProjects((prev) => [...prev, saved]);
    });
  };

  const updateProject = (project: Project) => {
    void api.updateProject(project).then((saved) => {
      setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
    });
  };

  const deleteProject = (id: string) => {
    void api.deleteProject(id).then(() => {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setTasks((prev) => prev.filter((t) => t.projectId !== id));
    });
  };

  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    void api.addTask(task).then((saved) => {
      setTasks((prev) => [...prev, saved]);
    });
  };

  const updateTask = (task: Task) => {
    void api.updateTask(task).then((saved) => {
      setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
    });
  };

  const deleteTask = (id: string) => {
    void api.deleteTask(id).then(() => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });
  };

  const getProjectTasks = (projectId: string) => {
    return tasks.filter((t) => t.projectId === projectId);
  };

  const getTaskComments = (taskId: string) => {
    return comments.filter((c) => c.taskId === taskId);
  };

  const addComment = (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    void api.addComment(comment).then((saved) => {
      setComments((prev) => [...prev, saved]);
    });
  };

  return (
    <DataContext.Provider
      value={{
        projects,
        tasks,
        comments,
        users,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        deleteTask,
        getProjectTasks,
        getTaskComments,
        addComment,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  
  // Adicionamos avatarUrl baseado no nome do usuário (serviço ui-avatars.com)
  // Isso fornece uma imagem inicial útil sem precisar de configuração
  context.users.forEach((user) => {
    if (!user.avatarUrl) {
      user.avatarUrl = `https://ui-avatars.com/api?name=${encodeURIComponent(user.name)}&background=6e40c2&color=fff&size=150`;
    }
  });
  
  return context;
}