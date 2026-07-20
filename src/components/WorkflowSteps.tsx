import type { WorkflowStep, WorkflowStepStatus } from '../types/agent';

const ICON: Record<WorkflowStepStatus, string> = {
  done: '✓',
  active: '⟳',
  pending: '○',
  failed: '✗',
};

const ICON_CLASS: Record<WorkflowStepStatus, string> = {
  done: 'text-green-500',
  active: 'text-[#FF6600] animate-spin',
  pending: 'text-gray-300 dark:text-gray-600',
  failed: 'text-red-500',
};

const LABEL_CLASS: Record<WorkflowStepStatus, string> = {
  done: 'text-gray-800 dark:text-gray-100',
  active: 'font-medium text-gray-900 dark:text-white',
  pending: 'text-gray-400 dark:text-gray-500',
  failed: 'font-medium text-red-600 dark:text-red-400',
};

interface Props {
  steps: WorkflowStep[];
}

export function WorkflowSteps({ steps }: Props) {
  return (
    <ol className="space-y-1.5">
      {steps.map((step) => (
        <li key={step.name} className="flex items-center gap-2 text-sm">
          <span className={`inline-block w-4 text-center font-semibold ${ICON_CLASS[step.status]}`}>
            {ICON[step.status]}
          </span>
          <span className={LABEL_CLASS[step.status]}>{step.name}</span>
        </li>
      ))}
    </ol>
  );
}
