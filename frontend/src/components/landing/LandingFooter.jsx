import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { LiftButton } from '../ui/LiftButton';

export default function LandingFooter({ lang, darkMode }) {
  return (
    <footer className={`relative z-10 mt-10 border-t ${darkMode ? 'border-white/10 bg-[#07070c]' : 'border-slate-200 bg-white'}`}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="font-editorial text-2xl font-bold tracking-wider">
              TASK<span className="italic text-violet-500">H</span>UB
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed opacity-65">
              {lang === 'fr'
                ? 'Application Full Stack de gestion de projets. Architecture découplée Laravel 11 API REST & React 18.'
                : 'Full Stack project platform powered by Laravel 11 REST API & React 18.'}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              API Sanctum Opérationnelle
            </div>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider opacity-60">Navigation</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#pillars" className="opacity-75 hover:text-violet-400">Modules</a></li>
              <li><a href="#workflow" className="opacity-75 hover:text-violet-400">Méthodologie</a></li>
              <li><a href="#faq" className="opacity-75 hover:text-violet-400">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider opacity-60">
              {lang === 'fr' ? 'Espace' : 'Workspace'}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/login" className="opacity-75 hover:text-violet-400">Connexion</Link></li>
              <li><Link to="/register" className="opacity-75 hover:text-violet-400">Inscription</Link></li>
              <li><Link to="/dashboard" className="opacity-75 hover:text-violet-400">Dashboard</Link></li>
              <li><Link to="/projects" className="opacity-75 hover:text-violet-400">Projets</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-current/10 pt-6 text-xs opacity-60 sm:flex-row">
          <span>© {new Date().getFullYear()} TaskHub — Full Stack React & Laravel.</span>
          <LiftButton
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 rounded-full border border-current/20 px-3.5 py-1.5 font-mono text-[11px] hover:border-violet-400 hover:bg-violet-500/10 hover:text-violet-400"
          >
            TOP <ArrowUp className="h-3.5 w-3.5" />
          </LiftButton>
        </div>
      </div>
    </footer>
  );
}