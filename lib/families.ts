// Penguin Families wall. Add a new family by adding one object here
// and dropping the photo in public/images/real/. Only add a family after
// their signed consent form is on file (consentOnFile: true).

export type FamilyCategory = "mothers" | "heart";

export type Family = {
  id: string;
  category: FamilyCategory;
  image: string;            // path under /public
  focus: string;            // object-position for crops
  name: string | null;      // e.g. "The Patil family". null = show no name
  month: string | null;     // e.g. "March 2026"
  caption: string;          // short line, no medical details, no praise
  alt: string;
  consentOnFile: boolean;   // never render a family where this is false
  featured?: boolean;       // the big card on the wall + hero centre
};

export const families: Family[] = [
  {
    id: "going-home-ward",
    category: "mothers",
    image: "/images/real/real-family-ward.jpg",
    focus: "55% 60%",
    name: null,   // CONFIRM family name with the hospital
    month: null,  // CONFIRM month
    caption: "Going home day",
    alt: "Dr. Lakshmi Kalbande holding a newborn with the baby's family in a Penguin Hospital room",
    consentOnFile: false, // CONFIRM: set true once the signed form is in
    featured: true,
  },
  {
    id: "consult-room-big-sister",
    category: "mothers",
    image: "/images/real/real-family-consult-room.jpg",
    focus: "50% 35%",
    name: null,   // CONFIRM
    month: null,  // CONFIRM
    caption: "With big sister",
    alt: "A family with their newborn and Dr. Lakshmi Kalbande in her consulting room",
    consentOnFile: false, // CONFIRM
  },
];

// How many dashed "waiting" spots to show per category, so the wall never looks empty.
// Lower these as real photos arrive. Always keep at least 1 per category.
export const waitingSpots: Record<FamilyCategory, number> = { mothers: 2, heart: 1 };
