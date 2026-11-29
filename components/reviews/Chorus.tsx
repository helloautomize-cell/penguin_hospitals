"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { DOC_META, fmtDate, type ChorusBar } from "@/lib/reviews/shared";
import { RichText, Stars } from "./ui";
import { useReviews } from "./ReviewsRoot";

/**
 * Every Google review as one line, oldest on the left; line height = how much
 * the person wrote. Stars-only reviews are dots on the baseline. Pointer or
 * arrow keys pick a line; "Auto-read" walks through written reviews while the
 * wave is on screen. Canvas, redrawn on resize. Reduced-motion: no grow-in,
 * no auto-read.
 */
export function Chorus({
  bars,
  low,
  total,
  readHref,
}: {
  bars: ChorusBar[];
  low: number;
  total: number;
  /** When set (home page), "Read in full" links here instead of opening the sheet. */
  readHref?: string;
}) {
  const { byId, open } = useReviews();
  const cv = useRef<HTMLCanvasElement>(null);
  const grow = useRef(1);
  const visible = useRef(false);
  const startIdx = useMemo(() => {
    const i = bars.findIndex((b) => b[4] === "L33");
    return i >= 0 ? i : bars.length - 1;
  }, [bars]);
  const [sel, setSel] = useState(startIdx);
  const [auto, setAuto] = useState(true);
  const maxLen = useMemo(() => Math.max(...bars.map((b) => b[2])), [bars]);
  const counts = useMemo(() => {
    const c = { l: 0, a: 0, h: 0, ro: 0 };
    bars.forEach((b) => {
      c[b[1]]++;
      if (b[3]) c.ro++;
    });
    return c;
  }, [bars]);
  /* bars whose review renders in this build, long enough to read */
  const pool = useMemo(
    () => bars.map((b, i) => [b, i] as const).filter(([b]) => b[4] && byId[b[4]] && b[2] > 140).map(([, i]) => i),
    [bars, byId],
  );

  const draw = useCallback(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (c.width !== Math.round(w * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const n = bars.length;
    const step = w / n;
    const bw = Math.max(1, step * (step > 4 ? 0.58 : 0.72));
    const mid = h / 2;
    const amp = mid - 10;
    ctx.strokeStyle = "rgba(166,183,207,.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();
    bars.forEach((b, i) => {
      const x = i * step + step / 2;
      const g = Math.min(1, Math.max(0, grow.current * 1.6 - (i / n) * 0.6));
      const on = i === sel;
      ctx.globalAlpha = on ? 1 : b[1] === "h" ? 0.55 : 0.8;
      if (b[3]) {
        ctx.fillStyle = on ? "#FFFFFF" : "rgba(166,183,207,.75)";
        ctx.beginPath();
        ctx.arc(x, mid, (on ? 3 : 1.6) * Math.max(g, 0.2), 0, 7);
        ctx.fill();
        return;
      }
      const hh = Math.max(3, Math.sqrt(b[2] / maxLen) * amp) * g;
      ctx.fillStyle = DOC_META[b[1]].color;
      const r = Math.min(bw / 2, 3);
      const y = mid - hh;
      const x0 = x - bw / 2;
      ctx.beginPath();
      ctx.moveTo(x0 + r, y);
      ctx.arcTo(x0 + bw, y, x0 + bw, y + hh * 2, r);
      ctx.arcTo(x0 + bw, y + hh * 2, x0, y + hh * 2, r);
      ctx.arcTo(x0, y + hh * 2, x0, y, r);
      ctx.arcTo(x0, y, x0 + bw, y, r);
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    const x = sel * step + step / 2;
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "rgba(255,255,255,0)");
    grd.addColorStop(0.5, "rgba(255,255,255,.9)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(x - 0.75, 0, 1.5, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x, mid, 4.5, 0, 7);
    ctx.fill();
    ctx.strokeStyle = DOC_META[bars[sel][1]].color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, mid, 8, 0, 7);
    ctx.stroke();
  }, [bars, sel, maxLen]);

  /* draw on every change + resize */
  useEffect(() => {
    draw();
    const on = () => draw();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, [draw]);

  /* one grow-in when first seen; track visibility for auto-read */
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting && !started && !reduce) {
          started = true;
          const t0 = performance.now();
          const f = (t: number) => {
            grow.current = Math.min(1, (t - t0) / 1500);
            draw();
            if (grow.current < 1) raf = requestAnimationFrame(f);
          };
          grow.current = 0;
          raf = requestAnimationFrame(f);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(c);
    const off = reduce ? requestAnimationFrame(() => setAuto(false)) : 0;
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(off);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* auto-read */
  useEffect(() => {
    if (!auto || !pool.length) return;
    const id = setInterval(() => {
      if (!visible.current) return;
      setSel((s) => {
        const cur = pool.indexOf(s);
        return pool[(cur + 1 + Math.floor(Math.random() * 5)) % pool.length];
      });
    }, 4200);
    return () => clearInterval(id);
  }, [auto, pool]);

  const pick = (clientX: number) => {
    const c = cv.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    setSel(Math.max(0, Math.min(bars.length - 1, Math.floor(((clientX - r.left) / r.width) * bars.length))));
  };

  /* year labels need more room on a phone-width wave */
  const narrow = useSyncExternalStore(
    (cb) => {
      const m = matchMedia("(max-width: 640px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia("(max-width: 640px)").matches,
    () => false,
  );
  const axis = useMemo(() => {
    const out: { x: number; label: string }[] = [];
    let last = "";
    bars.forEach((b, i) => {
      const y = b[0].slice(0, 4);
      if (y === last) return;
      last = y;
      const x = (i / bars.length) * 100;
      const prev = out[out.length - 1];
      if (prev && x - prev.x < (narrow ? 18 : 6)) prev.label = `${prev.label.slice(0, 4)}–${y.slice(2)}`;
      else out.push({ x, label: y });
    });
    return out;
  }, [bars, narrow]);

  const b = bars[sel];
  const d = DOC_META[b[1]];
  const r = b[4] ? byId[b[4]] : undefined;
  const who = b[1] === "h" ? "About the hospital" : `About ${d.name}`;
  let quote: React.ReactNode;
  if (b[3]) quote = <q className="rw-qempty">Left {b[5]} stars without writing anything. Counted in the rating, never quoted.</q>;
  else if (r) {
    const src = r.lang && r.lang !== "en" && r.en ? r.en : r.t;
    const s = src.replace(/\s+/g, " ").trim();
    const short = s.length > 230 ? `${s.slice(0, s.lastIndexOf(" ", 220))}…` : s;
    quote = (
      <>
        <q>
          <RichText text={short} breaks={false} />
        </q>
        {r.lang && r.lang !== "en" && (
          <span className="rw-trans">Translated from {r.lang === "mr" ? "Marathi" : "Hindi"}</span>
        )}
      </>
    );
  } else
    quote = (
      <q className="rw-qempty">
        Counted, but not quoted here: it is about care given elsewhere, or it is not a review.
      </q>
    );

  return (
    <div className="rw-wave-box">
      <canvas
        ref={cv}
        className="rw-wave"
        tabIndex={0}
        role="img"
        aria-label="Every review in date order; line height shows how much each person wrote. Use the arrow keys to move between reviews."
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") {
            setAuto(false);
            pick(e.clientX);
          }
        }}
        onPointerDown={(e) => {
          setAuto(false);
          pick(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            setAuto(false);
            setSel((s) => Math.max(0, Math.min(bars.length - 1, s + (e.key === "ArrowRight" ? 1 : -1))));
          }
        }}
      />
      <div className="rw-axis" aria-hidden="true">
        {axis.map((a) => (
          <span key={a.label} style={{ left: `${a.x}%` }}>
            {a.label}
          </span>
        ))}
      </div>
      <div className="rw-reader" aria-live="polite">
        <div style={{ minWidth: 0 }}>
          <div className="rw-who">
            <span className="rw-dotlab" style={{ "--c": d.color } as React.CSSProperties}>
              {who}
            </span>
            <Stars n={b[5]} />
            {r && <b>{r.n}</b>}
            <span>{fmtDate(b[0])}</span>
          </div>
          {quote}
        </div>
        <div className="rw-side">
          <button className="rw-play" aria-pressed={auto} onClick={() => setAuto((a) => !a)}>
            {auto ? <Pause className="rw-ico" aria-hidden="true" /> : <Play className="rw-ico" aria-hidden="true" />}
            {auto ? "Pause" : "Auto-read"}
          </button>
          {r &&
            (readHref ? (
              <a className="rw-btn rw-btn-coral" href={readHref}>
                Read every review <ArrowRight className="rw-ico" aria-hidden="true" />
              </a>
            ) : (
              <button className="rw-btn rw-btn-coral" onClick={() => open(r.id)}>
                Read in full <ArrowRight className="rw-ico" aria-hidden="true" />
              </button>
            ))}
        </div>
      </div>
      <div className="rw-legend">
        <span className="rw-dotlab" style={{ "--c": DOC_META.l.color } as React.CSSProperties}>
          Dr Lakshmi <b>{counts.l}</b>
        </span>
        <span className="rw-dotlab" style={{ "--c": DOC_META.a.color } as React.CSSProperties}>
          Dr Ashish <b>{counts.a}</b>
        </span>
        <span className="rw-dotlab" style={{ "--c": "#FFFFFF" } as React.CSSProperties}>
          Penguin Hospital <b>{counts.h}</b>
        </span>
        <span className="rw-dotlab rw-ro">
          Stars only, no words <b>{counts.ro}</b>
        </span>
        <span>
          Plus <b>{low}</b> reviews of 1 or 2 stars. Their text stays on Google; they count in every
          rating below. {total} in all.
        </span>
      </div>
    </div>
  );
}
