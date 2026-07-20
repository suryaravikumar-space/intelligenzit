import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Agent } from '../types/agent';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { MetricTile } from '../components/MetricTile';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { CapabilitiesList } from '../components/CapabilitiesList';
import { WorkflowSteps } from '../components/WorkflowSteps';
import { ActivityFeed } from '../components/ActivityFeed';
import { AgentControls } from '../components/AgentControls';
import { DecisionPanel } from '../components/DecisionPanel';
import { formatRuntime, formatUptime } from '../utils/format';
import { describeCurrentTask } from '../utils/agent';

interface Props {
  agents: Agent[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
  runNow: (id: string) => void;
  pauseAgent: (id: string) => void;
  resumeAgent: (id: string) => void;
  retryFailedTasks: (id: string) => void;
}

const STATUS_BANNER: Partial<Record<Agent['status'], { text: string; className: string }>> = {
  Stopped: {
    text: 'Queued — waiting for the worker ahead of it in the pipeline to hand off.',
    className: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300',
  },
  Error: {
    text: 'A step failed and is blocking the pipeline here — retry it to continue.',
    className: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  },
  Completed: {
    text: 'This stage is complete — work has been handed off to the next worker.',
    className: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  },
  Paused: {
    text: 'Agent is paused by an operator — resume to continue processing.',
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  },
};

export function AgentDetailPage({
  agents,
  isLoading,
  error,
  retry,
  runNow,
  pauseAgent,
  resumeAgent,
  retryFailedTasks,
}: Props) {
  const { id } = useParams<{ id: string }>();
  const agent = agents.find((a) => a.id === id);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingState />
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={retry} />
      </main>
    );
  }

  if (!agent) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="mb-2 text-base font-semibold text-gray-800 dark:text-gray-100">
            Agent not found
          </h2>
          <p className="mb-6 max-w-sm text-sm text-gray-500 dark:text-gray-400">
            No digital worker matches id "{id}".
          </p>
          <Link
            to="/"
            className="rounded-lg bg-[#FF6600] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#E65C00]"
          >
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  const banner = STATUS_BANNER[agent.status];
  const focusStep = agent.workflow.find((s) => s.status === 'active' || s.status === 'failed');

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-[#FF6600] hover:underline dark:text-[#FF8533]"
      >
        ← Back to dashboard
      </Link>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-nightmid dark:bg-nightsurface">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{agent.name}</h2>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{agent.role}</p>
          </div>
          <StatusBadge status={agent.status} />
        </div>

        {banner && (
          <div className={`mb-4 rounded-lg px-3 py-2 text-sm ${banner.className}`}>{banner.text}</div>
        )}

        <p className="text-sm text-gray-600 dark:text-gray-300">{agent.overview}</p>

        <div className="mt-4 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
          <p className="text-xs text-gray-500 dark:text-gray-400">Current Task</p>
          <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-100">
            {describeCurrentTask(agent)}
          </p>
        </div>
      </div>

      <Section title="Agent Controls">
        <AgentControls
          agent={agent}
          onRunNow={runNow}
          onPause={pauseAgent}
          onResume={resumeAgent}
          onRetryFailed={retryFailedTasks}
        />
      </Section>

      <Section title="Capabilities">
        <CapabilitiesList capabilities={agent.capabilities} />
      </Section>

      <Section title="Workflow">
        <WorkflowSteps steps={agent.workflow} />
      </Section>

      {focusStep?.reasoning && (
        <Section title="Decision & Reasoning">
          <DecisionPanel step={focusStep} />
        </Section>
      )}

      <Section title="Performance">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <MetricTile label="Uptime" value={formatUptime(agent.uptimeMinutes)} />
          <MetricTile label="Tasks Today" value={agent.tasksCompleted} />
          <MetricTile label="Success Rate" value={`${agent.performance.successRate}%`} />
          <MetricTile label="Avg Runtime" value={formatRuntime(agent.performance.avgRuntimeSeconds)} />
          <MetricTile label="Queue" value={agent.performance.queue} />
          <div className="col-span-2 rounded-lg bg-gray-50 p-3 dark:bg-white/5 sm:col-span-1">
            <ProgressBar value={agent.dpiScore} label="DPI Score" />
          </div>
        </dl>
      </Section>

      <Section title="Recent Activity">
        <ActivityFeed entries={agent.recentActivity} />
      </Section>
    </main>
  );
}

// ── Inline sub-component (used only here, not worth a separate file) ────────

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-nightmid dark:bg-nightsurface">
      <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
      {children}
    </section>
  );
}
