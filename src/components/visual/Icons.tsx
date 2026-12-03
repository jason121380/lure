/**
 * 全站統一的雙色圖示：lucide-react 線性圖示（黑灰線條）＋右上角一顆橘色重點。
 * 服務／AI 工具／課程依 slug、三條線依 kind、流程步驟依序號對應。
 */
import {
  BadgeCheck,
  Bot,
  CalendarCheck,
  Camera,
  ChartColumnIncreasing,
  ChartLine,
  GraduationCap,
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
  Heart,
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
export const kindIcon: Record<PageKind, LucideIcon> = { service: Megaphone, tool: Bot, course: GraduationCap };
export const stepIcons: LucideIcon[] = [MessageCircle, Lightbulb, Rocket, ChartLine];
export const statIcons = { service: Megaphone, tool: Bot, course: GraduationCap, partner: BadgeCheck, clients: Users, stores: Store };
export const AskIcon = MessageCircleQuestionMark;

export function DuoIcon({ icon: I, size = "md", className = "" }: { icon: LucideIcon; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={`duo duo-${size} ${className}`} aria-hidden="true">
      <I strokeWidth={1.6} />
      <i />
    </span>
  );
}
