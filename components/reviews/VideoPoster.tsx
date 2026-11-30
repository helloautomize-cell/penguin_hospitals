"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { DOC_META, VIDEO_GLOW, VIDEO_GLYPH, type Video } from "@/lib/reviews/shared";
import { Glyph } from "./ui";

/**
 * Thumbnail-first video card. Nothing from YouTube loads but the thumbnail
 * until it is tapped; `playing` swaps in a youtube-nocookie iframe (allowed by
 * the site CSP). If the thumbnail fails, the navy topic poster underneath stays.
 */
export function VideoPoster({
  v,
  eyebrow,
  playing = false,
  onPlay,
  docImg,
}: {
  v: Video;
  eyebrow?: string;
  playing?: boolean;
  onPlay: (v: Video) => void;
  docImg: string;
}) {
  const [thumbOk, setThumbOk] = useState(true);
  const dr = DOC_META[v.d];
  return (
    <div className="rw-vp" style={{ "--glow": VIDEO_GLOW[v.topic] ?? VIDEO_GLOW.general } as React.CSSProperties}>
      {thumbOk && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="rw-thumb"
          alt=""
          loading="lazy"
          src={`https://i.ytimg.com/vi/${v.y}/hqdefault.jpg`}
          onError={() => setThumbOk(false)}
          onLoad={(e) => {
            if ((e.currentTarget as HTMLImageElement).naturalWidth < 200) setThumbOk(false);
          }}
        />
      )}
      <span className="rw-glyph">
        <Glyph kind={VIDEO_GLYPH[v.topic] ?? "flower"} />
      </span>
      <button className="rw-vp-hit" onClick={() => onPlay(v)} aria-label={`Play: ${v.t} (${v.dur}, ${v.lang})`}>
        <span className="rw-top">
          <span className="rw-pl">
            <Play aria-hidden="true" />
          </span>
          <span className="rw-dur">{v.dur}</span>
        </span>
        <span className="rw-vt">
          {eyebrow && <span className="rw-ey">{eyebrow}</span>}
          <b>{v.ts || v.t}</b>
          <span className="rw-chips">
            <span className="rw-chip rw-dr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={docImg} alt="" />
              {dr.name}
            </span>
            <span className="rw-chip">{v.lang}</span>
            {v.fmt === "patient story" && <span className="rw-chip">Patient story</span>}
          </span>
        </span>
      </button>
      {playing && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${v.y}?autoplay=1&rel=0&modestbranding=1`}
          title={v.t}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      )}
    </div>
  );
}
