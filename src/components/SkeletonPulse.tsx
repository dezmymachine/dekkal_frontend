interface Props {
  className?: string;
}

export default function SkeletonPulse({ className = '' }: Props) {
  return <div className={`animate-pulse bg-gray-200 rounded ${className}`} />;
}

export function ScoreSkeleton() {
  return (
    <div className="p-4 space-y-5">
      {/* Gauge skeleton */}
      <div className="flex justify-center py-2">
        <SkeletonPulse className="w-40 h-24 rounded-xl" />
      </div>

      {/* Badge skeleton */}
      <SkeletonPulse className="h-10 w-48 rounded-lg" />

      {/* Score breakdown skeleton */}
      <div className="space-y-3">
        <SkeletonPulse className="h-3 w-40" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex justify-between">
              <SkeletonPulse className="h-3 w-28" />
              <SkeletonPulse className="h-3 w-8" />
            </div>
            <SkeletonPulse className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="space-y-3">
        <SkeletonPulse className="h-3 w-44" />
        <SkeletonPulse className="h-24 w-full rounded-lg" />
      </div>
    </div>
  );
}
