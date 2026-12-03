/**
 * 全站精簡建築感線性圖示系統（lucide-react）：
 * 為每個痛點章節、服務項目、AI 工具、課程與步驟提供專屬語意圖示。
 */
import {
  AlertCircle,
  BadgeCheck,
  BellRing,
  Bot,
  Calculator,
  CalendarCheck,
  Camera,
  ChartColumnIncreasing,
  ChartLine,
  CheckCircle2,
  Clock,
  Crosshair,
  EyeOff,
  FileSpreadsheet,
  Film,
  Flame,
  Globe,
  GraduationCap,
  Heart,
  Hourglass,
  Layers,
  LayoutGrid,
  Lightbulb,
  type LucideIcon,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageCircleQuestionMark,
  MessageSquareOff,
  MessagesSquare,
  MonitorSmartphone,
  Receipt,
  Rocket,
  SearchX,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Users,
  Wand2,
  Zap,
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

/** 首頁 6 大痛點章節專屬三圖示（狀況／我們怎麼幫／得到什麼） */
export const painTrioIcons: Record<
  "ads" | "inbox" | "search" | "ops" | "social" | "team",
  { pain: LucideIcon; help: LucideIcon; gain: LucideIcon; nav: LucideIcon }
> = {
  ads: { pain: Flame, help: Crosshair, gain: CalendarCheck, nav: Flame },
  inbox: { pain: MessageSquareOff, help: Bot, gain: BellRing, nav: MessageSquareOff },
  search: { pain: SearchX, help: Globe, gain: MapPin, nav: SearchX },
  ops: { pain: FileSpreadsheet, help: Receipt, gain: ChartColumnIncreasing, nav: Calculator },
  social: { pain: EyeOff, help: Film, gain: Heart, nav: EyeOff },
  team: { pain: Hourglass, help: GraduationCap, gain: Camera, nav: Users },
};

/** 內頁各項細目依順序搭配語意圖示 */
export const itemIconsByKind: Record<PageKind, LucideIcon[]> = {
  service: [Crosshair, Globe, MessagesSquare, ChartLine, Sparkles],
  tool: [Layers, Zap, Sparkles, TrendingUp, CheckCircle2],
  course: [Target, LayoutGrid, Camera, Wand2, Rocket],
};

export const stepIcons: LucideIcon[] = [MessageCircle, Lightbulb, Rocket, ChartLine];

export const brandPillarIcons: LucideIcon[] = [Store, Crosshair, Zap];

export const trioDefaultIcons = {
  situation: AlertCircle,
  howWeHelp: Wand2,
  outcome: CheckCircle2,
};

export const statIcons = {
  service: Megaphone,
  tool: Bot,
  course: GraduationCap,
  partner: BadgeCheck,
  clients: Users,
  stores: Store,
  clock: Clock,
  shield: ShieldCheck,
};

export const AskIcon = MessageCircleQuestionMark;

export function DuoIcon({
  icon: I,
  size = "md",
  tone = "default",
  className = "",
}: {
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  tone?: "default" | "ink" | "lure";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "icon-frame icon-frame-sm"
      : size === "lg"
        ? "icon-frame !h-14 !w-14 !rounded-2xl"
        : "icon-frame";
  const toneClass = tone === "ink" ? "icon-frame-accent" : tone === "lure" ? "icon-frame-lure" : "";
  const iconDim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <span className={`${sizeClass} ${toneClass} ${className}`} aria-hidden="true">
      <I className={iconDim} strokeWidth={1.75} />
    </span>
  );
}
