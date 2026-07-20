import type { Agent, TimelineEntry } from '../types/agent';
import { AgentList } from '../components/AgentList';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { WorkerRelationships } from '../components/WorkerRelationships';
import { CrossAgentActivityCard } from '../components/CrossAgentActivityCard';

interface Props {
  agents: Agent[];
  timeline: TimelineEntry[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

export function Dashboard({ agents, timeline, isLoading, error, retry }: Props) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page title */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Agent Dashboard</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Monitoring {agents.length} digital workers — updates every 3 seconds
        </p>
      </div>

      {/* Summary stats */}
      {!isLoading && !error && (
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Total Agents" value={agents.length} />
          <StatCard
            label="Running"
            value={agents.filter((a) => a.status === 'Running').length}
            accent="text-green-600 dark:text-green-400"
          />
          <StatCard
            label="Errors"
            value={agents.filter((a) => a.status === 'Error').length}
            accent="text-red-600 dark:text-red-400"
          />
          <StatCard
            label="Avg DPI"
            value={`${Math.round(agents.reduce((s, a) => s + a.dpiScore, 0) / agents.length)}%`}
            accent="text-[#FF6600] dark:text-[#FF8533]"
          />
        </div>
      )}

      {/* Content states */}
      {isLoading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {!isLoading && !error && (
        <>
          <WorkerRelationships agents={agents} />
          <AgentList agents={agents} />
          <CrossAgentActivityCard agents={agents} entries={timeline} />
        </>
      )}
    </main>
  );
}

// ── Inline sub-component (used only here, not worth a separate file) ────────

interface StatCardProps {
  label: string;
  value: number | string;
  accent?: string;
}

function StatCard({ label, value, accent = 'text-gray-900 dark:text-white' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-nightmid dark:bg-nightsurface">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
