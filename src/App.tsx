import { Navigate, Route, Routes } from 'react-router-dom';
import { useAgentSimulation } from './hooks/useAgentSimulation';
import { DarkModeToggle } from './components/DarkModeToggle';
import { Dashboard } from './pages/Dashboard';
import { AgentDetailPage } from './pages/AgentDetailPage';

export default function App() {
  const { agents, timeline, isLoading, error, retry, runNow, pauseAgent, resumeAgent, retryFailedTasks } =
    useAgentSimulation();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-nightbg transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white dark:border-nightmid dark:bg-nightsurface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Logo mark */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF6600] text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-gray-900 dark:text-white leading-none">
                Digital Worker Factory
              </h1>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">IntelligenzIT</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <DarkModeToggle />
          </div>
        </div>
      </header>

      {/* Routed content */}
      <Routes>
        <Route
          path="/"
          element={<Dashboard agents={agents} timeline={timeline} isLoading={isLoading} error={error} retry={retry} />}
        />
        <Route
          path="/agent/:id"
          element={
            <AgentDetailPage
              agents={agents}
              isLoading={isLoading}
              error={error}
              retry={retry}
              runNow={runNow}
              pauseAgent={pauseAgent}
              resumeAgent={resumeAgent}
              retryFailedTasks={retryFailedTasks}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
