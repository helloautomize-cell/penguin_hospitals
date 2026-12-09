// Shared types and pure helpers for /reviews/. No data import here, so client
// components can use this without bundling reviews that a build hides.

export type DocKey = "l" | "a" | "h";

export type Review = {
  id: string;
  d: DocKey;
  src: "own" | "gmb";
  n: string;
  s: number;
  dt: string;
  t: string;
  tags: string[];
  en?: string;
  lang?: string;
  rep?: string;
  f?: { pull: string; pull_en: string | null; video: string | null };
  oh?: boolean; // named another hospital (now "[hospital]")
};

export type Video = {
  id: string;
  d: "l" | "a";
  y: string;
  t: string;
  ts: string;
  dur: string;
  sec: number;
  lang: string;
  topic: string;
  tl: string;
  dt: string;
  fr: number | null;
  fmt: string;
};

export type Profile = {
  label: string;
  rating: number;
  count: number;
  url: string;
  stars: Record<"1" | "2" | "3" | "4" | "5", number>;
};

/** [date, doctor, text length, stars only, shown id, stars, named another hospital] */
export type ChorusBar = [string, DocKey, number, 0 | 1, string, number, 0 | 1];

export type SignoffKey =
  | "publishReviews"
  | "lakshmiProfileRating"
  | "otherHospitalReviews"
  | "namedStaff"
  | "videoSpeaker"
  | "hospitalBagWording";

/** Serializable flags passed to client components. */
export type Flags = {
  confirm: Partial<Record<SignoffKey, boolean>>;
  videoSpeaker: boolean;
};

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDate = (s: string) => {
  const [y, m] = s.split("-");
  return `${MONTHS[+m - 1]} ${y}`;
};

export const DOC_META = {
  l: { key: "lakshmi", name: "Dr Lakshmi", full: "Dr Lakshmi Kalbande", pron: "her", color: "#F4978E" },
  a: { key: "ashish", name: "Dr Ashish", full: "Dr Ashish Baviskar", pron: "his", color: "#8FB8EA" },
  h: { key: "hospital", name: "Penguin Hospital", full: "Penguin Hospital", pron: "its", color: "#FFFFFF" },
} as const;

export const srcLabel = (r: Review) =>
  r.src === "gmb"
    ? "Google · Penguin Hospital listing"
    : r.d === "l"
      ? "Google · Dr Lakshmi's own profile"
      : "Google · Dr Ashish's own profile";

/** "What people noticed": counted live from the reviewers' own words. */
export type Theme = { k: string; h: string; re: RegExp; big?: boolean; wide?: boolean };
export const THEMES: Record<"l" | "a", Theme[]> = {
  l: [
    { k: "patient", h: "Patient with every question", big: true,
      re: /\bpatien(?:ce|tly)\b|\b(?:very|so|extremely|incredibly|is|was|been|kind|caring|supportive),? patient\b/i },
    { k: "explain", h: "Explains every scan and test", re: /explain\w*/i },
    { k: "calm", h: "Calm when it mattered", re: /\bcalm\w*/i },
    { k: "reach", h: "A message away", wide: true,
      re: /whatsapp|phone call|call away|message away|just a call|over phone|over message|always available|available whenever|late-night|outside working hours|prompt(?:ly)? to reply|responds? to messages|reachable|available over/i },
    { k: "normal", h: "Believed in a normal delivery",
      re: /deliver(?:ed)? (?:the baby |my baby )?normally|normal delivery|naturally delivered/i },
    { k: "noextra", h: "No unnecessary tests", re: /unnecessary|minimal medication/i },
  ],
  a: [
    { k: "explain", h: "Explains it in plain words", big: true, re: /explain\w*|diagrams|simple language/i },
    { k: "mics", h: "Chose keyhole surgery (MICS)", re: /\bmics\b|minimal(?:ly)? invasive|small incision|दुर्बिण/i },
    { k: "calm", h: "Calm and humble", re: /\bcalm\w*|humble|down to earth/i },
    { k: "recover", h: "Up and about quickly", wide: true,
      re: /discharged|recover\w*|\bwalk(?:ing)?\b|back to (?:my |his |her )?routine|rejoined office/i },
    { k: "follow", h: "Stayed in touch after", re: /follow[- ]?ups?|constant touch|checked in/i },
    { k: "life", h: "“A new life”",
      re: /new (?:lease|life)|second chance|saved his life|life-saving|lifesaver|back to life|gift of life/i },
  ],
};

/** Photo tile closing the "noticed" bento: an illustrative photo + one pull quote. */
export const NOTICE_PHOTO = {
  l: { src: "/images/doctors/dr-lakshmi-consult.jpg", id: "L2" },
  a: { src: "/images/doctors/dr-ashish-night.jpg", id: "A77" },
} as const;

/** Stacked stories, in order. Each pairs with r.f.video where there is one. */
export const STORY_ORDER = {
  l: ["L33", "L9", "L8", "L68", "L17", "L71", "L16"],
  a: ["A55", "A4", "A17", "A10", "A39", "A87", "A71"],
} as const;

const S = "/images/services/";
export const STORY_PHOTO: Record<string, string> = { L16: `${S}caesarean-delivery.jpg` };

/** Illustrative photo per treatment filter (never of the reviewers). */
export const TAG_PHOTO: Record<string, string> = {
  pregnancy: `${S}pregnancy-care.jpg`,
  "high-risk": `${S}high-risk-pregnancy.jpg`,
  "normal-delivery": `${S}normal-delivery.jpg`,
  "c-section": `${S}caesarean-delivery.jpg`,
  "painless-delivery": `${S}painless-delivery.jpg`,
  postnatal: `${S}postnatal-care.jpg`,
  pcos: `${S}pcos.jpg`,
  fertility: `${S}fertility-evaluation.jpg`,
  "gynae-surgery": `${S}laparoscopic-surgery.jpg`,
  ultrasound: "/images/real/real-ultrasound.jpg",
  "keyhole-heart": `${S}keyhole-heart-surgery.jpg`,
  bypass: `${S}bypass-surgery.jpg`,
  valve: `${S}heart-valve-surgery.jpg`,
  "asd-closure": `${S}keyhole-heart-surgery.jpg`,
  "varicose-veins": `${S}varicose-veins.jpg`,
  "general-l": `${S}newborn-hand.jpg`,
  "general-a": `${S}heart-grandfather.jpg`,
};

/** Video poster glow and glyph by topic. */
export const VIDEO_GLOW: Record<string, string> = {
  pregnancy: "#F4978E", "high-risk": "#F4978E", "normal-delivery": "#F9C9B6", newborn: "#F2C46D",
  fertility: "#C9A7F0", pcos: "#C9A7F0", periods: "#F08DA6", gynaecology: "#8FB8EA",
  screening: "#7FD1C7", laparoscopy: "#8FB8EA", fibroids: "#8FB8EA", endometriosis: "#F08DA6",
  menopause: "#C9DDF5", general: "#C9DDF5", "keyhole-heart": "#8FB8EA", bypass: "#F4978E", valve: "#7FD1C7",
};
export const VIDEO_GLYPH: Record<string, "womb" | "heart" | "flower" | "drop" | "scope" | "moon"> = {
  pregnancy: "womb", "high-risk": "womb", "normal-delivery": "womb", newborn: "womb",
  fertility: "flower", pcos: "flower", periods: "drop", gynaecology: "scope", screening: "scope",
  laparoscopy: "scope", fibroids: "scope", endometriosis: "drop", menopause: "moon", general: "flower",
  "keyhole-heart": "heart", bypass: "heart", valve: "heart",
};

/** Hospital "conversation": short reviews about the place, with Penguin's replies. */
export const HOSPITAL_CONVO = ["H0", "H3", "H5", "H9", "H4"];
