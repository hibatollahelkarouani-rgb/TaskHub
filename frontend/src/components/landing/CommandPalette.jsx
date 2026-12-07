import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Command, X, ArrowUpRight } from 'lucide-react';
import { LiftButton } from '../ui/LiftButton';

export default function CommandPalette({ darkMode, t, open, onOpen, onClose }) {
  return (
    <>
     <LiftButton
        onClick={onOpen}
        className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 shadow-2xl backdrop-blur-xl ${
          darkMode
            ? 'border-white/15 bg-[#12121d]/90 hover:border-violet-400 hover:bg-violet-500/15 hover:text-violet-300'
            : 'border-slate-300 bg-white/95 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-700'
        }`}
      ></LiftButton>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl border p-4 shadow-2xl ${
                darkMode ? 'border-white/15 bg-[#12121d] text-white' : 'border-slate-200 bg-white text-slate-900'
              }`}
            >
              <div className="mb-3 flex items-center justify-between border-b border-current/10 pb-2.5">
                <span className="font-mono text-xs font-bold text-violet-400">NAVIGATION RAPIDE</span>
                <button onClick={onClose}><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-1.5">
                {[
                  { label: 'Se connecter à mon espace', to: '/login' },
                  { label: 'Créer un nouveau compte', to: '/register' },
                  { label: 'Accéder au Dashboard', to: '/dashboard' },
                  { label: 'Voir tous les projets', to: '/projects' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium hover:bg-indigo-600 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}