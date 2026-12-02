import {
  ChartPie,
  Crown,
  GraduationCap,
  Laptop,
  Package,
  Scale,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  crown: Crown,
  target: Target,
  laptop: Laptop,
  users: Users,
  package: Package,
  pie: ChartPie,
  scale: Scale,
  graduation: GraduationCap,
  sparkles: Sparkles,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = map[name] ?? Sparkles;
  return <C aria-hidden className={className} strokeWidth={1.4} />;
}
