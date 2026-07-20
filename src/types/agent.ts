// 'Completed' means this worker's stage in the current pipeline run is
// done and handed off — distinct from 'Stopped', which means it hasn't
// been reached yet (queued). 'Loading' is a one-tick handoff transition
// right before a worker becomes 'Running'. 'Paused' is only ever
// entered/exited via the operator Pause/Resume controls.
export type AgentStatus = 'Running' | 'Stopped' | 'Error' | 'Loading' | 'Paused' | 'Completed';

// 'failed' blocks the pipeline at that step until an operator retries it —
// see retryFailedTasks in useAgentSimulation.
export type WorkflowStepStatus = 'done' | 'active' | 'pending' | 'failed';

export interface WorkflowStep {
  name: string;
  status: WorkflowStepStatus;
  // Why the worker took (or attempted) this step, and how sure it was.
  // Optional — most demos only need this on the step currently in focus.
  reasoning?: string[];
  /** 0–100 */
  confidence?: number;
}

export type LogLevel = 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';

export interface ActivityEntry {
  time: string;
  text: string;
}

// One entry in the cross-agent activity feed shown on the dashboard — the
// same events each worker logs to its own `recentActivity`, merged into a
// single chronological stream with the worker's name attached, so the six
// workers read as one collaborating pipeline rather than six separate
// histories.
export interface TimelineEntry {
  time: string;
  agentId: string;
  agentName: string;
  text: string;
  level: LogLevel;
}

export interface AgentPerformance {
  /** 0–100 */
  successRate: number;
  avgRuntimeSeconds: number;
  queue: number;
}

export interface Agent {
  id: string;
  name: string;
  /** Department / team the worker belongs to, shown as the card subtitle */
  role: string;
  status: AgentStatus;
  /** Total uptime stored in minutes; formatted on render as "Xh Ym" */
  uptimeMinutes: number;
  tasksCompleted: number;
  /** 0–100 */
  dpiScore: number;
  /** Unix ms timestamp — used to trigger the highlight flash animation */
  lastUpdated: number;
  /** One-line description of what the worker is responsible for, in general */
  overview: string;
  capabilities: string[];
  // The current pipeline run's step-by-step task list for this worker. The
  // "current task" shown in the UI is always derived from this (whichever
  // step is 'active' or 'failed') rather than stored separately, so it can
  // never drift out of sync with what the workflow actually shows — see
  // describeCurrentTask in src/utils/agent.ts.
  workflow: WorkflowStep[];
  performance: AgentPerformance;
  recentActivity: ActivityEntry[];
}

// 'pipeline' isn't a real Agent field — it means "leave the natural
// PIPELINE_ORDER as-is" rather than sorting by anything.
export type SortKey = 'pipeline' | 'dpiScore' | 'name' | 'tasksCompleted';
export type SortDirection = 'asc' | 'desc';
