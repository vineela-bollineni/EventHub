export default function CapacityBar({ registered, limit }) {
  const percentage = Math.min(Math.round((registered / limit) * 100), 100);

  let barColor = 'bg-blue-500';
  if (percentage >= 100) barColor = 'bg-red-600';
  else if (percentage >= 80) barColor = 'bg-amber-500';

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-600 mb-1">
        <span>Seats filled</span>
        <span className="font-medium text-slate-800">
          {registered} / {limit}
        </span>
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}