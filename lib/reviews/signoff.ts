import type { SignoffKey } from "./shared";

/* ------------------------------------------------------------------------
 * DOCTOR SIGN-OFF GATES (see resources/data/REVIEWS-CHANGES-AND-SIGNOFF.md)
 * Review items were confirmed by the doctors on 29 Nov 2026; newer content
 * gates stay false until the relevant doctor approves that wording.
 * Preview and local builds (VERCEL_ENV !== "production") show everything,
 * with a yellow "Confirm" note beside each item. Production hides each
 * item until its flag is set to true here.
 * Kept apart from ./index so the nav can read it without the review data.
 * ---------------------------------------------------------------------- */
export const SIGNOFF = {
  /** The whole page. NMC guidance discourages doctors from publishing patient
   *  testimonials; the doctors decide whether Google reviews go on the site.
   *  While false, /reviews/ 404s in production and is left out of nav and sitemap. */
  publishReviews: true,
  /** Dr Lakshmi's 4.9 comes from a Google listing titled "Cloudnine Hospitals". */
  lakshmiProfileRating: true,
  /** 24 shown reviews named another hospital (Cloudnine, Synergy, Medicover,
   *  Unicare, DY Patil); the name now reads [hospital]. */
  otherHospitalReviews: true,
  /** A21, A77, A88 name OT team doctors (Dr Bharati Zade, Dr Gowhar Khan). */
  namedStaff: true,
  /** Paired videos say "Dr Lakshmi explains"; the speaker was inferred from the topic. */
  videoSpeaker: true,
  /** Dr Lakshmi has approved the note and tips written for the hospital-bag checklist. */
  hospitalBagWording: true,
} satisfies Record<SignoffKey, boolean>;
