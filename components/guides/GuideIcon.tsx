import {
  Activity,
  Apple,
  Baby,
  Backpack,
  Bandage,
  Ban,
  Bone,
  Brain,
  CalendarDays,
  Clock3,
  ClipboardList,
  Droplet,
  FlaskConical,
  HeartPulse,
  Milk,
  Moon,
  Pill,
  RotateCcw,
  Scale,
  Soup,
  Stethoscope,
  Sun,
  Syringe,
  Timer,
  Utensils,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import { BadgeFrame, type BadgeSize } from "@/components/badges/ServiceBadge";

const ICONS: Record<string, LucideIcon> = {
  apple: Apple,
  utensils: Utensils,
  ban: Ban,
  activity: Activity,
  pill: Pill,
  scale: Scale,
  stethoscope: Stethoscope,
  soup: Soup,
  droplet: Droplet,
  flask: FlaskConical,
  bone: Bone,
  baby: Baby,
  clipboard: ClipboardList,
  backpack: Backpack,
  timer: Timer,
  calendar: CalendarDays,
  clock: Clock3,
  rotate: RotateCcw,
  bandage: Bandage,
  milk: Milk,
  sun: Sun,
  syringe: Syringe,
  moon: Moon,
  brain: Brain,
  "heart-pulse": HeartPulse,
};

const GLYPH: Record<BadgeSize, number> = { sm: 24, md: 28, lg: 44, xl: 72 };

/** Icon in the site's badge ring. Used in place of photos for patient guides. */
export function GuideIcon({ name, size = "md" }: { name: string; size?: BadgeSize }) {
  const Icon = ICONS[name] ?? BookOpen;
  const px = GLYPH[size];
  return (
    <BadgeFrame size={size}>
      <Icon className="ico" style={{ width: px, height: px }} strokeWidth={1.6} aria-hidden="true" />
    </BadgeFrame>
  );
}
