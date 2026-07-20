function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-nightmid dark:bg-nightsurface">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/5 rounded bg-gray-200 dark:bg-nightmid" />
          <div className="h-3 w-2/5 rounded bg-gray-100 dark:bg-nightlight" />
        </div>
        <div className="h-5 w-16 rounded-full bg-gray-200 dark:bg-nightmid" />
      </div>

      {/* Metrics */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-lg bg-gray-50 p-3 dark:bg-white/5">
            <div className="mb-2 h-3 w-1/2 rounded bg-gray-200 dark:bg-nightlight" />
            <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-nightlight" />
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mb-1 flex justify-between">
        <div className="h-3 w-16 rounded bg-gray-200 dark:bg-nightmid" />
        <div className="h-3 w-8 rounded bg-gray-200 dark:bg-nightmid" />
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-nightmid" />
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
