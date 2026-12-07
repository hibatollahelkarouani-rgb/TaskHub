import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import MagneticLink from './MagneticLink';
import { LiftLink } from '../ui/LiftButton';

export default function CtaSection({ lang, darkMode, user }) {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div
        className={`gsap-cta-box flex flex-col items-start justify-between gap-6 rounded-3xl border p-8 sm:flex-row sm:items-center sm:p-12 ${
          darkMode
            ? 'border-violet-500/30 bg-gradient-to-br from-[#131324] via-[#12121d] to-indigo-950/40'
            : 'border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50'
        }`}
      >
        <div>
          <h2 className="font-editorial text-3xl font-bold sm:text-4xl">
            {lang === 'fr' ? 'Prêt à lancer votre ' : 'Ready to launch your '}
            <span className="italic text-violet-500">{lang === 'fr' ? 'prochain sprint ?' : 'next sprint?'}</span>
          </h2>
          <p className="mt-2 text-sm opacity-75">
            {lang === 'fr'
              ? 'Accédez au tableau de bord et collaborez immédiatement avec votre équipe.'
              : 'Jump into your workspace and start collaborating with your team.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/login"
            className={`rounded-full border px-6 py-3 text-xs font-bold tracking-wider ${
              darkMode ? 'border-white/20 hover:border-violet-400' : 'border-slate-300 bg-white hover:border-indigo-600'
            }`}
          >
            {lang === 'fr' ? 'CONNEXION' : 'SIGN IN'}
          </Link>
          <MagneticLink
            to={user ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-xs font-bold tracking-wider text-white shadow-lg shadow-indigo-600/30 hover:bg-violet-600"
          >
            {user ? 'DASHBOARD' : lang === 'fr' ? 'CRÉER UN COMPTE' : 'GET STARTED'}
            <ArrowRight className="h-4 w-4" />
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}