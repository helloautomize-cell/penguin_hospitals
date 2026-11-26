"use client";

import { useEffect } from "react";

/**
 * Behaviours for /penguin-families/, ported from the approved preview's
 * inline <script> (resources/reference/penguin-families/index.html):
 * - hero: snow canvas (paused off-screen), huddle --grow/--spread on scroll
 * - story: sticky frame crossfade + heartbeat rail draw + active step
 * - wall: filter pills + <dialog> lightbox (Esc/backdrop close, focus returns)
 * - behind: portrait settles from scale(1.12)
 * - add: egg hatch toggle
 * Reveal (.rv) is handled globally by components/Reveal.tsx.
 * Renders nothing. Reduced-motion safe: JS motion checks `reduce`.
 */
export function FamiliesFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".fam");
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    /* ---------- hero: snow ---------- */
    const snow = root.querySelector<HTMLCanvasElement>(".snow");
    if (snow && !reduce) {
      const x = snow.getContext("2d");
      let w = 0, h = 0, flakes: { x: number; y: number; r: number; v: number; d: number }[] = [];
      const size = () => {
        w = snow.width = snow.offsetWidth;
        h = snow.height = snow.offsetHeight;
        flakes = Array.from({ length: Math.round(w / 14) }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.6 + 0.4,
          v: Math.random() * 0.35 + 0.12,
          d: Math.random() * 6,
        }));
      };
      size();
      window.addEventListener("resize", size);
      let visible = true;
      const so = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      so.observe(snow);
      let raf = 0;
      const tick = (t: number) => {
        if (visible && x) {
          x.clearRect(0, 0, w, h);
          x.fillStyle = "rgba(255,255,255,.7)";
          for (const f of flakes) {
            f.y += f.v;
            f.x += Math.sin(t / 2000 + f.d) * 0.2;
            if (f.y > h) {
              f.y = -4;
              f.x = Math.random() * w;
            }
            x.beginPath();
            x.arc(f.x, f.y, f.r, 0, 7);
            x.fill();
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", size);
        so.disconnect();
      });
    }

    /* ---------- hero: huddle opens as you scroll (rAF-throttled) ---------- */
    const huddle = root.querySelector<HTMLElement>("#huddle");
    if (huddle && !reduce) {
      let raf = 0;
      const upd = () => {
        raf = 0;
        const r = huddle.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / (r.height * 0.9)));
        huddle.style.setProperty("--grow", (1 + p * 0.14).toFixed(3));
        huddle.style.setProperty("--spread", (1 + p * 0.22).toFixed(3));
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(upd);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      upd();
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(raf);
      });
    }

    /* ---------- story: sticky frame + heartbeat rail ---------- */
    const story = root.querySelector<HTMLElement>(".fstory");
    if (story) {
      const steps = Array.from(story.querySelectorAll<HTMLElement>(".step"));
      const figs = Array.from(story.querySelectorAll<HTMLElement>(".frame figure"));
      const dots = Array.from(story.querySelectorAll<SVGCircleElement>(".rail .dot"));
      const count = story.querySelector<HTMLElement>("#fam-count");
      const live = story.querySelector<SVGPathElement>("#fam-raillive");
      const set = (i: number) => {
        steps.forEach((s, k) => s.classList.toggle("on", k === i));
        figs.forEach((f, k) => f.classList.toggle("on", k === i));
        dots.forEach((d, k) => d.classList.toggle("on", k <= i));
        if (count) count.textContent = String(i + 1).padStart(2, "0");
      };
      const io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) set(+(e.target as HTMLElement).dataset.i!);
          }),
        { rootMargin: "-45% 0px -45% 0px" },
      );
      steps.forEach((s) => io.observe(s));
      cleanups.push(() => io.disconnect());
      if (live) {
        // pathLength=1 in markup: dasharray "1", offset animates 1 -> 0.
        const rail = () => {
          const r = story.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height));
          live.style.strokeDashoffset = (1 - p).toFixed(3);
        };
        const onScroll = () => requestAnimationFrame(rail);
        window.addEventListener("scroll", onScroll, { passive: true });
        rail();
        cleanups.push(() => window.removeEventListener("scroll", onScroll));
      }
      if (reduce) steps.forEach((s) => s.classList.add("on"));
    }

    /* ---------- wall: filters + lightbox ---------- */
    const grid = root.querySelector<HTMLElement>("#famgrid");
    const lb = root.querySelector<HTMLDialogElement>("#fam-lb");
    if (grid) {
      const btns = Array.from(root.querySelectorAll<HTMLButtonElement>(".filters button"));
      const cards = Array.from(grid.querySelectorAll<HTMLElement>(".wcard"));
      const onFilter = (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement;
        btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const f = b.dataset.f;
        grid.classList.toggle("filtered", f !== "all");
        cards.forEach((c) => c.classList.toggle("hide", f !== "all" && c.dataset.cat !== f));
      };
      btns.forEach((b) => b.addEventListener("click", onFilter));
      cleanups.push(() => btns.forEach((b) => b.removeEventListener("click", onFilter)));

      if (lb) {
        const img = lb.querySelector<HTMLImageElement>("#fam-lb-img")!;
        const t = lb.querySelector<HTMLElement>("#fam-lb-t")!;
        const s = lb.querySelector<HTMLElement>("#fam-lb-s")!;
        const openers = Array.from(grid.querySelectorAll<HTMLElement>(".wcard.famc"));
        const onOpen = (e: Event) => {
          const c = e.currentTarget as HTMLElement;
          const cardImg = c.querySelector("img");
          img.src = c.dataset.full!;
          img.alt = cardImg?.alt ?? "";
          t.textContent = c.dataset.t ?? "";
          s.textContent = c.dataset.s ?? "";
          if (lb.showModal) lb.showModal();
        };
        openers.forEach((c) => c.addEventListener("click", onOpen));
        const onX = () => lb.close();
        lb.querySelector("#fam-lb-x")!.addEventListener("click", onX);
        const onBackdrop = (e: MouseEvent) => {
          if (e.target === lb) lb.close();
        };
        lb.addEventListener("click", onBackdrop);
        cleanups.push(() => {
          openers.forEach((c) => c.removeEventListener("click", onOpen));
          lb.querySelector("#fam-lb-x")!.removeEventListener("click", onX);
          lb.removeEventListener("click", onBackdrop);
        });
      }
    }

    /* ---------- behind: portrait settle ---------- */
    const portrait = root.querySelector<HTMLElement>("#fam-portrait");
    if (portrait && "IntersectionObserver" in window) {
      const po = new IntersectionObserver(
        ([e], o) => {
          if (e.isIntersecting) {
            portrait.classList.add("in");
            o.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      po.observe(portrait);
      cleanups.push(() => po.disconnect());
    }

    /* ---------- add: egg hatch ---------- */
    const egg = root.querySelector<HTMLElement>("#fam-egg");
    const hatch = root.querySelector<HTMLElement>("#fam-hatch");
    if (egg && hatch) {
      const lbl = hatch.querySelector<HTMLElement>(".hatchlbl");
      const onHatch = () => {
        const open = egg.classList.toggle("hatched");
        if (lbl) lbl.textContent = open ? "Hello, little penguin" : "Tap to hatch";
        hatch.setAttribute("aria-pressed", String(open));
      };
      hatch.addEventListener("click", onHatch);
      cleanups.push(() => hatch.removeEventListener("click", onHatch));
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
