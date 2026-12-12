"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";

const TEXT = (
  <>
    Nuk ka dy koka të njëjta. <br className="hidden md:block" />
    Prandaj s&apos;ka dy <br className="hidden md:block" />
    prerje të njëjta.
  </>
);

/** The clipper passes over the line and leaves it sharp. */
export default function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const box = el.querySelector<HTMLElement>(".st-sharp")!;
      const inner = el.querySelector<HTMLElement>(".st-in")!;
      const line = el.querySelector<HTMLElement>(".wipe-line")!;
      const ups = Array.from(el.querySelectorAll<HTMLElement>("[data-up]"));
      if (prefersReducedMotion()) {
        gsap.set(line, { autoAlpha: 0 });
        return;
      }
      // box slides down over counter-moving text: the sharp part grows from the top
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el.querySelector(".st-wrap"), start: "top 80%", end: "bottom 42%", scrub: 0.5 },
        })
        .fromTo(box, { y: 0, yPercent: -100 }, { y: 0, yPercent: 0, duration: 1 }, 0)
        .fromTo(inner, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 1 }, 0)
        .fromTo(line, { y: 0, yPercent: 0 }, { y: 0, yPercent: 100, duration: 1 }, 0)
        .fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0)
        .to(line, { opacity: 0, duration: 0.08 }, 0.92);

      gsap.fromTo(
        ups,
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: el.querySelector(".st-body"), start: "top 88%" },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative py-[clamp(100px,14vw,210px)]">
      <div className="wrap">
        <p className="kicker eyebrow text-ash">Para se të fillojmë</p>
        <div className="st-wrap mt-6 lg:mt-9">
          <p className="st-dim display text-[clamp(44px,7.4vw,134px)]" aria-hidden>
            {TEXT}
          </p>
          <div className="st-sharp will-change-transform">
            <p className="st-in display text-[clamp(44px,7.4vw,134px)] will-change-transform">{TEXT}</p>
          </div>
          <div className="wipe-line opacity-0 will-change-transform">
            <span className="clipper" />
          </div>
        </div>
        <div className="st-body mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12">
          <p data-up className="lead text-bone/75 lg:col-span-5 lg:col-start-7">
            Para se të ndizet makina, shohim formën e kokës, drejtimin e flokëve dhe si i rregullon ti në mëngjes.
            Pastaj fillojmë.
          </p>
        </div>
      </div>
    </section>
  );
}
