interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
        <svg
          className="h-8 w-8 text-red-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>

      <h2 className="mb-2 text-base font-semibold text-gray-800 dark:text-gray-100">
        Connection failed
      </h2>
      <p className="mb-6 max-w-sm text-sm text-gray-500 dark:text-gray-400">{message}</p>

      <button
        onClick={onRetry}
        className="rounded-lg bg-[#FF6600] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#E65C00] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/50 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
      >
        Retry connection
      </button>
    </div>
  );
}
