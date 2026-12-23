/*
  Single source of truth for NAP, phones, hours and trust facts.
*/

export type DayHours = {
  /** 0 = Sunday ... 6 = Saturday */
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Decimal hours, e.g. 16 = 4 pm. null pair means closed. */
  opens: number;
  closes: number;
  /** true when the range covers the full 24 hours */
  allDay?: boolean;
  /** Display label, uses "to" for ranges, never a dash */
  label: string;
};

export const SITE_ORIGIN = "https://www.penguinhospital.in";

export const site = {
  name: "Dr. Lakshmi's Penguin Hospital",
  shortName: "Penguin Hospital",
  tagline: "Together through life.",
  domain: "www.penguinhospital.in",
  area: "Chinchwad Gaon",
  city: "Pimpri-Chinchwad",
  state: "Maharashtra",
  country: "India",

  /** full street address */
  address: {
    line1: "Plot No. 59, New Pawana Nagar Society",
    line2: "Bijli Nagar Road, opposite Laxmi Medico and Mart",
    locality: "Chinchwad Gaon",
    city: "Pimpri-Chinchwad",
    region: "Maharashtra",
    postalCode: "411033",
    confirm: true,
  },

  phone: {
    display: "+91 95189 04156",
    nationalDisplay: "95189 04156",
    tel: "+919518904156",
  },
  landline: {
    display: "020 2735 1100",
    tel: "+912027351100",
  },
  whatsapp: {
    number: "919518904156",
    display: "+91 95189 04156",
  },
  /** */
  email: {
    address: "penguinhospitals@gmail.com",
    confirm: "domain email preferred",
  },

  emergencyLine: "Medical emergency? Call 108 or 112",
  emergencyOpen: "Emergency open day and night",
  ambulance: {
    display: "108",
    tel: "108",
  },

  /** OPD hours per weekday: open 24 hours every day. */
  opd: {
    days: [
      { day: 0, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 1, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 2, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 3, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 4, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 5, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
      { day: 6, opens: 0, closes: 24, allDay: true, label: "Open 24 hours" },
    ] as DayHours[],
  },
  hoursText: "Emergency and OPD: open 24 hours, every day.",

  areasServed: [
    "Pimpri",
    "Nigdi",
    "Akurdi",
    "Ravet",
    "Moshi",
    "Wakad",
    "Hinjawadi",
    "Punawale",
    "Tathawade",
  ],

  googleMapsUrl: "https://maps.app.goo.gl/StwJKYnv9kRLnd1k7",
  /**
   * Google Maps embed src for the Plan your visit map.
   * Fallback query URL until the business-listing embed code is supplied
   * (Share > Embed a map on the Google Maps listing pins the exact place).
   */
  mapEmbedSrc:
    "https://www.google.com/maps?q=Penguin+Hospital,+Bijli+Nagar+Road,+Chinchwad+Gaon,+Pimpri-Chinchwad,+Maharashtra+411033&z=16&output=embed",

  /** Year shown in the footer legal line. */
  copyright: {
    year: 2026,
    entity: "Penguin Hospitals",
  },

  /** ISO date used by the 7 legal pages' "Last updated" line */
  legalLastUpdated: "2026-11-01",

  pcpndtLine:
    "Sex determination of the foetus is a crime under the PCPNDT Act. We do not disclose the sex of the baby.",

  formConsentLine:
    "I agree that Penguin Hospital may contact me about this request. Please do not include detailed medical information in this form.",

  educationDisclaimer:
    "Information on this site is for education. It does not replace a visit to a doctor.",
} as const;

/** OPD hours in words, built from site.opd so every page says the same thing.
 *  "Open 24 hours, every day" when all seven days are allDay; otherwise the
 *  label shared by every day, or "See OPD hours" if the days differ. */
export function opdHoursLabel(): string {
  const days = site.opd.days;
  if (days.length === 7 && days.every((d) => d.allDay)) return "Open 24 hours, every day";
  const labels = new Set(days.map((d) => d.label));
  return labels.size === 1 ? `${days[0].label}, every day` : "See OPD hours";
}


export type Site = typeof site;
