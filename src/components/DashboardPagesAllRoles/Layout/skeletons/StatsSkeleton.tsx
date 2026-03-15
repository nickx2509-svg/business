export default function StatsSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-3 mb-8">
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
            className="h-7 w-10 rounded-full animate-pulse mb-2"
            style={{ background: "#2e2e2e" }}
          />
          <div
            className="h-2 w-16 rounded-full animate-pulse"
            style={{ background: "#2a2a2a" }}
          />
        </div>
      ))}
    </div>
  );
}
