import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { ArrowLeft, Calendar, User, Send, Loader2, MessageSquare } from 'lucide-react';

export default function TaskDetailPage() {
  const { id } = useParams();
  const location = useLocation();

  const [task, setTask] = useState(location.state?.task || null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const commentsRes = await api.get(`/tasks/${id}/comments`);
        const list = commentsRes.data.data?.data || commentsRes.data.data || commentsRes.data;
        setComments(Array.isArray(list) ? list : []);

        if (!task) {
          const taskRes = await api.get(`/tasks/${id}`).catch(() => null);
          if (taskRes) {
            setTask(taskRes.data.data || taskRes.data);
          }
        }
      } catch (err) {
        toast.error('Impossible de charger les commentaires.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      await api.patch(`/tasks/${id}/status`, { status: newStatus });
      setTask((prev) => (prev ? { ...prev, status: newStatus } : prev));
      toast.success('Statut mis à jour');
    } catch (err) {
      toast.error(err.response?.status === 403 ? 'Action non autorisée.' : 'Erreur statut.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/tasks/${id}/comments`, { content });
      const newComment = res.data.data || res.data;
      setComments([...comments, newComment]);
      setContent('');
      toast.success('Commentaire ajouté');
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <Link
        to={task?.project_id ? `/projects/${task.project_id}` : '/projects'}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Retour au projet
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            {task ? (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                </div>

                <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {task.description || 'Aucune description.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-400" />
                    <span>Assignée à : <strong>{task.assignee?.name || 'Non assignée'}</strong></span>
                  </div>
                  {task.due_date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span>Échéance : <strong>{task.due_date.slice(0, 10)}</strong></span>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <label className="text-sm font-medium text-slate-700">Changer le statut :</label>
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium"
                  >
                    <option value="todo">À faire</option>
                    <option value="in_progress">En cours</option>
                    <option value="done">Terminé</option>
                  </select>
                </div>
              </>
            ) : (
              <div>
                <h1 className="text-xl font-bold text-slate-900">Tâche #{id}</h1>
                <p className="mt-2 text-sm text-slate-500">
                  Consultez et ajoutez des commentaires à droite.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <MessageSquare className="h-4 w-4 text-indigo-600" />
            Commentaires ({comments.length})
          </h2>

          <div className="max-h-96 flex-1 space-y-3 overflow-y-auto pr-1">
            {comments.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun commentaire pour le moment.</p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-50 p-3.5">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">
                      {c.user?.name || 'Utilisateur'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {c.created_at ? c.created_at.slice(0, 10) : ''}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{c.content}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddComment} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écrire un commentaire..."
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Envoyer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}