import { motion } from 'framer-motion';
import { ArrowRight, Plus, GripVertical } from 'lucide-react';
import MagneticLink from './MagneticLink';
import { LiftAnchor } from '../ui/LiftButton';

const COLUMNS = [
  { key: 'todo', label: 'À faire', dot: 'bg-slate-400' },
  { key: 'in_progress', label: 'En cours', dot: 'bg-indigo-500' },
  { key: 'done', label: 'Terminé', dot: 'bg-emerald-500' },
];

export default function HeroSandbox({
  darkMode,
  t,
  user,
  boardTasks,
  newTask,
  setNewTask,
  onAdd,
  dragId,
  setDragId,
  overCol,
  setOverCol,
  onDrop,
}) {
  const doneCount = boardTasks.filter((x) => x.status === 'done').length;
  const ratio = Math.round((doneCount / Math.max(boardTasks.length, 1)) * 100);

  return (
    <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pt-20">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="gsap-hero-item mb-4 font-mono text-xs tracking-[0.2em] text-violet-400">
            {t.eyebrow}
          </p>
          <h1 className="gsap-hero-item font-editorial text-5xl font-bold leading-[1.06] sm:text-6xl">
            {t.titleA}
            <br />
            <span className="italic text-violet-500">{t.titleB}</span>
          </h1>
          <p className="gsap-hero-item mt-6 text-sm leading-relaxed opacity-75 sm:text-base">
            {t.subtitle}
          </p>

          <div className="gsap-hero-item mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticLink
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-xs font-bold tracking-wider text-white shadow-lg shadow-indigo-600/30 hover:bg-violet-600"
            >
              {user ? 'OUVRIR MON ESPACE' : 'SE CONNECTER'}
              <ArrowRight className="h-4 w-4" />
            </MagneticLink>
            <LiftAnchor
              href="#pillars"
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold ${
                darkMode
                  ? 'border-white/15 hover:border-violet-400 hover:bg-violet-500/10 hover:text-violet-300'
                  : 'border-slate-300 bg-white hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              {t.ctaExplore}
            </LiftAnchor>
          </div>
        </div>

        <div className="gsap-hero-board lg:col-span-7">
          <div
            className={`rounded-3xl border p-5 backdrop-blur-xl ${
              darkMode
                ? 'border-white/10 bg-[#12121d]/85 shadow-2xl shadow-black/60'
                : 'border-slate-200 bg-white/95 shadow-xl shadow-slate-200/60'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-3.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-violet-500">
                LIVE SANDBOX · {t.hint}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold">{ratio}%</span>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-current/10">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            </div>

            <form onSubmit={onAdd} className="mb-4 flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder={t.addPlaceholder}
                className={`flex-1 rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-violet-500 ${
                  darkMode
                    ? 'border-white/10 bg-white/5 text-white placeholder-slate-400'
                    : 'border-slate-200 bg-slate-50 text-slate-900'
                }`}
              />
              <button
                type="submit"
                className="inline-flex items-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-600"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {COLUMNS.map((col) => {
                const items = boardTasks.filter((x) => x.status === col.key);
                return (
                  <div
                    key={col.key}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOverCol(col.key);
                    }}
                    onDragLeave={() => setOverCol(null)}
                    onDrop={() => onDrop(col.key)}
                    className={`min-h-[190px] rounded-2xl border p-3 ${
                      overCol === col.key
                        ? 'border-violet-500 bg-violet-500/10'
                        : darkMode
                        ? 'border-white/10 bg-black/25'
                        : 'border-slate-200 bg-slate-50/80'
                    }`}
                  >
                    <div className="mb-2.5 flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                        {col.label}
                      </span>
                      <span className="font-mono opacity-60">{items.length}</span>
                    </div>
                    <div className="space-y-2">
                      {items.map((item) => (
                        <motion.div
                          layout
                          key={item.id}
                          draggable
                          onDragStart={() => setDragId(item.id)}
                          whileHover={{ y: -2 }}
                          className={`cursor-grab active:cursor-grabbing rounded-xl border p-2.5 text-left hover:border-violet-500/60 ${
                            darkMode
                              ? 'border-white/10 bg-[#171726]'
                              : 'border-slate-200 bg-white shadow-xs'
                          } ${dragId === item.id ? 'opacity-50' : ''}`}
                        >
                          <div className="flex items-center justify-between text-[10px] opacity-60">
                            <span className="font-mono">{item.code}</span>
                            <GripVertical className="h-3 w-3" />
                          </div>
                          <p className="mt-1 text-xs font-semibold">{item.title}</p>
                          <span className="mt-2 inline-block rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-400">
                            {item.tag}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}