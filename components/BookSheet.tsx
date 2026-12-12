"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, onBook, lockScroll, prefersReducedMotion } from "@/lib/motion";
import { DAYS, HOURS, SITE } from "@/lib/site";
import { useStatus } from "@/lib/use-status";
import Pole from "./Pole";
import { Arrow, Close, Insta, Phone } from "./icons";

const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "Rezervo" — call or write. A bottom sheet on phones, a card on desktop. */
export default function BookSheet() {
  const dlg = useRef<HTMLDialogElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const status = useStatus();

  useEffect(() => onBook(() => setOpen(true)), []);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const t = prefersReducedMotion() ? 0 : 1;
    if (open) {
      if (!d.open) d.showModal();
      lockScroll(true);
      gsap.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: 0.5 * t, ease: "power2.out" });
      gsap.fromTo(
        card.current,
        { yPercent: 16, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.75 * t, ease: "expo.out" },
      );
    } else if (d.open) {
      gsap.to(card.current, { yPercent: 12, opacity: 0, duration: 0.32 * t, ease: "power2.in" });
      gsap.to(shade.current, {
        opacity: 0,
        duration: 0.36 * t,
        onComplete: () => {
          d.close();
          lockScroll(false);
        },
      });
    }
  }, [open]);

  return (
    <dialog
      ref={dlg}
      onCancel={(e) => {
        e.preventDefault();
        setOpen(false);
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-bone backdrop:bg-transparent open:flex open:items-end sm:open:items-center sm:open:justify-center"
      aria-labelledby="book-title"
    >
      <div ref={shade} className="absolute inset-0 bg-[#050505]/75" onClick={() => setOpen(false)} />

      <div
        ref={card}
        className="relative w-full rounded-t-[14px] border border-bone/10 bg-ink-2 px-[var(--gutter)] pb-[max(24px,env(safe-area-inset-bottom))] pt-7 sm:w-[460px] sm:rounded-[6px] sm:px-8 sm:pb-8"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-bone/70 transition-colors hover:bg-bone/8 hover:text-bone"
          aria-label="Mbyll"
        >
          <Close />
        </button>

        <p className="kicker eyebrow text-ash">Termin</p>
        <h2 id="book-title" className="display mt-3 text-[46px]">
          Rezervo karrigen
        </h2>
        <p className="mt-3 flex items-center gap-3 text-[14px] text-bone/75">
          <Pole on={status?.open} />
          {status?.label ?? "E hënë–e shtunë, 09:00–20:00"}
        </p>

        <div className="mt-6 space-y-3">
          <a
            href={SITE.tel}
            className="group flex items-center justify-between rounded-[4px] bg-red px-5 py-4 text-bone transition-colors hover:bg-red-deep"
          >
            <span className="flex items-center gap-4">
              <Phone className="h-5 w-5" />
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-bone/75">Thirr</span>
                <span className="display block text-[30px]">{SITE.phoneLocal}</span>
              </span>
            </span>
            <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
          </a>
          <a
            href={SITE.instagramDm}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between rounded-[4px] border border-bone/15 px-5 py-4 transition-colors hover:border-bone/40"
          >
            <span className="flex items-center gap-4">
              <Insta className="h-5 w-5" />
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-ash">Shkruaj</span>
                <span className="block text-[17px]">{SITE.handle}</span>
              </span>
            </span>
            <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
          </a>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-bone/10 pt-5 font-mono text-[12px] text-ash">
          {WEEK.map((d) => {
            const hrs = HOURS[d];
            return (
              <li key={d} className={`flex justify-between ${status?.day === d ? "text-bone" : ""}`}>
                <span>{DAYS[d]}</span>
                <span>{hrs ? `${String(hrs[0]).padStart(2, "0")}–${hrs[1]}` : "pushim"}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </dialog>
  );
}
