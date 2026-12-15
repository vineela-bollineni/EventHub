export default function EmptyState({ title, description, action }) {
  return (
    <div className="card text-center py-12">
      <h3 className="text-lg font-semibold text-slate-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 mb-4">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}