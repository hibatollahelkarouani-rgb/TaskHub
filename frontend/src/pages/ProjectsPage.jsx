import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import { ProjectStatusBadge } from '../components/ui/Badge';
import {
  Plus,
  Search,
  FolderKanban,
  Pencil,
  Trash2,
  ArrowRight,
  Users,
  CheckSquare,
  Loader2,
  Sparkles,
} from 'lucide-react';

const gridVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
};

export default function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1 });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', status: 'active' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects', {
        params: {
          page,
          search: debouncedSearch || undefined,
        },
      });

      const data = res.data?.data || res.data;
      const meta = res.data?.meta || res.data;

      setProjects(Array.isArray(data) ? data : []);
      setPagination({
        currentPage: meta?.current_page || 1,
        lastPage: meta?.last_page || 1,
      });
    } catch (err) {
      toast.error('Impossible de charger les projets.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm({ name: '', description: '', status: 'active' });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name || '',
      description: project.description || '',
      status: project.status || 'active',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);

    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, form);
        toast.success('Projet mis à jour !');
      } else {
        await api.post('/projects', form);
        toast.success('Projet créé avec succès !');
      }
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      const status = err.response?.status;
      if (status === 422) {
        setErrors(err.response.data.errors || {});
      } else if (status === 403) {
        toast.error("Vous n'avez pas la permission pour cette action.");
      } else {
        toast.error('Une erreur est survenue.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${projectToDelete.id}`);
      toast.success('Projet supprimé.');
      setProjectToDelete(null);
      fetchProjects();
    } catch (err) {
      toast.error(
        err.response?.status === 403
          ? "Seul le propriétaire ou l'admin peut supprimer ce projet."
          : 'Erreur lors de la suppression.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const canManage = (project) => {
    const ownerId = project.owner_id ?? project.owner?.id;
    return user?.role === 'admin' || user?.id === ownerId;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            <Sparkles className="h-3 w-3" />
            Espaces de travail
          </div>
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Projets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Recherchez, créez et pilotez vos équipes.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-600"
        >
          <Plus className="h-4 w-4" />
          Nouveau projet
        </motion.button>
      </motion.div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un projet par nom..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">Aucun projet trouvé</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {debouncedSearch
              ? `Aucun projet ne correspond à "${debouncedSearch}".`
              : "Commencez par créer votre premier projet d'équipe."}
          </p>
          {!debouncedSearch && (
            <motion.button
              type="button"
              whileHover={{ y: -3, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600"
            >
              <Plus className="h-4 w-4" />
              Créer un projet
            </motion.button>
          )}
        </motion.div>
      ) : (
        <>
          <motion.div
            key={`${page}-${debouncedSearch}-${projects.length}`}
            variants={gridVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {projects.map((project) => (
              <motion.div
                key={project.id}
                variants={cardVariants}
                whileHover={{ y: -6, scale: 1.01 }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/60"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <ProjectStatusBadge status={project.status} />

                    {canManage(project) && (
                      <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          onClick={() => openEditModal(project)}
                          title="Modifier"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setProjectToDelete(project)}
                          title="Supprimer"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/projects/${project.id}`}
                    className="block text-lg font-semibold text-slate-900 transition group-hover:text-indigo-600"
                  >
                    {project.name}
                  </Link>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                    {project.description || 'Aucune description fournie.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    {project.members_count !== undefined && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {project.members_count}
                      </span>
                    )}
                    {project.tasks_count !== undefined && (
                      <span className="inline-flex items-center gap-1">
                        <CheckSquare className="h-3.5 w-3.5" />
                        {project.tasks_count}
                      </span>
                    )}
                    {project.owner?.name && (
                      <span className="max-w-[110px] truncate">Par {project.owner.name}</span>
                    )}
                  </div>

                  <Link
                    to={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-violet-600"
                  >
                    Ouvrir <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <Pagination
            currentPage={pagination.currentPage}
            lastPage={pagination.lastPage}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'Modifier le projet' : 'Nouveau projet'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom du projet</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Refonte Site Web"
              required
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                errors.name
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Objectifs du projet..."
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description[0]}</p>}
          </div>

          {editingProject && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="active">Actif</option>
                <option value="archived">Archivé</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingProject ? 'Enregistrer' : 'Créer le projet'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!projectToDelete}
        onClose={() => setProjectToDelete(null)}
        title="Supprimer le projet"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Êtes-vous sûr de vouloir supprimer le projet{' '}
          <span className="font-semibold text-slate-900">"{projectToDelete?.name}"</span> ? Cette action est irréversible.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setProjectToDelete(null)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Supprimer
          </button>
        </div>
      </Modal>
    </div>
  );
}