// Single source of truth for the onboarding pipeline's sequence — both the
// simulation engine (useAgentSimulation) and the dashboard visualization
// (WorkerRelationships) read from this so they can never drift apart. Values
// are Agent ids, matching the order assigned in src/data/agents.ts:
// HR -> IT -> AWS -> DevOps -> Security -> Finance.
export const PIPELINE_ORDER = ['1', '2', '3', '4', '5', '6'];
