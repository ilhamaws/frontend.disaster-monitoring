export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      {/* Summary widgets skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>

      {/* Chart + table skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 rounded-lg bg-muted animate-pulse" />
        <div className="h-72 rounded-lg bg-muted animate-pulse" />
      </div>

      {/* Map skeleton */}
      <div className="h-80 rounded-lg bg-muted animate-pulse" />
    </div>
  );
}
