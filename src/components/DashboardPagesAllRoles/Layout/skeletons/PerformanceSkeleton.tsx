// components/shared/skeletons/PerformanceSkeleton.tsx
export default function PerformanceSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* score card skeleton */}
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{ background: "#242424" }}
          >
            <div
              className="h-2 w-20 rounded-full animate-pulse mb-3"
              style={{ background: "#2e2e2e" }}
            />
            <div
              className="h-7 w-12 rounded-full animate-pulse mb-2"
              style={{ background: "#2e2e2e" }}
            />
            <div
              className="h-2 w-16 rounded-full animate-pulse"
              style={{ background: "#2a2a2a" }}
            />
          </div>
        ))}
      </div>

      {/* graph skeleton */}
      <div className="rounded-xl p-5" style={{ background: "#242424" }}>
        <div
          className="h-3 w-28 rounded-full animate-pulse mb-5"
          style={{ background: "#2e2e2e" }}
        />
        <div className="flex items-end gap-3 h-28">
          {[60, 80, 40, 90, 55, 70, 85].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-lg animate-pulse"
              style={{ height: `${h}%`, background: "#2e2e2e" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
