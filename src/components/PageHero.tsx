export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: string; children?: React.ReactNode }) {
  return (
    <section className="grid-bg relative overflow-hidden border-b border-line">
      <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-lavender/50 blur-3xl" />
      <div className="container-x relative py-16 sm:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="title-display mt-5 max-w-4xl text-[clamp(2.5rem,6vw,4.5rem)]">{title}</h1>
        {text && <p className="lead mt-6 max-w-2xl">{text}</p>}
        {children}
      </div>
    </section>
  );
}
