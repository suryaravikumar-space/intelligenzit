import { Link } from 'react-router-dom';
import type { Agent, AgentStatus } from '../types/agent';
import { PIPELINE_ORDER } from '../data/pipeline';

type NodeState = 'done' | 'active' | 'blocked' | 'paused' | 'upcoming';

function nodeStateFor(status: AgentStatus): NodeState {
  switch (status) {
    case 'Completed':
      return 'done';
    case 'Running':
    // 'Loading' is the one-tick handoff right before this worker starts
    // running — still the stage currently in motion, so it reads the same
    // as 'active' rather than 'upcoming'.
    case 'Loading':
      return 'active';
    case 'Error':
      return 'blocked';
    case 'Paused':
      return 'paused';
    case 'Stopped':
    default:
      return 'upcoming';
  }
}

const NODE_CLASS: Record<NodeState, string> = {
  done: 'border-teal-500 bg-teal-50 text-teal-700 dark:border-teal-500 dark:bg-teal-900/20 dark:text-teal-300',
  active: 'border-[#FF6600] bg-[#FF6600]/10 text-[#FF6600] ring-2 ring-[#FF6600]/30',
  blocked: 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300',
  paused: 'border-blue-400 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
  upcoming:
    'border-gray-200 bg-gray-50 text-gray-500 hover:border-[#FF6600]/50 dark:border-nightmid dark:bg-white/5 dark:text-gray-400',
};

const DOT_CLASS: Record<NodeState, string> = {
  done: 'bg-teal-500',
  active: 'bg-[#FF6600] animate-pulse',
  blocked: 'bg-red-500',
  paused: 'bg-blue-400',
  upcoming: 'bg-gray-300 dark:bg-gray-600',
};

const NODE_PREFIX: Partial<Record<NodeState, string>> = {
  done: '✓ ',
};

interface Props {
  agents: Agent[];
}

export function WorkerRelationships({ agents }: Props) {
  const pipeline = PIPELINE_ORDER.map((id) => agents.find((a) => a.id === id)).filter(
    (a): a is Agent => a !== undefined,
  );

  if (pipeline.length === 0) return null;

  const completedCount = pipeline.filter((a) => a.status === 'Completed').length;
  const allDone = completedCount === pipeline.length;
  const activeWorker = pipeline.find((a) => a.status === 'Running' || a.status === 'Loading');
  const blockedWorker = pipeline.find((a) => a.status === 'Error');

  return (
    <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-nightmid dark:bg-nightsurface">
      <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">Onboarding Pipeline</h3>
      <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
        {allDone
          ? 'Sarah Chen’s onboarding is complete — every stage has been handed off.'
          : blockedWorker
            ? `Blocked at ${blockedWorker.name} — retry the failed step to resume the pipeline.`
            : activeWorker
              ? `Stage ${pipeline.indexOf(activeWorker) + 1} of ${pipeline.length}: ${activeWorker.name} is processing Sarah Chen's onboarding.`
              : 'Pipeline is paused.'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {pipeline.map((agent, i) => {
          const state = nodeStateFor(agent.status);
          // Any worker in the pipeline can be the one that fails, so the
          // tooltip is built from whichever step is actually 'failed' on
          // this agent rather than hardcoded to one worker.
          const failedStep = state === 'blocked' ? agent.workflow.find((s) => s.status === 'failed') : undefined;

          return (
            <div key={agent.id} className="flex min-w-0 items-center gap-2">
              <div className="group relative min-w-0">
                <Link
                  to={`/agent/${agent.id}`}
                  className={`flex min-w-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${NODE_CLASS[state]}`}
                >
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASS[state]}`} />
                  <span className="break-words">
                    {NODE_PREFIX[state] ?? ''}
                    {agent.name.replace(' Worker', '')}
                  </span>
                </Link>

                {failedStep && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 w-56 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-lg bg-gray-900 px-3 py-2 text-xs text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-black"
                  >
                    <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900 dark:bg-black" />
                    <p className="font-semibold">{failedStep.name} failed</p>
                    <p className="mt-0.5 text-gray-300">
                      Open {agent.name} and click Retry Failed Tasks to resume the pipeline.
                    </p>
                  </div>
                )}
              </div>
              {i < pipeline.length - 1 && (
                <span className={state === 'done' ? 'text-teal-400' : 'text-gray-300 dark:text-gray-600'}>→</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
