/**
 * 產品介面示意（純 HTML／CSS，非真實截圖）：
 * luredash 廣告儀表板、lurechat 私訊收件匣、lurebiz Google 商家、BeautyOS 店務結帳、Meimate 線上預約。
 * 每張皆清楚標註「介面示意 示範資料」，數字僅供畫面呈現參考，絕非客戶實績。
 * 支援 light（白底首頁）與 dark（曜石黑展演台與工具內頁）雙主題，無傳統瀏覽器三色點。
 */
import {
  Bell,
  CalendarCheck,
  ChartColumnIncreasing,
  Check,
  MapPin,
  MessagesSquare,
  Receipt,
  Sparkles,
  Star,
  Store,
  TrendingUp,
} from "lucide-react";

type MockTheme = "light" | "dark";

function Frame({
  title,
  subtitle,
  icon: I,
  theme = "light",
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  icon: typeof Bell;
  theme?: MockTheme;
  children: React.ReactNode;
  className?: string;
}) {
  const isDark = theme === "dark";
  return (
    <div
      className={`mock-shell ${isDark ? "mock-shell-dark" : ""} ${className}`}
      aria-hidden="true"
    >
      <div className="mock-head">
        <div className="flex items-center gap-2.5">
          <span
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
              isDark ? "bg-[#222222] text-white" : "bg-surface text-ink"
            }`}
          >
            <I className="h-3.5 w-3.5" strokeWidth={1.85} />
          </span>
          <div className="leading-tight">
            <p className={`text-[13px] font-bold tracking-tight ${isDark ? "text-white" : "text-ink"}`}>
              {title}
            </p>
            {subtitle && (
              <p className={`text-[11px] ${isDark ? "text-[#8e8e8e]" : "text-muted"}`}>{subtitle}</p>
            )}
          </div>
        </div>
        <span className="mock-note">介面示意 示範資料</span>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

export function LuredashMock({ className = "", theme = "light" }: { className?: string; theme?: MockTheme }) {
  const isDark = theme === "dark";
  const bars = [
    { d: "一", h: 36 },
    { d: "二", h: 52 },
    { d: "三", h: 45 },
    { d: "四", h: 64 },
    { d: "五", h: 58 },
    { d: "六", h: 76 },
    { d: "日", h: 92, active: true },
  ];

  return (
    <Frame title="luredash" subtitle="Meta 廣告 AI 分析" icon={ChartColumnIncreasing} theme={theme} className={className}>
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { k: "本週花費", v: "NT$ 12,400" },
          { k: "私訊詢問", v: "86", accent: true },
          { k: "單次詢問", v: "NT$ 144" },
        ].map((m) => (
          <div
            key={m.k}
            className={`rounded-xl px-3 py-2.5 ${isDark ? "bg-[#1a1a1a]" : "bg-surface"}`}
          >
            <p className={`text-[11px] ${isDark ? "text-[#949494]" : "text-muted"}`}>{m.k}</p>
            <p
              className={`mt-1 text-[14px] font-extrabold tracking-tight tabular-nums sm:text-[16px] ${
                m.accent ? "text-lure" : isDark ? "text-white" : "text-ink"
              }`}
            >
              {m.v}
            </p>
          </div>
        ))}
      </div>

      <div className={`mt-3.5 rounded-xl p-3.5 ${isDark ? "bg-[#1a1a1a]" : "bg-surface"}`}>
        <div className="mb-3 flex items-center justify-between text-[11px]">
          <span className={isDark ? "text-[#a3a3a3]" : "text-muted"}>近 7 日詢問趨勢</span>
          <span className="inline-flex items-center gap-1 font-bold text-lure">
            <TrendingUp className="h-3 w-3" strokeWidth={2.2} /> 受眾 B 表現最佳
          </span>
        </div>
        <div className="flex h-24 items-end gap-2">
          {bars.map((b) => (
            <div key={b.d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span
                className={`w-full rounded-[6px] ${
                  b.active ? "bg-lure" : isDark ? "bg-[#303030]" : "bg-[#d6d6d6]"
                }`}
                style={{ height: `${b.h}%` }}
              />
              <span className={`text-[10px] ${b.active ? "font-bold text-lure" : isDark ? "text-[#7a7a7a]" : "text-[#8a8a8a]"}`}>
                {b.d}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`mt-3.5 flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
          isDark ? "bg-[#1f1f1f] text-[#dcdcdc]" : "bg-[#111111] text-white"
        }`}
      >
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lure" strokeWidth={2} />
        <p>AI 建議 受眾 B 的詢問成本較低 可將預算往這組集中</p>
      </div>
    </Frame>
  );
}

export function LurechatMock({
  className = "",
  theme = "light",
  compact = false,
}: {
  className?: string;
  theme?: MockTheme;
  compact?: boolean;
}) {
  const isDark = theme === "dark";
  return (
    <Frame
      title="lurechat"
      subtitle={compact ? undefined : "FB IG 私訊 AI 客服"}
      icon={MessagesSquare}
      theme={theme}
      className={className}
    >
      <div className="mb-3 flex items-center justify-between text-[11px]">
        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${isDark ? "bg-[#222222] text-[#d4d4d4]" : "bg-surface text-ink"}`}>
          IG 私訊
        </span>
        <span className="font-semibold text-lure">AI 分類 預約詢問</span>
      </div>

      <div className="space-y-2.5 text-[13px] leading-relaxed">
        <p
          className={`w-fit max-w-[86%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 ${
            isDark ? "bg-[#1f1f1f] text-[#ededed]" : "bg-surface text-ink"
          }`}
        >
          請問週六下午還能預約剪髮嗎
        </p>
        <div
          className={`ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm px-3.5 py-2.5 ${
            isDark ? "bg-white text-ink" : "bg-obsidian text-white"
          }`}
        >
          <span className="mb-1 flex items-center gap-1 text-[11px] font-bold text-lure">
            <Sparkles className="h-3 w-3" strokeWidth={2} /> AI 草擬回覆
          </span>
          週六 14:00 與 16:30 還有空位 要幫你先保留哪一個時段呢
        </div>
        <div className="flex items-center justify-end gap-2 pt-1 text-[12px]">
          <span
            className={`rounded-full px-3.5 py-1.5 font-medium ${
              isDark ? "bg-[#222222] text-[#cccccc]" : "bg-surface text-body"
            }`}
          >
            微調內容
          </span>
          <span className="rounded-full bg-lure px-4 py-1.5 font-semibold text-white">
            確認送出
          </span>
        </div>
      </div>
    </Frame>
  );
}

export function LurebizMock({ className = "", theme = "light" }: { className?: string; theme?: MockTheme }) {
  const isDark = theme === "dark";
  return (
    <Frame title="lurebiz" subtitle="Google 商家管理" icon={Store} theme={theme} className={className}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
              isDark ? "bg-[#202020] text-white" : "bg-surface text-ink"
            }`}
          >
            <MapPin className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <div>
            <p className={`text-[14px] font-bold ${isDark ? "text-white" : "text-ink"}`}>你的美業品牌</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="flex items-center gap-0.5 text-lure">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-3 w-3 fill-current" strokeWidth={0} />
                ))}
              </span>
              <span className={`text-[12px] font-bold tabular-nums ${isDark ? "text-[#d4d4d4]" : "text-ink"}`}>4.9</span>
            </div>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${isDark ? "bg-[#202020] text-[#b8b8b8]" : "bg-surface text-muted"}`}>
          待回覆評論 1
        </span>
      </div>

      <div className="mt-4 space-y-2.5 text-[13px] leading-relaxed">
        <p className={`rounded-xl px-3.5 py-2.5 ${isDark ? "bg-[#1c1c1c] text-[#eaeaea]" : "bg-surface text-ink"}`}>
          設計師很細心 會先確認髮質與整理習慣
        </p>
        <div className={`rounded-xl px-3.5 py-2.5 ${isDark ? "bg-white text-ink" : "bg-obsidian text-white"}`}>
          <span className="mb-1 flex items-center gap-1 text-[11px] font-bold text-lure">
            <Sparkles className="h-3 w-3" strokeWidth={2} /> AI 評論回覆草稿
          </span>
          謝謝你的分享 很開心這次的造型讓你喜歡 下次見
        </div>
      </div>
    </Frame>
  );
}

export function BeautyosMock({ className = "", theme = "light" }: { className?: string; theme?: MockTheme }) {
  const isDark = theme === "dark";
  const rows = [
    { item: "設計剪髮", staff: "設計師 A", amount: "800" },
    { item: "質感染髮", staff: "設計師 A", amount: "2,600" },
    { item: "結構護髮", staff: "助理 B", amount: "1,200" },
  ];

  return (
    <Frame title="BeautyOS" subtitle="美業店務結帳與抽成" icon={Receipt} theme={theme} className={className}>
      <table className="w-full text-[13px] tabular-nums">
        <thead>
          <tr className={`border-b text-left text-[11px] ${isDark ? "border-[#262626] text-[#8a8a8a]" : "border-line text-muted"}`}>
            <th className="pb-2 font-medium">服務項目</th>
            <th className="pb-2 font-medium">負責人員</th>
            <th className="pb-2 text-right font-medium">金額</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.item}
              className={`border-b last:border-0 ${isDark ? "border-[#222222]" : "border-line"}`}
            >
              <td className={`py-2.5 font-medium ${isDark ? "text-white" : "text-ink"}`}>{r.item}</td>
              <td className={`py-2.5 ${isDark ? "text-[#9c9c9c]" : "text-muted"}`}>{r.staff}</td>
              <td className={`py-2.5 text-right font-semibold ${isDark ? "text-white" : "text-ink"}`}>NT$ {r.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div
        className={`mt-3.5 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] ${
          isDark ? "bg-[#1c1c1c]" : "bg-surface"
        }`}
      >
        <div>
          <p className={`text-[11px] ${isDark ? "text-[#8e8e8e]" : "text-muted"}`}>本單抽成自動分配</p>
          <p className={`font-bold tabular-nums ${isDark ? "text-white" : "text-ink"}`}>合計 NT$ 4,600</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-lure px-3 py-1 text-[12px] font-semibold text-white">
          <Check className="h-3 w-3" strokeWidth={2.5} /> 已入帳
        </span>
      </div>
    </Frame>
  );
}

export function MeimateMock({
  className = "",
  theme = "light",
  compact = false,
}: {
  className?: string;
  theme?: MockTheme;
  compact?: boolean;
}) {
  const isDark = theme === "dark";
  const days = ["一", "二", "三", "四", "五", "六", "日"];
  const slots = [
    { t: "11:00", state: "full" },
    { t: "13:30", state: "open" },
    { t: "14:00", state: "selected" },
    { t: "16:30", state: "open" },
    { t: "18:00", state: "open" },
    { t: "19:30", state: "open" },
  ];

  return (
    <Frame
      title="Meimate"
      subtitle={compact ? undefined : "24 小時線上預約"}
      icon={CalendarCheck}
      theme={theme}
      className={className}
    >
      <div className="grid grid-cols-7 gap-1.5 text-center text-[12px]">
        {days.map((d, i) => (
          <span
            key={d}
            className={`rounded-lg py-1.5 font-semibold ${
              i === 5
                ? isDark
                  ? "bg-white text-ink"
                  : "bg-obsidian text-white"
                : isDark
                  ? "bg-[#1d1d1d] text-[#a3a3a3]"
                  : "bg-surface text-body"
            }`}
          >
            {d}
          </span>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-[12px] tabular-nums">
        {slots.map((s) => (
          <span
            key={s.t}
            className={`rounded-lg py-2 text-center font-semibold ${
              s.state === "selected"
                ? "bg-lure text-white"
                : s.state === "full"
                  ? isDark
                    ? "bg-[#181818] text-[#555555] line-through"
                    : "bg-surface text-[#bdbdbd] line-through"
                  : isDark
                    ? "bg-[#1f1f1f] text-[#eaeaea]"
                    : "bg-surface text-ink"
            }`}
          >
            {s.t}
          </span>
        ))}
      </div>

      <p className={`mt-3.5 flex items-center gap-2 text-[12px] ${isDark ? "text-[#b8b8b8]" : "text-body"}`}>
        <Bell className="h-3.5 w-3.5 shrink-0 text-lure" strokeWidth={2} />
        預約前 24 小時自動發送提醒
      </p>
    </Frame>
  );
}

const TOOL_MOCKS: Record<string, (p: { className?: string; theme?: MockTheme }) => React.ReactElement> = {
  luredash: LuredashMock,
  lurechat: LurechatMock,
  lurebiz: LurebizMock,
  beautyos: BeautyosMock,
  meimate: MeimateMock,
};

export function ToolMock({
  slug,
  className,
  theme = "dark",
}: {
  slug: string;
  className?: string;
  theme?: MockTheme;
}) {
  const M = TOOL_MOCKS[slug];
  return M ? <M className={className} theme={theme} /> : null;
}

/**
 * 首頁右翼產品展演層疊：桌機直接呈現在首屏視線內，手機乾淨呈現主控台介面。
 */
export function HeroMockups() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-hidden="true">
      <div className="relative z-10" data-depth="8">
        <LuredashMock theme="light" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="relative z-20" data-depth="-10">
          <LurechatMock theme="light" compact />
        </div>
        <div className="relative z-20 hidden sm:block" data-depth="-16">
          <MeimateMock theme="light" compact />
        </div>
      </div>
    </div>
  );
}
