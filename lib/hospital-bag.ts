export type HospitalBagItem = {
  title: string;
  sub?: string;
  chip?: string;
};

export type HospitalBagGroup = {
  id: "docs" | "labour" | "mom" | "baby" | "fam";
  icon: "doc" | "labour" | "mom" | "baby" | "fam";
  title: string;
  shortTitle: string;
  tip: string;
  tipDraft?: boolean;
  wide?: boolean;
  items: HospitalBagItem[];
};

export const hospitalBagDoctorNote =
  "Dear mum-to-be, most first babies take their time, but some arrive early. Pack once, around 34 weeks, and then forget about it. Keep your papers in one waterproof folder, so nobody is searching for a report at 3 am. Bring less than you think. We have the rest.";

export const hospitalBagGroups: HospitalBagGroup[] = [
  {
    id: "docs",
    icon: "doc",
    title: "Important documents",
    shortTitle: "Documents",
    tip: "Keep all your papers together in one waterproof folder.",
    items: [
      { title: "Hospital registration papers" },
      { title: "Antenatal records and doctor's file" },
      { title: "Ultrasound reports" },
      { title: "Blood group report" },
      { title: "Insurance papers or TPA documents" },
      { title: "Aadhaar card or photo ID" },
      { title: "Birth plan", chip: "If any" },
    ],
  },
  {
    id: "labour",
    icon: "labour",
    title: "For labour and delivery",
    shortTitle: "Labour",
    tip: "A straw lets you sip between contractions without sitting up.",
    tipDraft: true,
    items: [
      { title: "Loose, comfortable gown", sub: "Or a front-open kurta" },
      { title: "Slippers or flip-flops" },
      { title: "Hair ties and clips" },
      { title: "Lip balm", sub: "Lips dry out fast in labour" },
      { title: "Wet wipes and tissues" },
      { title: "Water bottle with a straw" },
      { title: "Phone and charger" },
      { title: "Light shawl or socks", sub: "The room can feel cold after delivery" },
      { title: "Spectacles", chip: "If you wear them" },
    ],
  },
  {
    id: "mom",
    icon: "mom",
    title: "For you, after delivery",
    shortTitle: "For you",
    tip: "Bring the pump with its charger and every part, washed and dry. Ask us to help you set it up before you go home.",
    tipDraft: true,
    items: [
      { title: "Front-open nightgowns", sub: "2 to 3, for easy feeding" },
      { title: "Nursing bras", sub: "2 to 3" },
      { title: "Maternity underwear" },
      { title: "Extra-absorbent maternity pads" },
      { title: "Electric breast pump", sub: "With charger and all parts" },
      { title: "Toiletries", sub: "Toothbrush, paste, comb" },
      { title: "Towel" },
      { title: "Comfortable going-home outfit" },
      { title: "Abdominal binder", chip: "If advised" },
    ],
  },
  {
    id: "baby",
    icon: "baby",
    title: "For your baby",
    shortTitle: "Baby",
    tip: "Wash new baby clothes once in mild soap and dry them in the sun before packing.",
    tipDraft: true,
    items: [
      { title: "Soft cotton onesies or jhablas", sub: "4 to 5" },
      { title: "Mittens and socks", sub: "2 to 3 pairs" },
      { title: "Caps", sub: "2, as newborns lose heat fast" },
      { title: "Swaddle cloths", sub: "2 to 3" },
      { title: "Soft baby blanket" },
      { title: "Newborn diapers" },
      { title: "Baby wipes" },
      { title: "Baby towel" },
      { title: "Going-home outfit" },
    ],
  },
  {
    id: "fam",
    icon: "fam",
    title: "For your husband or attendant",
    shortTitle: "Husband or attendant",
    tip: "One family member can stay with you through your stay.",
    wide: true,
    items: [
      { title: "Change of clothes" },
      { title: "Toiletries" },
      { title: "Snacks" },
      { title: "Power bank" },
      { title: "Cash or UPI access" },
    ],
  },
];

export const hospitalBagTotal = hospitalBagGroups.reduce((sum, group) => sum + group.items.length, 0);

/** Date Dr Lakshmi last reviewed this checklist (ISO, shown on the page and in schema). */
export const hospitalBagReviewed = "2026-12-09";
export const hospitalBagReviewedText = "9 December 2026";

export type HospitalBagExtra = {
  id: "csection" | "leave";
  icon: HospitalBagGroup["icon"];
  title: string;
  meta: string;
  tip: string;
  items: HospitalBagItem[];
};

/** Two short lists beside the checklist: C-section extras and what to leave at home.
 *  Taken from Dr Lakshmi's hospital bag guide (reviewed 2 Dec 2026). */
export const hospitalBagExtras: HospitalBagExtra[] = [
  {
    id: "csection",
    icon: "mom",
    title: "Having a caesarean? Add these",
    meta: "For a planned or possible C-section",
    tip: "After a caesarean you may stay a little longer, so pack one or two extra changes of clothes.",
    items: [
      { title: "High-waisted cotton underwear", sub: "Sits above the stitches" },
      { title: "Very loose clothes", sub: "Nothing that presses on your tummy" },
      { title: "Extra changes of clothes", sub: "For a longer stay" },
      { title: "A small pillow", sub: "To hold over your tummy when you cough or feed" },
    ],
  },
  {
    id: "leave",
    icon: "doc",
    title: "Leave these at home",
    meta: "They add weight, not help",
    tip: "Most babies need only your first milk in the early days. If your baby needs formula, the team will tell you.",
    items: [
      { title: "Expensive jewellery and large amounts of cash" },
      { title: "Strong perfume or deodorant", sub: "It can bother you, your baby and others in the ward" },
      { title: "Herbal medicines or home remedies", sub: "Unless Dr Lakshmi has approved them" },
      { title: "Feeding bottles and formula", sub: "Unless you have been advised to use them" },
    ],
  },
];

export type HospitalBagFaq = {
  q: string;
  a: string;
  link?: { href: string; label: string };
};

/** Questions on the page and in FAQPage schema. Plain text answers. */
export const hospitalBagFaqs: HospitalBagFaq[] = [
  {
    q: "When should I pack my hospital bag for delivery?",
    a: "Pack it between 34 and 36 weeks and keep it near the door. Labour can start any time after 37 weeks, and some babies come earlier. If you have a planned caesarean, twins or had an early baby before, Dr Lakshmi may ask you to pack sooner.",
  },
  {
    q: "What documents should I carry to the hospital for delivery?",
    a: "Carry your hospital registration papers, antenatal records and doctor's file, ultrasound reports, blood group report, insurance or TPA papers, Aadhaar card or another photo ID, and your birth plan if you have one. Keep them together in one waterproof folder so they can be handed over at admission.",
  },
  {
    q: "What do I need for cashless insurance at Penguin Hospital?",
    a: "Bring your insurance policy card, photo ID and any pre-authorisation forms from your insurer or TPA. Our front desk will tell you before admission whether your policy is cashless here or needs reimbursement. Cash and digital payments are also accepted.",
  },
  {
    q: "What extra should I pack for a C-section?",
    a: "Add high-waisted cotton underwear that sits above the stitches, very loose clothes, one or two extra changes for a longer stay and a small pillow to hold over your tummy when you cough or feed. Bring the abdominal binder only if Dr Lakshmi has advised one.",
  },
  {
    q: "How many baby clothes should I pack for the hospital?",
    a: "For a normal stay, 4 to 5 soft cotton onesies or jhablas, 2 to 3 pairs of mittens and socks, 2 caps and 2 to 3 swaddle cloths are enough. Add a soft blanket, newborn diapers, baby wipes, a baby towel and a going-home outfit. Wash new clothes once in mild soap and dry them in the sun first.",
  },
  {
    q: "What should my husband or attendant bring?",
    a: "A change of clothes, toiletries, snacks, a power bank and cash or UPI access. One attendant can usually stay with you through your stay, so their bag should be ready at the same time as yours.",
  },
  {
    q: "What should I not bring to the hospital?",
    a: "Leave expensive jewellery and large amounts of cash at home. Avoid strong perfume, and do not bring herbal medicines, home remedies, feeding bottles or formula unless you have been advised to.",
  },
  {
    q: "When should I leave for the hospital?",
    a: "For a first baby, come in when contractions are strong, regular and about 5 minutes apart for an hour. Come straight away if your water breaks, you see bleeding, your baby is moving less, or pains start before 37 weeks. Penguin Hospital's emergency and labour room are open day and night.",
    link: { href: "/patient-guides/signs-of-labour/", label: "Read the signs of labour" },
  },
];
