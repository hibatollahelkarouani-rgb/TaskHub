import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import TaskModal from '../components/tasks/TaskModal';
import { ProjectStatusBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import {
  ArrowLeft,
  Plus,
  UserPlus,
  Users,
  Calendar,
  Pencil,
  Trash2,
  List,
  Columns3,
  MessageSquare,
  AlertCircle,
  Loader2,
  ArrowUpDown,
  GripVertical,
} from 'lucide-react';

function Chip({ active, idle, on, children, onClick }) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -3, scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${active ? on : idle}`}
    >
      {children}
    </motion.button>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('list');

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assignedFilter, setAssignedFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const loadProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data.data || res.data);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 404) {
        setError("Vous n'avez pas accès à ce projet.");
      } else {
        setError('Erreur lors du chargement du projet.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const res = await api.get(`/projects/${id}/tasks`, {
        params: {
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          assigned_to: assignedFilter || undefined,
          sort: sortOrder,
        },
      });
      const list = res.data.data?.data || res.data.data || res.data;
      setTasks(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err.response?.status !== 403) {
        toast.error('Impossible de charger les tâches.');
      }
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  useEffect(() => {
    loadTasks();
  }, [id, statusFilter, priorityFilter, assignedFilter, sortOrder]);

  const handleStatusChange = async (taskId, newStatus) => {
    const previous = [...tasks];
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Statut mis à jour');
    } catch (err) {
      setTasks(previous);
      toast.error(err.response?.status === 403 ? 'Action non autorisée.' : 'Erreur statut.');
    }
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    const idFromTransfer = Number(e.dataTransfer.getData('text/plain'));
    const taskId = idFromTransfer || draggedTaskId;
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== targetStatus) {
      handleStatusChange(taskId, targetStatus);
    }
    setDraggedTaskId(null);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t.id !== taskId));
      toast.success('Tâche supprimée');
    } catch (err) {
      toast.error('Erreur lors de la suppression.');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    setAddingMember(true);
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail });
      toast.success('Membre ajouté !');
      setMemberEmail('');
      setMemberModalOpen(false);
      loadProject();
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Utilisateur introuvable.');
    } finally {
      setAddingMember(false);
    }
  };

  const priorityBorder = (priority) => {
    if (priority === 'high') return 'border-l-4 border-l-rose-500';
    if (priority === 'medium') return 'border-l-4 border-l-amber-400';
    return 'border-l-4 border-l-slate-300';
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
        <p className="font-semibold text-slate-800">{error}</p>
        <Link to="/projects" className="mt-4 inline-block text-sm font-medium text-indigo-600">
          Retour aux projets
        </Link>
      </div>
    );
  }

  const ownerId = project?.owner_id ?? project?.owner?.id;
  const canManage = user?.role === 'admin' || user?.id === ownerId;
  const members = project?.members || [];
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Retour aux projets
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-editorial text-2xl font-bold text-slate-900">{project?.name}</h1>
              <ProjectStatusBadge status={project?.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600">{project?.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" /> Membres :
              </span>
              {members.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 py-0.5 pl-1 pr-2.5 text-xs font-medium text-indigo-800"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-[10px] font-bold text-white">
                    {m.name?.[0]?.toUpperCase()}
                  </span>
                  {m.name}
                </span>
              ))}
            </div>
          </div>

          {canManage && (
            <div className="flex flex-wrap gap-2.5">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setMemberModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <UserPlus className="h-4 w-4" /> Ajouter membre
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setTaskToEdit(null);
                  setTaskModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 hover:bg-violet-600"
              >
                <Plus className="h-4 w-4" /> Nouvelle tâche
              </motion.button>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>
              Progression ({doneCount}/{tasks.length})
            </span>
            <span className="font-bold text-indigo-600">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            active={!statusFilter}
            idle="bg-white text-slate-600 ring-slate-200 hover:bg-slate-100"
            on="bg-indigo-600 text-white ring-indigo-600"
            onClick={() => setStatusFilter('')}
          >
            Tous
          </Chip>
          <Chip
            active={statusFilter === 'todo'}
            idle="bg-slate-50 text-slate-600 ring-slate-200 hover:bg-slate-200"
            on="bg-slate-800 text-white ring-slate-800"
            onClick={() => setStatusFilter(statusFilter === 'todo' ? '' : 'todo')}
          >
            À faire
          </Chip>
          <Chip
            active={statusFilter === 'in_progress'}
            idle="bg-blue-50 text-blue-700 ring-blue-200 hover:bg-blue-100"
            on="bg-blue-600 text-white ring-blue-600"
            onClick={() => setStatusFilter(statusFilter === 'in_progress' ? '' : 'in_progress')}
          >
            En cours
          </Chip>
          <Chip
            active={statusFilter === 'done'}
            idle="bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
            on="bg-emerald-600 text-white ring-emerald-600"
            onClick={() => setStatusFilter(statusFilter === 'done' ? '' : 'done')}
          >
            Terminé
          </Chip>

          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />

          <Chip
            active={!priorityFilter}
            idle="bg-white text-slate-600 ring-slate-200 hover:bg-slate-100"
            on="bg-indigo-600 text-white ring-indigo-600"
            onClick={() => setPriorityFilter('')}
          >
            Priorités
          </Chip>
          <Chip
            active={priorityFilter === 'low'}
            idle="bg-slate-50 text-slate-600 ring-slate-200 hover:bg-slate-200"
            on="bg-slate-600 text-white ring-slate-600"
            onClick={() => setPriorityFilter(priorityFilter === 'low' ? '' : 'low')}
          >
            Basse
          </Chip>
          <Chip
            active={priorityFilter === 'medium'}
            idle="bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100"
            on="bg-amber-500 text-white ring-amber-500"
            onClick={() => setPriorityFilter(priorityFilter === 'medium' ? '' : 'medium')}
          >
            Moyenne
          </Chip>
          <Chip
            active={priorityFilter === 'high'}
            idle="bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100"
            on="bg-rose-600 text-white ring-rose-600"
            onClick={() => setPriorityFilter(priorityFilter === 'high' ? '' : 'high')}
          >
            Haute
          </Chip>

          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />

          <Chip
            active={!assignedFilter}
            idle="bg-white text-slate-600 ring-slate-200 hover:bg-violet-50"
            on="bg-violet-600 text-white ring-violet-600"
            onClick={() => setAssignedFilter('')}
          >
            Membres
          </Chip>
          {members.map((m) => (
            <Chip
              key={m.id}
              active={String(assignedFilter) === String(m.id)}
              idle="bg-violet-50 text-violet-800 ring-violet-200 hover:bg-violet-100"
              on="bg-violet-600 text-white ring-violet-600"
              onClick={() =>
                setAssignedFilter(String(assignedFilter) === String(m.id) ? '' : String(m.id))
              }
            >
              {m.name}
            </Chip>
          ))}

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortOrder === 'asc' ? 'Échéance ↑' : 'Échéance ↓'}
          </motion.button>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'list' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            <List className="h-4 w-4" /> Liste
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'kanban' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            <Columns3 className="h-4 w-4" /> Kanban
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            Aucune tâche trouvée.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex flex-col gap-3 p-4 hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between ${priorityBorder(task.priority)}`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/tasks/${task.id}`}
                      state={{ task }}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </Link>
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                        {(task.assignee?.name || '?')[0].toUpperCase()}
                      </span>
                      {task.assignee?.name || 'Non assignée'}
                    </span>
                    {task.due_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {String(task.due_date).slice(0, 10)}
                      </span>
                    )}
                    <Link
                      to={`/tasks/${task.id}`}
                      state={{ task }}
                      className="inline-flex items-center gap-1 text-indigo-600"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Commentaires
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none hover:border-indigo-400 focus:border-indigo-500"
                  >
                    <option value="todo">À faire</option>
                    <option value="in_progress">En cours</option>
                    <option value="done">Terminé</option>
                  </select>

                  {canManage && (
                    <>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setTaskToEdit(task);
                          setTaskModalOpen(true);
                        }}
                        className="rounded-lg bg-indigo-50 p-2 text-indigo-600 hover:bg-indigo-600 hover:text-white"
                        title="Modifier"
                      >
                        <Pencil className="h-4 w-4" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDeleteTask(task.id)}
                        className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {[
            { key: 'todo', label: 'À faire' },
            { key: 'in_progress', label: 'En cours' },
            { key: 'done', label: 'Terminé' },
          ].map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            const isOver = dragOverCol === col.key;
            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.key);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.key)}
                className={`min-h-[260px] rounded-2xl border p-4 ${
                  isOver
                    ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-slate-100/70'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">{col.label}</h3>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTaskId(task.id);
                        e.dataTransfer.setData('text/plain', String(task.id));
                      }}
                      onDragEnd={() => {
                        setDraggedTaskId(null);
                        setDragOverCol(null);
                      }}
                      className={`cursor-grab rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:shadow-md ${priorityBorder(task.priority)} ${
                        draggedTaskId === task.id ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="h-4 w-4 text-slate-300" />
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <StatusBadge status={task.status} />
                      </div>
                      <Link
                        to={`/tasks/${task.id}`}
                        state={{ task }}
                        className="block text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {task.title}
                      </Link>
                      {task.assignee?.name && (
                        <p className="mt-1.5 text-xs text-slate-500">Assignée à : {task.assignee.name}</p>
                      )}
                      {canManage && (
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => {
                              setTaskToEdit(task);
                              setTaskModalOpen(true);
                            }}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
                          >
                            Supprimer
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        projectId={id}
        members={members}
        taskToEdit={taskToEdit}
        onSaved={loadTasks}
      />

      <Modal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title="Ajouter un membre"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="membre@exemple.com"
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {memberError && <p className="mt-1 text-xs text-rose-600">{memberError}</p>}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={addingMember}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600"
            >
              {addingMember && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}