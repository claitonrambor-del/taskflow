import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Role } from '../types';

const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  manager: 'Gerente de projeto',
  director: 'Direção',
  observer: 'Observador',
  user: 'Usuário comum',
};

const ROLE_STYLES: Record<Role, string> = {
  admin: 'bg-purple-50 text-purple-700 border-purple-200',
  manager: 'bg-blue-50 text-blue-700 border-blue-200',
  director: 'bg-amber-50 text-amber-700 border-amber-200',
  observer: 'bg-gray-50 text-gray-600 border-gray-200',
  user: 'bg-gray-50 text-gray-600 border-gray-200',
};

const PROJECT_COLORS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
];

export default function Settings() {
  const { user, users, addUser, updateUser, clearUsers, refreshUsers } = useAuth();
  const { projects } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('user');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [projectToAdd, setProjectToAdd] = useState('');
  const [memberToAdd, setMemberToAdd] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const canManage = user?.role === 'admin';

  // Garante que a lista reflita o banco no momento em que a tela é aberta.
  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'manager') void refreshUsers();
  }, [user?.role, refreshUsers]);

  if (!canManage && user?.role !== 'manager') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">Acesso restrito</h2>
          <p className="text-sm text-gray-500 mt-1">
            Apenas administradores e gerentes de projeto podem acessar as configurações.
          </p>
        </div>
      </div>
    );
  }

  const openModal = () => {
    setEditingUser(null);
    setName('');
    setPassword('');
    setRole('user');
    setSelectedProjectIds([]);
    setProjectToAdd('');
    setMessage(null);
    setShowForm(true);
  };

  const openEditModal = (u: (typeof users)[number]) => {
    setEditingUser(u.id);
    setName(u.name);
    setPassword(u.password);
    setRole(u.role);
    setSelectedProjectIds(u.projectIds ?? []);
    setProjectToAdd('');
    setMessage(null);
    setShowForm(true);
  };

  const handleAddProjectToUser = () => {
    if (projectToAdd && !selectedProjectIds.includes(projectToAdd)) {
      setSelectedProjectIds((prev) => [...prev, projectToAdd]);
    }
    setProjectToAdd('');
  };

  const handleRemoveProjectFromUser = (projectId: string) => {
    setSelectedProjectIds((prev) => prev.filter((id) => id !== projectId));
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!name.trim() || !password) {
      setMessage({ type: 'error', text: 'Preencha nome e senha.' });
      return;
    }
    if (password.length < 4) {
      setMessage({ type: 'error', text: 'A senha deve ter pelo menos 4 caracteres.' });
      return;
    }

    if (editingUser) {
      const existing = users.find((u) => u.id === editingUser);
      if (!existing) return;
      if (
        users.some(
          (u) => u.id !== editingUser && u.name.toLowerCase() === name.trim().toLowerCase()
        )
      ) {
        setMessage({ type: 'error', text: 'Já existe um usuário com este nome.' });
        return;
      }
      await updateUser({
        ...existing,
        name: name.trim(),
        password,
        role,
        projectIds: selectedProjectIds,
      });
      setMessage({ type: 'success', text: `Usuário ${name.trim()} atualizado com sucesso.` });
      setShowForm(false);
      setEditingUser(null);
      setName('');
      setPassword('');
      setRole('user');
      setSelectedProjectIds([]);
      setProjectToAdd('');
      return;
    }

    const created = await addUser(name, password, role, selectedProjectIds);
    if (!created) {
      setMessage({ type: 'error', text: 'Já existe um usuário com este nome.' });
      return;
    }

    setMessage({ type: 'success', text: `Usuário ${name.trim()} adicionado com sucesso.` });
    setShowForm(false);
    setName('');
    setPassword('');
    setRole('user');
    setSelectedProjectIds([]);
    setProjectToAdd('');
  };

  const handleAddMember = async (projectId: string, userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const ids = target.projectIds ?? [];
    if (ids.includes(projectId)) return;
    try {
      await updateUser({ ...target, projectIds: [...ids, projectId] });
      const projectName = projects.find((p) => p.id === projectId)?.name ?? 'Projeto';
      setMessage({ type: 'success', text: `${target.name} adicionado ao projeto ${projectName}.` });
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message || 'Erro ao salvar o vínculo.' });
    }
    setMemberToAdd((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleRemoveMember = async (projectId: string, userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const password = window.prompt(`Digite a senha para remover ${target.name} do projeto:`);
    if (password === null) return;
    if (password !== '123') {
      setMessage({ type: 'error', text: 'Senha incorreta. O usuário não foi removido.' });
      return;
    }
    try {
      await updateUser({
        ...target,
        projectIds: (target.projectIds ?? []).filter((id) => id !== projectId),
      });
      const projectName = projects.find((p) => p.id === projectId)?.name ?? 'Projeto';
      setMessage({ type: 'success', text: `${target.name} removido do projeto ${projectName}.` });
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message || 'Erro ao salvar o vínculo.' });
    }
  };

  const handleClearUsers = async () => {
    const adminEmail = user.email || user.name;
    const confirmed = confirm(
      `Limpar todos os usuários do sistema?\n\nSomente ${adminEmail} (você) permanecerá cadastrado. Esta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    await clearUsers();
    setMessage({
      type: 'success',
      text: `Todos os usuários foram removidos. Apenas ${adminEmail} permanece no sistema.`,
    });
  };

  const filteredUsers = users.filter((u) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      u.name.toLowerCase().includes(term) ||
      (u.username ?? '').toLowerCase().includes(term) ||
      (u.email ?? '').toLowerCase().includes(term)
    );
  });

  const projectColor = (projectId: string) => {
    const index = projects.findIndex((p) => p.id === projectId);
    return PROJECT_COLORS[(index >= 0 ? index : 0) % PROJECT_COLORS.length];
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Configurações</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {canManage
                ? 'Gerencie os usuários e os vínculos com os projetos do TaskFlow.'
                : 'Usuários e vínculos com os projetos do TaskFlow (somente leitura).'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
            <span className="text-xs text-gray-500">Usuários</span>
            <span className="text-sm font-semibold text-gray-800">{users.length}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
            <span className="text-xs text-gray-500">Projetos</span>
            <span className="text-sm font-semibold text-gray-800">{projects.length}</span>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm border shadow-sm ${
            message.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <svg
            className={`w-5 h-5 shrink-0 ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {message.type === 'success' ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
          </svg>
          <span className="flex-1">{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="opacity-60 hover:opacity-100 transition"
            title="Fechar"
          >
            ✕
          </button>
        </div>
      )}

      {/* Usuários cadastrados */}
      <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Usuários cadastrados</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {users.length} usuário(s) com acesso ao sistema
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <svg
                  className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar usuário..."
                  className="w-full sm:w-56 pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
              {canManage && (
                <button
                  onClick={openModal}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition whitespace-nowrap"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Novo usuário
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-400">
            Nenhum usuário encontrado.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filteredUsers.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 hover:bg-gray-50/80 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
                    <span className="text-sm">{u.name.charAt(0).toUpperCase()}</span>
                    <img
                      src={u.avatarUrl || '/placeholder-user.svg'}
                      alt={u.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {u.name}
                      {u.id === user.id && (
                        <span className="ml-2 text-xs font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                          você
                        </span>
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      {u.username && (
                        <span className="text-xs text-gray-500 truncate">@{u.username}</span>
                      )}
                      {u.email && u.email !== u.username && (
                        <span className="text-xs text-gray-500 truncate">{u.email}</span>
                      )}
                    </div>
                    {u.projectIds && u.projectIds.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {u.projectIds.map((id) => (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1 text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${projectColor(id)}`} />
                            {projects.find((p) => p.id === id)?.name ?? 'Removido'}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {canManage && (
                    <button
                      onClick={() => openEditModal(u)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Editar"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a1 1 0 011.414 1.414L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  )}
                  <span
                    className={`hidden sm:inline-flex text-xs px-2.5 py-1 rounded-full font-medium border ${ROLE_STYLES[u.role]}`}
                  >
                    {ROLE_LABELS[u.role]}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Usuários por projeto */}
      <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Usuários por projeto</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Defina quem participa de cada projeto. Um usuário pode participar de vários projetos.
          </p>
        </div>

        <div className="p-5 sm:p-6 grid gap-4 md:grid-cols-2">
          {projects.map((p) => {
            const members = users.filter((u) => (u.projectIds ?? []).includes(p.id));
            const available = users.filter((u) => !(u.projectIds ?? []).includes(p.id));
            const chosen = memberToAdd[p.id] ?? '';
            return (
              <div
                key={p.id}
                className="flex flex-col border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${projectColor(p.id)}`} />
                    <h3 className="text-sm font-semibold text-gray-800 truncate">{p.name}</h3>
                  </div>
                  <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {members.length} membro(s)
                  </span>
                </div>

                {members.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-3 flex-1 content-start">
                    {members.map((u) => (
                      <span
                        key={u.id}
                        className="group inline-flex items-center gap-1.5 text-xs pl-1 pr-2 py-1 rounded-full bg-gray-50 border border-gray-200 text-gray-700 font-medium"
                      >
                        <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-semibold flex items-center justify-center shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="max-w-[140px] truncate">{u.name}</span>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(p.id, u.id)}
                            className="text-gray-400 hover:text-red-600 transition"
                            title={`Remover ${u.name} do projeto`}
                          >
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 mt-3 flex-1">Nenhum usuário vinculado.</p>
                )}

                {canManage && available.length > 0 && (
                  <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                    <select
                      value={chosen}
                      onChange={(e) => setMemberToAdd((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    >
                      <option value="">Selecione um usuário</option>
                      {available.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAddMember(p.id, chosen)}
                      disabled={!chosen}
                      className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-50 whitespace-nowrap"
                    >
                      Adicionar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Limpar usuários */}
      {canManage && (
        <section className="bg-white border border-red-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h2 className="text-lg font-semibold text-red-700">Limpar usuários</h2>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Remove todos os usuários cadastrados e mantém apenas{' '}
                <span className="font-medium text-gray-700">{user.email || user.name}</span> (usuário atual).
              </p>
            </div>
            <button
              onClick={handleClearUsers}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-lg transition shadow-sm whitespace-nowrap shrink-0"
            >
              Limpar todos os usuários
            </button>
          </div>
        </section>
      )}

      {/* Modal de usuário */}
      {canManage && showForm && (
        <div
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingUser ? 'Editar usuário' : 'Novo usuário'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                title="Fechar"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Nome completo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senha *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Mínimo de 4 caracteres"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de usuário *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Projetos em que participa</label>
                <div className="flex gap-2">
                  <select
                    value={projectToAdd}
                    onChange={(e) => setProjectToAdd(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="">Selecione um projeto</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id} disabled={selectedProjectIds.includes(p.id)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddProjectToUser}
                    disabled={!projectToAdd}
                    className="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-50 whitespace-nowrap"
                  >
                    Adicionar
                  </button>
                </div>

                {selectedProjectIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedProjectIds.map((id) => {
                      const project = projects.find((p) => p.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-medium"
                        >
                          {project?.name ?? 'Projeto removido'}
                          <button
                            type="button"
                            onClick={() => handleRemoveProjectFromUser(id)}
                            className="text-blue-400 hover:text-blue-800 transition"
                            title="Remover"
                          >
                            ✕
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition shadow-sm"
                >
                  {editingUser ? 'Salvar alterações' : 'Adicionar usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
