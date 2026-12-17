// The fallback shown while a page streams in.
export function PageLoading() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
      <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}
