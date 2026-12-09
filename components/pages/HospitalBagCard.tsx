import Link from "next/link";

/** Teaser card for Dr Lakshmi's full hospital bag checklist. */
export function HospitalBagCard() {
  return (
    <aside className="hb-teaser" aria-label="Hospital bag checklist">
      <span className="hb-teaser-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 9h14l-1 11H6Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      </span>
      <span className="hb-teaser-copy">
        <b>Packing for the delivery?</b>
        <span>Dr Lakshmi&apos;s full hospital bag checklist. 39 items you can tick and share.</span>
      </span>
      <Link className="hb-teaser-btn" href="/hospital-bag-checklist/">
        Open the checklist
      </Link>
    </aside>
  );
}
