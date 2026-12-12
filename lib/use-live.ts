"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen. Looping CSS animations (the pole, the status ping,
 * the map pin) only run with .is-live, so they cost nothing while nobody can see them.
 */
export function useLive<T extends Element>(ref: RefObject<T | null>) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return live;
}
