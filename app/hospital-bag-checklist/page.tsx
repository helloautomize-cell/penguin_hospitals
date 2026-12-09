import type { Metadata } from "next";
import { HospitalBag } from "@/components/pages/HospitalBag";
import { doctorImageSrcFor } from "@/lib/doctor-images.server";
import { doctors } from "@/lib/doctors";
import { needsConfirm } from "@/lib/reviews";
import { breadcrumbNode, clinicNode, IDS, ORIGIN, physicianNode, websiteNode } from "@/lib/schema";
import { SITE_ORIGIN } from "@/lib/site-config";

const URL = "/hospital-bag-checklist/";
const TITLE = "Hospital bag checklist for delivery | Dr. Lakshmi's Penguin Hospital";
const DESC =
  "Dr Lakshmi Kalbande's hospital bag checklist for mothers-to-be: documents, labour, after delivery, baby and attendant. Tick as you pack, share on WhatsApp or print.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: `${SITE_ORIGIN}${URL}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE_ORIGIN}${URL}`, locale: "en_IN" },
};

export default function HospitalBagChecklistPage() {
  const lakshmi = doctors[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      clinicNode(),
      physicianNode(lakshmi),
      breadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Plan your visit", url: "/plan-your-visit/" },
        { name: "Hospital bag checklist", url: URL },
      ]),
      {
        "@type": "MedicalWebPage",
        "@id": `${ORIGIN}${URL}#webpage`,
        url: `${ORIGIN}${URL}`,
        name: TITLE,
        description: DESC,
        reviewedBy: { "@id": IDS.lakshmi },
        isPartOf: { "@id": IDS.website },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <>
      <HospitalBag
        doctorImage={doctorImageSrcFor("lakshmi", "Headshot")}
        showDraft={needsConfirm("hospitalBagWording")}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
