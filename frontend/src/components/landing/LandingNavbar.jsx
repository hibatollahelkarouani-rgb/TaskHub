import { LiftButton, LiftLink } from '../ui/LiftButton';
import { Moon, Sun } from 'lucide-react';


export default function LandingNavbar({
  darkMode,
  lang,
  t,
  user,
  onLang,
  onTheme,
  onMenu,
}) {
  return (
    <header className="sticky top-4 z-40 mx-auto max-w-6xl px-4">
      <div
        className={`flex items-center justify-between rounded-full border px-4 py-2.5 backdrop-blur-xl sm:px-6 ${
          darkMode
            ? 'border-white/10 bg-[#11111b]/80 shadow-xl shadow-black/40'
            : 'border-slate-200 bg-white/85 shadow-lg shadow-slate-200/50'
        }`}
      >
        <LiftLink to="/" className="font-editorial text-xl font-bold tracking-wider sm:text-2xl">
          TASK<span className="italic text-violet-500">H</span>UB
        </LiftLink>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className={`hidden items-center rounded-full border p-0.5 text-[11px] font-bold sm:flex ${
              darkMode ? 'border-white/10 bg-black/30' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <LiftButton
              onClick={() => onLang('fr')}
              className={`rounded-full px-2.5 py-1 ${
                lang === 'fr' ? 'bg-indigo-600 text-white' : 'opacity-60 hover:bg-indigo-500 hover:text-white hover:opacity-100'
              }`}
            >
              FR
            </LiftButton>
            <LiftButton
              onClick={() => onLang('en')}
              className={`rounded-full px-2.5 py-1 ${
                lang === 'en' ? 'bg-indigo-600 text-white' : 'opacity-60 hover:bg-indigo-500 hover:text-white hover:opacity-100'
              }`}
            >
              EN
            </LiftButton>
          </div>

          <LiftButton
            onClick={onTheme}
            className={`flex h-8 w-8 items-center justify-center rounded-full border ${
              darkMode
                ? 'border-white/15 hover:border-violet-400 hover:bg-violet-500/15 hover:text-violet-400'
                : 'border-slate-300 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
          >
            {darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </LiftButton>

          <LiftLink
            to={user ? '/dashboard' : '/register'}
            className="rounded-full bg-indigo-600 px-4 py-2 text-[11px] font-bold tracking-wider text-white shadow-md shadow-indigo-600/25 hover:bg-violet-600 hover:shadow-lg hover:shadow-violet-500/30 sm:px-5"
          >
            {user ? t.ctaDash : t.ctaStart}
          </LiftLink>

          <LiftButton
            onClick={onMenu}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-bold tracking-wider ${
              darkMode
                ? 'border-white/15 hover:border-violet-400 hover:bg-violet-500/10 hover:text-violet-300'
                : 'border-slate-300 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-700'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {t.menu}
          </LiftButton>
        </div>
      </div>
    </header>
  );
}