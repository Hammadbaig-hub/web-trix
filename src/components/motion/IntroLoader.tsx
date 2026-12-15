import { LogoMark } from "../Logo";

// Branded loading screen for a full page load. Pure CSS: it plays and lifts away by
// itself in about 1.4 seconds, never blocks clicks, and costs no JavaScript.
// Moving between pages inside the site does not show it again.
export function IntroLoader() {
  return (
    <div className="intro-loader" aria-hidden="true">
      <div className="flex flex-col items-center gap-5">
        <div className="intro-logo"><LogoMark className="h-16 w-16" /></div>
        <div className="font-display text-2xl font-extrabold tracking-tight text-ink">
          webtrix<span className="text-coral">.pk</span>
        </div>
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-line">
          <div className="intro-bar h-full rounded-full bg-gradient-to-r from-indigo via-violet to-coral" />
        </div>
      </div>
    </div>
  );
}
