"use server";

import { redirect } from "next/navigation";
import { validateBooking, validateContact } from "@/lib/booking";
import { bookingWhatsappUrl, contactWhatsappUrl } from "@/lib/whatsapp";

export type FormState = {
  errors?: Record<string, string[]>;
};

// minimum fill time guard, seconds since the form was rendered
function tooFast(form_t?: string) {
  const t = parseInt(form_t ?? "0", 10);
  return !!t && Date.now() - t < 3000;
}

/* Appointment and contact requests go to WhatsApp, never email or storage.
   With JavaScript the form opens wa.me itself; this action is the no-JS
   fallback and lands on the same prefilled link. */
export async function submitForm(_prev: FormState, fd: FormData): Promise<FormState> {
  const raw = Object.fromEntries(fd.entries()) as Record<string, string>;

  if (raw.form_type === "contact") {
    const r = validateContact(raw);
    if (!r.ok) {
      if (r.spam) return {}; // honeypot filled: ignore silently
      return { errors: r.errors ?? {} };
    }
    if (tooFast(r.data.form_t)) return { errors: { form: ["Something went wrong. Please try again."] } };
    redirect(contactWhatsappUrl(r.data));
  }

  const r = validateBooking(raw);
  if (!r.ok) {
    if (r.spam) return {}; // honeypot filled: ignore silently
    return { errors: r.errors ?? {} };
  }
  if (tooFast(r.data.form_t)) return { errors: { form: ["Something went wrong. Please try again."] } };
  redirect(bookingWhatsappUrl(r.data));
}

export type LmpState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "ok"; week: number; days: number; due: string };

// "For mothers-to-be" last-period calculator. Works without JS (plain form
// POST to this action); the client also moves the dial to the result.
export async function lmpCalc(_prev: LmpState, fd: FormData): Promise<LmpState> {
  const v = String(fd.get("lmp") || "");
  if (!v) return { status: "error", message: "Choose a date first." };
  const d = new Date(v + "T00:00:00");
  if (Number.isNaN(d.getTime()))
    return { status: "error", message: "That date looks outside a pregnancy. Please check it." };
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const days = Math.floor((t.getTime() - d.getTime()) / 864e5);
  if (days < 0 || days > 300)
    return { status: "error", message: "That date looks outside a pregnancy. Please check it." };
  const due = new Date(d.getTime() + 280 * 864e5);
  return {
    status: "ok",
    week: Math.floor(days / 7),
    days: days % 7,
    due: due.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
  };
}
