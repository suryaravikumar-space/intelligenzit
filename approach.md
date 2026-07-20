# Digital Worker Dashboard

A real-time monitoring dashboard for AI agents ("Digital Workers"), built as a take-home assignment for IntelligenzIT.

## Tech Stack

React 18 + TypeScript (strict, zero `any`) · Vite · Tailwind CSS

## Getting Started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

## Features

| Feature | Detail |
|---|---|
| Agent list | 6 digital workers with status, uptime, tasks, DPI score |
| Sequential pipeline simulation | Every 3s the *currently active* worker advances one workflow step — a real dependency chain, not 6 independent timers |
| Selective re-renders | `React.memo` on `AgentCard` — only changed cards re-render |
| Status badges | Running / Stopped / Paused / Error / Loading / Completed |
| Loading & error states | Simulated 1.5s load, 10% simulated connection failure with retry |
| Dark mode | `ThemeContext`, persisted, respects OS preference, no flash on load |
| Search, sort, status filters | Combined via `useMemo` |
| Agent detail page | Overview, capabilities, live workflow, decision reasoning, performance, recent activity |
| Onboarding pipeline visual | Shows true stage state: done / active / blocked / paused / upcoming |
| Decision & Reasoning | The step a worker is on (or blocked on) shows *why*, with a confidence score |
| Cross-agent timeline | Collapsible, merged feed of every worker's events; shows an attention tip if a step has failed and is blocking the pipeline |
| Agent controls | Run Now / Pause / Resume / Retry Failed Tasks, wired into the pipeline engine |
| Responsive | 1 → 2 → 3 column grid |

## Approach

All six workers model **one shared onboarding case** moving through a fixed sequence — HR → IT → AWS → DevOps → Security → Finance (`src/data/pipeline.ts`). Only one worker is ever `Running` at a time; when it finishes its last step, it hands off to the next (`useAgentSimulation.ts`, `advancePipeline`). A failed step blocks that stage until an operator clicks **Retry Failed Tasks** — the pipeline doesn't silently skip past it.

State lives in a single `useReducer` (no external state library needed at this scale). The tick dispatches a bare `TICK` action and lets the reducer look up the active worker from current state, avoiding a stale-closure bug the initial random-tick version had.

The "why" behind each non-obvious decision is in code comments at the point it matters (e.g. `useAgentSimulation.ts`, `ThemeContext.tsx`) rather than repeated here.

## Trade-offs

- **Simulated data, no backend** — matches the assignment's brief; a 3s interval and 1.5s load delay keep it feeling real without infrastructure.
- **Deterministic tick, not literally random** — the spec's "randomly update one agent" describes independent agents; a real dependent pipeline needs the active stage to advance deterministically instead. Noted here since it's a conscious deviation from the literal wording.
- **Step failure ~12%, initial load error 10%** — tuned so both the retry flow and the error state are easy to hit in a normal viewing session without forcing them.
- **`StatCard` inlined in `App.tsx`** — single use, trivial; a separate file would add indirection without benefit.
- **Scoped down from a larger "Enterprise Digital Worker Platform" concept** (approval queues, AI summaries, notifications, analytics charts, etc.) — given the grading rubric (TypeScript, decomposition, state/performance, UI/UX, error handling) and the deadline, effort went into a *real* sequential pipeline, operator controls, a merged activity feed, and decision reasoning — the pieces that demonstrate engineering judgment rather than just more UI surface.
