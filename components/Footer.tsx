"use client";

import { useRef } from "react";
import { gsap, useGSAP, openBook, scrollToId } from "@/lib/motion";
import { SITE } from "@/lib/site";
import { asset } from "@/lib/asset";
import { useStatus } from "@/lib/use-status";
import { HOURS_SHORT } from "@/lib/hours";
import Pole from "./Pole";
import { Arrow } from "./icons";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const status = useStatus();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          Array.from(el.querySelectorAll<HTMLElement>(".line-mask > span")),
          { yPercent: 105 },
          { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 80%" } },
        );
        gsap.fromTo(
          Array.from(el.querySelectorAll<HTMLElement>("[data-up]")),
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.06,
            scrollTrigger: { trigger: el.querySelector(".ft-cols"), start: "top 92%" },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-bone/10 pb-8 pt-[clamp(90px,11vw,160px)]">
      <div className="wrap">
        <p className="display text-[clamp(58px,11.5vw,200px)]">
          <span className="line-mask">
            <span>Shihemi</span>
          </span>
          <span className="line-mask">
            <span>
              në karrige<span className="text-red">.</span>
            </span>
          </span>
        </p>

        <div className="ft-cols mt-14 grid gap-10 text-[15px] leading-relaxed text-bone/75 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          <div data-up>
            <p className="kicker text-ash">Adresa</p>
            <p className="mt-3">
              {SITE.street}
              <br />
              {SITE.landmark}
              <br />
              {SITE.city}
            </p>
          </div>
          <div data-up>
            <p className="kicker text-ash">Orari</p>
            <p className="mt-3">
              E hënë – e shtunë, 09:00 – 20:00
              <br />
              E diel: pushim
            </p>
            <p className="mt-3 flex items-center gap-3 text-bone/60">
              <Pole on={status?.open} />
              {status?.label ?? HOURS_SHORT}
            </p>
          </div>
          <div data-up>
            <p className="kicker text-ash">Kontakt</p>
            <ul className="mt-3 space-y-1">
              <li>
                <a className="uline" href={SITE.tel}>
                  {SITE.phoneLocal}
                </a>
              </li>
              <li>
                <a className="uline" href={SITE.instagram} target="_blank" rel="noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a className="uline" href={SITE.threads} target="_blank" rel="noreferrer">
                  Threads
                </a>
              </li>
            </ul>
          </div>
          <div data-up className="lg:flex lg:justify-end">
            <button type="button" className="btn btn-red" onClick={openBook}>
              Rezervo terminin <Arrow />
            </button>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-bone/10 pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ash sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-3">
            <img src={asset("/img/logo.png")} alt="" width={28} height={28} className="h-7 w-7 invert mix-blend-screen" />© 2026{" "}
            {SITE.name}
          </span>
          <a
            href="#top"
            className="uline self-start sm:self-auto"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("top");
            }}
          >
            Lart ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
