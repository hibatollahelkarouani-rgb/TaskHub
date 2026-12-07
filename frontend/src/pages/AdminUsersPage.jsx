import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Shield, Users, Search, Sparkles, ShieldCheck } from 'lucide-react';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const loadUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      const list = res.data.data || res.data;
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error('Impossible de charger les utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    const previous = [...users];
    setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Rôle mis à jour');
    } catch (err) {
      setUsers(previous);
      toast.error(err.response?.data?.message || 'Erreur lors du changement de rôle.');
    }
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const match =
      u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    if (!match) return false;
    if (roleFilter === 'all') return true;
    return u.role === roleFilter;
  });

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const memberCount = users.filter((u) => u.role === 'member').length;

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="mb-0.5 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
              <Sparkles className="h-3 w-3" />
              Administration
            </div>
            <h1 className="font-editorial text-2xl font-bold text-slate-900">Utilisateurs</h1>
            <p className="text-sm text-slate-500">Gérez les rôles Admin et Membre.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatMini title="Total" value={users.length} />
        <StatMini title="Admins" value={adminCount} accent="violet" />
        <StatMini title="Membres" value={memberCount} accent="indigo" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium outline-none hover:border-indigo-400 focus:border-indigo-500"
        >
          <option value="all">Tous les rôles</option>
          <option value="admin">Admin</option>
          <option value="member">Membre</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Utilisateur</th>
              <th className="px-6 py-3.5">Email</th>
              <th className="px-6 py-3.5">Rôle actuel</th>
              <th className="px-6 py-3.5">Modifier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                  Aucun utilisateur trouvé.
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const initials = u.name
                  ? u.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)
                  : 'U';
                const isMe = u.id === currentUser?.id;

                return (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-indigo-50/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-fuchsia-500 text-[11px] font-bold text-white">
                          {initials}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{u.name}</p>
                          {isMe && (
                            <p className="text-[11px] font-medium text-indigo-600">Vous</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{u.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.role === 'admin'
                            ? 'bg-violet-50 text-violet-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role === 'admin' ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Shield className="h-3 w-3" />
                        )}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium outline-none hover:border-indigo-400 focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="member">member</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatMini({ title, value, accent }) {
  const cls =
    accent === 'violet'
      ? 'border-violet-200 bg-violet-50/50'
      : accent === 'indigo'
      ? 'border-indigo-200 bg-indigo-50/50'
      : 'border-slate-200 bg-white';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`rounded-2xl border p-5 shadow-xs ${cls}`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
      <p className="mt-2 font-mono text-3xl font-bold text-slate-900">{value}</p>
    </motion.div>
  );
}