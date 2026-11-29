// Reviews and videos (/reviews/). Data comes from lib/reviews/data.json,
// built by scripts/build-reviews.mjs from the cleaned, redacted source in
// resources/data/. Every redaction is listed in
// resources/data/REVIEWS-CHANGES-AND-SIGNOFF.md.

import raw from "./data.json";
import { SIGNOFF } from "./signoff";
import type { Review, Video, Profile, ChorusBar, SignoffKey, Flags } from "./shared";
export * from "./shared";

type Data = {
  checked: string;
  reviews: Review[];
  chorus: ChorusBar[];
  videos: Video[];
  profiles: Record<"lakshmi" | "ashish" | "hospital", Profile>;
  tags: Record<"lakshmi" | "ashish" | "hospital", Record<string, string>>;
  channel: string;
  counts: Record<"lakshmi" | "ashish" | "hospital", { all: number; starsOnly: number; videos: number }>;
};

export const data = raw as unknown as Data;

/** Sign-off gates live in ./signoff (the nav reads them without this data). */
export { SIGNOFF };

export const IS_PREVIEW = process.env.VERCEL_ENV !== "production";
/** True when the item may render: confirmed, or a preview build. */
export const allowed = (k: SignoffKey) => SIGNOFF[k] || IS_PREVIEW;
/** True when a preview should show a "Confirm" note for this item. */
export const needsConfirm = (k: SignoffKey) => !SIGNOFF[k] && IS_PREVIEW;

const STAFF_NAMED = new Set(["A21", "A77", "A88"]);

/** Reviews that may render in this build. */
export function visibleReviews(): Review[] {
  return data.reviews.filter(
    (r) =>
      (allowed("otherHospitalReviews") || !r.oh) && (allowed("namedStaff") || !STAFF_NAMED.has(r.id)),
  );
}

export function flags(): Flags {
  return {
    confirm: Object.fromEntries(
      (Object.keys(SIGNOFF) as SignoffKey[]).map((k) => [k, needsConfirm(k)]),
    ),
    videoSpeaker: allowed("videoSpeaker"),
  };
}

