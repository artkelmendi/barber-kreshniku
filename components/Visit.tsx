"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import { SITE, HOURS, DAYS } from "@/lib/site";
import { HOURS_SHORT } from "@/lib/hours";
import { useStatus } from "@/lib/use-status";
import { useLive } from "@/lib/use-live";
import { MAP } from "@/lib/map-data";
import { pic } from "@/lib/asset";
import { Arrow, Insta, Phone } from "./icons";

/** Monday first, the way the shop counts its week. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** the shop sits at the centre of this box, so a "slice" crop always keeps it in view */
const VB = `${MAP.shop.x - 300} ${MAP.shop.y - 215} 600 430`;

/*
  "Ku jemi" — a map drawn from OpenStreetMap data (no Google embed, no tracking, no API key):
  the base map is a static SVG; only the street highlight draws itself and the pin drops in.
*/
export default function Visit() {
  const root = useRef<HTMLElement>(null);
  const status = useStatus();
  const dot = useRef<HTMLSpanElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const dotLive = useLive(dot);
  const pinLive = useLive(pin);

  useGSAP(
    () => {
      const el = root.current!;
      const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
      const route = el.querySelector<SVGPathElement>(".route")!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          Array.from(el.querySelectorAll<HTMLElement>("[data-up]")),
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 72%" } },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: $(".map"), start: "top 75%" } })
          .fromTo($(".map-base"), { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out" }, 0)
          .fromTo(route, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, 0.35)
          .fromTo(
            Array.from(el.querySelectorAll(".map-label")),
            { opacity: 0 },
            { opacity: 1, duration: 0.6, stagger: 0.1 },
            1.2,
          )
          .fromTo($(".pin-in"), { y: -28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "back.out(2.2)" }, 1.35)
          .fromTo($(".map-card"), { y: 50, opacity: 0, rotate: -6 }, { y: 0, opacity: 1, rotate: -2.5, duration: 1.2, ease: "expo.out" }, 1.1);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(route, { strokeDashoffset: 0 });
        gsap.set($(".map-card"), { rotate: -2.5 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="ku-jemi" className="relative py-[clamp(100px,12vw,180px)]">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <p data-up className="kicker eyebrow text-ash">
            Ku jemi
          </p>
          <h2 data-up className="h2 mt-5">
            Përballë
            <br />
            Furrës Flamuri.
          </h2>
          <p data-up className="lead mt-6 max-w-[36ch] text-bone/75">
            {SITE.street}, {SITE.city}. Kur ta shohësh furrën, na ke përballë.
          </p>
          <div data-up className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-red" href={SITE.directions} target="_blank" rel="noreferrer">
              Merr rrugën <Arrow />
            </a>
            <a className="btn btn-line" href={SITE.tel}>
              <Phone /> Thirr
            </a>
            <a className="btn btn-line" href={SITE.instagramDm} target="_blank" rel="noreferrer">
              <Insta /> Shkruaj
            </a>
          </div>

          <div data-up className="mt-12 max-w-[440px]">
            <p className="flex items-center gap-3 text-[14.5px] text-bone/80">
              <span ref={dot} className={`dot ${status?.open ? "is-on" : ""} ${dotLive ? "is-live" : ""}`} />
              {status?.label ?? HOURS_SHORT}
            </p>
            <ul className="mt-4 border-t border-bone/10">
              {WEEK.map((d) => {
                const h = HOURS[d];
                const today = status?.day === d;
                return (
                  <li
                    key={d}
                    className={`flex items-center justify-between border-b border-bone/10 py-2.5 text-[15px] ${
                      today ? "text-bone" : "text-bone/55"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {today && <span className="h-[2px] w-3.5 bg-red" />}
                      {DAYS[d]}
                    </span>
                    <span className="font-mono text-[13px]">{h ? `${hh(h[0])} – ${hh(h[1])}` : "Pushim"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <div className="map relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#111110] sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[640px]">
            <div className="map-base absolute inset-0">
              <svg className="map-svg h-full w-full" viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden>
                {MAP.water.map((d, i) => (
                  <path key={i} d={d} className="water" />
                ))}
                <path d={MAP.buildings} className="bld" />
                <path d={MAP.foot} className="rd-foot" />
                <path d={MAP.service} className="rd-service" />
                <path d={MAP.minor.join("")} className="rd-minor" />
                <path d={MAP.major.join("")} className="rd-major" />
              </svg>
            </div>

            <svg
              className="map-top pointer-events-none absolute inset-0 h-full w-full"
              viewBox={VB}
              preserveAspectRatio="xMidYMid slice"
              aria-hidden
            >
              <defs>
                <path id="adem-jashari" d={MAP.street} />
              </defs>
              <path d={MAP.street} className="route" pathLength={1} />
              <text className="map-label route-label" dy="3.1">
                <textPath href="#adem-jashari" startOffset="59%">
                  RR. ADEM JASHARI
                </textPath>
              </text>
              <g className="map-label">
                <rect x={MAP.bakery.x - 4} y={MAP.bakery.y - 4} width="8" height="8" rx="1.5" className="bakery" />
                <text x={MAP.bakery.x + 9} y={MAP.bakery.y + 3.2} className="bakery-label">
                  FURRA FLAMURI
                </text>
              </g>
            </svg>

            {/* the pin is HTML so its pulse runs on the GPU */}
            <div className="absolute left-1/2 top-1/2 z-10">
              <div ref={pin} className={`pin-in relative ${pinLive ? "is-live" : ""}`}>
                <span className="pin-ring" />
                <span className="pin-dot" />
                <span className="map-label absolute bottom-2.5 right-2.5 whitespace-nowrap rounded-[3px] bg-bone px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                  Kreshniku
                </span>
              </div>
            </div>

            <a
              href={SITE.maps}
              target="_blank"
              rel="noreferrer"
              className="absolute left-4 top-4 z-10 rounded-[3px] bg-ink/85 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-bone transition-colors hover:bg-bone hover:text-ink"
            >
              Hap në Google Maps ↗
            </a>
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="absolute right-3 top-3 z-10 font-mono text-[10px] text-bone/45 hover:text-bone/80"
            >
              © OpenStreetMap
            </a>
          </div>

          {/* inside the shop: a photo pinned to the corner of the map */}
          <figure className="map-card relative z-20 mx-auto -mt-16 w-[min(62%,250px)] bg-bone p-2 pb-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] lg:absolute lg:-bottom-10 lg:-left-16 lg:mt-0 lg:w-[230px]">
            <div className="aspect-[4/5] overflow-hidden">
              <img
                {...pic("/img/interior.webp", "250px")}
                alt="Brenda në Barber Shop Kreshniku: një klient me skin fade në karrige"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink/70">
              Brenda, te karrigia
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
