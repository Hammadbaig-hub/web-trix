import type { Project, Screen } from "@/data/projects";

const themes = {
  prime: { bg: "linear-gradient(140deg,#1d2a44 0%,#2f4468 60%,#3d5a86 100%)", head: "#ffffff", accent: "#E0602F", box: "rgba(255,255,255,0.1)", label: "PRIME ASSOCIATES" },
  tfh: { bg: "linear-gradient(140deg,#3b2418 0%,#6b3f27 60%,#a0603a 100%)", head: "#F6F1E6", accent: "#B84B24", box: "rgba(246,241,230,0.12)", label: "TASTES FROM HOME" },
};

export function ScreenMock({ theme, screen, compact = false }: { theme: Project["theme"]; screen: Screen; compact?: boolean }) {
  const t = themes[theme];
  const cols = screen.cells.length >= 3 ? "repeat(3,minmax(0,1fr))" : "repeat(2,minmax(0,1fr))";
  return (
    <div className="relative overflow-hidden rounded-2xl p-4 sm:p-5" style={{ background: t.bg, color: t.head }}>
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="h-2 w-2 rounded-full bg-white/30" />
      </div>
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider">
        <span className="opacity-80">{t.label}</span>
        <span className="rounded-full px-2 py-0.5 text-white" style={{ background: t.accent }}>{screen.tag.split("·")[0].trim()}</span>
      </div>
      <div className={`mt-2 font-display font-extrabold leading-tight ${compact ? "text-sm" : "text-lg"}`}>{screen.title}</div>
      <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: cols }}>
        {screen.cells.map(([a, b]) => (
          <div key={a} className="rounded-lg p-2" style={{ background: t.box }}>
            <div className={`font-semibold ${compact ? "text-[10px]" : "text-xs"}`}>{a}</div>
            <div className="mt-0.5 text-[10px] opacity-70">{b}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
