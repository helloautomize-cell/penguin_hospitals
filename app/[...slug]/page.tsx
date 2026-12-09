import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allPages, getPage, templateFor } from "@/lib/content";
import { allPageSlugs } from "@/lib/nav";
import {
  PageTemplate,
  HubTemplate,
  DoctorsHubTemplate,
  DoctorTemplate,
  FormTemplate,
  EmergencyTemplate,
  ThankYouTemplate,
  FaqsTemplate,
  InfoTemplate,
  LegalTemplate,
} from "@/components/templates/PageTemplate";
import { doctors } from "@/lib/doctors";
import { pageGraph } from "@/lib/schema";
import { SITE_ORIGIN } from "@/lib/site-config";
import { DoctorsPage } from "@/components/pages/DoctorsPage";
import { AboutPage } from "@/components/pages/AboutPage";
import { VisitPage } from "@/components/pages/VisitPage";

const PROD = process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";

export function generateStaticParams() {
  const answers = allPages().filter((p) => p.url.startsWith("/answers/") && p.url !== "/answers/").map((p) => p.url);
  return [...allPageSlugs.filter((p) => !["/", "/health-library/", "/pregnancy-week-by-week/", "/hospital-bag-checklist/"].includes(p)), ...answers].map((p) => ({ slug: p.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const url = "/" + (slug ?? []).join("/") + "/";
  const doc = getPage(url);
  if (!doc) return {};
  // Content titles already end with "| Penguin Hospital"; strip so the
  // root template does not append the brand a second time.
  const title = doc.title.replace(/\s*\|\s*Penguin Hospital\s*$/, "");
  return {
    title,
    description: doc.description,
    robots: doc.url === "/thank-you/" ? { index: false } : undefined,
    alternates: { canonical: `${SITE_ORIGIN}${doc.url}` },
    openGraph: {
      title,
      description: doc.description,
      url: `${SITE_ORIGIN}${doc.url}`,
      locale: "en_IN",
      images: [{ url: `/og${doc.url === "/" ? "/" : doc.url}`, width: 1200, height: 630 }],
    },
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string[] }>; searchParams: Promise<Record<string,string>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const url = "/" + (slug ?? []).join("/") + "/";
  if (!allPageSlugs.includes(url) && !getPage(url)) notFound();
  const doc = getPage(url);
  if (!doc) notFound();
  if (doc.hidden && PROD) notFound();

  const docSlug = url.includes("dr-lakshmi") ? doctors[0] : url.includes("dr-ashish") ? doctors[1] : undefined;
  const isMedical = !["legal", "thankyou", "form"].includes(templateFor(url));
  const jsonLd = pageGraph(doc, { physician: docSlug });

  const tpl = templateFor(url);
  let el: React.ReactNode;
  switch (tpl) {
    case "hub": el = <HubTemplate doc={doc} />; break;
    case "doctors-v2": el = <DoctorsPage />; break;
    case "about-v2": el = <AboutPage />; break;
    case "visit-v2": el = <VisitPage />; break;
    case "doctors-hub": el = <DoctorsHubTemplate doc={doc} />; break;
    case "doctor": el = <DoctorTemplate doc={doc} />; break;
    case "form": el = <FormTemplate doc={doc} doctor={sp.doctor} reason={sp.reason} />; break;
    case "emergency": el = <EmergencyTemplate doc={doc} />; break;
    case "thankyou": el = <ThankYouTemplate doc={doc} type={sp.type} />; break;
    case "faqs": el = <FaqsTemplate doc={doc} />; break;
    case "legal": el = <LegalTemplate doc={doc} />; break;
    case "info": el = <InfoTemplate doc={doc} />; break;
    default: el = <PageTemplate doc={doc} />;
  }
  return (
    <>
      {el}
      {isMedical ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}
    </>
  );
}
