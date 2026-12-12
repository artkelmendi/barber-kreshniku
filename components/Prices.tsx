"use client";

import { useRef } from "react";
import { gsap, useGSAP, openBook } from "@/lib/motion";
import { PRICES, SITE } from "@/lib/site";
import { pic } from "@/lib/asset";
import { Arrow, Phone } from "./icons";

/** Paper section: the price list, ruled like a receipt. */
export default function Prices() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = Array.from(el.querySelectorAll<HTMLElement>(".price-row"));
        const rules = rows.map((r) => r.querySelector<HTMLElement>(".pr-rule")!);
        const ups = Array.from(el.querySelectorAll<HTMLElement>("[data-up]"));
        gsap.fromTo(
          ups,
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 75%" } },
        );
        // each row rules itself in, then its text rises
        const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector(".pr-list"), start: "top 80%" } });
        tl.fromTo(rules, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.inOut", stagger: 0.07 }, 0).fromTo(
          rows.map((r) => r.querySelector<HTMLElement>(".pr-in")!),
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 },
          0.25,
        );
        // the photo drifts inside its frame
        const img = el.querySelector<HTMLElement>(".pr-photo img");
        if (img)
          gsap
            .timeline({ scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
            .fromTo(img, { y: 0, yPercent: -7 }, { y: 0, yPercent: 7, ease: "none" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="cmimet" className="paper relative overflow-hidden py-[clamp(100px,12vw,180px)]">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <p data-up className="kicker eyebrow text-ink/60">
            Çmimet
          </p>
          <h2 data-up className="h2 mt-5">
            Pa surpriza
            <br />
            te arka.
          </h2>
          <p data-up className="lead mt-6 max-w-[34ch] text-ink/70">
            E di sa paguan para se të ulesh në karrige.
          </p>
          <div data-up className="pr-photo frame mt-10 aspect-[16/10] w-full rounded-[3px] lg:aspect-[4/5] lg:w-[min(100%,400px)]">
            <img
              {...pic("/img/tools.webp", "(min-width: 1024px) 400px, 92vw")}
              alt="Makinat, gërshërët dhe furçat në tavolinën e punës"
              loading="lazy"
              className="absolute inset-x-0 top-[-8%] !h-[116%] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-3">
          <ul className="pr-list">
            {PRICES.map((p) => (
              <li key={p.name} className="price-row relative">
                <span className="pr-rule absolute inset-x-0 top-0 h-px origin-left bg-ink/20" />
                <div className="pr-in grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-[clamp(18px,2.2vw,28px)]">
                  <div>
                    <p className="display text-[clamp(26px,2.5vw,42px)]">{p.name}</p>
                    <p className="mt-1 text-[14.5px] text-ink/60">{p.note}</p>
                  </div>
                  <p className="price display text-[clamp(30px,3vw,50px)] tabular-nums">{p.eur}&thinsp;€</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="h-px bg-ink/20" />
          <div data-up className="mt-10 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-ink" onClick={openBook}>
              Rezervo terminin <Arrow />
            </button>
            <a className="btn btn-line-ink" href={SITE.tel}>
              <Phone /> {SITE.phoneLocal}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
