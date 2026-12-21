import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data.json');
const DIST_DIR = path.join(__dirname, '..', 'dist');

function norm(v) {
  return String(v ?? '').trim().toLowerCase();
}

function load() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
    };
  } catch {
    return { users: [], projects: [], tasks: [], comments: [] };
  }
}

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

const DEFAULT_USERS = [
  {
    id: '1',
    name: 'Administrador',
    username: 'admin',
    email: 'admin@taskflow.com',
    password: 'Wigga2026',
    role: 'admin',
    projectIds: [],
  },
];

const db = load();
if (db.users.length === 0) {
  db.users = DEFAULT_USERS;
  save();
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

function ok(res, value) {
  res.json(value);
}

async function hashPassword(password) {
  // Se já é um hash bcrypt (ex.: senha existente reenviada pela tela de
  // configurações), mantém como está para não quebrar o login.
  if (typeof password === 'string' && password.startsWith('$2')) {
    return password;
  }
  return bcrypt.hash(String(password), 10);
}

async function passwordMatches(stored, provided) {
  if (typeof stored !== 'string' || typeof provided !== 'string') return false;
  if (stored.startsWith('$2')) {
    try {
      return await bcrypt.compare(provided, stored);
    } catch {
      return false;
    }
  }
  return stored === provided;
}

// ---------- Auth / users ----------

app.get('/api/users', (req, res) => ok(res, db.users));

app.post('/api/login', async (req, res) => {
  const { identifier, password } = req.body || {};
  const id = norm(identifier);
  const found = db.users.find(
    (u) =>
      norm(u.username) === id || norm(u.email) === id || norm(u.name) === id
  );
  if (!found || !(await passwordMatches(found.password, password))) {
    return res.status(401).json({ error: 'Usuário ou senha incorretos' });
  }
  ok(res, found);
});

app.post('/api/users', async (req, res) => {
  const { name, username, password, role, projectIds } = req.body || {};
  const trimmed = String(name ?? '').trim();
  const user = String(username ?? '').trim();
  if (!trimmed || !password) {
    return res.status(400).json({ error: 'Nome e senha são obrigatórios' });
  }
  if (db.users.some((u) => norm(u.name) === norm(trimmed))) {
    return res.status(409).json({ error: 'Já existe um usuário com este nome' });
  }
  if (user && db.users.some((u) => norm(u.username) === norm(user))) {
    return res
      .status(409)
      .json({ error: 'Já existe um usuário com este nome de usuário' });
  }
  const newUser = {
    id: randomUUID(),
    name: trimmed,
    username: user,
    email: '',
    password: await hashPassword(password),
    role: role || 'user',
    projectIds: Array.isArray(projectIds) ? projectIds : [],
  };
  db.users.push(newUser);
  save();
  ok(res, newUser);
});

app.put('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx < 0) return res.status(404).json({ error: 'Usuário não encontrado' });
  const body = req.body || {};
  const updated = { ...db.users[idx], ...body, id };
  if (updated.password && !updated.password.startsWith('$2')) {
    updated.password = await hashPassword(updated.password);
  }
  const clash = db.users.some(
    (u) =>
      u.id !== id &&
      norm(u.username) &&
      norm(u.username) === norm(updated.username)
  );
  if (clash) {
    return res
      .status(409)
      .json({ error: 'Já existe um usuário com este nome de usuário' });
  }
  db.users[idx] = updated;
  save();
  ok(res, updated);
});

app.delete('/api/users', (req, res) => {
  const keepId = req.query.keep;
  db.users = db.users.filter((u) => u.id === keepId);
  save();
  ok(res, db.users);
});

// ---------- Projects ----------

app.get('/api/projects', (req, res) => ok(res, db.projects));

app.post('/api/projects', (req, res) => {
  const newProject = {
    ...req.body,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.projects.push(newProject);
  save();
  ok(res, newProject);
});

app.put('/api/projects/:id', (req, res) => {
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Projeto não encontrado' });
  db.projects[idx] = { ...db.projects[idx], ...req.body, id: req.params.id };
  save();
  ok(res, db.projects[idx]);
});

app.delete('/api/projects/:id', (req, res) => {
  db.projects = db.projects.filter((p) => p.id !== req.params.id);
  db.tasks = db.tasks.filter((t) => t.projectId !== req.params.id);
  save();
  ok(res, true);
});

// ---------- Tasks ----------

app.get('/api/tasks', (req, res) => ok(res, db.tasks));

app.post('/api/tasks', (req, res) => {
  const newTask = {
    ...req.body,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.tasks.push(newTask);
  save();
  ok(res, newTask);
});

app.put('/api/tasks/:id', (req, res) => {
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body, id: req.params.id };
  save();
  ok(res, db.tasks[idx]);
});

app.delete('/api/tasks/:id', (req, res) => {
  db.tasks = db.tasks.filter((t) => t.id !== req.params.id);
  db.comments = db.comments.filter((c) => c.taskId !== req.params.id);
  save();
  ok(res, true);
});

// ---------- Comments ----------

app.get('/api/tasks/:taskId/comments', (req, res) => {
  const taskComments = db.comments.filter((c) => c.taskId === req.params.taskId);
  ok(res, taskComments);
});

app.post('/api/tasks/:taskId/comments', (req, res) => {
  const { author, text } = req.body || {};
  if (!author || !text) {
    return res.status(400).json({ error: 'Autor e texto são obrigatórios' });
  }
  const newComment = {
    id: randomUUID(),
    taskId: req.params.taskId,
    author,
    text,
    createdAt: new Date().toISOString(),
  };
  db.comments.push(newComment);
  save();
  ok(res, newComment);
});

// ---------- Static frontend (produção) ----------

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TaskFlow server running at http://localhost:${PORT}`);
});
