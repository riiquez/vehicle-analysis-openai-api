export function SkeletonDashboard() {
  return (
    <div className="space-y-4 opacity-30">
      <div className="flex gap-3">
        <div className="animate-shimmer h-20 w-20 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="animate-shimmer h-4 w-3/4 rounded" />
          <div className="animate-shimmer h-4 w-1/2 rounded" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="animate-shimmer h-24 rounded-xl" />
        <div className="animate-shimmer h-24 rounded-xl" />
      </div>
      
      <div className="animate-shimmer h-32 rounded-xl" />
      
      <div className="flex gap-2">
        <div className="animate-shimmer h-8 w-16 rounded-lg" />
        <div className="animate-shimmer h-8 w-20 rounded-lg" />
        <div className="animate-shimmer h-8 w-14 rounded-lg" />
      </div>
    </div>
  );
}
