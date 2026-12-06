export default function AdminResultsLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 h-7 w-56 animate-pulse rounded bg-[#e8eaed]" />
      <div className="mb-8 h-64 w-full animate-pulse rounded-2xl border border-[#dadce0] bg-[#f8f9fa]" />
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-24 w-full animate-pulse rounded-2xl border border-[#dadce0] bg-white"
          />
        ))}
      </div>
    </div>
  );
}