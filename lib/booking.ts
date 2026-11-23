/*
  Shared form validation. All form requests submit to WhatsApp (wa.me),
  not email: the browser and the no-JS Server Action fallback both call
  these functions so rules and messages stay identical.
*/

import { z } from "zod";

const baseFields = {
  name: z.string().trim().min(2, "Please enter the patient's name.").max(80),
  mobile: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile starting 6 to 9.")),
  city: z.string().max(60).optional(),
  consent: z.literal("on", { error: "Please tick the consent box." }),
  company: z.string().max(0).optional(), // honeypot
  form_t: z.string().optional(), // render timestamp
  source: z.string().max(200).optional(),
};

export const appointmentSchema = z.object({
  form_type: z.literal("appointment"),
  ...baseFields,
  age: z.string().trim().optional(),
  age_unit: z.enum(["years", "months"]).default("years"),
  doctor: z.string().max(80).optional(),
  reason: z.string().max(80).optional(),
  date: z.string().optional(),
  time_of_day: z.string().max(40).optional(),
  under18: z.string().optional(),
  guardian_name: z.string().trim().max(80).optional(),
});

export const contactSchema = z.object({
  form_type: z.literal("contact"),
  ...baseFields,
  message: z.string().trim().min(5, "Please write a short message.").max(1000),
});

export type BookingValues = z.infer<typeof appointmentSchema>;
export type ContactValues = z.infer<typeof contactSchema>;

export type FormCheck<T> =
  | { ok: true; data: T }
  | { ok: false; errors?: Record<string, string[]>; spam?: boolean };

function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const i of error.issues)
    errors[String(i.path[0])] = [...(errors[String(i.path[0])] ?? []), i.message];
  return errors;
}

export function validateBooking(raw: Record<string, string>): FormCheck<BookingValues> {
  if (raw.company) return { ok: false, spam: true }; // honeypot: ignore silently
  const parsed = appointmentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const d = parsed.data;

  // under-18 guardian block
  const ageN = parseInt(d.age ?? "", 10);
  const underAge = !isNaN(ageN) && (d.age_unit === "months" ? ageN < 216 : ageN < 18);
  if (underAge && d.under18 !== "on")
    return { ok: false, errors: { under18: ["For patients under 18, please tick the guardian consent box."] } };
  if (d.under18 === "on" && underAge && !d.guardian_name?.trim())
    return { ok: false, errors: { guardian_name: ["Guardian name is required for patients under 18."] } };

  return { ok: true, data: d };
}

export function validateContact(raw: Record<string, string>): FormCheck<ContactValues> {
  if (raw.company) return { ok: false, spam: true }; // honeypot: ignore silently
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  return { ok: true, data: parsed.data };
}
