import { site } from "./site-config";
import type { BookingValues, ContactValues } from "./booking";

/**
 * WhatsApp deep link with a per-page prefill.
 * Format from content 00-plan.md 0.5:
 * "Hello Penguin Hospital, I would like to ask about [page topic]."
 */
export function whatsappLink(topic: string): string {
  const text = `Hello ${site.shortName}, I would like to ask about ${topic}.`;
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/*
  Appointment request message. One line per form field, in form order,
  using the field's visible label; option values map to the option text
  shown in the form. wa.me carries the whole request, no email, no store.
*/

const DOCTOR_OPTIONS: Record<string, string> = {
  "dr-lakshmi-vijay-kalbande": "Dr. Lakshmi Kalbande",
  "dr-ashish-baviskar": "Dr. Ashish Baviskar",
  any: "Either doctor",
};

const REASON_OPTIONS: Record<string, string> = {
  "pregnancy-care": "Pregnancy care",
  "womens-health": "Women's health",
  "heart-and-vessels": "Heart and vessels",
  other: "Other",
};

const TIME_OPTIONS: Record<string, string> = {
  "": "Any time",
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening, Sunday 4 pm to 6 pm",
};

/** Free-text safety: collapse whitespace and strip WhatsApp formatting marks. */
function clean(v: string, max = 200): string {
  return v
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function formatDate(iso: string): string {
  const t = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(t.getTime())) return "Flexible";
  return t.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function bookingMessage(d: BookingValues): string {
  const rows: [string, string][] = [
    ["Patient name", clean(d.name)],
    ["Mobile", clean(d.mobile, 40)],
  ];
  if (d.age) rows.push(["Age", `${clean(d.age, 10)} ${d.age_unit === "months" ? "months" : "years"}`]);
  const doctor = DOCTOR_OPTIONS[d.doctor ?? ""];
  if (doctor) rows.push(["Doctor", doctor]);
  const reason = REASON_OPTIONS[d.reason ?? ""];
  if (reason) rows.push(["Reason", reason]);
  rows.push(["Preferred date", d.date ? formatDate(d.date) : "Flexible"]);
  rows.push(["Time of day", TIME_OPTIONS[d.time_of_day ?? ""] ?? "Any time"]);
  if (d.city?.trim()) rows.push(["City or area", clean(d.city)]);
  if (d.under18 === "on") {
    rows.push(["Under-18 guardian consent", "Yes"]);
    if (d.guardian_name?.trim()) rows.push(["Guardian name", clean(d.guardian_name)]);
  }

  const message = [
    `Hello ${site.shortName}, I would like to request an appointment.`,
    "",
    ...rows.map(([k, v]) => `*${k}:* ${v}`),
    "",
    "I agree to be contacted about this appointment.",
    `Sent from ${site.domain}`,
  ].join("\n");

  return message.slice(0, 1500);
}

export function bookingWhatsappUrl(d: BookingValues): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(bookingMessage(d))}`;
}

export function contactMessage(d: ContactValues): string {
  const rows: [string, string][] = [
    ["Patient name", clean(d.name)],
    ["Mobile", clean(d.mobile, 40)],
  ];
  if (d.city?.trim()) rows.push(["City or area", clean(d.city)]);
  rows.push(["Message", clean(d.message)]);

  const message = [
    `Hello ${site.shortName}, I would like to send a message.`,
    "",
    ...rows.map(([k, v]) => `*${k}:* ${v}`),
    "",
    "I agree to be contacted.",
    `Sent from ${site.domain}`,
  ].join("\n");

  return message.slice(0, 1500);
}

export function contactWhatsappUrl(d: ContactValues): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(contactMessage(d))}`;
}
