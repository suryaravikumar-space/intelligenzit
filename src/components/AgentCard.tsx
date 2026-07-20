import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Agent } from '../types/agent';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { MetricTile } from './MetricTile';
import { formatUptime } from '../utils/format';
import { describeCurrentTask } from '../utils/agent';

interface Props {
  agent: Agent;
}

// Highlight flash: cards updated within the last second get an accent ring
const HIGHLIGHT_WINDOW_MS = 1000;

function AgentCardInner({ agent }: Props) {
  const isRecentlyUpdated = Date.now() - agent.lastUpdated < HIGHLIGHT_WINDOW_MS;

  return (
    <Link
      to={`/agent/${agent.id}`}
      aria-label={`View details for ${agent.name}`}
      className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6600]/60"
    >
      <article
        className={`
          rounded-xl border bg-white p-5 shadow-sm transition-all duration-300
          cursor-pointer hover:shadow-md hover:border-[#FF6600]/50
          dark:bg-nightsurface dark:border-nightmid dark:hover:border-[#FF6600]
          ${isRecentlyUpdated ? 'ring-2 ring-[#FF6600] dark:ring-[#FF6600]' : 'border-gray-200'}
        `}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {agent.name}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{agent.role}</p>
          </div>
          <StatusBadge status={agent.status} />
        </div>

        {/* Current task + queue */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-xs text-gray-500 dark:text-gray-400">
            {describeCurrentTask(agent)}
          </p>
          <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500 dark:bg-white/10 dark:text-gray-400">
            Queue {agent.performance.queue}
          </span>
        </div>

        {/* Metrics grid */}
        <dl className="mb-4 grid grid-cols-2 gap-3">
          <MetricTile label="Uptime" value={formatUptime(agent.uptimeMinutes)} />
          <MetricTile label="Tasks today" value={agent.tasksCompleted} />
        </dl>

        {/* DPI Score */}
        <ProgressBar value={agent.dpiScore} label="DPI Score" />
      </article>
    </Link>
  );
}

// Wrap with memo so only the card whose agent prop changed re-renders during
// the 3-second tick. All other cards are skipped via shallow-equality check.
export const AgentCard = memo(AgentCardInner);
