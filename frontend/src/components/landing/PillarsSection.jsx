import { motion, AnimatePresence } from 'framer-motion';
import { Shield, MessageSquare, BarChart3, Columns3, FolderKanban } from 'lucide-react';

const PILLARS = [
  { key: 'projects', title: 'Projects Hub', icon: FolderKanban },
  { key: 'kanban', title: 'Kanban Natif', icon: Columns3 },
  { key: 'analytics', title: 'Analytics Live', icon: BarChart3 },
  { key: 'comments', title: 'Discussions', icon: MessageSquare },
  { key: 'security', title: 'Sécurité RBAC', icon: Shield },
];

function Panel({ darkMode, children }) {
  return (
    <div className={`flex items-center justify-between rounded-xl border p-3.5 ${darkMode ? 'border-white/10 bg-black/30' : 'border-slate-200 bg-slate-50'}`}>
      {children}
    </div>
  );
}

export default function PillarsSection({ darkMode, t, activePillar, setActivePillar, simRole, setSimRole }) {
  return (
    <section id="pillars" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="mb-2 font-mono text-xs tracking-[0.2em] text-violet-400">{t.secTag}</p>
      <h2 className="font-editorial text-4xl font-bold sm:text-5xl">
        {t.secTitleA} <span className="italic text-violet-500">{t.secTitleB}</span>
      </h2>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {PILLARS.map((p, idx) => {
          const Icon = p.icon;
          const active = activePillar === idx;
          return (
            <button
              key={p.key}
              onClick={() => setActivePillar(idx)}
              className={`relative flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-left text-xs font-bold sm:text-sm ${
                active
                  ? 'border-transparent text-white'
                  : darkMode
                  ? 'border-white/10 bg-white/[0.03] hover:border-violet-500/50'
                  : 'border-slate-200 bg-white hover:border-indigo-500'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="pillar-active-bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-lg shadow-indigo-600/25"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 truncate">{p.title}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`mt-6 overflow-hidden rounded-3xl border p-6 sm:p-8 ${
          darkMode ? 'border-white/10 bg-[#12121d]/85' : 'border-slate-200 bg-white shadow-lg shadow-slate-200/40'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePillar}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            {activePillar === 0 && (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div>
                  <span className="font-mono text-xs text-violet-400">01 / PROJECTS HUB</span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold">Recherche instantanée & Pagination Laravel</h3>
                  <p className="mt-2 text-sm opacity-75">
                    Chaque projet isole ses membres. Recherche avec debounce pour préserver les performances API.
                  </p>
                </div>
                <div className="space-y-2.5">
                  {['Refonte Portail Client', 'API Mobile Sanctum', 'Migration MySQL 8'].map((proj, i) => (
                    <Panel key={proj} darkMode={darkMode}>
                      <span className="text-sm font-semibold">{proj}</span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                        {75 - i * 18}%
                      </span>
                    </Panel>
                  ))}
                </div>
              </div>
            )}

            {activePillar === 1 && (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div>
                  <span className="font-mono text-xs text-violet-400">02 / KANBAN NATIF</span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold">Double vue Liste & Kanban Drag & Drop</h3>
                  <p className="mt-2 text-sm opacity-75">
                    Liste filtrable et colonnes Kanban synchronisées par requêtes PATCH.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center font-mono text-xs">
                  <div className="rounded-xl border border-current/10 p-4">
                    <p className="text-2xl font-bold">04</p>
                    <p className="mt-1 opacity-60">À faire</p>
                  </div>
                  <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-4">
                    <p className="text-2xl font-bold text-indigo-400">06</p>
                    <p className="mt-1 opacity-80">En cours</p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                    <p className="text-2xl font-bold text-emerald-400">12</p>
                    <p className="mt-1 opacity-80">Terminé</p>
                  </div>
                </div>
              </div>
            )}

            {activePillar === 2 && (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div>
                  <span className="font-mono text-xs text-violet-400">03 / ANALYTICS LIVE</span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold">Visualisation Recharts en temps réel</h3>
                  <p className="mt-2 text-sm opacity-75">Détection des retards et taux de complétion global.</p>
                </div>
                <div className="flex h-36 items-end justify-around gap-3 rounded-2xl border border-current/10 p-4">
                  {[
                    { label: 'À faire', h: '45%', cls: 'bg-slate-400' },
                    { label: 'En cours', h: '70%', cls: 'bg-indigo-500' },
                    { label: 'Terminé', h: '92%', cls: 'bg-emerald-500' },
                    { label: 'Retard', h: '22%', cls: 'bg-rose-500' },
                  ].map((bar) => (
                    <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: bar.h }}
                        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                        className={`w-full max-w-[44px] rounded-t-lg ${bar.cls}`}
                      />
                      <span className="text-[10px] font-medium opacity-70">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePillar === 3 && (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div>
                  <span className="font-mono text-xs text-violet-400">04 / COLLABORATION</span>
                  <h3 className="font-editorial mt-2 text-2xl font-bold">Commentaires ciblés & Protection XSS</h3>
                  <p className="mt-2 text-sm opacity-75">React échappe automatiquement toute balise injectée.</p>
                </div>
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-current/10 p-3 text-xs">
                    <span className="font-bold text-violet-400">Sara · Admin</span>
                    <p className="mt-1 opacity-80">Policy vérifiée sur /api/projects/&#123;id&#125; ✅</p>
                  </div>
                  <div className="rounded-xl border border-current/10 p-3 text-xs">
                    <span className="font-bold text-indigo-400">Yassine · Membre</span>
                    <p className="mt-1 font-mono opacity-80">&lt;script&gt;alert(1)&lt;/script&gt; → texte sûr</p>
                  </div>
                </div>
              </div>
            )}

            {activePillar === 4 && (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-violet-400">05 / SÉCURITÉ RBAC</span>
                    <div className="inline-flex rounded-full border border-current/15 p-0.5 text-xs">
                      <button
                        onClick={() => setSimRole('admin')}
                        className={`rounded-full px-3 py-1 font-bold ${simRole === 'admin' ? 'bg-indigo-600 text-white' : 'opacity-60'}`}
                      >
                        Admin
                      </button>
                      <button
                        onClick={() => setSimRole('member')}
                        className={`rounded-full px-3 py-1 font-bold ${simRole === 'member' ? 'bg-indigo-600 text-white' : 'opacity-60'}`}
                      >
                        Membre
                      </button>
                    </div>
                  </div>
                  <h3 className="font-editorial mt-2 text-2xl font-bold">Simulation des permissions API</h3>
                  <p className="mt-2 text-sm opacity-75">Policies Laravel + Middleware Admin.</p>
                </div>
                <div className="space-y-2 rounded-2xl border border-current/10 bg-black/40 p-4 font-mono text-xs text-slate-200">
                  <div className="flex justify-between">
                    <span>GET /api/projects</span>
                    <span className="text-emerald-400">200 OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GET /api/admin/users</span>
                    <span className={simRole === 'admin' ? 'text-emerald-400' : 'text-rose-400'}>
                      {simRole === 'admin' ? '200 OK' : '403 Forbidden'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>PATCH /api/admin/users/2/role</span>
                    <span className={simRole === 'admin' ? 'text-emerald-400' : 'text-rose-400'}>
                      {simRole === 'admin' ? '200 OK' : '403 Forbidden'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}