export default function TrackableRankBadge({
  rank,
  isTracked,
  onToggle,
  trackLabel = 'Track this publisher',
  untrackLabel = 'Untrack this publisher',
  disabled = false,
}) {
  return (
    <div
      className={`relative inline-flex size-8 items-center justify-center rounded-lg font-bold text-white text-sm tabular-nums transition-colors ${
        isTracked
          ? 'bg-gradient-to-br from-green-900/60 to-green-950/70 border border-green-700/70 group-hover:from-red-900/45 group-hover:to-red-950/60 group-hover:border-red-700/70'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 group-hover:border-gray-600'
      }`}
    >
      <span className="transition-opacity duration-150 group-hover:opacity-0">
        {rank}
      </span>
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className={`peer absolute inset-0 inline-flex items-center justify-center rounded-lg border transition-all duration-150 ${
          isTracked
            ? 'opacity-0 group-hover:opacity-100 bg-red-900/35 hover:bg-red-900/50 border-red-700/50 text-red-200 cursor-pointer'
            : 'opacity-0 group-hover:opacity-100 bg-green-700/35 hover:bg-green-700/50 border-green-500/50 text-green-100 cursor-pointer'
        } disabled:cursor-not-allowed disabled:opacity-40`}
        aria-label={isTracked ? untrackLabel : trackLabel}
      >
        {isTracked ? (
          <svg className="h-4 w-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg className="h-4 w-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 5v14m-7-7h14" />
          </svg>
        )}
      </button>
      <span className="pointer-events-none absolute left-full top-1/2 z-20 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-gray-700/90 bg-black/95 px-3 py-1 text-[10px] font-medium text-gray-100 shadow-lg peer-hover:inline-block peer-focus-visible:inline-block">
        {isTracked ? untrackLabel : trackLabel}
      </span>
    </div>
  );
}
