interface Props {
  label: string;
  value: string | number;
}

export function MetricTile({ label, value }: Props) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-white/5">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-100">{value}</dd>
    </div>
  );
}
