import { Link } from 'react-router-dom';
import NetworkCanvas from '../landing/NetworkCanvas';

export default function AuthShell({ children, subtitle }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090f] px-4 py-10 text-slate-100">
      <NetworkCanvas darkMode />
      <div className="pointer-events-none fixed -left-32 top-10 h-[380px] w-[380px] rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="pointer-events-none fixed -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-violet-600/15 blur-[130px]" />

      <div className="relative z-10 w-full max-w-md">
        <Link to="/" className="mb-8 flex flex-col items-center text-center">
          <span className="font-editorial text-3xl font-bold tracking-wider">
            TASK<span className="italic text-violet-500">H</span>UB
          </span>
          {subtitle && (
            <p className="mt-2 max-w-sm text-sm text-slate-400">{subtitle}</p>
          )}
        </Link>
        {children}
        <p className="mt-6 text-center font-mono text-[11px] tracking-wider text-slate-500">
          <Link to="/" className="hover:text-violet-400">
            ← Retour à l’accueil
          </Link>
        </p>
      </div>
    </div>
  );
}