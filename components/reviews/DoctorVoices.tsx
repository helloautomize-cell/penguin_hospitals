"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, CornerUpLeft, ExternalLink, Search, X } from "lucide-react";
import {
  DOC_META,
  NOTICE_PHOTO,
  STORY_ORDER,
  STORY_PHOTO,
  TAG_PHOTO,
  THEMES,
  fmtDate,
  srcLabel,
  type Flags,
  type Review,
  type Theme,
  type Video,
} from "@/lib/reviews/shared";
import { Confirm, RichText, Stars } from "./ui";
import { useReviews } from "./ReviewsRoot";
import { VideoPoster } from "./VideoPoster";

type Doc = "l" | "a";
type Counts = Record<"lakshmi" | "ashish" | "hospital", { all: number; starsOnly: number; videos: number }>;

const fullText = (r: Review) => r.t + (r.en ? ` ${r.en}` : "");
const byFeaturedThenNew = (x: Review, y: Review) => (y.f ? 1 : 0) - (x.f ? 1 : 0) || y.dt.localeCompare(x.dt);

function Snippet({ r, re }: { r: Review; re: RegExp }) {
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

export function DoctorVoices({
  reviews,
  videos,
  tags,
  counts,
  channel,
  docImgs,
  flags,
}: {
  reviews: Review[];
  videos: Video[];
  tags: Record<string, Record<string, string>>;
  counts: Counts;
  channel: string;
  docImgs: { l: string; a: string };
  flags: Flags;
}) {
  const { byId, open } = useReviews();
  const [doc, setDoc] = useState<Doc>("l");
  const d = DOC_META[doc];
  const R = useMemo(() => reviews.filter((r) => r.d === doc), [reviews, doc]);
  const V = useMemo(() => videos.filter((v) => v.d === doc), [videos, doc]);
  const vById = useMemo(() => Object.fromEntries(videos.map((v) => [v.id, v])), [videos]);
  const T = tags[d.key] ?? {};

  /* hash: #ashish / #lakshmi */
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (location.hash.slice(1) === "ashish") setDoc("a");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  /* ---------- wall state ---------- */
  const [tagF, setTagF] = useState("all");
  const [langF, setLangF] = useState("all");
  const [sortF, setSortF] = useState<"new" | "long">("new");
  const [theme, setTheme] = useState<string | null>(null);
  const [shown, setShown] = useState(16);

  /* ---------- video state ---------- */
  const [vTopic, setVTopic] = useState("all");
  const [vLang, setVLang] = useState("all");
  const [vLen, setVLen] = useState("all");
  const [vQ, setVQ] = useState("");
  const [vShown, setVShown] = useState(12);
  const feat = useMemo(() => V.filter((v) => v.fr).sort((a, b) => (a.fr ?? 0) - (b.fr ?? 0)), [V]);
  const [mainId, setMainId] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const mainV = (mainId && vById[mainId]) || feat[0] || V[0];

  const switchTo = (k: Doc, scroll: boolean) => {
    if (k === doc) return;
    setDoc(k);
    setTagF("all");
    setLangF("all");
    setTheme(null);
    setShown(16);
    setVTopic("all");
    setVLang("all");
    setVLen("all");
    setVQ("");
    setVShown(12);
    setBigI(0);
    setMainId(null);
    setPlaying(null);
    try {
      history.replaceState(null, "", `#${DOC_META[k].key}`);
    } catch {}
    if (scroll) document.getElementById("rw-noticed")?.scrollIntoView({ behavior: "smooth" });
  };

  const explains = flags.videoSpeaker ? `${d.name} explains` : "Watch";
  const play = (v: Video) => {
    setMainId(v.id);
    setPlaying(v.id);
    document.getElementById("rw-vmain")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const playInline = (v: Video) => setPlaying(v.id);

  /* ---------- noticed ---------- */
  const themes = THEMES[doc].map((th) => {
    const hits = R.filter((r) => th.re.test(fullText(r))).sort(byFeaturedThenNew);
    return { th, hits };
  });
  const [bigI, setBigI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setBigI((i) => (i + 1) % 3), 5000);
    return () => clearInterval(id);
  }, [doc]);
  const photo = NOTICE_PHOTO[doc];
  const photoR = byId[photo.id];

  /* ---------- stories: stacked cards ---------- */
  const stackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => {
      const cards = Array.from(stackRef.current?.querySelectorAll<HTMLElement>(".rw-story") ?? []);
      if (!reduce)
        cards.forEach((c, i) => {
          const nx = cards[i + 1];
          if (!nx) {
            c.style.transform = "";
            c.style.filter = "";
            return;
          }
          const a = c.getBoundingClientRect();
          const b = nx.getBoundingClientRect();
          const p = Math.max(0, Math.min(1, 1 - (b.top - a.top) / (a.height || 1)));
          c.style.transform = `scale(${1 - p * 0.06})`;
          c.style.filter = `brightness(${1 - p * 0.12})`;
        });
      let cur: string | null = null;
      ["noticed", "stories", "all", "videos"].forEach((s) => {
        const el = document.getElementById(`rw-${s}`);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.35) cur = s;
      });
      document.querySelectorAll<HTMLAnchorElement>(".rw-subnav a").forEach((a) =>
        a.classList.toggle("rw-on", a.dataset.s === cur),
      );
    };
    let raf = 0;
    const h = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(onScroll);
    };
    addEventListener("scroll", h, { passive: true });
    onScroll();
    return () => {
      removeEventListener("scroll", h);
      cancelAnimationFrame(raf);
    };
  }, [doc]);
  const stories = STORY_ORDER[doc].map((id) => byId[id]).filter(Boolean);

  /* ---------- wall ---------- */
  const themeObj: Theme | undefined = theme ? THEMES[doc].find((t) => t.k === theme) : undefined;
  const filtered = useMemo(() => {
    let out = R;
    if (themeObj) out = out.filter((r) => themeObj.re.test(fullText(r)));
    if (tagF !== "all") out = out.filter((r) => r.tags.includes(tagF));
    if (langF !== "all") out = out.filter((r) => (r.lang || "en") === langF);
    return out
      .slice()
      .sort(sortF === "new" ? (a, b) => b.dt.localeCompare(a.dt) : (a, b) => b.t.length - a.t.length);
  }, [R, themeObj, tagF, langF, sortF]);
  const tagCounts = useMemo(() => {
    const c: Record<string, number> = {};
    R.forEach((r) => r.tags.forEach((t) => (c[t] = (c[t] || 0) + 1)));
    return c;
  }, [R]);
  const langs = useMemo(() => {
    const c: Record<string, number> = {};
    R.forEach((r) => (c[r.lang || "en"] = (c[r.lang || "en"] || 0) + 1));
    return c;
  }, [R]);

  /* FLIP on filter change */
  const wallRef = useRef<HTMLDivElement>(null);
  const firstRects = useRef<Map<string, DOMRect> | null>(null);
  const captureFlip = () => {
    const m = new Map<string, DOMRect>();
    wallRef.current?.querySelectorAll<HTMLElement>("[data-id]").forEach((n) => m.set(n.dataset.id!, n.getBoundingClientRect()));
    firstRects.current = m;
  };
  useLayoutEffect(() => {
    const first = firstRects.current;
    firstRects.current = null;
    if (!first || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wallRef.current?.querySelectorAll<HTMLElement>("[data-id]").forEach((n) => {
      const f = first.get(n.dataset.id!);
      const l = n.getBoundingClientRect();
      if (f) {
        const dx = f.left - l.left;
        const dy = f.top - l.top;
        if (dx || dy)
          n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], {
            duration: 600,
            easing: "cubic-bezier(.22,1,.36,1)",
          });
      } else n.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out" });
    });
  }, [filtered, tagF]);

  const setWall = (fn: () => void) => {
    captureFlip();
    fn();
    setShown(16);
  };
  const sizeOf = (r: Review) => (r.t.length < 48 ? "rw-XS" : r.t.length > 650 ? "rw-L" : r.t.length > 260 ? "rw-M" : "rw-S");
  const tagPhoto = tagF !== "all" && !themeObj ? (TAG_PHOTO[tagF] ?? TAG_PHOTO[`general-${doc}`]) : null;

  /* ---------- videos ---------- */
  const topics = useMemo(() => {
    const c: Record<string, { n: number; l: string }> = {};
    V.forEach((v) => (c[v.topic] = { n: (c[v.topic]?.n || 0) + 1, l: v.tl }));
    return Object.entries(c).sort((a, b) => b[1].n - a[1].n);
  }, [V]);
  const vLangs = useMemo(() => {
    const c: Record<string, number> = {};
    V.forEach((v) => (c[v.lang] = (c[v.lang] || 0) + 1));
    return c;
  }, [V]);
  const vFiltered = useMemo(
    () =>
      V.filter(
        (v) =>
          (vTopic === "all" || v.topic === vTopic) &&
          (vLang === "all" || v.lang === vLang) &&
          (vLen === "all" || (vLen === "s" ? v.sec <= 60 : vLen === "m" ? v.sec > 60 && v.sec <= 180 : v.sec > 180)) &&
          (!vQ || `${v.t} ${v.tl}`.toLowerCase().includes(vQ.toLowerCase().trim())),
      ).sort((a, b) => (a.fr ?? 999) - (b.fr ?? 999) || b.dt.localeCompare(a.dt)),
    [V, vTopic, vLang, vLen, vQ],
  );

  const docImg = docImgs[doc];
  const confirm = flags.confirm;

  return (
    <section className="rw-voices rw-switch-band" data-doc={doc} aria-labelledby="rw-sw-h" id="rw-doctors">
      <div className="wrap">
        <div className="rw-sw-title">
          <div>
            <p className="rw-kicker">Read by doctor</p>
            <h2 className="rw-h-l rv" id="rw-sw-h" style={{ marginTop: 14 }}>
              Whose care are you
              <br />
              reading about?
            </h2>
          </div>
        </div>
        <div className="rw-doors" role="group" aria-label="Choose a doctor">
          {(["l", "a"] as const).map((k) => (
            <button key={k} className="rw-door" data-d={k} aria-pressed={doc === k} onClick={() => switchTo(k, false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={docImgs[k]} alt="" />
              <span className="rw-t">
                <b>{DOC_META[k].full}</b>
                <span>{k === "l" ? "Pregnancy, birth and women’s health" : "Heart, chest and vascular surgery"}</span>
                <em>
                  {counts[DOC_META[k].key].all} Google reviews · {counts[DOC_META[k].key].videos} videos
                </em>
              </span>
            </button>
          ))}
        </div>
      </div>

      <nav className="rw-subnav wrap" aria-label="Sections">
        <div className="rw-pill">
          <button className="rw-who" onClick={() => switchTo(doc === "l" ? "a" : "l", true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={docImg} alt="" />
            <span>{d.name}</span>
            <span className="rw-swap">Switch</span>
          </button>
          <a href="#rw-noticed" data-s="noticed">What people noticed</a>
          <a href="#rw-stories" data-s="stories">Stories</a>
          <a href="#rw-all" data-s="all">Every review</a>
          <a href="#rw-videos" data-s="videos">Videos</a>
        </div>
      </nav>

      <div className="wrap">
        {/* ---------- noticed ---------- */}
        <div className="rw-sec" id="rw-noticed">
          <div className="rw-sec-head">
            <div>
              <p className="rw-kicker">What people noticed</p>
              <h3 className="rw-h-m" style={{ marginTop: 12 }}>
                What {R.length} written reviews keep coming back to
              </h3>
              <p className="rw-lead">Counted from the words people chose themselves. Tap a tile to read those reviews.</p>
            </div>
          </div>
          <div className="rw-notice">
            {themes.map(({ th, hits }) => {
              const isBig = !!th.big;
              const r0 = isBig ? hits.slice(0, 3)[bigI % Math.max(1, Math.min(3, hits.length))] : hits[0];
              return (
                <button
                  key={th.k}
                  className={`rw-nt${isBig ? " rw-big" : ""}${th.wide ? " rw-wide" : ""}`}
                  onClick={() => {
                    setWall(() => {
                      setTheme(th.k);
                      setTagF("all");
                      setLangF("all");
                    });
                    document.getElementById("rw-all")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="rw-n">
                    {hits.length}
                    <small>of {R.length}</small>
                  </span>
                  <h4>{th.h}</h4>
                  {isBig && (
                    <span className="rw-dots">
                      {hits.slice(0, 3).map((h, i) => (
                        <i key={h.id + bigI} className={i === bigI % 3 ? "rw-on" : ""} />
                      ))}
                    </span>
                  )}
                  <span className="rw-snip" key={r0?.id}>
                    {r0 && (
                      <>
                        <Snippet r={r0} re={th.re} />
                        <span className="rw-by">
                          {r0.n} · {fmtDate(r0.dt)}
                        </span>
                      </>
                    )}
                  </span>
                  <span className="rw-more">
                    Read these {hits.length} <ArrowRight className="rw-ico" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
            {photoR?.f && (
              <button className="rw-nt rw-photo rw-wide" onClick={() => open(photoR.id)}>
                <span className="rw-illus">Illustrative photo</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt="" loading="lazy" />
                <span className="rw-cap">
                  <q>{photoR.f.pull}</q>
                  <span>
                    {photoR.n} · {fmtDate(photoR.dt)}
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>

        {/* ---------- stories ---------- */}
        <div className="rw-sec" id="rw-stories">
          <div className="rw-sec-head">
            <div>
              <p className="rw-kicker">Stories</p>
              <h3 className="rw-h-m" style={{ marginTop: 12 }}>
                {doc === "l" ? `${stories.length === 7 ? "Seven" : stories.length} pregnancies, told by the mothers` : `${stories.length === 7 ? "Seven" : stories.length} hearts, told by the families`}
              </h3>
              <p className="rw-lead">
                {doc === "l"
                  ? "Each story sits next to a short video on the same subject."
                  : "Each story sits next to a short video on the same operation."}
              </p>
            </div>
          </div>
          <div className="rw-stack" ref={stackRef}>
            {stories.map((r, i) => {
              const v = r.f?.video ? vById[r.f.video] : undefined;
              return (
                <article className="rw-story" key={r.id} style={{ "--i": i } as React.CSSProperties}>
                  <div className="rw-q">
                    <span className="rw-mark" aria-hidden="true">
                      &ldquo;
                    </span>
                    <blockquote>
                      <RichText text={r.f?.pull ?? ""} />
                      {r.f?.pull_en && <span className="rw-en">{r.f.pull_en}</span>}
                    </blockquote>
                    <div className="rw-meta">
                      <b>{r.n}</b>
                      <Stars n={r.s} />
                      <span>{fmtDate(r.dt)}</span>
                      {r.tags.map((t) => (
                        <span className="rw-tag" key={t}>
                          {T[t]}
                        </span>
                      ))}
                    </div>
                    <div className="rw-acts">
                      <button className="rw-linkbtn" onClick={() => open(r.id)}>
                        Read the whole review <ArrowRight className="rw-ico" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {v ? (
                    <div className="rw-side">
                      <VideoPoster v={v} eyebrow={explains} docImg={docImg} playing={playing === v.id} onPlay={playInline} />
                    </div>
                  ) : (
                    <div className="rw-side">
                      <span className="rw-illus">Illustrative photo</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={STORY_PHOTO[r.id] ?? TAG_PHOTO[r.tags[0]] ?? TAG_PHOTO[`general-${doc}`]} alt="" loading="lazy" />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <Confirm show={confirm.videoSpeaker}>
            The site says &ldquo;{d.name} explains&rdquo; beside each video. Confirm the doctor is the speaker;
            until then production says &ldquo;Watch&rdquo;.
          </Confirm>
        </div>

        {/* ---------- every review ---------- */}
        <div className="rw-sec" id="rw-all">
          <div className="rw-sec-head">
            <div>
              <p className="rw-kicker">Every written review</p>
              <h3 className="rw-h-m" style={{ marginTop: 12 }}>
                {R.length} reviews with words, every one of them
              </h3>
              <p className="rw-lead">
                Plus {counts[d.key].starsOnly} people who left stars without writing. Shown exactly as written; tap
                any review to read it in full.
              </p>
            </div>
          </div>
          <Confirm show={confirm.otherHospitalReviews}>
            Reviews with a grey <span className="rw-redact">hospital</span> tag named another hospital. Production
            hides them until the doctors confirm.
          </Confirm>
          <div className="rw-filters">
            <div className="rw-frow" role="group" aria-label="Treatment">
              <span className="rw-lab">Treatment</span>
              <button className="rw-fbtn" aria-pressed={tagF === "all"} onClick={() => setWall(() => setTagF("all"))}>
                All <small>{R.length}</small>
              </button>
              {Object.keys(T)
                .filter((t) => tagCounts[t])
                .map((t) => (
                  <button key={t} className="rw-fbtn" aria-pressed={tagF === t} onClick={() => setWall(() => setTagF(t))}>
                    {T[t]} <small>{tagCounts[t]}</small>
                  </button>
                ))}
            </div>
            <div className="rw-frow">
              {themeObj && (
                <span className="rw-theme-chip">
                  Mentions: {themeObj.h}
                  <button aria-label="Clear" onClick={() => setWall(() => setTheme(null))}>
                    <X className="rw-ico" aria-hidden="true" />
                  </button>
                </span>
              )}
              {Object.keys(langs).length > 1 && (
                <>
                  <span className="rw-lab">Language</span>
                  {["all", "en", "mr", "hi"]
                    .filter((l) => l === "all" || langs[l])
                    .map((l) => (
                      <button key={l} className="rw-fbtn" aria-pressed={langF === l} onClick={() => setWall(() => setLangF(l))}>
                        {({ all: "All", en: "English", mr: "मराठी", hi: "हिंदी" } as Record<string, string>)[l]}
                        {l !== "all" && <small> {langs[l]}</small>}
                      </button>
                    ))}
                </>
              )}
              <label htmlFor="rw-sort" className="sr-only">
                Sort
              </label>
              <select
                id="rw-sort"
                className="rw-sortsel"
                value={sortF}
                onChange={(e) => setWall(() => setSortF(e.target.value as "new" | "long"))}
              >
                <option value="new">Newest first</option>
                <option value="long">Longest stories first</option>
              </select>
            </div>
          </div>
          <div className="rw-wall" ref={wallRef}>
            {tagPhoto && (
              <div className="rw-rc rw-ph rw-L" data-id={`ph-${tagF}`}>
                <span className="rw-illus">Illustrative photo</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tagPhoto} alt="" loading="lazy" />
                <div className="rw-cap">
                  <span className="rw-serif">{filtered.length}</span>
                  <b>{T[tagF]}</b>
                  <span>
                    {filtered.length === 1 ? "review mentions" : "reviews mention"} this, in {d.pron} patients&rsquo; words
                  </span>
                </div>
              </div>
            )}
            {filtered.slice(0, shown).map((r) => (
              <article key={r.id} data-id={r.id} className={`rw-rc ${sizeOf(r)}`}>
                {r.f && <span className="rw-flag">Story</span>}
                <Stars n={r.s} />
                <p className="rw-tx">
                  <RichText text={r.t.replace(/\n{2,}/g, "\n")} />
                </p>
                {r.en && (
                  <p className="rw-lang">{r.lang === "mr" ? "Marathi" : "Hindi"} · English version inside</p>
                )}
                <div className="rw-ft">
                  <span>
                    <b>{r.n}</b> · {fmtDate(r.dt)}
                    <span className="rw-src">{srcLabel(r)}</span>
                  </span>
                  {r.rep && (
                    <span className="rw-rp">
                      <CornerUpLeft className="rw-ico" aria-hidden="true" />
                      Penguin replied
                    </span>
                  )}
                  <button className="rw-rd" onClick={() => open(r.id)} aria-label={`Read ${r.n}'s review in full`}>
                    Read
                  </button>
                </div>
              </article>
            ))}
            {!filtered.length && <div className="rw-empty">No reviews match these filters yet.</div>}
          </div>
          {filtered.length > shown && (
            <div className="rw-wall-more">
              <button className="rw-btn rw-btn-acc" onClick={() => setShown((s) => s + 16)}>
                <ArrowDown className="rw-ico" aria-hidden="true" />
                Show more ({filtered.length - shown} left)
              </button>
            </div>
          )}
        </div>

        {/* ---------- videos ---------- */}
        <div className="rw-sec" id="rw-videos">
          <div className="rw-sec-head">
            <div>
              <p className="rw-kicker">Videos</p>
              <h3 className="rw-h-m" style={{ marginTop: 12 }}>
                {doc === "l" ? "Two minutes with Dr Lakshmi" : "Inside keyhole heart surgery"}
              </h3>
              <p className="rw-lead">
                {doc === "l"
                  ? `${V.length} short answers to the questions women ask most, in Hindi and Marathi. Most take under two minutes.`
                  : `${V.length} videos: how keyhole heart surgery works, and families on life after it. In Hindi and Marathi.`}
              </p>
            </div>
            <a className="rw-linkbtn" target="_blank" rel="noopener" href={channel}>
              All videos on YouTube <ExternalLink className="rw-ico" aria-hidden="true" />
            </a>
          </div>
          {mainV && (
            <div className="rw-vtop">
              <div className="rw-vmain" id="rw-vmain">
                <VideoPoster
                  key={mainV.id}
                  v={mainV}
                  eyebrow={mainV.fmt === "patient story" ? "Patient story" : explains}
                  docImg={docImg}
                  playing={playing === mainV.id}
                  onPlay={playInline}
                />
              </div>
              <div className="rw-upnext">
                <h4>{doc === "l" ? "Start with these" : "Watch next"}</h4>
                {feat
                  .filter((v) => v.id !== mainV.id)
                  .slice(0, 5)
                  .map((v) => (
                    <button key={v.id} className="rw-un" onClick={() => play(v)}>
                      <span className="rw-mini" aria-hidden="true">
                        <span className="rw-mini-in" style={{ "--glow": "var(--coral)" } as React.CSSProperties}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img alt="" loading="lazy" src={`https://i.ytimg.com/vi/${v.y}/mqdefault.jpg`} onError={(e) => (e.currentTarget.style.display = "none")} />
                          <span className="rw-pl" />
                        </span>
                      </span>
                      <span className="rw-utx">
                        <b>{v.ts || v.t}</b>
                        <span>
                          {v.dur} · {v.lang} · {v.tl}
                        </span>
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}
          <div className="rw-vtools">
            {V.length > 12 && (
              <div className="rw-search">
                <Search className="rw-ico" aria-hidden="true" />
                <label htmlFor="rw-vq" className="sr-only">
                  Search videos
                </label>
                <input
                  id="rw-vq"
                  type="search"
                  placeholder="Search: bleeding, AMH, twins, thyroid…"
                  autoComplete="off"
                  value={vQ}
                  onChange={(e) => {
                    setVQ(e.target.value);
                    setVShown(12);
                  }}
                />
              </div>
            )}
            <div className="rw-frow" role="group" aria-label="Topic">
              <span className="rw-lab">Topic</span>
              <button className="rw-fbtn" aria-pressed={vTopic === "all"} onClick={() => { setVTopic("all"); setVShown(12); }}>
                All <small>{V.length}</small>
              </button>
              {topics.map(([k, o]) => (
                <button key={k} className="rw-fbtn" aria-pressed={vTopic === k} onClick={() => { setVTopic(k); setVShown(12); }}>
                  {o.l} <small>{o.n}</small>
                </button>
              ))}
            </div>
            <div className="rw-frow">
              <span className="rw-lab">Language</span>
              {["all", "Hindi", "Marathi", "English"]
                .filter((l) => l === "all" || vLangs[l])
                .map((l) => (
                  <button key={l} className="rw-fbtn" aria-pressed={vLang === l} onClick={() => { setVLang(l); setVShown(12); }}>
                    {({ all: "All", Hindi: "हिंदी Hindi", Marathi: "मराठी Marathi", English: "English" } as Record<string, string>)[l]}
                    {l !== "all" && <small> {vLangs[l]}</small>}
                  </button>
                ))}
              {V.length > 12 && (
                <>
                  <span className="rw-lab" style={{ marginLeft: 10 }}>
                    Length
                  </span>
                  {[
                    ["all", "Any"],
                    ["s", "Under a minute"],
                    ["m", "1 to 3 min"],
                    ["l", "Longer"],
                  ].map(([k, l]) => (
                    <button key={k} className="rw-fbtn" aria-pressed={vLen === k} onClick={() => { setVLen(k); setVShown(12); }}>
                      {l}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
          <div className="rw-vgrid">
            {vFiltered.slice(0, vShown).map((v) => (
              <div className="rw-vc" key={v.id}>
                <div className="rw-ar">
                  <VideoPoster v={v} eyebrow={v.tl} docImg={docImg} onPlay={play} />
                </div>
              </div>
            ))}
            {!vFiltered.length && <div className="rw-empty">No videos match. Try another word, or clear the filters.</div>}
          </div>
          {vFiltered.length > vShown && (
            <div className="rw-wall-more">
              <button className="rw-btn rw-btn-acc" onClick={() => setVShown((s) => s + 12)}>
                <ArrowDown className="rw-ico" aria-hidden="true" />
                Show more videos ({vFiltered.length - vShown} left)
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
