import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { families, waitingSpots, type Family, type FamilyCategory } from "@/lib/families";
import { doctors } from "@/lib/doctors";
import { site } from "@/lib/site-config";
import { WhatsAppIcon } from "@/components/icons";
import { FamiliesFx } from "@/components/pages/FamiliesFx";

export const metadata: Metadata = {
  title: { absolute: "Penguin Families | Dr. Lakshmi's Penguin Hospital" },
  description:
    "Real families who welcomed their babies at Penguin Hospital, Chinchwad. Shared with their permission.",
  alternates: { canonical: "https://penguinhospitals.com/penguin-families/" },
  openGraph: {
    title: "Penguin Families | Dr. Lakshmi's Penguin Hospital",
    description:
      "Real families who welcomed their babies at Penguin Hospital, Chinchwad. Shared with their permission.",
    url: "https://penguinhospitals.com/penguin-families/",
    locale: "en_IN",
  },
};

const R = "/images/real/";
const DOCTORS_IMG = `${R}real-doctors-together.jpg`;
const DOCTORS_ALT =
  "Dr. Ashish Baviskar and Dr. Lakshmi Kalbande celebrating Doctor's Day in her consulting room";
const SCAN_EARLY = `${R}real-scan-early-pregnancy.jpg`;
const SCAN_HELLO = `${R}real-scan-3d-baby-hello.jpg`;

/* Consent gate: only consented families render. While nothing is consented,
 * previews (VERCEL_ENV !== "production") show the wall populated so the
 * design can be reviewed; production then shows waiting spots only and the
 * doctors photo in the hero centre. */
const PREVIEW = process.env.VERCEL_ENV !== "production";
const consented = families.filter((f) => f.consentOnFile);
const shown: Family[] = consented.length ? consented : PREVIEW ? families : [];
const featured = shown.find((f) => f.featured) ?? shown[0];
const rest = shown.filter((f) => f !== featured);

const centre = featured
  ? { img: featured.image, focus: featured.focus, cap: featured.caption, alt: featured.alt }
  : { img: DOCTORS_IMG, focus: "50% 30%", cap: "Our doctors", alt: DOCTORS_ALT };

/* Orbit satellites, in the reference's order: the other families, early scan,
   doctors, hello scan, dashed waiting spot. Angles by count keep the approved
   spacing ([20,95,165,235,300] when all five are present). */
type Sat =
  | { kind: "img"; a: number; s: number; img: string; focus: string; alt: string }
  | { kind: "wait"; a: number; s: number };
const SAT_ANGLES: Record<number, number[]> = {
  5: [20, 95, 165, 235, 300],
  4: [20, 110, 200, 290],
  3: [60, 185, 310],
  2: [80, 260],
  1: [20],
};
const sats: Sat[] = (
  [
    ...rest.map(
      (f): Sat => ({ kind: "img", a: 0, s: 23, img: f.image, focus: f.focus, alt: f.alt }),
    ),
    {
      kind: "img",
      a: 0,
      s: 18,
      img: SCAN_EARLY,
      focus: "50% 50%",
      alt: "3D ultrasound of an early pregnancy showing the fetus and yolk sac",
    },
    ...(featured
      ? [{ kind: "img" as const, a: 0, s: 21, img: DOCTORS_IMG, focus: "50% 30%", alt: DOCTORS_ALT }]
      : []),
    {
      kind: "img",
      a: 0,
      s: 17,
      img: SCAN_HELLO,
      focus: "50% 50%",
      alt: "3D ultrasound of a baby's face with the word Hello",
    },
    { kind: "wait", a: 0, s: 19 },
  ] as Sat[]
).map((sat, i, arr) => ({ ...sat, a: (SAT_ANGLES[arr.length] ?? [])[i] ?? (360 / arr.length) * i }));

/* Story images: scans always render (no patient details). The two visit and
   going-home frames use consented family photos, else the doctors photo and
   the hospital entrance — never an unconsented family. */
const step3 = rest[0]
  ? { img: rest[0].image, focus: rest[0].focus, alt: rest[0].alt }
  : { img: DOCTORS_IMG, focus: "50% 68%", alt: DOCTORS_ALT };
const step4 = featured
  ? { img: featured.image, focus: featured.focus, alt: featured.alt }
  : {
      img: `${R}real-facade.jpg`,
      focus: "50% 60%",
      alt: "The Penguin Hospital entrance with its blue and red sign",
    };

const STEPS = [
  {
    when: "The first weeks",
    icon: "clock",
    h: "First hello.",
    p: "A tiny shape, a yolk sac beside it, and a heartbeat on the screen. For many families, this is the very first photo in the album.",
    small: "Real scan from our ultrasound room, shared without any patient details.",
    img: SCAN_EARLY,
    focus: "50% 50%",
    scan: true,
    soft: false,
    chip: false,
    cap: "Real scan from our ultrasound room. No patient details.",
    alt: "3D ultrasound of an early pregnancy showing the fetus and yolk sac",
  },
  {
    when: "Later in pregnancy",
    icon: "eye",
    h: "A face on the screen.",
    p: "On a 3D scan, a nose, a cheek, a little hand. \u201CHello!\u201D is the only word that fits.",
    small: "We never disclose the sex of the baby. It is against the law (PCPNDT Act).",
    img: SCAN_HELLO,
    focus: "50% 50%",
    scan: true,
    soft: true,
    chip: false,
    cap: "Real 3D scan. We never disclose the sex of the baby.",
    alt: "3D ultrasound of a baby's face with the word Hello",
  },
  {
    when: "Every visit",
    icon: "users",
    h: "The same doctor, every time.",
    p: "From the first consultation to the last check-up, families sit across the same desk from Dr. Lakshmi. Big sisters come along too.",
    small: undefined as string | undefined,
    img: step3.img,
    focus: step3.focus,
    scan: false,
    soft: false,
    chip: true,
    cap: "In Dr. Lakshmi's consulting room",
    alt: step3.alt,
  },
  {
    when: "Going home day",
    icon: "home",
    h: "Three came in. Four went home.",
    p: "The last photo before the car ride home, with the doctor who was there for all of it.",
    small: undefined as string | undefined,
    img: step4.img,
    focus: step4.focus,
    scan: false,
    soft: false,
    chip: true,
    cap: "Going home day",
    alt: step4.alt,
  },
];

/* Wall cards in the reference order; a1–a7 grid areas apply only when the
   wall has enough photos to fill the designed layout. */
type Card =
  | { kind: "fam"; f: Family; big?: boolean; cat: FamilyCategory; area?: string }
  | { kind: "quote"; cat: "mothers"; area?: string }
  | { kind: "wait"; cat: FamilyCategory; b: string; s: string; tall?: boolean; area?: string }
  | { kind: "heart"; cat: "heart"; area?: string };

const M_WAITS = [
  { b: "Waiting for you", s: "The next going-home photo goes here.", tall: false },
  { b: "Your family next", s: "Send us your photo on WhatsApp.", tall: true },
].slice(0, waitingSpots.mothers);
const H_WAITS = [
  { b: "Back home after surgery?", s: "We'd love a photo of your first walk.", tall: false },
].slice(0, waitingSpots.heart);

const cards: Card[] = (
  [
    featured && { kind: "fam", f: featured, big: true, cat: featured.category },
    { kind: "quote", cat: "mothers" },
    M_WAITS[0] && { kind: "wait", cat: "mothers", ...M_WAITS[0] },
    ...rest.map((f) => ({ kind: "fam", f, cat: f.category })),
    ...M_WAITS.slice(1).map((w) => ({ kind: "wait", cat: "mothers", ...w })),
    { kind: "heart", cat: "heart" },
    ...H_WAITS.map((w) => ({ kind: "wait", cat: "heart", ...w })),
  ] as (Card | false | undefined)[]
).filter((c): c is Card => Boolean(c));
const AREAS = ["a1", "a2", "a3", "a4", "a5", "a6", "a7"];
const useAreas = shown.length >= 2;
cards.forEach((c, i) => {
  if (useAreas && i < AREAS.length) c.area = AREAS[i];
});

const waText = encodeURIComponent(
  "Hi, we'd like to add our family photo to Penguin Families.",
);
const waHref = `https://wa.me/${site.whatsapp.number}?text=${waText}`;

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://penguinhospitals.com/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Penguin Families",
      item: "https://penguinhospitals.com/penguin-families/",
    },
  ],
};

function Ico({ d, className = "ico" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const PATHS = {
  arrowDown: "M12 5v14M6 13l6 6 6-6",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  eye: "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  users: "M4 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  heart:
    "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM3 12h4l2-3 3 6 2-3h7",
  x: "M6 6l12 12M18 6L6 18",
};

export default function PenguinFamilies() {
  return (
    <article className="fam">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="peng" viewBox="0 0 80 100">
          <ellipse cx="40" cy="60" rx="30" ry="36" fill="#001F43" />
          <ellipse cx="40" cy="66" rx="20" ry="27" fill="#fff" />
          <circle cx="40" cy="30" r="22" fill="#001F43" />
          <ellipse cx="40" cy="35" rx="15" ry="13" fill="#fff" />
          <circle cx="34" cy="31" r="2.6" fill="#001F43" />
          <circle cx="46" cy="31" r="2.6" fill="#001F43" />
          <path d="M36 37 L44 37 L40 43 Z" fill="#F4978E" />
          <ellipse cx="13" cy="62" rx="6" ry="17" fill="#0A2A55" transform="rotate(14 13 62)" />
          <ellipse cx="67" cy="62" rx="6" ry="17" fill="#0A2A55" transform="rotate(-14 67 62)" />
          <ellipse cx="31" cy="96" rx="8" ry="3.5" fill="#F4978E" />
          <ellipse cx="49" cy="96" rx="8" ry="3.5" fill="#F4978E" />
        </symbol>
        <symbol id="peng-dash" viewBox="0 0 80 100">
          <g fill="none" stroke="#9FB0C9" strokeWidth="2.2" strokeDasharray="4 4">
            <ellipse cx="40" cy="62" rx="28" ry="34" />
            <circle cx="40" cy="30" r="20" />
          </g>
          <path d="M36 37 L44 37 L40 43 Z" fill="#F4978E" />
          <circle cx="34" cy="31" r="2.4" fill="#9FB0C9" />
          <circle cx="46" cy="31" r="2.4" fill="#9FB0C9" />
          <path d="M40 58v16M32 66h16" stroke="#F4978E" strokeWidth="2.4" strokeLinecap="round" />
        </symbol>
      </svg>

      {/* ---------- 1. HERO ---------- */}
      <section className="hero night">
        <canvas className="snow" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="rv">
            <p className="kicker">Penguin Families</p>
            <h1 style={{ marginTop: 18 }}>
              The <span className="num">huddle</span>.
            </h1>
            <p className="lead">
              Penguins keep each other warm by standing close together. These are the families who
              stood close with us, from the first hello on a scan to the day they took their baby
              home.
            </p>
            <div className="ctas">
              <a className="btn btn-coral" href="#wall">
                See the families <Ico d={PATHS.arrowDown} />
              </a>
              <a className="btn btn-ghost" href="#add">
                Add your family
              </a>
            </div>
            <p className="note">
              <Ico d={PATHS.shield} />
              Every photo is shared with the family&apos;s written permission. Family name and month
              only.
            </p>
          </div>
          <div
            className="huddle"
            id="huddle"
            aria-label="Photos of Penguin families, the doctors and baby scans"
          >
            <div className="ring r2" />
            <div className="ring" />
            <div className="core">
              <Image
                src={centre.img}
                alt={centre.alt}
                fill
                priority
                sizes="(max-width:900px) 60vw, 330px"
                style={{ objectFit: "cover", objectPosition: centre.focus }}
              />
              <span className="cap">{centre.cap}</span>
            </div>
            <div className="orbit">
              {sats.map((s, i) =>
                s.kind === "wait" ? (
                  <div
                    key={`wait-${i}`}
                    className="sat wait"
                    style={{ "--a": `${s.a}deg`, "--s": `${s.s}%` } as React.CSSProperties}
                  >
                    <div className="in">
                      <span>Your family next</span>
                    </div>
                  </div>
                ) : (
                  <div
                    key={s.img}
                    className="sat"
                    style={{ "--a": `${s.a}deg`, "--s": `${s.s}%` } as React.CSSProperties}
                  >
                    <div className="in">
                      <Image
                        src={s.img}
                        alt={s.alt}
                        fill
                        sizes="(max-width:900px) 25vw, 140px"
                        style={{ objectFit: "cover", objectPosition: s.focus }}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
            <svg className="peng" viewBox="0 0 80 100" aria-hidden="true">
              <use href="#peng" />
            </svg>
          </div>
        </div>
      </section>

      {/* ---------- 2. STORY ---------- */}
      <section className="band" id="story">
        <div className="wrap">
          <div className="story-head">
            <div className="rv">
              <p className="kicker">Every family&apos;s album</p>
              <h2 className="h-l" style={{ marginTop: 14 }}>
                From first hello to going home.
              </h2>
            </div>
            <p className="lead rv">
              Most of our families have the same four photos. A blurry scan they show everyone, a
              face on the screen, a first visit full of questions, and the day they walk out with a
              baby in their arms.
            </p>
          </div>
          <div className="fstory">
            <div className="frame" aria-hidden="true">
              <span className="count" id="fam-count">
                01
              </span>
              {STEPS.map((s, i) => (
                <figure key={i} data-i={i} className={`${s.scan ? "scan" : ""}${s.soft ? " soft" : ""}${i === 0 ? " on" : ""}`}>
                  {s.chip ? <span className="chipr">Real photo</span> : null}
                  <Image
                    src={s.img}
                    alt=""
                    fill
                    sizes="(max-width:900px) 1px, 45vw"
                    style={{
                      objectFit: s.scan ? "contain" : "cover",
                      objectPosition: s.focus,
                    }}
                  />
                  <figcaption>{s.cap}</figcaption>
                </figure>
              ))}
            </div>
            <div className="rail" aria-hidden="true">
              <svg viewBox="0 0 70 600" preserveAspectRatio="none">
                <path
                  className="base"
                  d="M35 0 V120 l-8 10 l16 22 l-16 18 l8 10 V270 l-8 10 l16 22 l-16 18 l8 10 V420 l-8 10 l16 22 l-16 18 l8 10 V600"
                />
                <path
                  className="live"
                  id="fam-raillive"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  d="M35 0 V120 l-8 10 l16 22 l-16 18 l8 10 V270 l-8 10 l16 22 l-16 18 l8 10 V420 l-8 10 l16 22 l-16 18 l8 10 V600"
                />
                <circle className="dot on" cx="35" cy="40" r="8" />
                <circle className="dot" cx="35" cy="215" r="8" />
                <circle className="dot" cx="35" cy="365" r="8" />
                <circle className="dot" cx="35" cy="560" r="8" />
              </svg>
            </div>
            <div className="fsteps">
              {STEPS.map((s, i) => (
                <article key={i} className={`step${i === 0 ? " on" : ""}`} data-i={i}>
                  <div className={`mimg${s.scan ? " scan" : ""}${s.soft ? " softm" : ""}`}>
                    {s.chip ? <span className="chipr">Real photo</span> : null}
                    <Image
                      src={s.img}
                      alt={s.alt}
                      fill
                      sizes="(max-width:900px) 100vw, 1px"
                      style={{ objectFit: s.scan ? "contain" : "cover", objectPosition: s.focus }}
                    />
                  </div>
                  <span className="when">
                    <Ico d={PATHS[s.icon as keyof typeof PATHS]} />
                    {s.when}
                  </span>
                  <h3>{s.h}</h3>
                  <p>{s.p}</p>
                  {s.small ? <p className="small">{s.small}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 3. WALL ---------- */}
      <section
        className="band"
        id="wall"
        style={{
          background: "linear-gradient(var(--ice),var(--frost) 40%,var(--ice))",
          paddingTop: "clamp(40px,6vw,80px)",
        }}
      >
        <div className="wrap">
          <div className="wall-head">
            <div className="rv">
              <p className="kicker">The huddle wall</p>
              <h2 className="h-l" style={{ marginTop: 14 }}>
                Our families.
              </h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Tap a photo to see it bigger. The dashed spots are waiting for the next going-home
                photo.
              </p>
            </div>
            <div className="filters" role="group" aria-label="Filter families">
              <button type="button" aria-pressed="true" data-f="all">
                All
              </button>
              <button type="button" aria-pressed="false" data-f="mothers">
                Mothers
              </button>
              <button type="button" aria-pressed="false" data-f="heart">
                Heart
              </button>
            </div>
          </div>
          <div className={`wgrid${useAreas ? " areas" : ""}`} id="famgrid">
            {cards.map((c, i) => {
              if (c.kind === "fam") {
                const f = c.f;
                const title = f.name ?? f.caption;
                const sub = f.name
                  ? [f.caption, f.month].filter(Boolean).join(" · ")
                  : (f.month ?? "");
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`wcard famc${c.big ? " big" : ""}${c.area ? " " + c.area : ""} rv`}
                    data-cat={f.category}
                    data-full={f.image}
                    data-t={title}
                    data-s={sub}
                  >
                    <span className="chipr">Real photo</span>
                    <Image
                      src={f.image}
                      alt={f.alt}
                      fill
                      sizes="(max-width:600px) 100vw, (max-width:1000px) 50vw, 34vw"
                      style={{ objectFit: "cover", objectPosition: f.focus }}
                    />
                    <span className="fmeta">
                      <b>{title}</b>
                      {sub ? <span>{sub}</span> : null}
                    </span>
                  </button>
                );
              }
              if (c.kind === "quote") {
                return (
                  <div
                    key="quote"
                    className={`wcard quote${c.area ? " " + c.area : ""} rv`}
                    data-cat="mothers"
                  >
                    <q>Three came in. Four went home.</q>
                    <small>Our favourite kind of headcount.</small>
                  </div>
                );
              }
              if (c.kind === "wait") {
                return (
                  <div
                    key={`wait-${c.cat}-${i}`}
                    className={`wcard waitc${c.tall ? " tall" : ""}${c.area ? " " + c.area : ""} rv`}
                    data-cat={c.cat}
                  >
                    <svg viewBox="0 0 80 100" aria-hidden="true">
                      <use href="#peng-dash" />
                    </svg>
                    <div>
                      <b>{c.b}</b>
                      <span>{c.s}</span>
                    </div>
                  </div>
                );
              }
              return (
                <div key="heart" className={`wcard heart${c.area ? " " + c.area : ""} rv`} data-cat="heart">
                  <svg
                    viewBox="0 0 24 24"
                    className="ico"
                    style={{ width: 64, height: 64 }}
                    aria-hidden="true"
                  >
                    <path d={PATHS.heart} />
                  </svg>
                  <div>
                    <b style={{ display: "block" }}>Heart families, coming soon</b>
                    <span>
                      Dr. Ashish&apos;s patients will join the wall here, back on their feet, with
                      their consent.
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <dialog className="lb" id="fam-lb" aria-label="Family photo, larger view">
        <figure>
          {/* plain img: dialog swaps src per card; shown at <=560px so the 960px file never upscales */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="fam-lb-img" alt="" />
          <figcaption>
            <b id="fam-lb-t" />
            <span id="fam-lb-s" />
          </figcaption>
        </figure>
        <button className="x" id="fam-lb-x" type="button" aria-label="Close">
          <Ico d={PATHS.x} />
        </button>
      </dialog>

      {/* ---------- 4. BEHIND ---------- */}
      <section className="band night">
        <div className="wrap behind">
          <div className="portrait" id="fam-portrait">
            <span className="chipr">Real photo</span>
            <Image
              src={DOCTORS_IMG}
              alt={DOCTORS_ALT}
              fill
              sizes="(max-width:900px) 90vw, 40vw"
              style={{ objectFit: "cover", objectPosition: "50% 68%" }}
            />
            <span className="stamp">Doctor&apos;s Day</span>
          </div>
          <div className="rv">
            <p className="kicker">Behind every photo</p>
            <h2 className="h-l" style={{ marginTop: 14 }}>
              The doctors behind every photo.
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              Dr. Lakshmi and Dr. Ashish lead Penguin Hospital together. On Doctor&apos;s Day, the
              cake was cut right here, at the same desk where our families sit for their first
              visit.
            </p>
            <div className="pair">
              {doctors.map((d) => (
                <Link key={d.slug} href={d.profileHref}>
                  <b>
                    {d.name} {d.nameSoft}
                  </b>
                  <span>{d.shortRole}</span>
                </Link>
              ))}
            </div>
            <div className="ctas">
              <Link className="btn btn-coral" href="/doctors/">
                Meet our doctors
              </Link>
              <Link className="btn btn-ghost" href="/about/">
                Our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 5. ADD YOUR FAMILY ---------- */}
      <section className="band" id="add">
        <div className="wrap add">
          <div className="rv">
            <p className="kicker">Join the huddle</p>
            <h2 className="h-l" style={{ marginTop: 14 }}>
              Add your family to the wall.
            </h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Had your baby with us, or back home after heart surgery? We&apos;d love to keep your
              photo here.
            </p>
            <div className="egg" id="fam-egg">
              <button className="eggbtn" id="fam-hatch" type="button" aria-pressed="false">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <g className="shell">
                    <path
                      d="M60 14c20 0 36 30 36 54a36 36 0 0 1-72 0c0-24 16-54 36-54z"
                      fill="#fff"
                      stroke="#C6D2E4"
                      strokeWidth="2"
                    />
                    <path
                      d="M28 66l10-8 10 10 12-10 12 10 10-10 10 8"
                      fill="none"
                      stroke="#C6D2E4"
                      strokeWidth="2"
                    />
                  </g>
                  <g className="chick">
                    <use href="#peng" x="30" y="22" width="60" height="78" />
                  </g>
                </svg>
                <span className="eggp">
                  Every penguin on this wall started as an egg.{" "}
                  <span className="hatchlbl">Tap to hatch</span>
                </span>
              </button>
            </div>
            <div className="promise">
              <Ico d={PATHS.shield} />
              <p>
                <b>Our promise.</b> We show only your family name (or no name) and the month. No
                medical details, no reviews, no treatment results. You can ask us to remove your
                photo at any time.
              </p>
            </div>
          </div>
          <div className="path rv">
            <div className="pstep">
              <span className="n">1</span>
              <div>
                <b>Send your photo on WhatsApp</b>
                <span>Any photo from your stay or your going-home day.</span>
              </div>
            </div>
            <div className="pstep">
              <span className="n">2</span>
              <div>
                <b>Sign a one-page consent form</b>
                <span>
                  At the reception or on your phone. It says how we will use the photo.
                </span>
              </div>
            </div>
            <div className="pstep">
              <span className="n">3</span>
              <div>
                <b>Tell us the names to show</b>
                <span>
                  Your family name and the month, like &ldquo;The Patil family, March 2026&rdquo;.
                  Or no names at all.
                </span>
              </div>
            </div>
            <div className="pstep">
              <span className="n">4</span>
              <div>
                <b>See yourself on the wall</b>
                <span>We add it within a week and send you the link.</span>
              </div>
            </div>
            <a className="btn btn-navy" href={waHref} style={{ justifySelf: "start", marginTop: 8 }}>
              <WhatsAppIcon className="ico" />
              Send your photo on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <FamiliesFx />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
    </article>
  );
}
