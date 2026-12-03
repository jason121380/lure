/**
 * 全站精簡建築感線性圖示系統（lucide-react）：乾淨黑白線框，無多餘氣泡或裝飾圓點。
 */
import {
  BadgeCheck,
  Bot,
  CalendarCheck,
  Camera,
  ChartColumnIncreasing,
  ChartLine,
  GraduationCap,
  Heart,
  LayoutGrid,
  Lightbulb,
  type LucideIcon,
  Megaphone,
  MessageCircle,
  MessageCircleQuestionMark,
  MessagesSquare,
  MonitorSmartphone,
  Receipt,
  Rocket,
  Sparkles,
  Store,
  Target,
  Users,
} from "lucide-react";
import type { PageKind } from "@/content/data";

export const slugIcon: Record<string, LucideIcon> = {
  ads: Megaphone,
  social: Heart,
  web: MonitorSmartphone,
  luredash: ChartColumnIncreasing,
  lurechat: MessagesSquare,
  lurebiz: Store,
  beautyos: Receipt,
  meimate: CalendarCheck,
  marketing: Target,
  instagram: LayoutGrid,
  photography: Camera,
  ai: Sparkles,
};

export const kindIcon: Record<PageKind, LucideIcon> = {
  service: Megaphone,
  tool: Bot,
  course: GraduationCap,
};

export const stepIcons: LucideIcon[] = [MessageCircle, Lightbulb, Rocket, ChartLine];

export const statIcons = {
  service: Megaphone,
  tool: Bot,
  course: GraduationCap,
  partner: BadgeCheck,
  clients: Users,
  stores: Store,
};

export const AskIcon = MessageCircleQuestionMark;

export function DuoIcon({
  icon: I,
  size = "md",
  className = "",
}: {
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "icon-frame icon-frame-sm"
      : size === "lg"
        ? "icon-frame !h-14 !w-14 !rounded-2xl"
        : "icon-frame";
  const iconDim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <span className={`${sizeClass} ${className}`} aria-hidden="true">
      <I className={iconDim} strokeWidth={1.65} />
    </span>
  );
}
