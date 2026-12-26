import {
  Activity,
  Apple,
  AudioWaveform,
  Baby,
  Backpack,
  Bandage,
  Ban,
  Bone,
  Brain,
  CalendarDays,
  CalendarHeart,
  ClipboardCheck,
  Clock3,
  ClipboardList,
  Droplet,
  Droplets,
  FileSearch,
  FlaskConical,
  Footprints,
  HandHeart,
  HeartCrack,
  HeartHandshake,
  HeartPulse,
  Hospital,
  Microscope,
  Milk,
  Moon,
  Pill,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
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
  "audio-waveform": AudioWaveform,
  pill: Pill,
  scale: Scale,
  stethoscope: Stethoscope,
  soup: Soup,
  droplet: Droplet,
  droplets: Droplets,
  flask: FlaskConical,
  footprints: Footprints,
  bone: Bone,
  baby: Baby,
  clipboard: ClipboardList,
  "clipboard-check": ClipboardCheck,
  backpack: Backpack,
  timer: Timer,
  calendar: CalendarDays,
  "calendar-heart": CalendarHeart,
  clock: Clock3,
  rotate: RotateCcw,
  bandage: Bandage,
  milk: Milk,
  sun: Sun,
  syringe: Syringe,
  moon: Moon,
  brain: Brain,
  "heart-crack": HeartCrack,
  "heart-pulse": HeartPulse,
  "heart-handshake": HeartHandshake,
  "shield-alert": ShieldAlert,
  "shield-check": ShieldCheck,
  "file-search": FileSearch,
  hospital: Hospital,
  microscope: Microscope,
  "hand-heart": HandHeart,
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
