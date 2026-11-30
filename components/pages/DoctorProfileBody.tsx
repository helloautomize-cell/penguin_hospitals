import { Activity, Baby, BadgeCheck, Flower2, HeartPulse, Scissors, Stethoscope, Wind } from "lucide-react";
import { DoctorFigure } from "@/components/DoctorImage";
import { inline } from "@/lib/markdown";
import { doctorSlot } from "@/lib/doctor-images";
import type { Doctor } from "@/lib/doctors";
import type { DoctorProfile } from "@/lib/doctor-profile";

const GROUP_ICON: [RegExp, typeof Baby][] = [
  [/pregnan/i, Baby],
  [/gynae/i, Flower2],
  [/surgery/i, Scissors],
  [/heart/i, HeartPulse],
  [/lung|chest/i, Wind],
  [/vessel|vein|arter/i, Activity],
];
const iconFor = (label: string) => GROUP_ICON.find(([re]) => re.test(label))?.[1] ?? Stethoscope;

/** "MS, General Surgery" -> ["MS", "General Surgery"] */
const splitStep = (s: string) => {
  const i = s.indexOf(",");
  return i < 0 ? [s, ""] : [s.slice(0, i).trim(), s.slice(i + 1).trim()];
};

/** Doctor profile body: about + portrait, how I work, training timeline, conditions. */
export function DoctorProfileBody({ d, p }: { d: Doctor; p: DoctorProfile }) {
  const [lede, ...rest] = p.about;
  return (
    <div className="dprof">
      {p.about.length > 0 && (
        <section className="sec dp-about">
          <div className="wrap dp-about-g">
            <div>
              <span className="tag">
                <i></i>
                {p.aboutTitle || `About ${d.name}`}
              </span>
              <p className="dp-lede rv">{inline(lede)}</p>
              {rest.map((t, k) => (
                <p className="dp-p rv" key={k}>
                  {inline(t)}
                </p>
              ))}
            </div>
            <div className="dp-portrait rv">
              <DoctorFigure slot={doctorSlot(d.slug, "Cutout")} sizes="(max-width: 900px) 88vw, 460px" aspectRatio="4/5" maxHeight={null} />
              <span className="dp-sig">{d.role.split("·")[0].trim()}</span>
            </div>
          </div>
        </section>
      )}

      {p.how.length > 0 && (
        <section className="sec white dp-how">
          <div className="wrap">
            <span className="tag">
              <i></i>How {d.name} works
            </span>
            <h2 className="h2 rv" style={{ marginTop: 18 }}>
              {p.how.length === 4 ? "Four things" : "What"} <span className="soft">you can expect.</span>
            </h2>
            <ol className="dp-how-g">
              {p.how.map((h, k) => (
                <li className="rv" key={h.t}>
                  <span className="dp-n">{String(k + 1).padStart(2, "0")}</span>
                  <b>{h.t}</b>
                  {h.p && <p>{inline(h.p)}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {p.timeline.length > 0 && (
        <section className="sec dp-train">
          <div className="wrap">
            <span className="tag">
              <i></i>Training
            </span>
            <h2 className="h2 rv" style={{ marginTop: 18 }}>
              The road <span className="soft">to Penguin Hospital.</span>
            </h2>
            <ol className="dp-tl" style={{ "--n": p.timeline.length } as React.CSSProperties}>
              {p.timeline.map((s, k) => {
                const [t, sub] = splitStep(s);
                return (
                  <li className="rv" key={s} style={{ transitionDelay: `${k * 0.08}s` }}>
                    <span className="dp-dot">{String(k + 1).padStart(2, "0")}</span>
                    <b>{t}</b>
                    {sub && <span>{sub}</span>}
                  </li>
                );
              })}
            </ol>
            {p.memberships.length > 0 && (
              <div className="dp-mem rv">
                <small>Member of</small>
                {p.memberships.map((m) => (
                  <span key={m}>
                    <BadgeCheck className="ico" aria-hidden="true" />
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {p.groups.length > 0 && (
        <section className="sec white dp-cond">
          <div className="wrap dp-cond-g">
            <div className="dp-cond-l">
              <span className="tag">
                <i></i>Conditions and services
              </span>
              <h2 className="h2 rv" style={{ marginTop: 18 }}>
                What {d.name} <span className="soft">treats.</span>
              </h2>
              <DoctorFigure
                slot={doctorSlot(d.slug, "Consult")}
                className="dp-consult rv"
                sizes="(max-width: 900px) 88vw, 520px"
                maxHeight={null}
              />
            </div>
            <div className="dp-groups">
              {p.groups.map((g) => {
                const Ico = iconFor(g.label);
                return (
                  <div className="dp-grp rv" key={g.label}>
                    <div className="dp-grp-h">
                      <span className="dp-ic">
                        <Ico className="ico" aria-hidden="true" />
                      </span>
                      <b>{g.label}</b>
                      <small>{g.items.length}</small>
                    </div>
                    <ul>
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
