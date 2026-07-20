import { useReducer, useEffect, useRef } from 'react';
import type { Agent, AgentStatus, LogLevel, TimelineEntry } from '../types/agent';
import { initialAgents } from '../data/agents';
import { PIPELINE_ORDER } from '../data/pipeline';

// ── State shape ──────────────────────────────────────────────────────────────

interface SimulationState {
  agents: Agent[];
  // Merged, chronological cross-agent activity feed — see TimelineEntry.
  // Capped at TIMELINE_LIMIT so a long-running session doesn't grow forever.
  timeline: TimelineEntry[];
  isLoading: boolean;
  error: string | null;
}

// ── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_STATUS'; payload: { id: string; status: AgentStatus } }
  | { type: 'RETRY_FAILED_STEP'; payload: { id: string } }
  | { type: 'TICK' }
  | { type: 'RUN_NOW'; payload: { id: string } }
  | { type: 'RESET' };

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function nowLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const TIMELINE_LIMIT = 40;

function pushTimeline(timeline: TimelineEntry[], entry: TimelineEntry): TimelineEntry[] {
  return [...timeline, entry].slice(-TIMELINE_LIMIT);
}

function timelineEntry(agent: Agent, text: string, level: LogLevel): TimelineEntry {
  return { time: nowLabel(), agentId: agent.id, agentName: agent.name, text, level };
}

// A step succeeds this often when attempted (first try or retry). Kept
// deliberately high enough that a full 6-stage run usually completes, but
// low enough that a failure — and the Retry Failed Tasks control — actually
// gets exercised in a normal viewing session.
const STEP_SUCCESS_PROBABILITY = 0.88;

interface AdvanceResult {
  agents: Agent[];
  timelineEntries: TimelineEntry[];
}

// Advances exactly one worker by one increment:
//  - if it's mid-handoff ('Loading'), it starts running its first step;
//  - if it's actively working ('Running'), its current step is attempted —
//    on success it completes and the next step starts (or, if that was the
//    last step, this worker becomes 'Completed' and the next worker in
//    PIPELINE_ORDER is handed off into 'Loading'); on failure the step is
//    marked 'failed' and the worker becomes 'Error', blocking the pipeline
//    at this stage until an operator retries it.
// Anything else (Stopped/Paused/Error/Completed) is left untouched — this
// function is a no-op for a worker that isn't the one currently in motion.
function advancePipeline(agents: Agent[], targetId: string): AdvanceResult {
  const target = agents.find((a) => a.id === targetId);
  if (!target || (target.status !== 'Running' && target.status !== 'Loading')) {
    return { agents, timelineEntries: [] };
  }

  let completedId: string | null = null;
  const timelineEntries: TimelineEntry[] = [];

  const advanced = agents.map((a) => {
    if (a.id !== targetId) return a;

    if (a.status === 'Loading') {
      const workflow = a.workflow.map((s, i) => (i === 0 ? { ...s, status: 'active' as const } : s));
      timelineEntries.push(timelineEntry(a, 'started processing Sarah Chen’s onboarding', 'INFO'));
      return { ...a, status: 'Running' as const, workflow, lastUpdated: Date.now() };
    }

    const activeIndex = a.workflow.findIndex((s) => s.status === 'active');
    if (activeIndex === -1) return a;
    const stepName = a.workflow[activeIndex].name;
    const succeeded = Math.random() < STEP_SUCCESS_PROBABILITY;

    if (!succeeded) {
      const workflow = a.workflow.map((s, i) => (i === activeIndex ? { ...s, status: 'failed' as const } : s));
      timelineEntries.push(timelineEntry(a, `${stepName} failed`, 'ERROR'));
      return {
        ...a,
        status: 'Error' as const,
        workflow,
        dpiScore: Math.max(0, a.dpiScore - randomBetween(8, 15)),
        recentActivity: [...a.recentActivity, { time: nowLabel(), text: `${stepName} failed` }],
        lastUpdated: Date.now(),
      };
    }

    const nextIndex = activeIndex + 1;
    const isLastStep = nextIndex >= a.workflow.length;
    const workflow = a.workflow.map((s, i) => {
      if (i === activeIndex) return { ...s, status: 'done' as const };
      if (i === nextIndex && !isLastStep) return { ...s, status: 'active' as const };
      return s;
    });

    if (isLastStep) completedId = a.id;
    timelineEntries.push(timelineEntry(a, `${stepName} completed`, 'SUCCESS'));

    return {
      ...a,
      workflow,
      status: isLastStep ? ('Completed' as const) : ('Running' as const),
      dpiScore: Math.min(100, a.dpiScore + randomBetween(2, 5)),
      tasksCompleted: a.tasksCompleted + 1,
      uptimeMinutes: a.uptimeMinutes + 1,
      recentActivity: [...a.recentActivity, { time: nowLabel(), text: `${stepName} completed` }],
      lastUpdated: Date.now(),
    };
  });

  if (!completedId) return { agents: advanced, timelineEntries };

  // Hand off to whichever worker is next in the pipeline, if any.
  const nextId = PIPELINE_ORDER[PIPELINE_ORDER.indexOf(completedId) + 1];
  if (!nextId) return { agents: advanced, timelineEntries };

  return {
    agents: advanced.map((a) => (a.id === nextId ? { ...a, status: 'Loading' as const, lastUpdated: Date.now() } : a)),
    timelineEntries,
  };
}

function reducer(state: SimulationState, action: Action): SimulationState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, isLoading: false, error: action.payload };

    case 'SET_STATUS': {
      let timeline = state.timeline;
      const agents = state.agents.map((a) => {
        if (a.id !== action.payload.id) return a;
        if (action.payload.status === 'Paused') {
          timeline = pushTimeline(timeline, timelineEntry(a, 'paused by operator', 'WARN'));
        } else if (action.payload.status === 'Running' && a.status === 'Paused') {
          timeline = pushTimeline(timeline, timelineEntry(a, 'resumed by operator', 'INFO'));
        }
        return { ...a, status: action.payload.status, lastUpdated: Date.now() };
      });
      return { ...state, agents, timeline };
    }

    case 'RETRY_FAILED_STEP': {
      let timeline = state.timeline;
      const agents = state.agents.map((a) => {
        if (a.id !== action.payload.id) return a;
        const failed = a.workflow.find((s) => s.status === 'failed');
        const workflow = a.workflow.map((s) => (s.status === 'failed' ? { ...s, status: 'active' as const } : s));
        if (!failed) return { ...a, status: 'Running' as const, workflow, lastUpdated: Date.now() };

        // Log the retry itself, not just its eventual outcome — otherwise two
        // failed attempts on the same step back-to-back in the activity feed
        // read as an unexplained duplicate instead of two distinct tries
        // with an operator action in between.
        timeline = pushTimeline(timeline, timelineEntry(a, `${failed.name} retried by operator`, 'INFO'));
        return {
          ...a,
          status: 'Running' as const,
          workflow,
          recentActivity: [...a.recentActivity, { time: nowLabel(), text: `${failed.name} retried by operator` }],
          lastUpdated: Date.now(),
        };
      });
      return { ...state, agents, timeline };
    }

    case 'TICK': {
      // The reducer (not the effect that dispatches it) decides who's
      // active, so this is always computed against the latest state —
      // no stale-closure risk from the setInterval callback.
      const active = state.agents.find((a) => a.status === 'Running' || a.status === 'Loading');
      if (!active) return state; // paused, blocked on a failed step, or the whole pipeline is done
      const { agents, timelineEntries } = advancePipeline(state.agents, active.id);
      const timeline = timelineEntries.reduce(pushTimeline, state.timeline);
      return { ...state, agents, timeline };
    }

    case 'RUN_NOW': {
      const { agents, timelineEntries } = advancePipeline(state.agents, action.payload.id);
      const timeline = timelineEntries.reduce(pushTimeline, state.timeline);
      return { ...state, agents, timeline };
    }

    case 'RESET':
      return { agents: initialAgents, timeline: [], isLoading: false, error: null };

    default:
      return state;
  }
}

// ── Hook ─────────────────────────────────────────────────────────────────────

const TICK_MS = 3000;
// Simulate a 10% chance of initial load failure so the error state is testable.
const ERROR_PROBABILITY = 0.1;

export function useAgentSimulation() {
  const [state, dispatch] = useReducer(reducer, {
    agents: initialAgents,
    timeline: [],
    isLoading: true,
    error: null,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Simulate async initial load (1.5 s)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Math.random() < ERROR_PROBABILITY) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to connect to the agent runtime. Please retry.' });
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Advance the pipeline by one step every tick. Dispatching a bare action
  // (rather than reading state.agents here) means the reducer always sees
  // the latest state regardless of when this closure was created.
  useEffect(() => {
    if (state.isLoading || state.error) return;

    intervalRef.current = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, TICK_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isLoading, state.error]);

  function retry() {
    dispatch({ type: 'RESET' });
    dispatch({ type: 'SET_LOADING', payload: true });
    setTimeout(() => {
      dispatch({ type: 'SET_LOADING', payload: false });
    }, 1500);
  }

  // ── Per-agent operator controls (frontend-only, no backend) ────────────────

  function pauseAgent(id: string) {
    dispatch({ type: 'SET_STATUS', payload: { id, status: 'Paused' } });
  }

  function resumeAgent(id: string) {
    dispatch({ type: 'SET_STATUS', payload: { id, status: 'Running' } });
  }

  function retryFailedTasks(id: string) {
    dispatch({ type: 'RETRY_FAILED_STEP', payload: { id } });
  }

  function runNow(id: string) {
    dispatch({ type: 'RUN_NOW', payload: { id } });
  }

  return { ...state, retry, pauseAgent, resumeAgent, retryFailedTasks, runNow };
}
