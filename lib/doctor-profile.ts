// Reads a doctor page's markdown (resources/content/pages/doctors__*.md) into
// the parts the profile layout draws: about text, working principles,
// training timeline, memberships and grouped conditions. FAQs are read by
// renderBlocks as before. "Key facts" is skipped: the hero shows it.

export type DoctorProfile = {
  aboutTitle: string;
  about: string[];
  how: { t: string; p: string }[];
  timeline: string[];
  memberships: string[];
  groups: { label: string; items: string[] }[];
};

const strip = (s: string) => s.replace(/\*\*/g, "").trim();

export function parseDoctorProfile(body: string): DoctorProfile {
  const out: DoctorProfile = { aboutTitle: "", about: [], how: [], timeline: [], memberships: [], groups: [] };
  let sec = "";
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("<!--") || line === "---" || line.startsWith("[")) continue;
    const h = line.match(/^###\s+(.+)/);
    if (h) {
      const t = h[1].replace(/\s*\([^)]*\)\s*$/, "").trim();
      sec = /^about/i.test(t)
        ? "about"
        : /how i work/i.test(t)
          ? "how"
          : /education|training/i.test(t)
            ? "timeline"
            : /membership/i.test(t)
              ? "members"
              : /conditions|services/i.test(t)
                ? "groups"
                : /^faqs?$/i.test(t)
                  ? "faq"
                  : "";
      if (sec === "about") out.aboutTitle = t;
      continue;
    }
    if (/^\*\*(H1|Key facts)/i.test(line)) {
      sec = "";
      continue;
    }
    const li = line.match(/^-\s+(.+)/);
    if (sec === "about" && !li) out.about.push(line);
    else if (sec === "how" && li) {
      const m = li[1].match(/^\*\*(.+?)\.?\*\*\s*(.*)$/);
      out.how.push({ t: strip(m ? m[1] : li[1]), p: m ? m[2].trim() : "" });
    } else if (sec === "timeline" && li) out.timeline.push(strip(li[1]));
    else if (sec === "members" && li) out.memberships.push(strip(li[1]));
    else if (sec === "groups") {
      const g = line.match(/^\*\*(.+?):\*\*\s*(.+)$/);
      if (g) out.groups.push({ label: g[1].trim(), items: g[2].split("·").map((s) => s.trim()).filter(Boolean) });
    }
  }
  return out;
}
