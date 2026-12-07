import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Modal from '../ui/Modal';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

const STATUSES = [
  { value: 'todo', label: 'À faire', idle: 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200', on: 'bg-slate-800 text-white ring-slate-800' },
  { value: 'in_progress', label: 'En cours', idle: 'bg-blue-50 text-blue-700 ring-blue-200 hover:bg-blue-100', on: 'bg-blue-600 text-white ring-blue-600' },
  { value: 'done', label: 'Terminé', idle: 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100', on: 'bg-emerald-600 text-white ring-emerald-600' },
];

const PRIORITIES = [
  { value: 'low', label: 'Basse', idle: 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200', on: 'bg-slate-600 text-white ring-slate-600' },
  { value: 'medium', label: 'Moyenne', idle: 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100', on: 'bg-amber-500 text-white ring-amber-500' },
  { value: 'high', label: 'Haute', idle: 'bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100', on: 'bg-rose-600 text-white ring-rose-600' },
];

export default function TaskModal({
  isOpen,
  onClose,
  projectId,
  members = [],
  taskToEdit = null,
  onSaved,
}) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    due_date: '',
    assigned_to: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (taskToEdit) {
      setForm({
        title: taskToEdit.title || '',
        description: taskToEdit.description || '',
        status: taskToEdit.status || 'todo',
        priority: taskToEdit.priority || 'medium',
        due_date: taskToEdit.due_date ? String(taskToEdit.due_date).slice(0, 10) : '',
        assigned_to: taskToEdit.assigned_to ?? taskToEdit.assignee?.id ?? '',
      });
    } else {
      setForm({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        due_date: '',
        assigned_to: '',
      });
    }
    setErrors({});
  }, [taskToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    const payload = {
      ...form,
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      due_date: form.due_date || null,
    };
    try {
      if (taskToEdit) {
        await api.put(`/tasks/${taskToEdit.id}`, payload);
        toast.success('Tâche mise à jour !');
      } else {
        await api.post(`/projects/${projectId}/tasks`, payload);
        toast.success('Tâche créée !');
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else if (err.response?.status === 403) {
        toast.error("Vous n'avez pas le droit de modifier cette tâche.");
      } else {
        toast.error('Erreur lors de l’enregistrement.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskToEdit ? 'Modifier la tâche' : 'Nouvelle tâche'}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Titre de la tâche"
          required
          className={`w-full rounded-xl border bg-indigo-50/50 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 ${
            errors.title ? 'border-rose-400 focus:ring-rose-200' : 'border-indigo-100 focus:border-indigo-500 focus:ring-indigo-100'
          }`}
        />
        {errors.title && <p className="-mt-2 text-xs text-rose-600">{errors.title[0]}</p>}

        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description (optionnel)"
          className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Statut</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <motion.button
                  key={s.value}
                  type="button"
                  whileHover={{ y: -3, scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setForm({ ...form, status: s.value })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                    form.status === s.value ? s.on : s.idle
                  }`}
                >
                  {s.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-800">Priorité</p>
            <div className="flex flex-wrap gap-1.5">
              {PRIORITIES.map((p) => (
                <motion.button
                  key={p.value}
                  type="button"
                  whileHover={{ y: -3, scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setForm({ ...form, priority: p.value })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                    form.priority === p.value ? p.on : p.idle
                  }`}
                >
                  {p.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Échéance</label>
            <input
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-violet-700">Membre</label>
            <select
              value={form.assigned_to}
              onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              className="w-full rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-medium text-violet-900 outline-none hover:border-violet-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            >
              <option value="">Non assignée</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Annuler
          </button>
          <motion.button
            type="submit"
            disabled={saving}
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-violet-600 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {taskToEdit ? 'Enregistrer' : 'Créer'}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
}