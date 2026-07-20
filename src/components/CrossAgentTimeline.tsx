import type { LogLevel, TimelineEntry } from '../types/agent';

const LEVEL_DOT: Record<LogLevel, string> = {
  INFO: 'bg-gray-400',
  SUCCESS: 'bg-green-500',
  WARN: 'bg-blue-400',
  ERROR: 'bg-red-500',
};

interface Props {
  entries: TimelineEntry[];
}

export function CrossAgentTimeline({ entries }: Props) {
  if (entries.length === 0) {
    return <p className="text-xs text-gray-400 dark:text-gray-500">No activity yet.</p>;
  }

  // Most recent first, capped so the feed doesn't dominate the page.
  const shown = [...entries].reverse().slice(0, 12);

  return (
    <ol>
      {shown.map((entry, i) => (
        <li key={`${entry.time}-${entry.agentId}-${i}`} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${LEVEL_DOT[entry.level]}`} />
            {i < shown.length - 1 && <span className="w-px flex-1 bg-gray-200 dark:bg-nightmid" />}
          </div>
          <div className="pb-3">
            <p className="font-mono text-xs text-gray-400 dark:text-gray-500">{entry.time}</p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <span className="font-semibold text-gray-900 dark:text-white">{entry.agentName}</span>{' '}
              {entry.text}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
