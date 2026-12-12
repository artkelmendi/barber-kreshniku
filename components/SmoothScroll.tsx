"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger, setLenis, prefersReducedMotion } from "@/lib/motion";

/*
  Lenis on mouse/trackpad only — phones keep native scrolling (toolbars, momentum).
  autoRaf: Lenis runs its own frame loop only while a scroll is animating, so a page
  at rest schedules no frames at all (on GSAP's ticker it would tick forever).
  The weak-device check (html.lowfx) lives in the boot script in layout.tsx.
*/
export default function SmoothScroll() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);

    ScrollTrigger.config({ ignoreMobileResize: true });

    const fine = window.matchMedia("(pointer: fine)").matches;
    const lenis = !prefersReducedMotion() && fine ? new Lenis({ lerp: 0.1, autoRaf: true }) : null;
    if (lenis) {
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
    }

    // fonts change line heights -> re-measure triggers
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
