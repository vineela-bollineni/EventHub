export default function Badge({ variant = 'open', children }) {
  const styles = {
    open: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    full: 'bg-red-50 text-red-700 border-red-200',
    id: 'bg-blue-50 text-blue-700 border-blue-200 font-mono',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant]}`}>
      {children}
    </span>
  );
}