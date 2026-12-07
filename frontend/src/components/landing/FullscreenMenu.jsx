import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function FullscreenMenu({ open, onClose, user }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090f]/95 p-8 text-white backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <span className="font-editorial text-2xl font-bold">
              TASK<span className="italic text-violet-500">H</span>UB
            </span>
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:border-violet-400"
            >
              <X className="h-4 w-4" /> FERMER
            </button>
          </div>

          <nav className="mx-auto flex flex-col gap-5 text-center font-editorial text-4xl sm:text-6xl">
            <a href="#pillars" onClick={onClose} className="hover:italic hover:text-violet-400">01 — Piliers</a>
            <a href="#workflow" onClick={onClose} className="hover:italic hover:text-violet-400">02 — Méthodologie</a>
            <a href="#faq" onClick={onClose} className="hover:italic hover:text-violet-400">03 — FAQ</a>
            <Link to="/login" onClick={onClose} className="hover:italic hover:text-violet-400">04 — Connexion</Link>
            <Link to="/register" onClick={onClose} className="hover:italic hover:text-violet-400">05 — Inscription</Link>
            {user && (
              <Link to="/dashboard" onClick={onClose} className="hover:italic hover:text-violet-400">06 — Dashboard</Link>
            )}
          </nav>

          <p className="text-center font-mono text-xs opacity-40">TaskHub — Laravel 11 & React 18</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}