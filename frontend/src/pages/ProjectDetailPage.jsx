import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Retour aux projets
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{project?.name}</h1>
              <ProjectStatusBadge status={project?.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600">{project?.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" /> Membres :
              </span>
              {members.map((m) => (
                <span key={m.id} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-0.5 pl-1 pr-2.5 text-xs font-medium text-slate-700">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {m.name?.[0]?.toUpperCase()}
                  </span>
                  {m.name}
                </span>
              ))}
            </div>
          </div>

          {canManage && (
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setMemberModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700"
              >
                <UserPlus className="h-4 w-4" /> Ajouter membre
              </button>
              <button
                onClick={() => {
                  setTaskToEdit(null);
                  setTaskModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Nouvelle tâche
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>Progression ({doneCount}/{tasks.length})</span>
            <span className="font-bold text-indigo-600">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="">Tous les statuts</option>
            <option value="todo">À faire</option>
            <option value="in_progress">En cours</option>
            <option value="done">Terminé</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="">Toutes priorités</option>
            <option value="low">Basse</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>

          <select
            value={assignedFilter}
            onChange={(e) => setAssignedFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="">Tous les membres</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"
          >
            <ArrowUpDown className="h-4 w-4" />
            Échéance ({sortOrder === 'asc' ? 'Croissant' : 'Décroissant'})
          </button>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'list' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            <List className="h-4 w-4" /> Liste
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'kanban' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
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
                className={`flex flex-col gap-3 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between ${priorityBorder(task.priority)}`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Link to={`/tasks/${task.id}`} state={{ task }} className="font-semibold text-slate-900 hover:text-indigo-600">
                      {task.title}
                    </Link>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span>Assignée à : {task.assignee?.name || 'Non assignée'}</span>
                    {task.due_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {task.due_date.slice(0, 10)}
                      </span>
                    )}
                    <Link to={`/tasks/${task.id}`} state={{ task }} className="inline-flex items-center gap-1 text-indigo-600">
                      <MessageSquare className="h-3.5 w-3.5" /> Commentaires
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="todo">À faire</option>
                    <option value="in_progress">En cours</option>
                    <option value="done">Terminé</option>
                  </select>

                  {canManage && (
                    <>
                      <button
                        onClick={() => {
                          setTaskToEdit(task);
                          setTaskModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
                className={`min-h-[260px] rounded-2xl border p-4 transition ${
                  isOver
                    ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-slate-100/70'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">{col.label}</h3>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold">{colTasks.length}</span>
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
                      className={`cursor-grab active:cursor-grabbing rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${priorityBorder(task.priority)} ${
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
                      <Link to={`/tasks/${task.id}`} state={{ task }} className="block text-sm font-semibold text-slate-900 hover:text-indigo-600">
                        {task.title}
                      </Link>
                      {task.assignee?.name && (
                        <p className="mt-1.5 text-xs text-slate-500">Assignée à : {task.assignee.name}</p>
                      )}
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                      >
                        <option value="todo">À faire</option>
                        <option value="in_progress">En cours</option>
                        <option value="done">Terminé</option>
                      </select>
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
            <button type="button" onClick={() => setMemberModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">
              Annuler
            </button>
            <button type="submit" disabled={addingMember} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
              {addingMember && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}