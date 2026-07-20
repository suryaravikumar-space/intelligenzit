import type { Agent } from '../types/agent';

interface Props {
  agent: Agent;
  onRunNow: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onRetryFailed: (id: string) => void;
}

const BUTTON_CLASS =
  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

export function AgentControls({ agent, onRunNow, onPause, onResume, onRetryFailed }: Props) {
  // Run Now advances whichever step this worker is currently on — it's only
  // meaningful while this worker is the pipeline's active stage.
  const canRunNow = agent.status === 'Running' || agent.status === 'Loading';
  const needsRetry = agent.status === 'Error';

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onRunNow(agent.id)}
        disabled={!canRunNow}
        className={`${BUTTON_CLASS} bg-[#FF6600] text-white hover:bg-[#E65C00]`}
      >
        Run Now
      </button>
      <button
        onClick={() => onPause(agent.id)}
        disabled={agent.status !== 'Running'}
        className={`${BUTTON_CLASS} bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-nightmid dark:text-gray-300 dark:hover:bg-nightlight`}
      >
        Pause
      </button>
      <button
        onClick={() => onResume(agent.id)}
        disabled={agent.status !== 'Paused'}
        className={`${BUTTON_CLASS} bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-nightmid dark:text-gray-300 dark:hover:bg-nightlight`}
      >
        Resume
      </button>
      <button
        onClick={() => onRetryFailed(agent.id)}
        disabled={!needsRetry}
        className={`${BUTTON_CLASS} bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50 ${
          needsRetry ? 'animate-pulse ring-2 ring-red-400 dark:ring-red-500' : ''
        }`}
      >
        Retry Failed Tasks
      </button>
    </div>
  );
}
