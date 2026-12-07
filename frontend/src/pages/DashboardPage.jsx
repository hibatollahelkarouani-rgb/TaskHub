import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { PriorityBadge, ProjectStatusBadge } from '../components/ui/Badge';
import Typewriter from '../components/ui/Typewriter';
import CountUp from '../components/ui/CountUp';
import { CompletionRing, TasksWaveChart } from '../components/dashboard/DashboardVisuals';
import {
  FolderKanban,
  CircleDot,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';

const kpiContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const kpiItem = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 24 },
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentProjects, setRecentProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [taskSearch, setTaskSearch] = useState('');
  const [insightIndex, setInsightIndex] = useState(0);

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [statsRes, projectsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/projects', { params: { page: 1 } }).catch(() => null),
      ]);

      const statsData = statsRes.data?.data || statsRes.data;
      setStats(statsData);
      setMyTasks(statsData?.my_tasks || statsData?.assigned_tasks || []);

      if (projectsRes) {
        const list = projectsRes.data?.data || projectsRes.data;
        setRecentProjects(Array.isArray(list) ? list.slice(0, 4) : []);
      }
      setError('');
    } catch (err) {
      setError('Impossible de charger les statistiques.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleQuickStatus = async (taskId, newStatus) => {
    const prevTasks = [...myTasks];
    setMyTasks(myTasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Statut mis à jour');
      fetchDashboard(true);
    } catch (err) {
      setMyTasks(prevTasks);
      toast.error(err.response?.status === 403 ? 'Action non autorisée.' : 'Erreur mise à jour.');
    }
  };

  const isOverdue = (task) => {
    if (!task.due_date || task.status === 'done') return false;
    return new Date(task.due_date) < new Date(new Date().toDateString());
  };

  const byStatus = stats?.tasks_by_status || stats || {};
  const todoCount = byStatus.todo ?? stats?.todo_tasks ?? 0;
  const inProgressCount = byStatus.in_progress ?? stats?.in_progress_tasks ?? 0;
  const doneCount = byStatus.done ?? stats?.done_tasks ?? 0;
  const overdueCount = stats?.overdue_tasks ?? stats?.tasks_overdue ?? stats?.overdue ?? 0;
  const activeProjects = stats?.active_projects ?? stats?.projects_active ?? 0;

  const totalTasks = todoCount + inProgressCount + doneCount;
  const completionRate = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  const barData = [
    { name: 'À faire', total: todoCount, fill: '#64748b' },
    { name: 'En cours', total: inProgressCount, fill: '#4f46e5' },
    { name: 'Terminées', total: doneCount, fill: '#10b981' },
    { name: 'En retard', total: overdueCount, fill: '#f43f5e' },
  ];

  const insights = [
    { label: 'Taux de complétion', value: `${completionRate}%` },
    { label: 'Projets actifs', value: String(activeProjects) },
    { label: 'Tâches en cours', value: String(inProgressCount) },
    { label: 'Tâches en retard', value: String(overdueCount) },
  ];

  useEffect(() => {
    const id = setInterval(() => {
      setInsightIndex((i) => (i + 1) % 4);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const filteredTasks = myTasks.filter((t) => {
    const matchesSearch = t.title?.toLowerCase().includes(taskSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'overdue') return isOverdue(t);
    if (activeFilter !== 'all') return t.status === activeFilter;
    return true;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            <Sparkles className="h-3 w-3" />
            Centre de pilotage · {user?.role === 'admin' ? 'Vue Globale Admin' : 'Vue Équipe'}
          </div>
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            <Typewriter text="Bonjour, " speed={42} />
            <span className="italic bg-gradient-to-r from-indigo-600 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              {user?.name}
            </span>
          </h1>
          <p className="mt-2 min-h-[1.25rem] text-sm text-slate-500">
            <span className="font-medium text-indigo-600">{insights[insightIndex]?.label}</span>
            {' · '}
            <span className="font-mono font-semibold text-slate-800">{insights[insightIndex]?.value}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
            Actualiser
          </motion.button>

          <motion.div whileHover={{ y: -3, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-600"
            >
              <FolderKanban className="h-4 w-4" />
              Tous les projets
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          {error}
        </div>
      ) : (
        <>
          <motion.div
            variants={kpiContainer}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
          >
            <StatCard
              title="Projets actifs"
              value={activeProjects}
              icon={FolderKanban}
              color="bg-indigo-50 text-indigo-600"
              active={activeFilter === 'all'}
              hoverColor="hover:border-indigo-300 hover:bg-indigo-50/50"
              onClick={() => setActiveFilter('all')}
            />
            <StatCard
              title="À faire"
              value={todoCount}
              icon={CircleDot}
              color="bg-slate-100 text-slate-600"
              active={activeFilter === 'todo'}
              hoverColor="hover:border-slate-300 hover:bg-slate-100/70"
              onClick={() => setActiveFilter(activeFilter === 'todo' ? 'all' : 'todo')}
            />
            <StatCard
              title="En cours"
              value={inProgressCount}
              icon={Clock}
              color="bg-blue-50 text-blue-600"
              active={activeFilter === 'in_progress'}
              hoverColor="hover:border-blue-300 hover:bg-blue-50/60"
              onClick={() => setActiveFilter(activeFilter === 'in_progress' ? 'all' : 'in_progress')}
            />
            <StatCard
              title="Terminées"
              value={doneCount}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
              active={activeFilter === 'done'}
              hoverColor="hover:border-emerald-300 hover:bg-emerald-50/60"
              onClick={() => setActiveFilter(activeFilter === 'done' ? 'all' : 'done')}
            />
            <StatCard
              title="En retard"
              value={overdueCount}
              icon={AlertTriangle}
              color="bg-rose-50 text-rose-600"
              active={activeFilter === 'overdue'}
              hoverColor="hover:border-rose-300 hover:bg-rose-50/60"
              highlight={overdueCount > 0}
              onClick={() => setActiveFilter(activeFilter === 'overdue' ? 'all' : 'overdue')}
            />
          </motion.div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
              <div className="mb-2">
                <h2 className="text-base font-semibold text-slate-900">Taux d'avancement</h2>
                <p className="text-xs text-slate-500">
                  {doneCount} / {totalTasks} tâches accomplies
                </p>
              </div>
              <CompletionRing
                percent={completionRate}
                todo={todoCount}
                inProgress={inProgressCount}
                done={doneCount}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Distribution des tâches</h2>
                <p className="text-xs text-slate-500">Courbe par statut (y compris retards)</p>
              </div>
              <TasksWaveChart data={barData} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
              <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-slate-900">Mes tâches assignées</h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
                    {filteredTasks.length}
                  </span>
                  {activeFilter !== 'all' && (
                    <button
                      onClick={() => setActiveFilter('all')}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Réinitialiser
                    </button>
                  )}
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    placeholder="Filtrer mes tâches..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Aucune tâche trouvée pour ce filtre.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {filteredTasks.map((task) => {
                      const overdue = isOverdue(task);
                      return (
                        <motion.div
                          key={task.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col gap-3 px-6 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/tasks/${task.id}`}
                                state={{ task }}
                                className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                              >
                                {task.title}
                              </Link>
                              <PriorityBadge priority={task.priority} />
                              {overdue && (
                                <span className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                                  En retard
                                </span>
                              )}
                            </div>
                            {task.due_date && (
                              <p
                                className={`mt-1 flex items-center gap-1 text-xs ${
                                  overdue ? 'font-medium text-rose-600' : 'text-slate-500'
                                }`}
                              >
                                <Calendar className="h-3.5 w-3.5" />
                                Échéance : {task.due_date.slice(0, 10)}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <select
                              value={task.status}
                              onChange={(e) => handleQuickStatus(task.id, e.target.value)}
                              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none hover:border-indigo-400 focus:border-indigo-500"
                            >
                              <option value="todo">À faire</option>
                              <option value="in_progress">En cours</option>
                              <option value="done">Terminé</option>
                            </select>
                            <Link
                              to={`/tasks/${task.id}`}
                              state={{ task }}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-4">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">Projets récents</h2>
                <Link to="/projects" className="text-xs font-semibold text-indigo-600 hover:underline">
                  Voir tout
                </Link>
              </div>

              {recentProjects.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">Aucun projet actif.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentProjects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className="group flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-indigo-50/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                          {project.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <ProjectStatusBadge status={project.status} />
                          {project.tasks_count !== undefined && (
                            <span className="text-xs text-slate-400">{project.tasks_count} tâches</span>
                          )}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, hoverColor, active = false, highlight = false, onClick }) {
  return (
    <motion.button
      type="button"
      variants={kpiItem}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative w-full rounded-2xl border bg-white p-5 text-left shadow-xs ${hoverColor} ${
        highlight ? 'border-rose-200' : 'border-slate-200'
      }`}
    >
      {active && (
        <motion.div
          layoutId="kpi-active-ring"
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-indigo-500"
        />
      )}
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">{title}</span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className={`relative z-10 mt-3 font-mono text-3xl font-bold ${highlight ? 'text-rose-600' : 'text-slate-900'}`}>
        <CountUp value={value} />
      </p>
    </motion.button>
  );
}