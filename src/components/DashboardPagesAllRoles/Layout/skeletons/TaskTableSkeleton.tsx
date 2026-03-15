export default function TaskTableSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {/* table head skeleton */}
      <div className="flex gap-3 px-4 pb-2">
        {[140, 100, 70, 90].map((w, i) => (
          <div
            key={i}
            className="h-2 rounded-full animate-pulse"
            style={{ width: w, background: "#2a2a2a" }}
          />
        ))}
      </div>

      {/* row skeletons */}
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: "#242424" }}
        >
          <div className="flex-1 flex flex-col gap-2">
            <div
              className="h-3 rounded-full animate-pulse"
              style={{ width: "60%", background: "#2e2e2e" }}
            />
            <div
              className="h-2 rounded-full animate-pulse"
              style={{ width: "35%", background: "#2a2a2a" }}
            />
          </div>
          <div
            className="h-5 w-20 rounded-full animate-pulse"
            style={{ background: "#2a2a2a" }}
          />
          <div
            className="h-3 w-12 rounded-full animate-pulse"
            style={{ background: "#2a2a2a" }}
          />
          <div
            className="h-3 w-16 rounded-full animate-pulse"
            style={{ background: "#2a2a2a" }}
          />
        </div>
      ))}
    </div>
  );
}
