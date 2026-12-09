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
