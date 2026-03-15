export default function ActivitySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="flex items-start gap-4 px-4 py-3 rounded-xl"
          style={{ background: "#242424" }}
        >
          <div
            className="w-8 h-8 rounded-full animate-pulse shrink-0 mt-0.5"
            style={{ background: "#2e2e2e" }}
          />
          <div className="flex-1 flex flex-col gap-2">
            <div
              className="h-3 rounded-full animate-pulse"
              style={{ width: "55%", background: "#2e2e2e" }}
            />
            <div
              className="h-2 rounded-full animate-pulse"
              style={{ width: "35%", background: "#2a2a2a" }}
            />
          </div>
          <div
            className="h-2 w-16 rounded-full animate-pulse shrink-0"
            style={{ background: "#2a2a2a" }}
          />
        </div>
      ))}
    </div>
  );
}
