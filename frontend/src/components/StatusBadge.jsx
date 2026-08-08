// src/components/StatusBadge.jsx

const STATUS_STYLES = {
  Fresh:   'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
  Safe:    'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
  Marginal:'bg-amber-500/20  text-amber-400  border border-amber-500/30',
  Spoiled: 'bg-fuchsia-500/20   text-fuchsia-400   border border-fuchsia-500/30',
  Unsafe:  'bg-fuchsia-500/20   text-fuchsia-400   border border-fuchsia-500/30',
  Claimed: 'bg-cyan-500/20   text-cyan-400   border border-cyan-500/30',
  Matched: 'bg-cyan-500/20   text-cyan-400   border border-cyan-500/30',
  Pending: 'bg-slate-500/20  text-slate-400  border border-slate-500/30',
};

export default function StatusBadge({ status }) {
  const normalized = status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : 'Pending';
  const style = STATUS_STYLES[normalized] ?? STATUS_STYLES.Pending;
  const label = normalized;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${style}`}>
      {label}
    </span>
  );
}
