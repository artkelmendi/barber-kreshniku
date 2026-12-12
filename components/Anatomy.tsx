"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, getLenis } from "@/lib/motion";
import { STEPS } from "@/lib/site";
import { pic } from "@/lib/asset";

/*
  "Si ndërtohet një fade" — pinned. A camera moves over one real fade, zone by zone:
  zero → blend → body → texture on top → razor line. Everything that moves is a transform
  (camera pan/zoom, dims scaling, edge lines sliding), so the GPU does the work.
*/

const N = STEPS.length;
/** camera positions: 0 = whole head, then one per step */
const CAMS = [{ x: 0.5, y: 0.5, s: 1 }, ...STEPS.map((s) => s.cam)];
/** guard labels on the overview, centred on each band */
const GUIDE = STEPS.filter((s) => s.band).map((s) => ({ key: s.key, mid: (s.band![0] + s.band![1]) / 2 }));

const camTo = ({ x, y, s }: { x: number; y: number; s: number }) => ({
  // keep (x, y) in the middle of the frame, without showing past the photo's edges
  // (x/y px pinned to 0 so a re-read transform can never add an offset to the %)
  x: 0,
  y: 0,
  xPercent: gsap.utils.clamp(100 * (1 - s), 0, 100 * (0.5 - s * x)),
  yPercent: gsap.utils.clamp(100 * (1 - s), 0, 100 * (0.5 - s * y)),
  scale: s,
});

export default function Anatomy() {
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [pos, setPos] = useState(0);

  const jump = (i: number) => {
    const t = st.current;
    if (!t) return;
    const y = t.start + ((t.end - t.start) * i) / N + 2;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  useGSAP(
    () => {
      const el = root.current!;
      const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
      const cam = $(".an-cam");
      const dimTop = $(".an-dim-top");
      const dimBot = $(".an-dim-bot");
      const edges = Array.from(el.querySelectorAll<HTMLElement>(".an-edge"));
      const ear = el.querySelector<SVGElement>(".an-ear")!;
      const guide = $(".an-guide");

      // band of each position: [top, bottom] in % of the photo (no band = no dims)
      const band = (p: number) => (p === 0 ? null : STEPS[p - 1].band);
      const dims = (p: number) => {
        const b = band(p);
        return b ? { top: b[0] / 100, bot: (100 - b[1]) / 100 } : { top: 0, bot: 0 };
      };

      gsap.set(cam, { transformOrigin: "0 0", ...camTo(CAMS[0]) });
      gsap.set(dimTop, { transformOrigin: "50% 0%", scaleY: 0 });
      gsap.set(dimBot, { transformOrigin: "50% 100%", scaleY: 0 });
      gsap.set(edges[0], { y: 0, yPercent: STEPS[0].band![0], opacity: 0 });
      gsap.set(edges[1], { y: 0, yPercent: STEPS[0].band![1], opacity: 0 });
      gsap.set(ear, { opacity: 0 });

      const tl = gsap.timeline({ defaults: { ease: "power1.inOut", duration: 1 } });
      for (let p = 1; p <= N; p++) {
        const at = p - 1;
        const ir = { immediateRender: false };
        const d0 = dims(p - 1);
        const d1 = dims(p);
        tl.fromTo(cam, camTo(CAMS[p - 1]), { ...camTo(CAMS[p]), ...ir }, at)
          .fromTo(dimTop, { scaleY: d0.top }, { scaleY: d1.top, ...ir }, at)
          .fromTo(dimBot, { scaleY: d0.bot }, { scaleY: d1.bot, ...ir }, at);
        const b0 = band(p - 1) ?? band(p)!;
        const b1 = band(p) ?? b0;
        edges.forEach((e, i) => tl.fromTo(e, { y: 0, yPercent: b0[i] }, { y: 0, yPercent: b1[i], ...ir }, at));
      }
      // fades: guide out + edges in on the first step, edges out + ear in on the last
      tl.to(guide, { opacity: 0, duration: 0.4 }, 0)
        .to(edges, { opacity: 1, duration: 0.4 }, 0.3)
        .to(edges, { opacity: 0, duration: 0.4 }, N - 1)
        .to(ear, { opacity: 1, duration: 0.5 }, N - 0.6);

      let cur = 0;
      st.current = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${N * window.innerHeight * 0.72}`,
        pin: true,
        animation: tl,
        scrub: prefersReducedMotion() ? true : 0.6,
        snap: { snapTo: 1 / N, duration: { min: 0.25, max: 0.7 }, delay: 0.06, ease: "power2.inOut" },
        onUpdate(self) {
          const i = Math.round(self.progress * N);
          if (i !== cur) {
            cur = i;
            setPos(i);
          }
        },
      });
      return () => {
        st.current = null;
      };
    },
    { scope: root },
  );

  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>("[data-swap]");
    if (!items?.length || prefersReducedMotion()) return;
    gsap.fromTo(items, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "expo.out", stagger: 0.05 });
  }, [pos]);

  const step = pos > 0 ? STEPS[pos - 1] : null;

  return (
    <section
      ref={root}
      id="si-punojme"
      className="relative h-[100svh] overflow-hidden bg-ink-2"
      aria-label="Si ndërtohet një fade"
    >
      <div className="wrap grid h-full grid-rows-[auto_1fr_auto] gap-4 pb-6 pt-[calc(var(--nav-h)+6px)] lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-6 lg:py-[calc(var(--nav-h)*0.5)]">
        {/* words */}
        <div className="lg:col-span-5 lg:pt-[calc(var(--nav-h)*0.4)]">
          <p className="kicker eyebrow hidden text-ash lg:inline-flex">Si punojmë</p>
          <h2 className="display text-[clamp(28px,8.2vw,44px)] lg:hidden">Si ndërtohet një fade</h2>
          <h2 className="h2 mt-5 hidden text-[clamp(44px,5.4vw,92px)] lg:block">
            Si ndërtohet
            <br />
            një fade.
          </h2>

          <ol className="mt-10 hidden border-t border-bone/10 lg:block" aria-label="Hapat">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-bone/10">
                <button
                  type="button"
                  onClick={() => jump(i + 1)}
                  aria-current={pos === i + 1}
                  className={`grid w-full grid-cols-[88px_1fr] items-baseline py-2.5 text-left transition-colors duration-500 ${
                    pos === i + 1 ? "text-bone" : "text-bone/28 hover:text-bone/60"
                  }`}
                >
                  <span className="font-mono text-[12px] tracking-[0.06em]">{s.key}</span>
                  <span className="display flex items-center gap-3 text-[clamp(20px,1.7vw,28px)]">
                    {s.title}
                    <span
                      className={`h-[2px] bg-red transition-[width] duration-500 ease-[var(--ease-out-expo)] ${
                        pos === i + 1 ? "w-6" : "w-0"
                      }`}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-8 hidden min-h-[140px] lg:block" aria-live="polite">
            <p data-swap className="max-w-[44ch] text-[16.5px] leading-relaxed text-bone/72">
              {step
                ? step.text
                : "Pesë hapa, nga zero te brisku. Kështu punohet çdo fade që del nga karrigia jonë."}
            </p>
          </div>
        </div>

        {/* the photo + camera */}
        <div className="flex min-h-0 items-center justify-center lg:col-span-6 lg:col-start-7">
          <div className="an-frame frame relative rounded-[3px]">
            <div className="an-cam absolute inset-0">
              <img
                {...pic("/img/anatomy.webp", "(min-width: 1024px) 40vw, 80vw")}
                alt="Fade i bërë te Barber Shop Kreshniku, parë nga anash"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="an-dim-top absolute inset-0 bg-ink/65" />
              <div className="an-dim-bot absolute inset-0 bg-ink/65" />
              {[0, 1].map((i) => (
                <div key={i} className="an-edge pointer-events-none absolute inset-0">
                  <span className="absolute inset-x-0 top-0 h-px bg-bone/85 shadow-[0_0_10px_rgba(236,235,229,0.5)]" />
                </div>
              ))}
              <svg
                className="an-ear pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden
              >
                <ellipse
                  cx="24"
                  cy="62.5"
                  rx="12"
                  ry="10"
                  fill="none"
                  stroke="#e3241b"
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {/* overview: the guard number of each zone */}
              <div className="an-guide pointer-events-none absolute inset-0" aria-hidden>
                {GUIDE.map((g) => (
                  <span
                    key={g.key}
                    className="absolute right-2 flex -translate-y-1/2 items-center gap-2 font-mono text-[10.5px] text-bone"
                    style={{ top: `${g.mid}%` }}
                  >
                    <span className="h-px w-5 bg-bone/70" />
                    <span className="rounded-[2px] bg-ink/70 px-1.5 py-0.5">{g.key}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* current tool, outside the camera so it never zooms */}
            <div className="absolute left-3 top-3 z-10 rounded-[3px] bg-ink/80 px-3 py-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                {step ? step.unit : "Fade"}
              </p>
              <p className="display mt-0.5 text-[22px] leading-none text-bone">{step ? step.key : "5 hapa"}</p>
            </div>
            <div
              className={`absolute bottom-3 right-3 z-10 rounded-[3px] bg-ink/80 px-2 py-1 font-mono text-[11px] text-bone/80 transition-opacity duration-300 ${pos ? "" : "opacity-0"}`}
            >
              {String(pos).padStart(2, "0")} / {String(N).padStart(2, "0")}
            </div>
          </div>
        </div>

        {/* phones: the words under the photo */}
        <div className="min-h-[104px] lg:hidden" aria-live="polite">
          <p data-swap className="display text-[30px]">
            {step ? step.title : "Pesë hapa"}
          </p>
          <p data-swap className="mt-1.5 text-[14.5px] leading-relaxed text-bone/70">
            {step ? step.text : "Nga zero te brisku. Kështu punohet çdo fade që del nga karrigia jonë."}
          </p>
        </div>
      </div>
    </section>
  );
}
