export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="divide-y divide-line rounded-xl2 border border-line bg-white">
      {items.map(([q, a]) => (
        <details key={q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-ink">
            {q}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft text-indigo transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
