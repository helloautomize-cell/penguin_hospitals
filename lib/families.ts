// Penguin Families wall. Add a new family by adding one object here
// and dropping the photo in public/images/real/. Only add a family after
// their signed consent form is on file (consentOnFile: true).

export type FamilyCategory = "mothers" | "heart";

export type Family = {
  id: string;
  category: FamilyCategory;
  image: string;            // path under /public
  focus: string;            // object-position for crops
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
    caption: "Going home day",
    alt: "Dr. Lakshmi Kalbande holding a newborn with the baby's family in a Penguin Hospital room",
    consentOnFile: true,
    featured: true,
  },
  {
    id: "consult-room-big-sister",
    category: "mothers",
    image: "/images/real/real-family-consult-room.jpg",
    focus: "50% 35%",
    caption: "With big sister",
    alt: "A family with their newborn and Dr. Lakshmi Kalbande in her consulting room",
    consentOnFile: true,
  },
];

// How many dashed "waiting" spots to show per category, so the wall never looks empty.
// Lower these as real photos arrive. Always keep at least 1 per category.
export const waitingSpots: Record<FamilyCategory, number> = { mothers: 2, heart: 1 };
