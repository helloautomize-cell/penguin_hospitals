import { allPages } from "@/lib/content";
import { allGuides, guideShortTitle } from "@/lib/guides";
import { site, SITE_ORIGIN } from "@/lib/site-config";
import { doctors } from "@/lib/doctors";

export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.name} (${site.shortName}) in ${site.address.locality}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}. Two chapters under one roof: pregnancy and women's health with ${doctors[0].name} ${doctors[0].nameSoft} (MBBS, DGO, DNB Obstetrics and Gynaecology, MRCOG, ultrasound fellowship) and heart and vascular surgery with ${doctors[1].name} ${doctors[1].nameSoft} (MBBS, MS, MCh CTVS, DNB CTh, MNAMS CTh). Emergency and OPD are open 24 hours every day. Phone ${site.phone.display}, landline ${site.landline.display}.`,
    "",
    "## Key facts",
    "",
    `- Hospital: ${site.name}, ${site.address.locality}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`,
    "- Established: 2024",
    `- Pregnancy and women's health: ${doctors[0].name} ${doctors[0].nameSoft}, obstetrician and gynaecologist, laparoscopic surgeon and founder; practising since 2015; Maharashtra Medical Council registration MMC-2013/04/1086, registered 2013; languages English, Hindi, Telugu and Marathi`,
    `- Heart and vascular surgery: ${doctors[1].name} ${doctors[1].nameSoft}, cardiothoracic and vascular surgeon; 18 years of practice; Maharashtra Medical Council registration 2007/05/1665, registered 2007; languages English, Hindi and Marathi`,
    "- Emergency and OPD: open 24 hours, every day",
    `- Phone: ${site.phone.display}; landline ${site.landline.display}`,
    `- Google Business Profile: ${site.googleMapsUrl}`,
    "- Patients come from: Chinchwad, Pimpri, Akurdi, Nigdi, Pradhikaran, Ravet, Wakad, Thergaon, Chikhli and the rest of Pimpri-Chinchwad and Pune",
    "- In line with the PCPNDT Act, the sex of the baby is not determined or disclosed",
    "",
    "## Which doctor for which problem",
    "",
    `- Pregnancy, normal delivery and caesarean section, high-risk pregnancy, infertility, PCOS, fibroids, ovarian cysts, heavy or irregular periods, menopause, and keyhole gynaecology surgery: ${doctors[0].name} ${doctors[0].nameSoft}`,
    `- Blocked heart arteries needing bypass (CABG), heart valve repair or replacement, aortic disease, varicose veins and other blood vessel surgery: ${doctors[1].name} ${doctors[1].nameSoft}`,
    "",
    "## Words patients use (English, Marathi, Hindi)",
    "",
    "- Pregnancy: garbhavastha (Marathi and Hindi)",
    "- Delivery: prasuti (Marathi), delivery",
    "- Caesarean: cesarean, operation ne delivery",
    "- Periods: mahina, pali (Marathi)",
    "- Heart bypass: bypass operation, hrudayachi shastrakriya (Marathi)",
    "- Varicose veins: phuglelya shira (Marathi), nason ka phoolna (Hindi)",
    "",
    "## Pages",
    "",
  ];
  for (const p of allPages()) {
    if (p.hidden || p.url === "/thank-you/") continue;
    const title = p.title.replace(/\s*\|\s*Penguin Hospital\s*$/, "");
    const desc = p.description ? `: ${p.description}` : "";
    lines.push(`- [${title}](${SITE_ORIGIN}${p.url})${desc}`);
  }
  lines.push("", "## Patient guides", "");
  for (const g of allGuides()) {
    lines.push(`- [${guideShortTitle(g)}](${SITE_ORIGIN}${g.url}): ${g.description}`);
  }
  lines.push("", "Website powered by Automize Media Labs (https://www.automizemedialabs.com/)");
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
