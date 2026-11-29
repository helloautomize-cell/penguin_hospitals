import { ExternalLink, MessageSquareQuote, PenLine, Scale, ShieldCheck } from "lucide-react";
import { PenguinMark } from "@/components/icons";
import { fmtDate, HOSPITAL_CONVO, type Profile, type Review } from "@/lib/reviews/shared";
import { Confirm, Paras, Stars } from "./ui";

type Key = "lakshmi" | "ashish" | "hospital";

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Section heading for the chorus (the wave itself is the client Chorus). */
export function ChorusHead({ total }: { total: number }) {
  return (
    <div className="rw-ch-head">
      <div>
        <p className="rw-kicker">In their own words</p>
        <h1 id="rw-ch-h" style={{ marginTop: 16 }}>
          <span className="rw-serif">{total}</span> Google reviews. One line each.
        </h1>
      </div>
      <p className="rw-lead">
        Every line below is one review, oldest on the left. The taller the line, the more someone
        wrote. Move along it, or tap any line, to read it.
      </p>
    </div>
  );
}

function Meter({
  k,
  p,
  img,
  name,
  src,
  confirm,
}: {
  k: Key;
  p: Profile;
  img?: string;
  name: string;
  src: string;
  confirm?: string;
}) {
  const max = Math.max(...Object.values(p.stars));
  return (
    <article className="rw-meter rv">
      <div className="rw-top">
        {k === "hospital" || !img ? (
          <span className="rw-ph rw-logo" aria-hidden="true">
            <PenguinMark />
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="rw-ph" src={img} alt="" />
        )}
        <div>
          <h3>{name}</h3>
          <p className="rw-src">{src}</p>
        </div>
      </div>
      <div className="rw-big">
        <span className="rw-serif">{p.rating.toFixed(1)}</span>
        <small>
          <b>
            <Stars n={Math.round(p.rating)} />
          </b>
          {p.count} reviews on Google
        </small>
      </div>
      <div className="rw-dist" role="list" aria-label="Star breakdown">
        {(["5", "4", "3", "2", "1"] as const).map((s) => (
          <div role="listitem" key={s} className={`rw-row${+s <= 2 && p.stars[s] ? " rw-lo" : ""}`}>
            <span>{s}★</span>
            <span className="rw-bar">
              <i style={{ "--w": `${((p.stars[s] / max) * 100).toFixed(1)}%` } as React.CSSProperties} />
            </span>
            <span>{p.stars[s]}</span>
          </div>
        ))}
      </div>
      {confirm && <Confirm show>{confirm}</Confirm>}
      <a className="rw-go" href={p.url} target="_blank" rel="noopener">
        Read them on Google <ExternalLink className="rw-ico" aria-hidden="true" />
      </a>
    </article>
  );
}

/** Three separate Google ratings (never summed) plus how reviews are shown. */
export function Meters({
  profiles,
  docImgs,
  starsOnly,
  lakshmi,
}: {
  profiles: Record<Key, Profile>;
  docImgs: { l: string; a: string };
  starsOnly: number;
  /** "show" | "confirm" | "hide" for Dr Lakshmi's Cloudnine-titled listing */
  lakshmi: "show" | "confirm" | "hide";
}) {
  return (
    <section className="rw-band" id="rw-ratings" aria-labelledby="rw-nm-h">
      <div className="wrap">
        <div className="rw-num-head rv">
          <div>
            <p className="rw-kicker">The ratings, all of them</p>
            <h2 className="rw-h-l" id="rw-nm-h" style={{ marginTop: 14 }}>
              {lakshmi === "hide" ? "Two Google profiles." : "Three Google profiles."}
              <br />
              Every star counted.
            </h2>
          </div>
          <p className="rw-lead">
            Each rating is Google&rsquo;s own, with the low ones left in. We never add them together.
          </p>
        </div>
        <div className="rw-num-grid">
          {lakshmi !== "hide" && (
            <Meter
              k="lakshmi"
              p={profiles.lakshmi}
              img={docImgs.l}
              name="Dr Lakshmi Kalbande"
              src="Her own Google profile"
              confirm={
                lakshmi === "confirm"
                  ? "This listing is titled with Cloudnine Hospitals, where she also consults. OK to show and link it?"
                  : undefined
              }
            />
          )}
          <Meter k="ashish" p={profiles.ashish} img={docImgs.a} name="Dr Ashish Baviskar" src="His own Google profile" />
          <Meter k="hospital" p={profiles.hospital} name="Penguin Hospital" src="Google listing, Chinchwad" />
          <article className="rw-rules rv">
            <h3>How we show reviews</h3>
            <ul>
              <li>
                <span className="rw-ic">
                  <Scale className="rw-ico" aria-hidden="true" />
                </span>
                <span>
                  <b>Every rating counts</b>Low ratings stay in the numbers. We only quote reviews with words.
                </span>
              </li>
              <li>
                <span className="rw-ic">
                  <PenLine className="rw-ico" aria-hidden="true" />
                </span>
                <span>
                  <b>Nothing is rewritten</b>Spelling, emoji and all. Marathi and Hindi reviews come with an
                  English version.
                </span>
              </li>
              <li>
                <span className="rw-ic">
                  <ShieldCheck className="rw-ico" aria-hidden="true" />
                </span>
                <span>
                  <b>Privacy first</b>Names of other hospitals show as <span className="rw-redact">hospital</span>.
                  Family members&rsquo; names are removed.
                </span>
              </li>
              <li>
                <span className="rw-ic">
                  <MessageSquareQuote className="rw-ico" aria-hidden="true" />
                </span>
                <span>
                  <b>{starsOnly} people left stars only</b>They count in the ratings. We don&rsquo;t invent
                  words for them.
                </span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

/** Hospital reviews as a conversation with the team's replies. */
export function HospitalTalk({ byId, total, written }: { byId: Record<string, Review>; total: number; written: number }) {
  const rs = HOSPITAL_CONVO.map((id) => byId[id]).filter(Boolean);
  if (!rs.length) return null;
  return (
    <section className="rw-band" id="rw-hospital" aria-labelledby="rw-hp-h">
      <div className="wrap rw-hosp">
        <div className="rw-photo">
          <span className="rw-chip-real">Real photo · Penguin Hospital reception</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/real/real-reception.jpg" alt="Penguin Hospital reception desk" loading="lazy" />
        </div>
        <div>
          <p className="rw-kicker">About the place itself</p>
          <h2 className="rw-h-l" id="rw-hp-h" style={{ marginTop: 14 }}>
            And the people who answer back.
          </h2>
          <p className="rw-lead" style={{ marginTop: 16 }}>
            {total} reviews on the Penguin listing are about the hospital in general. Most people left stars
            only; {written} wrote something, and the team replied to them.
          </p>
          <div className="rw-convo">
            {rs.map((r) => (
              <div key={r.id} style={{ display: "contents" }}>
                <div className="rw-bub rw-in rv">
                  <Stars n={r.s} />
                  <Paras text={r.t} />
                  <small>
                    {r.n} · {fmtDate(r.dt)}
                  </small>
                </div>
                {r.rep && (
                  <div className="rw-bub rw-out rv">
                    {r.rep}
                    <small>
                      <span className="rw-pg" aria-hidden="true">
                        <PenguinMark />
                      </span>
                      Penguin Hospital replied
                    </small>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CloseBand({ reviewUrl, channel, checked }: { reviewUrl: string; channel: string; checked: string }) {
  return (
    <section className="rw-close rw-night rw-band" aria-labelledby="rw-cl-h">
      <div className="wrap">
        <div className="rw-close-in">
          <h2 id="rw-cl-h">
            Cared for at Penguin?
            <br />
            <span className="rw-serif" style={{ color: "var(--coral)" }}>
              Your words
            </span>{" "}
            help the next family decide.
          </h2>
          <div>
            <p className="rw-lead">Write about your visit on Google, in any language. We read every review, and we reply.</p>
            <div className="rw-ctas">
              <a className="rw-btn rw-btn-coral" target="_blank" rel="noopener" href={reviewUrl}>
                Write a Google review <ExternalLink className="rw-ico" aria-hidden="true" />
              </a>
              <a className="rw-btn rw-btn-ghost" target="_blank" rel="noopener" href={channel}>
                Penguin on YouTube <ExternalLink className="rw-ico" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <p className="rw-fine">
          Reviews come from Google and appear as their writers wrote them. We remove the names of other
          hospitals, shown as <span className="rw-redact">hospital</span>, and the names of patients&rsquo; family
          members. Ratings include every review, low ones too, and were checked on {longDate(checked)}. Quotes are
          from 4 and 5 star reviews with written text. Photos marked &ldquo;illustrative&rdquo; are not of the
          reviewers.
        </p>
      </div>
    </section>
  );
}
