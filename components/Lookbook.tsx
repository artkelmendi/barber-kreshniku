"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, registerCutJump, getLenis, openBook } from "@/lib/motion";
import { CUTS, SITE } from "@/lib/site";
import { pic } from "@/lib/asset";
import { Arrow, Scissors } from "./icons";

/*
  "Prerjet" — pinned flipbook. Every photo is cropped so the ear sits in the same spot,
  so scrolling feels like one head getting a new cut. Each change is a clipper pass:
  the next photo comes up from the neck, a red line riding its edge.
  The wipe is a box sliding up over a counter-moving photo (transforms only, no repaints).
*/
export default function Lookbook() {
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const n = CUTS.length;

  const jump = (i: number) => {
    const t = st.current;
    if (!t) return;
    const y = t.start + ((t.end - t.start) * i) / (n - 1) + 2;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  useEffect(() => {
    registerCutJump(jump);
    return () => registerCutJump(null);
  });

  useGSAP(
    () => {
      const el = root.current!;
      const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
      const layers = q(".lb-layer");
      const ins = q(".lb-in");
      const pics = q(".lb-img");
      const line = el.querySelector<HTMLElement>(".wipe-line")!;
      const reduced = prefersReducedMotion();

      // y: 0 alongside every yPercent: if GSAP ever re-reads a translated element it would
      // otherwise turn the % into a px offset and the reveal would stop short
      gsap.set(layers.slice(1), { y: 0, yPercent: 100 });
      gsap.set(ins.slice(1), { y: 0, yPercent: -100 });

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      for (let k = 1; k < n; k++) {
        const at = k - 1;
        tl.fromTo(layers[k], { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 1 }, at)
          .fromTo(ins[k], { y: 0, yPercent: -100 }, { y: 0, yPercent: 0, duration: 1 }, at)
          .fromTo(line, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 1, immediateRender: false }, at)
          .fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.08, immediateRender: false }, at)
          .to(line, { opacity: 0, duration: 0.08 }, at + 0.92);
        if (!reduced) {
          tl.fromTo(pics[k], { scale: 1.14, y: 0, yPercent: 3 }, { scale: 1, y: 0, yPercent: 0, duration: 1 }, at).to(
            pics[k - 1],
            { scale: 1.07, duration: 1 },
            at,
          );
        }
      }

      let cur = 0;
      st.current = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight * 0.8}`,
        pin: true,
        animation: tl,
        scrub: reduced ? true : 0.6,
        snap: {
          snapTo: 1 / (n - 1),
          duration: { min: 0.25, max: 0.65 },
          delay: 0.06,
          ease: "power2.inOut",
        },
        onUpdate(self) {
          const i = Math.round(self.progress * (n - 1));
          if (i !== cur) {
            cur = i;
            setActive(i);
          }
        },
      });
      return () => {
        st.current = null;
      };
    },
    { scope: root },
  );

  // swap the description with a short rise
  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>("[data-swap]");
    if (!items?.length || prefersReducedMotion()) return;
    gsap.fromTo(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.05 });
  }, [active]);

  const cut = CUTS[active];

  return (
    <section ref={root} id="prerjet" className="relative h-[100svh] overflow-hidden bg-ink" aria-label="Prerjet">
      <div className="wrap flex h-full flex-col pb-5 pt-[calc(var(--nav-h)+10px)] lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 lg:py-[calc(var(--nav-h)*0.5)]">
        {/* title + list */}
        <div className="flex items-end justify-between lg:col-span-4 lg:h-full lg:flex-col lg:items-start lg:pb-[4svh] lg:pt-[calc(var(--nav-h)*0.75)]">
          <div>
            <p className="kicker eyebrow hidden text-ash lg:inline-flex">Prerjet</p>
            <h2 className="display text-[clamp(38px,11vw,56px)] lg:hidden">Prerjet</h2>
            <h2 className="h2 mt-5 hidden text-[clamp(44px,5.4vw,92px)] lg:block">
              Nga karrigia
              <br />
              jonë.
            </h2>
            <p className="mt-5 hidden max-w-[34ch] text-[15.5px] leading-relaxed text-bone/60 lg:block">
              Klientë të vërtetë, prerje të vërteta. Zgjidh një dhe na e trego kur të ulesh në karrige.
            </p>
          </div>

          <ol className="hidden lg:block" aria-label="Lista e prerjeve">
            {CUTS.map((c, i) => (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={active === i}
                  className={`group flex items-center gap-3 py-[3px] text-left transition-colors duration-500 ${
                    active === i ? "text-bone" : "text-bone/22 hover:text-bone/55"
                  }`}
                >
                  <span
                    className={`h-[2px] bg-red transition-[width] duration-500 ease-[var(--ease-out-expo)] ${
                      active === i ? "w-6" : "w-0"
                    }`}
                  />
                  <span className="display text-[clamp(22px,1.9vw,32px)]">{c.name}</span>
                </button>
              </li>
            ))}
          </ol>

          {/* phones: progress ticks */}
          <div className="mb-2 flex gap-1.5 lg:hidden" aria-hidden>
            {CUTS.map((c, i) => (
              <span
                key={c.slug}
                className={`h-[3px] w-4 transition-colors duration-500 ${i === active ? "bg-red" : i < active ? "bg-bone/50" : "bg-bone/15"}`}
              />
            ))}
          </div>
        </div>

        {/* stage */}
        <div className="relative mt-4 min-h-0 flex-1 lg:col-span-4 lg:col-start-5 lg:mt-0 lg:flex-none">
          <div className="frame mx-auto h-full w-full rounded-[3px] lg:aspect-[4/5] lg:h-auto lg:max-h-[calc(100svh-var(--nav-h)-70px)] lg:w-auto">
            {CUTS.map((c, i) => (
              <div key={c.slug} className="lb-layer absolute inset-0 overflow-hidden will-change-transform">
                <div className="lb-in h-full w-full will-change-transform">
                  <img
                    {...pic(`/img/cuts/${c.slug}.webp`, "(min-width: 1024px) 34vw, 92vw")}
                    alt={`${c.name}, klient i Barber Shop Kreshniku`}
                    loading={i < 2 ? "eager" : "lazy"}
                    className="lb-img h-full w-full object-cover"
                  />
                </div>
              </div>
            ))}
            <div className="wipe-line opacity-0 will-change-transform">
              <span className="clipper" />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-1/3 bg-gradient-to-t from-ink/70 to-transparent lg:hidden" />
          </div>
          <div className="mt-3 hidden items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-ash lg:flex">
            <span className="flex gap-1.5" aria-hidden>
              {CUTS.map((c, i) => (
                <span
                  key={c.slug}
                  className={`h-[3px] w-5 transition-colors duration-500 ${i === active ? "bg-red" : i < active ? "bg-bone/45" : "bg-bone/12"}`}
                />
              ))}
            </span>
            <a href={SITE.instagram} target="_blank" rel="noreferrer" className="uline">
              {SITE.handle}
            </a>
          </div>
        </div>

        {/* details */}
        <div className="mt-4 lg:col-span-3 lg:col-start-10 lg:mt-0" aria-live="polite">
          <p className="kicker hidden text-ash lg:block">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </p>
          <p data-swap className="display text-[clamp(34px,9vw,44px)] lg:mt-3 lg:text-[clamp(40px,3.6vw,62px)]">
            {cut.name}
          </p>
          <p data-swap className="mt-2 text-[16px] text-bone/85 lg:mt-4 lg:text-[19px]">
            {cut.line}
          </p>
          <p data-swap className="mt-3 hidden text-[15px] leading-relaxed text-bone/55 lg:block">
            {cut.detail}
          </p>
          <p data-swap className="kicker mt-6 hidden items-center gap-2 text-ash lg:flex">
            <Scissors className="h-3.5 w-3.5 flex-none text-red" />
            {cut.care}
          </p>
          <button type="button" onClick={openBook} className="btn btn-line mt-8 hidden lg:inline-flex">
            Kërko këtë prerje <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
