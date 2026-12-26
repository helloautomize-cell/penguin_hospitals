import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Tag } from "@/components/Tag";
import { Accordion } from "@/components/Accordion";
import { Button } from "@/components/Button";
import { CtaBand, EmergencyCallout, ReviewerBox } from "@/components/Callouts";
import { GuideIcon } from "@/components/guides/GuideIcon";
import { DoctorImg } from "@/components/DoctorImage";
import { WhatsAppIcon } from "@/components/icons";
import { inline, renderMarkdown } from "@/lib/markdown";
import { site, SITE_ORIGIN } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";
import { allGuides, fmtDate, getGuide, guideDoctor, guideGraph, guideShortTitle, splitGuide } from "@/lib/guides";

export function generateStaticParams() {
  return allGuides().map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ guide: string }> }): Promise<Metadata> {
  const { guide } = await params;
  const g = getGuide(guide);
  if (!g) return {};
  return {
    title: { absolute: g.title },
    description: g.description,
    alternates: { canonical: `${SITE_ORIGIN}${g.url}` },
    openGraph: { images: [{ url: `/og${g.url}`, width: 1200, height: 630 }] },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ guide: string }> }) {
  const { guide } = await params;
  const g = getGuide(guide);
  if (!g) notFound();
  const d = guideDoctor(g);
  const parsed = splitGuide(g);
  const topic =
    g.group === "newborn-postnatal"
      ? "newborn care"
      : g.group === "birth-preparation"
        ? "delivery preparation"
        : g.group === "early-pregnancy-loss"
          ? "early pregnancy care"
          : g.group === "womens-health"
            ? "women's health"
            : g.group === "heart-health"
              ? "chest pain or heart health"
              : g.group === "coronary-heart-care"
                ? "heart disease"
                : g.group === "womens-heart-health"
                  ? "women's heart health"
                  : g.group === "hysterectomy-care"
                    ? "hysterectomy"
                    : g.group === "leg-circulation"
                      ? "leg circulation"
                      : "your pregnancy";
  const lead = renderMarkdown(parsed.intro).nodes;
  const { nodes, sections } = renderMarkdown(parsed.body);
  const toc = sections.filter((s) => s.level === 2);

  const all = allGuides();
  const pillarGuide = g.role === "pillar" ? undefined : all.find((x) => x.slug === g.pillar);
  const related =
    g.role === "pillar"
      ? all.filter((x) => x.group === g.group && x.slug !== g.slug)
      : [pillarGuide, ...all.filter((x) => x.group === g.group && x.slug !== g.slug && x !== pillarGuide)].filter(
          (x): x is NonNullable<typeof x> => Boolean(x),
        );

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideGraph(g, parsed)) }}
      />
      <section className="thero">
        <div className="wrap">
          <div className="thero-panel on-dark">
            <div className="thero-copy">
              <Breadcrumbs
                items={[
                  { label: "Patient guides", href: "/patient-guides/" },
                  { label: guideShortTitle(g), href: g.url },
                ]}
                dark
              />
              <span className="tag dk thero-pill"><i aria-hidden="true" />{g.category}</span>
              <h1>{parsed.h1}</h1>
              <p className="intro">{g.excerpt}</p>
              <div className="ctas">
                <Button variant="primary" href={`/book/?doctor=${d.slug}`}>
                  <CalendarDays className="ico" aria-hidden="true" />
                  {d.bookingLabel}
                </Button>
                <Button variant="glass" href={whatsappLink(`a question about ${topic}`)}>
                  <WhatsAppIcon className="ico" />
                  WhatsApp
                </Button>
              </div>
              <div className="meta">
                <span>
                  <DoctorImg who={d.slug} kind="Headshot" />
                  Reviewed by {d.name} {d.nameSoft} · {fmtDate(g.published)} · {g.readingTime} read
                </span>
              </div>
            </div>
            <div className="thero-media">
              <div className="thero-tile">
                <GuideIcon name={g.icon} size="xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec white" style={{ paddingTop: "clamp(40px,5vw,64px)" }}>
        <div className="wrap">
          <div className="art">
            <aside className="toc">
              <nav aria-label="In this guide">
                {toc.map((s) => (
                  <a key={s.id} href={`#${s.id}`}>{s.title}</a>
                ))}
              </nav>
              <div className="bk">
                <b>Have a question about {topic}?</b>
                <small>Call us on {site.phone.display} or book a visit with {d.name}.</small>
                <a className="btn btn-coral" href={`tel:${site.phone.tel}`}>
                  <Phone className="ico" aria-hidden="true" />
                  Call us
                </a>
              </div>
            </aside>
            <div className="prose post-body">
              {lead}
              {parsed.quick && (
                <div className="brief">
                  <b>Quick answer</b>
                  <p>{inline(parsed.quick)}</p>
                </div>
              )}
              {nodes}
              <EmergencyCallout />
              <ReviewerBox
                name={`${d.name} ${d.nameSoft}`}
                qualifications={d.role}
                lastReviewed={fmtDate(g.lastReviewed)}
                doctor={d.slug}
              />
            </div>
          </div>
        </div>
      </section>

      {parsed.faqs.length > 0 && (
        <section className="sec white" aria-labelledby="faq-h">
          <div className="wrap">
            <div className="faqg">
              <div className="l">
                <Tag>Quick answers</Tag>
                <h2 className="h2" id="faq-h">Frequently asked questions</h2>
                <div className="askcard">
                  <p>Did not find your question? Ask us on WhatsApp. Please do not send detailed medical information in a message.</p>
                  <a className="btn btn-wa" href={whatsappLink("a question")}>
                    <WhatsAppIcon className="ico" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
              <Accordion items={parsed.faqs.map((f) => ({ ...f, a: inline(f.a) }))} />
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <div className="shead">
              <div className="l">
                <Tag>Keep reading</Tag>
                <h2 className="h2">More patient guides</h2>
              </div>
            </div>
            <div className="cards">
              {related.slice(0, 3).map((r) => (
                <article className="card rv" key={r.slug}>
                  <GuideIcon name={r.icon} size="md" />
                  <h3>
                    <Link className="stretch" href={r.url}>{guideShortTitle(r)}</Link>
                  </h3>
                  <p>{r.excerpt}</p>
                  <span className="go" aria-hidden="true">
                    <ArrowRight className="ico" />
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </article>
  );
}
