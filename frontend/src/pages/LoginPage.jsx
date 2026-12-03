import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { CheckSquare, Mail, Lock, Loader2, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  
  const [spot, setSpot] = useState({ x: 50, y: 50, pulse: false });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleBackgroundClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, pulse: true });
    setTimeout(() => setSpot((prev) => ({ ...prev, pulse: false })), 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');
    setSubmitting(true);

    try {
      await login({ email, password });
      toast.success('Bon retour sur TaskHub !');
      navigate('/dashboard');
    } catch (err) {
      const status = err.response?.status;
      if (status === 422) {
        setErrors(err.response.data.errors || {});
      } else if (status === 429) {
        setGeneralError('Trop de tentatives de connexion. Veuillez patienter une minute.');
      } else if (status === 401) {
        setGeneralError(err.response.data?.message || 'Email ou mot de passe incorrect.');
      } else {
        setGeneralError('Une erreur est survenue. Vérifiez votre connexion.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={handleBackgroundClick}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 text-slate-100 select-none"
    >
      
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      
      <div
        className={`pointer-events-none absolute h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/30 blur-[120px] transition-all duration-700 ease-out ${
          spot.pulse ? 'scale-125 bg-fuchsia-500/35' : 'scale-100'
        }`}
        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
      />

      
      <div className="animate-orb-slow pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-violet-600/25 blur-[110px]" />
      <div className="animate-orb-reverse pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-[110px]" />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-md select-text"
      >
        
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="group mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition duration-300 hover:scale-110 hover:rotate-3">
            <CheckSquare className="h-7 w-7" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-300 backdrop-blur-md mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Gestion de projets nouvelle génération
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">TaskHub</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Connectez-vous pour accéder à votre espace d'équipe
          </p>
        </div>

        
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
          {generalError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  required
                  className={`w-full rounded-xl border bg-slate-950/60 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:bg-slate-950 focus:ring-2 ${
                    errors.email
                      ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
                      : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/25'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email[0]}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Mot de passe</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={`w-full rounded-xl border bg-slate-950/60 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:bg-slate-950 focus:ring-2 ${
                    errors.password
                      ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
                      : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/25'
                  }`}
                />
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-rose-400">{errors.password[0]}</p>}
            </div>

            {/* Bouton interactif qui change de couleur + glow */}
            <button
              type="submit"
              disabled={submitting}
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-[length:200%_auto] py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all duration-300 hover:bg-right hover:shadow-xl hover:shadow-fuchsia-600/35 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  Se connecter
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Pas encore de compte ?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-400 transition hover:text-fuchsia-400"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}