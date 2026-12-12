"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/* ---------- shared lenis instance (desktop only; phones scroll natively) ---------- */
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function lockScroll(lock: boolean) {
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle("is-locked", lock);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- lookbook: jump to a cut (the Lookbook section registers the handler) ---------- */
let cutJump: ((i: number) => void) | null = null;
export const registerCutJump = (fn: ((i: number) => void) | null) => {
  cutJump = fn;
};
export function showCut(i: number) {
  if (cutJump) cutJump(i);
  else scrollToId("prerjet");
}

/* ---------- booking sheet ---------- */
const BOOK_EVENT = "kreshniku:book";
export const openBook = () => window.dispatchEvent(new Event(BOOK_EVENT));
export function onBook(cb: () => void) {
  window.addEventListener(BOOK_EVENT, cb);
  return () => window.removeEventListener(BOOK_EVENT, cb);
}
