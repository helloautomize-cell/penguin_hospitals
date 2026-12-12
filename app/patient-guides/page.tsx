import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CtaBand } from "@/components/Callouts";
import { GuideIcon } from "@/components/guides/GuideIcon";
import { DoctorImg } from "@/components/DoctorImage";
import { doctors } from "@/lib/doctors";
import { SITE_ORIGIN } from "@/lib/site-config";
import { GUIDE_GROUPS, allGuides, fmtDate, guideShortTitle } from "@/lib/guides";

export const metadata: Metadata = {
  title: { absolute: "Patient guides | Penguin Hospital, Chinchwad" },
  description:
    "In-depth pregnancy guides on diet, exercise, supplements, weight gain and common problems, reviewed by Dr. Lakshmi Kalbande at Penguin Hospital, Chinchwad.",
  alternates: { canonical: `${SITE_ORIGIN}/patient-guides/` },
};

export default async function PatientGuides({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const guides = allGuides();
  const active = GUIDE_GROUPS.find((g) => g.id === cat)?.id ?? "all";
  const groups = GUIDE_GROUPS.filter((g) => active === "all" || g.id === active);
  const d = doctors[0];

  return (
    <article>
      <section className="chero" style={{ paddingBottom: "clamp(28px,3vw,40px)" }}>
        <div className="wrap">
          <Breadcrumbs items={[{ label: "Patient guides", href: "/patient-guides/" }]} />
          <span className="tag"><i></i>Patient guides</span>
          <div className="ahead">
            <h1>
              Pregnancy guides, <span className="soft">written by your doctor.</span>
            </h1>
            <p className="intro">
              Detailed, easy-to-follow guides from Dr. Lakshmi Kalbande on eating well, staying active
              and handling the everyday problems of pregnancy.
            </p>
          </div>
          <div className="filt">
            <Link href="/patient-guides/" aria-pressed={active === "all"}>All</Link>
            {GUIDE_GROUPS.map((g) => (
              <Link
                key={g.id}
                href={`/patient-guides/?cat=${g.id}`}
                aria-pressed={active === g.id}
              >
                {g.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      {groups.map((grp) => {
        const items = guides.filter((g) => g.group === grp.id);
        const pillar = items.find((g) => g.role === "pillar");
        const rest = items.filter((g) => g !== pillar);
        return (
          <section className="sec" key={grp.id} style={{ paddingTop: "clamp(28px,3vw,40px)" }}>
            <div className="wrap">
              <div className="shead">
                <div className="l">
                  <h2 className="h2">{grp.label}</h2>
                  <p>{grp.blurb}</p>
                </div>
              </div>
              {pillar && (
                <Link className="feat" href={pillar.url}>
                  <div className="cover big c-womens">
                    <GuideIcon name={pillar.icon} size="xl" />
                  </div>
                  <div className="tx">
                    <span className="chip-c">Complete guide</span>
                    <h2>{guideShortTitle(pillar)}</h2>
                    <p>{pillar.excerpt}</p>
                    <span className="by">
                      <DoctorImg who={d.slug} kind="Headshot" />
                      {d.name} {d.nameSoft} · {fmtDate(pillar.published)} · {pillar.readingTime} read
                    </span>
                  </div>
                </Link>
              )}
              <div className="posts">
                {rest.map((g) => (
                  <Link className="post" href={g.url} key={g.url}>
                    <div className="cover c-womens">
                      <GuideIcon name={g.icon} size="md" />
                    </div>
                    <div className="tx">
                      <span className="chip-c">{g.category}</span>
                      <h3>{guideShortTitle(g)}</h3>
                      <p>{fmtDate(g.published)} · {g.readingTime} read</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      <CtaBand title="Have a question about your pregnancy?" />
    </article>
  );
}
