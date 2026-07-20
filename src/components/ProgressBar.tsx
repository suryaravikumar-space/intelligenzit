interface Props {
  value: number; // 0–100
  label?: string;
}

function getColorClass(value: number): string {
  if (value >= 80) return 'bg-green-500';
  if (value >= 50) return 'bg-blue-500';
  if (value >= 25) return 'bg-yellow-500';
  return 'bg-red-500';
}

export function ProgressBar({ value, label }: Props) {
  const clamped = Math.min(100, Math.max(0, value));
  const color = getColorClass(clamped);

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{label}</span>
          <span className="font-semibold text-gray-700 dark:text-gray-200">{clamped}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-nightmid">
        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          className={`h-full rounded-full transition-all duration-700 ease-in-out ${color}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
