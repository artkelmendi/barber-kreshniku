"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { REELS, SITE } from "@/lib/site";
import { asset } from "@/lib/asset";
import { Arrow } from "./icons";

/* desktop: the three columns drift at different speeds */
const DRIFT = [
  [110, -60],
  [200, -140],
  [60, -20],
];

/*
  Short clips from their Instagram. Only ONE video decodes at a time:
  desktop plays them in turn (hover picks one), phones play the card centred in the row.
  Nothing loads until the section is on screen.
*/
export default function Reels() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const track = el.querySelector<HTMLElement>(".reel-track")!;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".reel"));
    const vids = cards.map((c) => c.querySelector("video")!);
    const wide = window.matchMedia("(min-width: 1024px)");
    const reduced = prefersReducedMotion();
    let inView = false;
    let cur = 0;

    const sync = () => {
      vids.forEach((v, i) => {
        if (inView && i === cur && !reduced) {
          if (!v.getAttribute("src")) v.src = v.dataset.src!;
          v.loop = !wide.matches; // desktop moves on to the next clip when one ends
          v.play().catch(() => {});
        } else if (!v.paused) v.pause();
      });
    };

    const offs: (() => void)[] = [];
    const listen = (t: EventTarget, k: string, fn: () => void) => {
      t.addEventListener(k, fn, { passive: true });
      offs.push(() => t.removeEventListener(k, fn));
    };

    vids.forEach((v, i) => {
      listen(v, "playing", () => cards[i].classList.add("is-playing"));
      listen(v, "pause", () => cards[i].classList.remove("is-playing"));
      listen(v, "ended", () => {
        v.currentTime = 0;
        cur = (i + 1) % vids.length;
        sync();
      });
      listen(cards[i], "pointerenter", () => {
        if (!wide.matches || cur === i) return;
        cur = i;
        sync();
      });
    });

    // phones: the card nearest the middle of the row plays
    let rq = 0;
    listen(track, "scroll", () => {
      if (wide.matches || rq) return;
      rq = requestAnimationFrame(() => {
        rq = 0;
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bd = Infinity;
        cards.forEach((c, i) => {
          const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        if (best !== cur) {
          cur = best;
          sync();
        }
      });
    });

    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        sync();
      },
      { threshold: 0.3 },
    );
    io.observe(track);
    return () => {
      io.disconnect();
      cancelAnimationFrame(rq);
      offs.forEach((f) => f());
      vids.forEach((v) => v.pause());
    };
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const head = Array.from(el.querySelectorAll<HTMLElement>("[data-up]"));
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".reel"));
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          head,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 78%" },
          },
        );
      });
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el.querySelector(".reel-track"), start: "top bottom", end: "bottom top", scrub: true },
        });
        cards.forEach((c, i) => tl.fromTo(c, { y: DRIFT[i][0] }, { y: DRIFT[i][1] }, 0));
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden pb-[clamp(110px,14vw,220px)] pt-[clamp(90px,11vw,170px)]" aria-label="Video">
      <div className="wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p data-up className="kicker eyebrow text-ash">
            Në lëvizje
          </p>
          <h2 data-up className="h2 mt-5">
            Në karrige.
          </h2>
        </div>
        <div data-up className="max-w-[36ch] text-[15.5px] leading-relaxed text-bone/65 lg:pb-3">
          <p>Pak sekonda nga dita jonë. Të tjerat i gjen në Instagram.</p>
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-bone"
          >
            <span className="uline">{SITE.handle}</span> <Arrow />
          </a>
        </div>
      </div>

      <div className="reel-track relative mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] lg:mx-auto lg:mt-20 lg:grid lg:max-w-[1180px] lg:grid-cols-3 lg:gap-[clamp(20px,3vw,48px)] lg:overflow-visible">
        {REELS.map((r) => (
          <figure key={r.src} className="reel group w-[70vw] max-w-[300px] flex-none snap-center lg:w-auto lg:max-w-none">
            <div className="frame aspect-[9/16] rounded-[4px]">
              <video
                data-src={asset(`/video/${r.src}.mp4`)}
                poster={asset(`/video/${r.src}.webp`)}
                muted
                playsInline
                preload="none"
                aria-label={`Video: ${r.title}`}
              />
              <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-bone/80">
                <span className="h-1.5 w-1.5 rounded-full bg-bone/40 transition-colors group-[.is-playing]:bg-red" />
                {r.meta}
              </span>
            </div>
            <figcaption className="mt-3 text-[15px] text-bone/85">{r.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
