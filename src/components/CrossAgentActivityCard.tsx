import { useState } from 'react';
import type { Agent, TimelineEntry } from '../types/agent';
import { CrossAgentTimeline } from './CrossAgentTimeline';

interface Props {
  agents: Agent[];
  entries: TimelineEntry[];
}

export function CrossAgentActivityCard({ agents, entries }: Props) {
  const [open, setOpen] = useState(true);
  // Surfaced even while collapsed — an operator shouldn't have to expand the
  // feed just to learn the pipeline is stuck.
  const blocked = agents.find((a) => a.status === 'Error');

  return (
    <div className="mt-8 mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-nightmid dark:bg-nightsurface">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Cross-Agent Activity</h3>
        <svg
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        Live feed of events across all six workers, most recent first.
      </p>

      {blocked && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-300">
          <span aria-hidden="true">⚠</span>
          <span>
            <strong>{blocked.name}</strong> needs attention — a step failed and is blocking the pipeline. Retry it
            from the worker's detail page to resume.
          </span>
        </div>
      )}

      {open && (
        <div className="mt-4">
          <CrossAgentTimeline entries={entries} />
        </div>
      )}
    </div>
  );
}
