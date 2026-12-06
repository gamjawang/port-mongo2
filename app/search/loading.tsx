export default function SearchLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 h-5 w-40 animate-pulse rounded bg-[#e8eaed]" />
      <div className="space-y-4">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="rounded-2xl border border-[#dadce0] bg-white p-5"
          >
            <div className="flex items-center gap-2">
              <div className="h-5 w-12 animate-pulse rounded bg-[#e8eaed]" />
              <div className="h-4 w-16 animate-pulse rounded bg-[#f1f3f4]" />
            </div>
            <div className="mt-3 h-6 w-2/3 animate-pulse rounded bg-[#e8eaed]" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-[#f1f3f4]" />
            <div className="mt-1.5 h-4 w-4/5 animate-pulse rounded bg-[#f1f3f4]" />
          </div>
        ))}
      </div>
    </div>
  );
}