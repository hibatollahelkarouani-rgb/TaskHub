import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export default function FaqSection({ lang, darkMode, openFaq, setOpenFaq }) {
  const items = [
    {
      q: lang === 'fr' ? 'Comment la sécurité des données est-elle garantie ?' : 'How is data security handled?',
      a:
        lang === 'fr'
          ? 'Laravel Sanctum avec révocation des tokens, Form Requests, Policies par projet et échappement XSS natif React.'
          : 'Laravel Sanctum with token revocation, Form Requests, per-project Policies, and React XSS escaping.',
    },
    {
      q: lang === 'fr' ? 'Quelle est la différence entre Admin et Membre ?' : 'Admin vs Member roles?',
      a:
        lang === 'fr'
          ? 'L’Admin supervise tous les projets et gère les rôles. Le Membre gère ses projets et ses tâches assignées.'
          : 'Admins oversee all projects and roles. Members manage their own projects and assigned tasks.',
    },
    {
      q: lang === 'fr' ? 'Le Kanban fonctionne-t-il sur mobile ?' : 'Does Kanban work on mobile?',
      a:
        lang === 'fr'
          ? 'Oui, interface responsive avec vue Liste et Kanban, changement de statut et glisser-déposer.'
          : 'Yes, fully responsive List and Kanban views with status updates and drag-and-drop.',
    },
  ];

  return (
    <section id="faq" className="relative z-10 mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <p className="mb-2 font-mono text-xs tracking-[0.2em] text-violet-400">04 — FAQ</p>
        <h2 className="font-editorial text-3xl font-bold sm:text-5xl">
          {lang === 'fr' ? 'Questions ' : 'Frequently '}
          <span className="italic text-violet-500">{lang === 'fr' ? 'fréquentes.' : 'asked.'}</span>
        </h2>
      </div>

      <div className="space-y-3">
        {items.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={idx}
              className={`overflow-hidden rounded-2xl border ${
                darkMode ? 'border-white/10 bg-[#12121d]/80' : 'border-slate-200 bg-white shadow-xs'
              }`}
            >
              <button
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-semibold sm:text-base"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-violet-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-current/10 px-6 py-4 text-sm leading-relaxed opacity-75">{faq.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}