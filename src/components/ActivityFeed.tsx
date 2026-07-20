import type { ActivityEntry } from '../types/agent';

interface Props {
  entries: ActivityEntry[];
}

export function ActivityFeed({ entries }: Props) {
  if (entries.length === 0) {
    return <p className="text-xs text-gray-400 dark:text-gray-500">No recent activity.</p>;
  }

  return (
    <ul className="space-y-1.5 text-xs">
      {entries.map((entry, i) => (
        <li key={i} className="flex gap-2 text-gray-600 dark:text-gray-400">
          <span className="shrink-0 font-mono text-gray-400 dark:text-gray-500">{entry.time}</span>
          <span>{entry.text}</span>
        </li>
      ))}
    </ul>
  );
}
