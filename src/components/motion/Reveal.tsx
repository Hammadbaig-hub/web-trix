"use client";

import { useEffect } from "react";

const variants: Record<string, Keyframe[]> = {
  up: [{ opacity: 0, transform: "translateY(36px)" }, { opacity: 1, transform: "none" }],
  left: [{ opacity: 0, transform: "translateX(-48px)" }, { opacity: 1, transform: "none" }],
  right: [{ opacity: 0, transform: "translateX(48px)" }, { opacity: 1, transform: "none" }],
  scale: [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }],
  blur: [{ opacity: 0, filter: "blur(14px)", transform: "translateY(18px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }],
  fade: [{ opacity: 0 }, { opacity: 1 }],
};

/**
 * Scroll reveal for every element with the "reveal" class.
 * Markup options: data-reveal="up|left|right|scale|blur|fade" and data-delay="ms".
 *
 * - Uses the Web Animations API: no HTML attribute changes, so it can't clash with
 *   React hydration, and it works in every modern browser, Firefox included.
 * - Only elements that start below the screen are hidden, so nothing ever flashes.
 *   If JavaScript fails, everything is simply visible.
 * - Content that arrives later (streaming, client navigation) is picked up automatically.
 * - With "reduce motion" switched on, elements fade gently instead of moving.
 */
export function Reveal() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();
    const pending = new Map<Element, Animation>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          const anim = pending.get(e.target);
          pending.delete(e.target);
          if (!anim) continue;
          anim.play();
          // When done, drop the animation so hover effects (lift, tilt) behave normally.
          anim.finished.then(() => anim.cancel()).catch(() => undefined);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    const scan = () => {
      const fold = window.innerHeight;
      document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        if (seen.has(el)) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return; // hidden route, check again later
        seen.add(el);
        if (rect.top < fold * 0.92) return; // already on screen: leave it alone
        const name = el.dataset.reveal ?? "up";
        const anim = el.animate(reduce ? variants.fade : variants[name] ?? variants.up, {
          duration: reduce ? 1000 : 1400,
          delay: Number(el.dataset.delay ?? 0) * 1.4,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "both",
        });
        anim.pause();
        pending.set(el, anim);
        io.observe(el);
      });
    };
    scan();

    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "hidden"] });
    return () => {
      io.disconnect();
      mo.disconnect();
      pending.forEach((a) => a.cancel());
    };
  }, []);
  return null;
}
