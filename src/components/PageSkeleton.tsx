// Placeholder shown for a split second while a page's content streams in.
// Shaped like the real page header so nothing jumps when it arrives.
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <section className="grid-bg border-b border-line">
        <div className="container-x animate-pulse py-16 sm:py-24">
          <div className="h-4 w-28 rounded-full bg-line" />
          <div className="mt-8 h-14 w-3/4 max-w-2xl rounded-2xl bg-line" />
          <div className="mt-4 h-14 w-1/2 max-w-xl rounded-2xl bg-line" />
          <div className="mt-8 h-5 w-full max-w-2xl rounded-full bg-line/70" />
          <div className="mt-3 h-5 w-2/3 max-w-xl rounded-full bg-line/70" />
        </div>
      </section>
      <div className="container-x grid animate-pulse gap-6 py-16 md:grid-cols-2">
        <div className="h-48 rounded-xl2 bg-line/60" />
        <div className="h-48 rounded-xl2 bg-line/60" />
      </div>
    </div>
  );
}
