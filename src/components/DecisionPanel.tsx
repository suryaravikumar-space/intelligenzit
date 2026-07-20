import type { WorkflowStep } from '../types/agent';

interface Props {
  step: WorkflowStep | undefined;
}

export function DecisionPanel({ step }: Props) {
  if (!step || !step.reasoning || step.reasoning.length === 0) return null;

  const isFailed = step.status === 'failed';

  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{isFailed ? 'Attempted' : 'Decision'}</p>
      <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">{step.name}</p>

      <p className="mb-1.5 text-xs text-gray-500 dark:text-gray-400">Reason</p>
      <ul className="mb-4 space-y-1">
        {step.reasoning.map((reason) => (
          <li key={reason} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
            <span className={isFailed ? 'text-gray-400 dark:text-gray-500' : 'text-green-500'}>✓</span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      {typeof step.confidence === 'number' && (
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Confidence</span>
            <span className="font-semibold text-gray-700 dark:text-gray-200">{step.confidence}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-nightmid">
            <div
              className="h-full rounded-full bg-[#FF6600] transition-all duration-700 ease-in-out"
              style={{ width: `${step.confidence}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
