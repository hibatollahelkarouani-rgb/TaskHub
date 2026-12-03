import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Rectangle,
} from 'recharts';
import {
  FolderKanban,
  CircleDot,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Calendar,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data?.data || res.data))
      .catch(() => setError('Impossible de charger les statistiques.'))
      .finally(() => setLoading(false));
  }, []);

  const byStatus = stats?.tasks_by_status || stats || {};
  const todoCount = byStatus.todo ?? stats?.todo_tasks ?? 0;
  const inProgressCount = byStatus.in_progress ?? stats?.in_progress_tasks ?? 0;
  const doneCount = byStatus.done ?? stats?.done_tasks ?? 0;
  const overdueCount = stats?.overdue_tasks ?? stats?.tasks_overdue ?? stats?.overdue ?? 0;
  const activeProjects = stats?.active_projects ?? stats?.projects_active ?? 0;
  const myTasks = stats?.my_tasks || stats?.assigned_tasks || [];

  const totalTasks = todoCount + inProgressCount + doneCount;
  const completionRate = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  const chartData = [
    { name: 'À faire', value: todoCount, fill: '#64748b' },
    { name: 'En cours', value: inProgressCount, fill: '#3b82f6' },
    { name: 'Terminées', value: doneCount, fill: '#10b981' },
  ];

  const barData = [
    { name: 'À faire', total: todoCount, fill: '#64748b' },
    { name: 'En cours', total: inProgressCount, fill: '#3b82f6' },
    { name: 'Terminées', total: doneCount, fill: '#10b981' },
    { name: 'En retard', total: overdueCount, fill: '#f43f5e' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Bonjour, {user?.name} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Aperçu en temps réel de vos projets et tâches.
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
        >
          <FolderKanban className="h-4 w-4" />
          Voir les projets
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Projets actifs"
              value={activeProjects}
              icon={FolderKanban}
              color="bg-indigo-50 text-indigo-600"
              hoverColor="hover:border-indigo-300 hover:bg-indigo-50/80 hover:shadow-indigo-100"
            />
            <StatCard
              title="À faire"
              value={todoCount}
              icon={CircleDot}
              color="bg-slate-100 text-slate-600"
              hoverColor="hover:border-slate-300 hover:bg-slate-100/90 hover:shadow-slate-200"
            />
            <StatCard
              title="En cours"
              value={inProgressCount}
              icon={Clock}
              color="bg-blue-50 text-blue-600"
              hoverColor="hover:border-blue-300 hover:bg-blue-50/80 hover:shadow-blue-100"
            />
            <StatCard
              title="Terminées"
              value={doneCount}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
              hoverColor="hover:border-emerald-300 hover:bg-emerald-50/80 hover:shadow-emerald-100"
            />
            <StatCard
              title="En retard"
              value={overdueCount}
              icon={AlertTriangle}
              color="bg-rose-50 text-rose-600"
              hoverColor="hover:border-rose-300 hover:bg-rose-50/80 hover:shadow-rose-100"
              highlight={overdueCount > 0}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Répartition par statut</h2>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
                  {completionRate}% terminé
                </span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex justify-center gap-6 text-xs font-medium text-slate-600">
                {chartData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name} ({item.value})
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Vue d'ensemble des tâches</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Bar
                      dataKey="total"
                      shape={(props) => (
                        <Rectangle {...props} fill={props.payload.fill} radius={[8, 8, 0, 0]} />
                      )}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Mes tâches assignées</h2>
              <Link to="/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                Tous les projets <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {myTasks.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Aucune tâche assignée pour le moment.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myTasks.map((task) => (
                  <Link
                    key={task.id}
                    to={`/tasks/${task.id}`}
                    state={{ task }}
                    className="flex flex-col gap-2 px-6 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                      {task.due_date && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5" />
                          Échéance : {task.due_date.slice(0, 10)}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, hoverColor, highlight = false }) {
  return (
    <div
      className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${hoverColor} ${
        highlight ? 'border-rose-200 ring-1 ring-rose-100' : 'border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">{title}</span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className={`mt-3 text-3xl font-bold ${highlight ? 'text-rose-600' : 'text-slate-900'}`}>
        {value}
      </p>
    </div>
  );
}