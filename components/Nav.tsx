"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, openBook, scrollToId, lockScroll } from "@/lib/motion";
import { NAV, SITE } from "@/lib/site";
import { HOURS_SHORT } from "@/lib/hours";
import { useStatus } from "@/lib/use-status";
import { asset } from "@/lib/asset";
import Pole from "./Pole";
import { Insta, Phone } from "./icons";

export default function Nav() {
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const status = useStatus();

  // hide on the way down, show on the way up; solid once past the hero top
  useGSAP(
    () => {
      const el = root.current!;
      let hidden = false;
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          const y = self.scroll();
          el.classList.toggle("is-solid", y > 40);
          const hide = self.direction === 1 && y > 260;
          if (hide !== hidden) {
            hidden = hide;
            gsap.to(el, { yPercent: hide ? -100 : 0, duration: 0.5, ease: hide ? "power2.in" : "expo.out" });
          }
        },
      });
      return () => st.kill();
    },
    { scope: root },
  );

  // mobile menu
  useEffect(() => {
    const m = menu.current;
    if (!m) return;
    lockScroll(open);
    const links = Array.from(m.querySelectorAll<HTMLElement>("[data-m]"));
    if (open) {
      gsap.set(m, { display: "flex" });
      gsap.fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.out" });
      gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: 0.1 });
    } else if (m.style.display === "flex") {
      gsap.to(m, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: () => {
          gsap.set(m, { display: "none" });
        },
      });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToId(id), open ? 380 : 0);
  };

  return (
    <header
      ref={root}
      className="nav group fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 [&.is-solid]:border-b [&.is-solid]:border-bone/8 [&.is-solid]:bg-ink/92"
    >
      <div className="wrap flex h-[var(--nav-h)] items-center justify-between gap-6">
        <a href="#top" onClick={go("top")} className="flex items-center gap-3" aria-label="Kreshniku — në krye">
          <img
            src={asset("/img/logo.png")}
            alt=""
            width={150}
            height={150}
            className="h-9 w-9 rounded-full invert mix-blend-screen"
          />
          <span className="display text-[22px] font-[850] tracking-[0.02em]">Kreshniku</span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Kryesore">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={go(n.id)}
              className="uline font-mono text-[12px] uppercase tracking-[0.12em] text-bone/75 transition-colors hover:text-bone"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2.5 font-mono text-[11.5px] uppercase tracking-[0.12em] text-bone/70 md:flex">
            <Pole on={status?.open} />
            {status ? status.short : HOURS_SHORT}
          </span>
          <button type="button" onClick={openBook} className="btn btn-red btn-sm">
            Rezervo
          </button>
          <button
            type="button"
            className="relative -mr-2 flex h-10 w-10 flex-col items-center justify-center gap-[5px] lg:hidden"
            aria-label={open ? "Mbyll menunë" : "Hap menunë"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`h-[1.5px] w-5 bg-bone transition-transform duration-500 ${open ? "translate-y-[3.25px] rotate-45" : ""}`} />
            <span className={`h-[1.5px] w-5 bg-bone transition-transform duration-500 ${open ? "-translate-y-[3.25px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* phone menu */}
      <div
        ref={menu}
        className="fixed inset-x-0 top-[var(--nav-h)] hidden h-[calc(100svh-var(--nav-h))] flex-col justify-between bg-ink px-[var(--gutter)] pb-8 pt-6 lg:hidden"
      >
        <nav className="flex flex-col" aria-label="Menu">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="overflow-hidden border-b border-bone/10 py-3">
              <span data-m className="display block text-[clamp(44px,13vw,72px)]">
                {n.label}
              </span>
            </a>
          ))}
        </nav>
        <div className="space-y-5">
          <p className="flex items-center gap-3 text-[14px] text-bone/75">
            <Pole on={status?.open} />
            {status?.label ?? HOURS_SHORT}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <a href={SITE.tel} className="btn btn-red">
              <Phone /> Thirr
            </a>
            <a href={SITE.instagramDm} target="_blank" rel="noreferrer" className="btn btn-line">
              <Insta /> Instagram
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
