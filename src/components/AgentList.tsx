import { useState, useMemo } from 'react';
import type { Agent, AgentStatus, SortKey, SortDirection } from '../types/agent';
import { AgentCard } from './AgentCard';

interface Props {
  agents: Agent[];
}

type StatusFilter = AgentStatus | 'All';

const STATUS_FILTERS: StatusFilter[] = ['All', 'Running', 'Stopped', 'Paused', 'Error', 'Completed'];

export function AgentList({ agents }: Props) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  // Default to the pipeline's own order (HR -> IT -> AWS -> ...) rather than
  // a metric like DPI score, which reshuffles the grid every time a step
  // succeeds or fails — undermining the "one sequential pipeline" story.
  const [sortKey, setSortKey] = useState<SortKey>('pipeline');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  function toggleSort(key: SortKey) {
    if (key === 'pipeline') {
      setSortKey('pipeline');
      return;
    }
    if (sortKey === key) {
      // Same column clicked again: flip direction instead of resetting it.
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      // New column: always start from 'desc' (highest/most-recent first)
      // rather than remembering the last direction used on a different key.
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const displayed = useMemo(() => {
    let filtered = query
      ? agents.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()))
      : agents;

    if (statusFilter !== 'All') {
      filtered = filtered.filter((a) => a.status === statusFilter);
    }

    // 'pipeline' means "don't sort" — `agents` already arrives in
    // PIPELINE_ORDER from src/data/agents.ts, and filtering preserves it.
    if (sortKey === 'pipeline') return filtered;

    // `sortKey` is 'name' | 'dpiScore' | 'tasksCompleted', so `av`/`bv` are
    // either both strings or both numbers — pick the matching comparison,
    // then flip the sign for 'asc' since `cmp` is naturally descending-first.
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }, [agents, query, statusFilter, sortKey, sortDir]);

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative max-w-xs flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search agents…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-[#FF6600] focus:ring-2 focus:ring-[#FF6600]/20 dark:border-nightlight dark:bg-nightmid dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-[#FF6600] dark:focus:ring-[#FF6600]/20"
          />
        </div>

        {/* Sort buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">Sort:</span>
          <SortButton label="Pipeline" field="pipeline" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
          <SortButton label="DPI" field="dpiScore" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
          <SortButton
            label="Tasks"
            field="tasksCompleted"
            sortKey={sortKey}
            sortDir={sortDir}
            onToggle={toggleSort}
          />
          <SortButton label="Name" field="name" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
        </div>
      </div>

      {/* Status filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-500 dark:text-gray-400">Filter:</span>
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === filter
                ? 'bg-[#FF6600] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-nightmid dark:text-gray-300 dark:hover:bg-nightlight'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="mb-4 text-xs text-gray-400 dark:text-gray-500">
        Showing {displayed.length} of {agents.length} agents
      </p>

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
          {query ? `No agents match "${query}"` : 'No agents match the selected filter'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Inline sub-component (hoisted to module scope so it isn't recreated on
// every AgentList render) ────────────────────────────────────────────────────

interface SortButtonProps {
  label: string;
  field: SortKey;
  sortKey: SortKey;
  sortDir: SortDirection;
  onToggle: (field: SortKey) => void;
}

function SortButton({ label, field, sortKey, sortDir, onToggle }: SortButtonProps) {
  const active = sortKey === field;
  return (
    <button
      onClick={() => onToggle(field)}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'bg-[#FF6600] text-white'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-nightmid dark:text-gray-300 dark:hover:bg-nightlight'
      }`}
    >
      {label} {active && field !== 'pipeline' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
    </button>
  );
}
