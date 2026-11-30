import { Fragment, type ReactNode } from "react";
import { Star } from "lucide-react";
import type { Review } from "@/lib/reviews/shared";

/** Five stars, gold for the rating, grey for the rest. */
export function Stars({ n }: { n: number }) {
  return (
    <span className="rw-stars" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={i <= n ? "" : "rw-off"} aria-hidden="true" />
      ))}
    </span>
  );
}

/** A redacted word: "[hospital]" (another hospital's name) or "[my wife]". */
function Redact({ word }: { word: string }) {
  return (
    <span
      className="rw-redact"
      title={word === "hospital" ? "Name of another hospital removed" : "Edited for privacy"}
    >
      {word}
    </span>
  );
}

/** Review text with redaction tokens rendered as small tags. Line breaks kept. */
export function RichText({ text, breaks = true }: { text: string; breaks?: boolean }) {
  const parts = text.split(/(\[[^\]]{1,24}\])/g);
  const out: ReactNode[] = [];
  parts.forEach((p, i) => {
    const m = p.match(/^\[([^\]]{1,24})\]$/);
    if (m) {
      out.push(<Redact key={i} word={m[1]} />);
      return;
    }
    const lines = breaks ? p.split("\n") : [p.replace(/\n+/g, " ")];
    lines.forEach((l, j) => {
      if (j) out.push(<br key={`${i}-${j}-br`} />);
      out.push(<Fragment key={`${i}-${j}`}>{l}</Fragment>);
    });
  });
  return <>{out}</>;
}

/** Paragraphs split on blank lines. */
export function Paras({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>
          <RichText text={p} />
        </p>
      ))}
    </>
  );
}

/** Topic glyphs for video posters (outline, drawn large and faint). */
export function Glyph({ kind }: { kind: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 0.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          <path d="M5.5 12h3l1.5-3 2 6 1.5-3h5" />
        </svg>
      );
    case "flower":
      return (
        <svg {...common}>
          <circle cx="12" cy="10" r="2.5" />
          <path d="M12 7.5c0-3 3-3 3-1s-1.5 2.5-3 3.5M14.5 10c3 0 3 3 1 3s-2.5-1.5-3.5-3M12 12.5c0 3-3 3-3 1s1.5-2.5 3-3.5M9.5 10c-3 0-3-3-1-3s2.5 1.5 3.5 3M12 13v8" />
        </svg>
      );
    case "drop":
      return (
        <svg {...common}>
          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
        </svg>
      );
    case "scope":
      return (
        <svg {...common}>
          <path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2" />
          <circle cx="20" cy="12" r="2" />
        </svg>
      );
    case "moon":
      return (
        <svg {...common}>
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5.5" />
          <path d="M10 12.5a2.5 2.5 0 1 1 4 1.8c-.8.6-1.8.7-2.6.3" />
        </svg>
      );
  }
}

/** Yellow note shown on preview builds beside anything the doctors have not confirmed. */
export function Confirm({ show, children }: { show?: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <p className="rw-confirm-note">
      <span className="rw-confirm">Confirm</span> {children}
    </p>
  );
}

/** A window of a review around the first match of `re`, with the match marked. */
export function Snippet({ r, re }: { r: Review; re: RegExp }) {
  const src = r.lang && r.lang !== "en" && r.en ? r.en : r.t;
  const t = src.replace(/\s+/g, " ");
  const m = t.match(re);
  if (!m || m.index === undefined) return <RichText text={t.slice(0, 140)} breaks={false} />;
  const i = m.index;
  const a = Math.max(0, t.lastIndexOf(" ", Math.max(0, i - 80)));
  const endSpace = t.indexOf(" ", i + m[0].length + 90);
  const b = endSpace < 0 ? t.length : endSpace + 1;
  return (
    <>
      {a > 0 && "…"}
      <RichText text={t.slice(a, i).trimStart()} breaks={false} />
      <mark>{m[0]}</mark>
      <RichText text={t.slice(i + m[0].length, b)} breaks={false} />
      {b < t.length && "…"}
    </>
  );
}
