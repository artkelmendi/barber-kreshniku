/*
  Hair type — draws a word out of thousands of hair strands on a 2D canvas.

  Intro: the letters grow hair, a red clipper line rises from below and cuts the
  sides into a fade (clippings fall), then a comb pass tidies the top.
  After that the cut sits still: the pointer brushes the hair, scrolling leans it.

  Strands live in typed arrays and are drawn as 3 batched paths (one per shade).
  The loop only runs while something moves (intro, pointer, scroll, springs settling)
  and the hero is on screen; a settled cut costs nothing.
*/

type Opts = {
  canvas: HTMLCanvasElement;
  /** element the canvas covers (pointer + size source) */
  host: HTMLElement;
  /** slot whose box the word is fitted into */
  word: HTMLElement;
  text: string;
  reduced: boolean;
  /** start at the finished cut (QA screenshots, ?nointro) */
  skipIntro?: boolean;
  onFirstFrame?: () => void;
};

export type HairHandle = { destroy(): void };

declare global {
  interface Window {
    __hairOk?: boolean;
  }
}

const BONE = "236,235,229";
const RED = "227,36,27";
const SHADES = [0.42, 0.7, 0.96];

// intro timeline (ms)
const GROW_DUR = 760;
const CLIP_A = 900;
const CLIP_B = 1750;
const COMB_A = 1620;
const COMB_B = 2380;
const DONE = 2600;
/** fraction of the cap height where the fade starts (above it: scissors) */
const FADE_LINE = 0.38;
/**
  Strand width in device pixels. At <= 1 device px the browser draws strokes as hairlines,
  which measured ~11x faster than 1.05px round-capped strokes on an Intel UHD laptop.
*/
const HAIR_W = 0.99;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const clamp01 = (v: number) => clamp(v, 0, 1);
const easeOut3 = (t: number) => 1 - (1 - t) ** 3;
const easeInOut3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function createHair(o: Opts): HairHandle {
  const { canvas, host, word } = o;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { destroy() {} };

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const lowfx = document.documentElement.classList.contains("lowfx");

  let dpr = 1;
  let W = 0;
  let H = 0;
  const ink = { x: 0, y: 0, w: 0, h: 0 };
  let fadeY = 0;
  let Lmax = 10;
  let spacingMul = lowfx ? 1.3 : 1;

  // strands
  let N = 0;
  let rx = new Float32Array(0);
  let ry = new Float32Array(0);
  let fin = new Float32Array(0);
  let over = new Float32Array(0);
  let base = new Float32Array(0);
  let mess = new Float32Array(0);
  let delay = new Float32Array(0);
  let ang = new Float32Array(0);
  let angV = new Float32Array(0);
  let cutAt = new Float32Array(0); // ms when cut (-1 = not yet)
  const bucketEnd = [0, 0, 0];

  // clippings
  const PMAX = coarse ? 900 : 2600;
  const px = new Float32Array(PMAX);
  const py = new Float32Array(PMAX);
  const pvx = new Float32Array(PMAX);
  const pvy = new Float32Array(PMAX);
  const pa = new Float32Array(PMAX);
  const pav = new Float32Array(PMAX);
  const pl = new Float32Array(PMAX);
  const plife = new Float32Array(PMAX);
  let pCount = 0;
  let spawnP = 1;

  let scalp: HTMLCanvasElement | null = null;
  const SCALP_PAD = 4;

  // runtime
  let t0 = 0;
  let introDone = o.reduced || !!o.skipIntro;
  let raf = 0;
  let visible = true;
  let alive = true;
  let first = true;
  let last = 0;
  let lastScrollY = window.scrollY;
  let wind = 0;
  let idle = false;
  let frameN = 0;
  let slowFrames = 0;
  let downgrades = 0;
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, inside: false };

  /* ---------------- layout + sampling ---------------- */

  function layout() {
    const hr = host.getBoundingClientRect();
    const wr = word.getBoundingClientRect();
    W = hr.width;
    H = hr.height;
    if (W < 10 || H < 10) return false;
    // thin strands stay crisp at 1.5x; phones and weak machines don't pay for 2x+
    dpr = Math.min(window.devicePixelRatio || 1, coarse || lowfx ? 1.5 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    const family = getComputedStyle(word).fontFamily;
    const m = document.createElement("canvas").getContext("2d")!;
    m.font = `900 200px ${family}`;
    const chars = [...o.text];
    const track = -0.012;
    const adv = chars.map((c) => m.measureText(c).width);
    const total200 = adv.reduce((a, b) => a + b, 0) + track * 200 * (chars.length - 1);
    const met = m.measureText(o.text);
    const asc200 = met.actualBoundingBoxAscent;
    const cap200 = asc200 + Math.max(0, met.actualBoundingBoxDescent);

    const size = Math.min((wr.width / total200) * 200, (wr.height / cap200) * 200);
    const k = size / 200;
    ink.w = total200 * k;
    ink.h = cap200 * k;
    ink.x = wr.left - hr.left + (wr.width - ink.w) / 2;
    ink.y = wr.top - hr.top + (wr.height - ink.h) / 2;
    fadeY = ink.y + ink.h * FADE_LINE;
    Lmax = clamp(ink.h * 0.09, 4.5, 23);

    // ---- glyph mask (white text on transparent) ----
    const ms = ink.h < 140 ? 2 : 1;
    const mw = Math.ceil(ink.w * ms) + 8;
    const mh = Math.ceil(ink.h * ms) + 8;
    const mc = document.createElement("canvas");
    mc.width = mw;
    mc.height = mh;
    const mx = mc.getContext("2d", { willReadFrequently: true })!;
    mx.font = `900 ${size * ms}px ${family}`;
    mx.textBaseline = "alphabetic";
    mx.fillStyle = "#fff";
    let cx = 4;
    const by = 4 + asc200 * k * ms;
    chars.forEach((c, i) => {
      mx.fillText(c, cx, by);
      cx += (adv[i] * k + track * size) * ms;
    });
    const data = mx.getImageData(0, 0, mw, mh).data;

    // ---- scalp: the letters faintly filled, under the hair ----
    scalp = document.createElement("canvas");
    scalp.width = Math.ceil((ink.w + SCALP_PAD * 2) * dpr);
    scalp.height = Math.ceil((ink.h + SCALP_PAD * 2) * dpr);
    const sx = scalp.getContext("2d")!;
    sx.scale(dpr / ms, dpr / ms);
    sx.drawImage(mc, (SCALP_PAD - 4 / ms) * ms, (SCALP_PAD - 4 / ms) * ms);
    sx.globalCompositeOperation = "source-in";
    sx.fillStyle = `rgba(${BONE},1)`;
    sx.fillRect(0, 0, scalp.width, scalp.height);

    // ---- sample roots on a jittered grid ----
    let filled = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 127) filled++;
    const area = filled / (ms * ms);
    // strands are one device pixel wide (see HAIR_W), so denser screens get more of them
    // to keep the same weight; hairlines are cheap, the count is what costs
    const maxN = (((coarse ? 3400 : 8800) * clamp(dpr, 1, 1.8)) / spacingMul) | 0;
    const s = Math.max(Math.sqrt(area / maxN), coarse ? 1.55 : 2.2);

    const buckets: number[][] = [[], [], []];
    for (let gy = 0; gy < ink.h; gy += s) {
      for (let gx = 0; gx < ink.w; gx += s) {
        const jx = gx + Math.random() * s;
        const jy = gy + Math.random() * s;
        const mxp = Math.floor(jx * ms) + 4;
        const myp = Math.floor(jy * ms) + 4;
        if (mxp >= mw || myp >= mh) continue;
        if (data[(myp * mw + mxp) * 4 + 3] > 127) {
          const r = Math.random();
          buckets[r < 0.28 ? 0 : r < 0.7 ? 1 : 2].push(jx, jy);
        }
      }
    }

    N = (buckets[0].length + buckets[1].length + buckets[2].length) / 2;
    rx = new Float32Array(N);
    ry = new Float32Array(N);
    fin = new Float32Array(N);
    over = new Float32Array(N);
    base = new Float32Array(N);
    mess = new Float32Array(N);
    delay = new Float32Array(N);
    ang = new Float32Array(N);
    angV = new Float32Array(N);
    cutAt = new Float32Array(N).fill(-1);

    let i = 0;
    buckets.forEach((b, bi) => {
      for (let j = 0; j < b.length; j += 2, i++) {
        const jx = b[j];
        const jy = b[j + 1];
        const v = jy / ink.h; // 0 top .. 1 bottom
        const fade = smooth(FADE_LINE - 0.04, 0.98, v);
        rx[i] = ink.x + jx;
        ry[i] = ink.y + jy;
        fin[i] = Math.max(0.55, Lmax * (1 - 0.92 * fade) * (0.7 + 0.6 * Math.random()));
        over[i] = Lmax * (1.3 + 0.7 * Math.random());
        // combed to the right on top, shorter + more random in the fade
        base[i] = -Math.PI / 2 + 0.46 + (Math.random() - 0.5) * (0.42 + fade * 0.9);
        mess[i] = (Math.random() - 0.5) * 1.9;
        delay[i] = (jx / ink.w) * 280 + Math.random() * 160;
      }
      bucketEnd[bi] = i;
    });
    spawnP = Math.min(1, PMAX / Math.max(1, N * 0.9));
    return true;
  }

  /* ---------------- clippings ---------------- */

  function spawn(i: number, grown: number, a: number) {
    if (pCount >= PMAX || Math.random() > spawnP) return;
    const k = pCount++;
    const cut = fin[i];
    const lc = grown - cut;
    const mid = cut + lc / 2;
    px[k] = rx[i] + Math.cos(a) * mid;
    py[k] = ry[i] + Math.sin(a) * mid;
    pa[k] = a;
    pl[k] = lc;
    pvx[k] = (Math.random() - 0.5) * 1.1;
    pvy[k] = -Math.random() * 1.6 - 0.2;
    pav[k] = (Math.random() - 0.5) * 0.24;
    plife[k] = 0.8 + Math.random() * 0.2;
  }

  function drawParticles(f: number) {
    if (!pCount) return;
    let j = 0;
    ctx!.lineWidth = HAIR_W / dpr;
    ctx!.strokeStyle = `rgba(${BONE},0.62)`;
    ctx!.beginPath();
    for (let k = 0; k < pCount; k++) {
      pvy[k] += 0.17 * f;
      pvx[k] *= 0.985;
      px[k] += pvx[k] * f;
      py[k] += pvy[k] * f;
      pa[k] += pav[k] * f;
      plife[k] -= 0.0105 * f;
      if (plife[k] <= 0 || py[k] > H + 30) continue;
      if (j !== k) {
        px[j] = px[k];
        py[j] = py[k];
        pvx[j] = pvx[k];
        pvy[j] = pvy[k];
        pa[j] = pa[k];
        pav[j] = pav[k];
        pl[j] = pl[k];
        plife[j] = plife[k];
      }
      const h = (pl[j] * Math.min(1, plife[j] * 2)) / 2;
      const c = Math.cos(pa[j]) * h;
      const s = Math.sin(pa[j]) * h;
      ctx!.moveTo(px[j] - c, py[j] - s);
      ctx!.lineTo(px[j] + c, py[j] + s);
      j++;
    }
    ctx!.stroke();
    pCount = j;
  }

  /* ---------------- frame ---------------- */

  function frame(now: number) {
    raf = 0;
    if (!alive) return;
    const dt = last ? Math.min(now - last, 60) : 16.7;
    last = now;
    const f = dt / 16.67;
    const T = now - t0;

    // watchdog: phones/laptops that can't hold ~50fps get fewer strands
    if (introDone && !o.reduced && downgrades < 2) {
      frameN++;
      if (dt > 21) slowFrames++;
      if (frameN === 90) {
        if (slowFrames > 45) {
          downgrades++;
          spacingMul *= 1.45;
          layout();
        }
        frameN = 0;
        slowFrames = 0;
      }
    }

    // scroll leans the hair
    const sy = window.scrollY;
    const sv = ((sy - lastScrollY) / Math.max(dt, 1)) * 1000;
    lastScrollY = sy;
    wind += (clamp(sv / 2600, -0.55, 0.55) - wind) * Math.min(1, 0.09 * f);

    let clipY = Infinity;
    let combX = -Infinity;
    if (!introDone) {
      clipY =
        T < CLIP_A
          ? ink.y + ink.h + Lmax * 2
          : lerp(ink.y + ink.h + Lmax * 2, fadeY, easeInOut3(clamp01((T - CLIP_A) / (CLIP_B - CLIP_A))));
      if (T >= COMB_A)
        combX = lerp(ink.x - 40, ink.x + ink.w + 40, easeInOut3(clamp01((T - COMB_A) / (COMB_B - COMB_A))));
      if (T > DONE) introDone = true;
    }

    const pActive = !o.reduced && pointer.inside && now - pointer.t < 140;
    const R = Math.max(70, ink.h * 0.62);
    const R2 = R * R;
    const pAng = Math.atan2(pointer.vy, pointer.vx);
    const pPush = Math.min(Math.hypot(pointer.vx, pointer.vy) / 12, 1.2);
    const damp = Math.pow(0.87, f);

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, W, H);

    if (scalp) {
      ctx!.globalAlpha = introDone ? 0.075 : 0.075 * clamp01(T / 500);
      ctx!.drawImage(scalp, ink.x - SCALP_PAD, ink.y - SCALP_PAD, ink.w + SCALP_PAD * 2, ink.h + SCALP_PAD * 2);
      ctx!.globalAlpha = 1;
    }

    ctx!.lineCap = "butt";
    ctx!.lineWidth = HAIR_W / dpr;
    let energy = 0;
    let start = 0;
    for (let b = 0; b < 3; b++) {
      ctx!.strokeStyle = `rgba(${BONE},${SHADES[b]})`;
      ctx!.beginPath();
      const end = bucketEnd[b];
      for (let i = start; i < end; i++) {
        const x = rx[i];
        const y = ry[i];
        let L: number;
        let a = base[i];

        if (introDone) {
          L = fin[i];
        } else {
          const g = easeOut3(clamp01((T - delay[i]) / GROW_DUR));
          const grown = over[i] * g;
          if (cutAt[i] < 0 && ((y >= fadeY && y >= clipY) || (y < fadeY && x <= combX))) {
            cutAt[i] = T;
            if (grown > fin[i] + 1.2) spawn(i, grown, a + mess[i] + ang[i]);
          }
          L = cutAt[i] >= 0 ? Math.min(grown, fin[i]) : grown;
          a += mess[i] * (cutAt[i] >= 0 ? Math.max(0, 1 - (T - cutAt[i]) / 280) : 1);
        }

        if (pActive) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const fall = 1 - Math.sqrt(d2) / R;
            let diff = pAng - (base[i] + ang[i]);
            diff -= Math.round(diff / (Math.PI * 2)) * Math.PI * 2;
            angV[i] += clamp(diff, -1.4, 1.4) * 0.05 * fall * fall * pPush * f;
          }
        }
        const av = angV[i];
        if (av !== 0 || ang[i] !== 0) {
          let nv = (av - ang[i] * 0.05 * f) * damp;
          let na = ang[i] + nv * f;
          if (Math.abs(na) < 1e-4 && Math.abs(nv) < 1e-4) {
            na = 0;
            nv = 0;
          }
          angV[i] = nv;
          ang[i] = na;
          energy += Math.abs(nv) + Math.abs(na) * 0.05;
        }
        // long strands lean more in the scroll wind
        a += ang[i] + (wind * L) / Lmax;
        ctx!.moveTo(x, y);
        ctx!.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      }
      ctx!.stroke();
      start = end;
    }

    drawParticles(f);

    // the clipper + comb passes during the intro
    if (!introDone) {
      if (T > CLIP_A - 120 && T < CLIP_B + 260) {
        const a = clamp01((T - (CLIP_A - 120)) / 120) * clamp01((CLIP_B + 260 - T) / 260);
        const x0 = ink.x - 60;
        const x1 = ink.x + ink.w + 60;
        const y = Math.min(clipY, ink.y + ink.h + Lmax * 2);
        const g = ctx!.createLinearGradient(0, y - 26, 0, y + 26);
        g.addColorStop(0, `rgba(${RED},0)`);
        g.addColorStop(0.5, `rgba(${RED},${0.3 * a})`);
        g.addColorStop(1, `rgba(${RED},0)`);
        ctx!.fillStyle = g;
        ctx!.fillRect(x0, y - 26, x1 - x0, 52);
        ctx!.fillStyle = `rgba(${RED},${a})`;
        ctx!.fillRect(x0, y - 1, x1 - x0, 2);
      }
      if (T > COMB_A - 80 && T < COMB_B + 220) {
        const a = clamp01((T - (COMB_A - 80)) / 120) * clamp01((COMB_B + 220 - T) / 220);
        const x = clamp(combX, ink.x - 40, ink.x + ink.w + 40);
        const top = ink.y - Lmax * 2.6;
        const bot = fadeY + Lmax * 0.6;
        ctx!.fillStyle = `rgba(${BONE},${0.55 * a})`;
        ctx!.fillRect(x, top, 1.5, bot - top);
        for (let ty = top; ty < bot; ty += 6) ctx!.fillRect(x - 7, ty, 7, 1);
      }
    }

    if (first) {
      first = false;
      window.__hairOk = true;
      o.onFirstFrame?.();
    }

    if (o.reduced) return; // static frame
    // keep drawing only while something moves; a settled cut stops the loop
    if (!introDone || pActive || pCount > 0 || energy > 0.01 || Math.abs(wind) > 0.004) schedule();
    else idle = true;
  }

  function schedule() {
    if (raf || !alive || !visible || document.hidden) return;
    if (idle) {
      // waking up: fresh clock and scroll baseline, so nothing jumps
      idle = false;
      last = 0;
      lastScrollY = window.scrollY;
    }
    raf = requestAnimationFrame(frame);
  }

  /* ---------------- events ---------------- */

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const now = performance.now();
    if (pointer.inside && now - pointer.t < 100) {
      const k = 16.67 / Math.max(now - pointer.t, 4);
      pointer.vx = pointer.vx * 0.5 + (x - pointer.x) * k * 0.5;
      pointer.vy = pointer.vy * 0.5 + (y - pointer.y) * k * 0.5;
    } else {
      pointer.vx = 0;
      pointer.vy = 0;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.t = now;
    pointer.inside = true;
    schedule();
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const onScroll = () => schedule();
  // the loop was paused (tab hidden / hero off screen): wake it like after idle
  const wake = () => {
    if (!raf) idle = true;
    schedule();
  };
  const onVis = () => wake();

  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    },
    { rootMargin: "80px 0px" },
  );

  let rT = 0;
  let lastW = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(rT);
    rT = window.setTimeout(() => {
      const w = host.getBoundingClientRect().width;
      // phones fire resizes when the toolbar moves; only re-sample on real width changes
      if (Math.abs(w - lastW) < 2 && N) return;
      lastW = w;
      introDone = true;
      pCount = 0;
      if (layout()) {
        if (o.reduced) frame(performance.now());
        else wake();
      }
    }, 160);
  });

  /* ---------------- boot ---------------- */

  const family = getComputedStyle(word).fontFamily;
  const fontReady = Promise.race([
    document.fonts ? document.fonts.load(`900 100px ${family}`).then(() => document.fonts.ready) : Promise.resolve(),
    new Promise((r) => setTimeout(r, 2200)),
  ]);

  fontReady.then(() => {
    if (!alive) return;
    if (!layout()) return;
    lastW = W;
    t0 = performance.now();
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    io.observe(host);
    ro.observe(host);
    if (o.reduced) frame(performance.now());
    else schedule();
  });

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(rT);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    },
  };
}
