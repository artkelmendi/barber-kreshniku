"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, openBook, scrollToId, showCut } from "@/lib/motion";
import { createHair } from "./hair/engine";
import { CUTS, SITE } from "@/lib/site";
import { HOURS_SHORT } from "@/lib/hours";
import { useStatus } from "@/lib/use-status";
import { asset } from "@/lib/asset";
import Pole from "./Pole";
import { Arrow, Star, Scissors } from "./icons";

/* fade guide next to the word: scissors on top, guard numbers down to zero */
const GUIDE = [
  { at: 0.12, label: "scissors" },
  { at: 0.44, label: "3" },
  { at: 0.58, label: "2" },
  { at: 0.72, label: "1" },
  { at: 0.85, label: "0.5" },
  { at: 0.98, label: "0" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const status = useStatus();

  // one <video> plays (phone background or desktop card), and only while the hero is on screen
  useEffect(() => {
    const el = root.current!;
    const vids = Array.from(el.querySelectorAll<HTMLVideoElement>("video[data-src]"));
    const mq = window.matchMedia("(min-width: 1024px)");
    let onScreen = true;
    const pick = () => {
      vids.forEach((v) => {
        if (onScreen && v.dataset.bp === (mq.matches ? "lg" : "sm")) {
          if (!v.getAttribute("src")) v.src = v.dataset.src!;
          if (!prefersReducedMotion()) v.play().catch(() => {});
        } else v.pause();
      });
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      pick();
    });
    io.observe(el);
    mq.addEventListener("change", pick);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", pick);
    };
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const html = document.documentElement;
      const reduced = prefersReducedMotion();
      const intro = html.classList.contains("intro");

      const hair = createHair({
        canvas: canvas.current!,
        host: stage.current!,
        word: word.current!,
        text: "KRESHNIKU",
        reduced,
        skipIntro: !intro,
        onFirstFrame: () => word.current?.classList.add("is-drawn"),
      });

      const reveal = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
      if (intro && !reduced) {
        gsap.fromTo(
          reveal,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 1.25,
            ease: "expo.out",
            stagger: 0.075,
            delay: 0.55,
            onComplete: () => html.classList.remove("intro"),
          },
        );
      } else {
        gsap.set(reveal, { opacity: 1 });
      }

      if (!reduced) {
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .fromTo(stage.current, { y: 0, yPercent: 0 }, { y: 0, yPercent: 16, ease: "none" }, 0)
          .to(el.querySelector(".hero-dim"), { opacity: 0.85, ease: "none" }, 0);
      }

      return () => hair.destroy();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="hero relative isolate overflow-clip bg-ink">
      {/* phones: the reel plays behind the word */}
      <div className="hero-video absolute inset-0 -z-10 lg:hidden" aria-hidden>
        <video
          data-src={asset("/video/texture.mp4")}
          data-bp="sm"
          poster={asset("/video/texture.webp")}
          muted
          loop
          playsInline
          preload="none"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,11,.62)_0%,rgba(11,11,11,.12)_26%,rgba(11,11,11,.5)_46%,rgba(11,11,11,.93)_62%,#0b0b0b_76%)]" />
      </div>

      <div ref={stage} className="absolute inset-0">
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

        <div className="wrap relative flex h-full flex-col pb-5 pt-[calc(var(--nav-h)+14px)] lg:pb-9">
          <div data-reveal className="kicker flex items-center justify-between text-bone/60">
            <span>Barber shop · Pejë</span>
            <span className="hidden sm:inline">42.6659° N · 20.3011° E</span>
          </div>

          <div className="relative mt-auto lg:mt-[clamp(20px,6svh,84px)]">
            <h1 ref={word} className="hero-word">
              Kreshniku<span className="sr-only"> — Barber Shop në Pejë</span>
            </h1>
            {/* fade guide, desktop gutter */}
            <div
              data-reveal
              aria-hidden
              className="absolute inset-y-0 hidden -translate-x-full pr-3 font-mono text-[10px] text-ash lg:block"
              style={{ left: "calc(var(--gutter) * -0.15)" }}
            >
              <span className="absolute inset-y-0 right-0 w-px bg-bone/15" />
              {GUIDE.map((g) => (
                <span
                  key={g.label}
                  className="absolute right-0 flex -translate-y-1/2 items-center gap-1.5 pr-2.5"
                  style={{ top: `${g.at * 100}%` }}
                >
                  {g.label === "scissors" ? <Scissors className="h-3.5 w-3.5" /> : g.label}
                  <span className="absolute right-0 top-1/2 h-px w-1.5 bg-bone/40" />
                </span>
              ))}
            </div>
            {/* the menu of cuts, as a caption under the word */}
            <ul
              data-reveal
              className="mt-[clamp(14px,2.6svh,30px)] hidden justify-between border-t border-bone/12 pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-bone/55 lg:flex"
            >
              {CUTS.map((c, i) => (
                <li key={c.slug}>
                  <a
                    href="#prerjet"
                    className="uline transition-colors hover:text-bone"
                    onClick={(e) => {
                      e.preventDefault();
                      showCut(i);
                    }}
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid gap-7 lg:mt-auto lg:grid-cols-12 lg:items-end lg:gap-6">
            <div className="lg:col-span-5">
              <p data-reveal className="display text-[clamp(30px,3.3vw,54px)]">
                Prerje të pastra.
                <br />
                Mjekër në formë.
              </p>
              <p data-reveal className="mt-4 max-w-[44ch] text-[15.5px] leading-relaxed text-bone/70 lg:text-[16.5px]">
                Fade, prerje klasike dhe mjekër, me termin dhe pa nxitim. Na gjen përballë Furrës Flamuri, në rrugën
                Adem Jashari.
              </p>
              <div data-reveal className="mt-6 flex flex-wrap gap-3">
                <button type="button" className="btn btn-red" onClick={openBook}>
                  Rezervo terminin <Arrow />
                </button>
                <a
                  href="#prerjet"
                  className="btn btn-line"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId("prerjet");
                  }}
                >
                  Shiko prerjet
                </a>
              </div>
              <p data-reveal className="mt-5 flex items-center gap-3 text-[13.5px] text-bone/70 lg:hidden">
                <Pole on={status?.open} />
                {status?.label ?? HOURS_SHORT}
              </p>
            </div>

            <div data-reveal className="hidden lg:col-span-3 lg:col-start-7 lg:block">
              <ul className="space-y-3.5 text-[14.5px] text-bone/80">
                <li className="flex items-center gap-3">
                  <Pole on={status?.open} />
                  <span>{status?.label ?? HOURS_SHORT}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex w-[10px] justify-center text-red">
                    <Star />
                  </span>
                  <a href={SITE.maps} target="_blank" rel="noreferrer" className="uline">
                    {SITE.rating.value} · {SITE.rating.count} vlerësime në Google
                  </a>
                </li>
              </ul>
              <p className="mt-6 max-w-[30ch] border-t border-bone/12 pt-4 text-[13px] leading-relaxed text-ash">
                Të gjitha fotot dhe videot në këtë faqe janë klientë tanë, nga karrigia jonë.
              </p>
            </div>

            <figure data-reveal className="hidden justify-self-end lg:col-span-3 lg:col-start-10 lg:block">
              <div className="frame rounded-[4px]" style={{ height: "min(33svh, 340px)", aspectRatio: "3 / 4" }}>
                <video
                  data-src={asset("/video/texture.mp4")}
                  data-bp="lg"
                  poster={asset("/video/texture.webp")}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label="Video: teksturë me skin fade"
                />
              </div>
              <figcaption className="mt-2.5 flex justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ash">
                <span>Teksturë + skin fade</span>
                <a href={SITE.instagram} target="_blank" rel="noreferrer" className="uline text-bone/70">
                  Instagram
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      <div className="hero-dim pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </section>
  );
}
