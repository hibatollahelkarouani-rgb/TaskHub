import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import MagneticLink from '../components/landing/MagneticLink';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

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

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:bg-white/10 focus:ring-2 ${
      hasError
        ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
        : 'border-white/10 focus:border-violet-500 focus:ring-violet-500/25'
    }`;

  return (
    <AuthShell subtitle="Connectez-vous pour piloter vos projets d’équipe.">
      <div className="rounded-3xl border border-white/10 bg-[#12121d]/85 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
        <p className="mb-6 font-mono text-[11px] tracking-[0.2em] text-violet-400">ACCÈS ESPACE</p>

        {generalError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                required
                className={inputClass(!!errors.email)}
              />
            </div>
            {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email[0]}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className={inputClass(!!errors.password)}
              />
            </div>
            {errors.password && <p className="mt-1.5 text-xs text-rose-400">{errors.password[0]}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 py-3 text-xs font-bold tracking-wider text-white shadow-lg shadow-indigo-600/30 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                CONNEXION...
              </>
            ) : (
              <>
                SE CONNECTER
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Pas encore de compte ?{' '}
          <MagneticLink to="/register" className="font-semibold text-violet-400 hover:text-indigo-300">
            Créer un compte
          </MagneticLink>
        </p>
      </div>
    </AuthShell>
  );
}