import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import MagneticLink from '../components/landing/MagneticLink';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');

    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: ['Les mots de passe ne correspondent pas.'] });
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Compte créé avec succès !');
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setGeneralError(err.response?.data?.message || 'Erreur lors de l’inscription.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:bg-white/10 focus:ring-2 ${
      hasError
        ? 'border-rose-500/60 focus:ring-rose-500/20'
        : 'border-white/10 focus:border-violet-500 focus:ring-violet-500/25'
    }`;

  return (
    <AuthShell subtitle="Rejoignez TaskHub et collaborez avec votre équipe.">
      <div className="rounded-3xl border border-white/10 bg-[#12121d]/85 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
        <p className="mb-6 font-mono text-[11px] tracking-[0.2em] text-violet-400">NOUVEL ESPACE</p>

        {generalError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Nom complet</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Hiba Karoini"
                required
                className={inputClass(!!errors.name)}
              />
            </div>
            {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nom@exemple.com"
                required
                className={inputClass(!!errors.email)}
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email[0]}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 caractères"
                required
                className={inputClass(!!errors.password)}
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password[0]}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Confirmer le mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className={inputClass(!!errors.password_confirmation)}
              />
            </div>
            {errors.password_confirmation && (
              <p className="mt-1 text-xs text-rose-400">{errors.password_confirmation[0]}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 py-3 text-xs font-bold tracking-wider text-white shadow-lg shadow-indigo-600/30 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                CRÉATION...
              </>
            ) : (
              <>
                S’INSCRIRE
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Déjà un compte ?{' '}
          <MagneticLink to="/login" className="font-semibold text-violet-400 hover:text-indigo-300">
            Se connecter
          </MagneticLink>
        </p>
      </div>
    </AuthShell>
  );
}