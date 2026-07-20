import type { AgentStatus } from '../types/agent';

interface StatusConfig {
  badge: string;
  dot: string;
  pulse: boolean;
}

const CONFIG: Record<AgentStatus, StatusConfig> = {
  Running: {
    badge: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    dot: 'bg-green-500',
    pulse: true,
  },
  Stopped: {
    badge: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400',
    dot: 'bg-gray-400 dark:bg-gray-500',
    pulse: false,
  },
  Error: {
    badge: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    dot: 'bg-red-500',
    pulse: false,
  },
  Loading: {
    badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    dot: 'bg-yellow-400',
    pulse: true,
  },
  Paused: {
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    dot: 'bg-blue-400',
    pulse: false,
  },
  Completed: {
    badge: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
    dot: 'bg-teal-500',
    pulse: false,
  },
};

interface Props {
  status: AgentStatus;
}

export function StatusBadge({ status }: Props) {
  const { badge, dot, pulse } = CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dot} ${pulse ? 'animate-pulse' : ''}`}
      />
      {status}
    </span>
  );
}
