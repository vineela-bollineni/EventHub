export default function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;

  const styles =
    type === 'success'
      ? 'bg-green-50 border-green-300 text-green-800'
      : 'bg-red-50 border-red-300 text-red-800';

  return (
    <div className={`flex items-center justify-between border rounded-lg px-4 py-3 text-sm mb-4 ${styles}`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="ml-4 font-bold opacity-70 hover:opacity-100" aria-label="Close alert">
          ×
        </button>
      )}
    </div>
  );
}