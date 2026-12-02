import type { Metadata } from "next";
import Link from "next/link";
import { allPages } from "@/lib/content";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CtaBand } from "@/components/Callouts";
import { ServiceBadge } from "@/components/badges/ServiceBadge";
import { slugFor } from "@/lib/service-badges";
import { doctors } from "@/lib/doctors";
import { DoctorImg } from "@/components/DoctorImage";
import { SITE_ORIGIN } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Patient answers | Penguin Hospital, Chinchwad",
  description:
    "Straight answers to the questions women ask most about pregnancy, delivery, periods, PCOS, menopause and gynaecology surgery, reviewed by Dr. Lakshmi Kalbande.",
  alternates: { canonical: `${SITE_ORIGIN}/answers/` },
};

const CATS = [
  "All",
  "Pregnancy care",
  "Delivery and birth",
  "Period problems",
  "PCOS",
  "Fertility",
  "Menopause care",
  "Fibroids, cysts and laparoscopy",
];

function fmt(d?: string) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function question(body: string, title: string) {
  const m = body.match(/\*\*H1:\s*(.+?)\*\*/);
  return m ? m[1].trim() : title.split("|")[0].trim();
}

export default async function Answers({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const all = allPages()
    .filter((p) => p.url.startsWith("/answers/") && !p.hidden)
    .sort((a, b) => ((a.published ?? "") < (b.published ?? "") ? 1 : -1));
  const active = cat && CATS.includes(cat) ? cat : "All";
  const shown = active === "All" ? all : all.filter((p) => p.category === active);
  const [feat, ...rest] = shown;
  const d = doctors[0];

  return (
    <article>
      <section className="chero" style={{ paddingBottom: "clamp(28px,3vw,40px)" }}>
        <div className="wrap">
          <Breadcrumbs items={[{ label: "Answers", href: "/answers/" }]} />
          <span className="tag"><i></i>Patient answers</span>
          <div className="ahead">
            <h1>
              Your questions, <span className="soft">answered by your doctor.</span>
            </h1>
            <p className="intro">
              Clear answers from Dr. Lakshmi Kalbande to the questions women bring to her OPD most
              often, on pregnancy, delivery, periods, PCOS, fertility and menopause.
            </p>
          </div>
          <div className="filt">
            {CATS.map((c) => (
              <Link
                key={c}
                href={c === "All" ? "/answers/" : `/answers/?cat=${encodeURIComponent(c)}`}
                aria-pressed={active === c}
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: "clamp(28px,3vw,40px)" }}>
        <div className="wrap">
          {feat && (
            <Link className="feat" href={feat.url}>
              <div className="cover big c-womens">
                <ServiceBadge slug={slugFor(feat.badge ?? "") ?? "obg"} size="xl" />
              </div>
              <div className="tx">
                <span className="chip-c">{feat.category ?? "Answer"}</span>
                <h2>{question(feat.body, feat.title)}</h2>
                <p>{feat.description}</p>
                <span className="by">
                  <DoctorImg who={d.slug} kind="Headshot" />
                  {d.name} {d.nameSoft} · {fmt(feat.published)}
                </span>
              </div>
            </Link>
          )}
          <div className="posts">
            {rest.map((p) => (
              <Link className="post" href={p.url} key={p.url}>
                <div className="cover c-womens">
                  <ServiceBadge slug={slugFor(p.badge ?? "") ?? "obg"} size="md" />
                </div>
                <div className="tx">
                  <span className="chip-c">{p.category ?? "Answer"}</span>
                  <h3>{question(p.body, p.title)}</h3>
                  <p>{fmt(p.published)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title="Have a question for Dr. Lakshmi?" />
    </article>
  );
}
