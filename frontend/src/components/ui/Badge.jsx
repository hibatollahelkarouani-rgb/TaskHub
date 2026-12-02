export function StatusBadge({ status }) {
  const styles = {
    todo: 'bg-slate-100 text-slate-700 border-slate-200',
    in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
    done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const labels = {
    todo: 'À faire',
    in_progress: 'En cours',
    done: 'Terminé',
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status] || styles.todo}`}>
      {labels[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    high: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  };

  const labels = {
    low: 'Basse',
    medium: 'Moyenne',
    high: 'Haute',
  };

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${styles[priority] || styles.low}`}>
      {labels[priority] || priority}
    </span>
  );
}

export function ProjectStatusBadge({ status }) {
  const isActive = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {isActive ? 'Actif' : 'Archivé'}
    </span>
  );
}