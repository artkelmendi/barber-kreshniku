"use client";

import { useRef } from "react";
import { useLive } from "@/lib/use-live";

/** Tiny barber pole — it turns while the shop is open, like the real one outside. */
export default function Pole({ on, className = "" }: { on?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const live = useLive(ref);
  return (
    <span ref={ref} className={`pole ${on ? "is-on" : ""} ${live ? "is-live" : ""} ${className}`} aria-hidden>
      <span className="pole-cap" />
      <span className="pole-glass" />
      <span className="pole-cap" />
    </span>
  );
}
