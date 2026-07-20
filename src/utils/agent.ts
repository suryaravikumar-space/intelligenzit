import type { Agent } from '../types/agent';

// The "current task" is always derived from the live workflow array — never
// stored separately — so it's structurally impossible for it to drift out
// of sync with the workflow steps or status shown right next to it.
export function describeCurrentTask(agent: Agent): string {
  switch (agent.status) {
    case 'Stopped':
      return 'Queued — waiting for handoff';
    case 'Loading':
      return 'Initializing…';
    case 'Paused':
      return 'Paused by operator';
    case 'Completed':
      return 'Completed — handed off to next worker';
    case 'Error': {
      const failed = agent.workflow.find((s) => s.status === 'failed');
      return failed ? `Blocked — ${failed.name} failed` : 'Halted — last task failed';
    }
    case 'Running':
    default: {
      const active = agent.workflow.find((s) => s.status === 'active');
      return active ? active.name : 'Running';
    }
  }
}
