/**
 * 產品介面示意（純 HTML／CSS，不用照片）：luredash 儀表板、lurechat 對話、lurebiz 商家、
 * BeautyOS 結帳、Meimate 預約。每張都標「介面示意・示範資料」，數字只是畫面範例，不是實績。
 * 黑白灰為主，橘色只當重點。整塊 aria-hidden，旁邊的文字已說明功能。
 */
import { Bell, CalendarCheck, ChartColumnIncreasing, MapPin, MessagesSquare, Receipt, Sparkles, Star, Store } from "lucide-react";

function Frame({ title, icon: I, children, className = "" }: { title: string; icon: typeof Bell; children: React.ReactNode; className?: string }) {
  return (
    <div className={`mock ${className}`} aria-hidden="true">
      <div className="mock-bar">
        <span className="mock-dots"><i /><i /><i /></span>
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
          <I className="h-3.5 w-3.5" strokeWidth={1.8} />
          {title}
        </span>
        <span className="mock-note">介面示意・示範資料</span>
      </div>
      <div className="p-4 md:p-5">{children}</div>
    </div>
  );
}

export function LuredashMock({ className }: { className?: string }) {
  const bars = [38, 52, 44, 61, 57, 72, 86];
  return (
    <Frame title="luredash" icon={ChartColumnIncreasing} className={className}>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["本週花費", "NT$ 12,400"],
          ["私訊詢問", "86"],
          ["每次詢問", "NT$ 144"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-chip px-3 py-2.5">
            <p className="text-[11px] text-muted">{k}</p>
            <p className="mt-0.5 text-[15px] font-bold tabular-nums text-ink">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-24 items-end gap-2 rounded-xl bg-chip px-3 pb-3 pt-4">
        {bars.map((h, i) => (
          <span key={i} className={`flex-1 rounded-md ${i === bars.length - 1 ? "bg-lure" : "bg-[#d4d4d4]"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
      <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-body">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lure" strokeWidth={2} />
        AI 建議：受眾 B 的詢問成本較低，可以把預算往這組移。
      </p>
    </Frame>
  );
}

export function LurechatMock({ className }: { className?: string }) {
  return (
    <Frame title="lurechat" icon={MessagesSquare} className={className}>
      <div className="space-y-2.5 text-[13px] leading-relaxed">
        <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-chip px-3.5 py-2 text-ink">請問週六下午還能預約剪髮嗎？</p>
        <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-white">
          <span className="mb-1 flex items-center gap-1 text-[11px] text-[#ffb27a]">
            <Sparkles className="h-3 w-3" strokeWidth={2} /> AI 草擬回覆
          </span>
          週六 14:00、16:30 還有空位，要幫你保留哪個時段呢？
        </div>
        <div className="flex justify-end gap-2 pt-1 text-[12px]">
          <span className="rounded-full bg-chip px-3 py-1 text-body">修改</span>
          <span className="rounded-full bg-lure px-3 py-1 font-medium text-white">送出</span>
        </div>
      </div>
    </Frame>
  );
}

export function MeimateMock({ className }: { className?: string }) {
  const days = ["一", "二", "三", "四", "五", "六", "日"];
  const slots = ["11:00", "13:30", "14:00", "16:30", "18:00", "19:30"];
  return (
    <Frame title="Meimate 預約" icon={CalendarCheck} className={className}>
      <div className="grid grid-cols-7 gap-1 text-center text-[12px]">
        {days.map((d, i) => (
          <span key={d} className={`rounded-lg py-1.5 ${i === 5 ? "bg-ink font-bold text-white" : "bg-chip text-body"}`}>{d}</span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[12px] tabular-nums">
        {slots.map((t, i) => (
          <span key={t} className={`rounded-lg py-2 text-center ${i === 2 ? "bg-lure font-bold text-white" : i === 0 ? "bg-chip text-[#bdbdbd] line-through" : "bg-chip text-ink"}`}>{t}</span>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-[12px] text-body">
        <Bell className="h-3.5 w-3.5 text-lure" strokeWidth={2} /> 前一天自動發送提醒
      </p>
    </Frame>
  );
}

export function LurebizMock({ className }: { className?: string }) {
  return (
    <Frame title="lurebiz" icon={Store} className={className}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-chip"><MapPin className="h-5 w-5 text-ink" strokeWidth={1.6} /></span>
        <div>
          <p className="text-[14px] font-bold text-ink">你的店</p>
          <p className="mt-0.5 flex items-center gap-0.5 text-lure">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />)}
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2 text-[13px] leading-relaxed">
        <p className="rounded-xl bg-chip px-3.5 py-2 text-ink">「設計師很細心，會先聊想要的感覺。」</p>
        <p className="rounded-xl bg-ink px-3.5 py-2 text-white">
          <span className="mb-1 flex items-center gap-1 text-[11px] text-[#ffb27a]"><Sparkles className="h-3 w-3" strokeWidth={2} /> AI 回覆草稿</span>
          謝謝你的分享！很開心這次的造型你喜歡，下次見～
        </p>
      </div>
    </Frame>
  );
}

export function BeautyosMock({ className }: { className?: string }) {
  const rows = [
    ["剪髮", "設計師 A", "800"],
    ["染髮", "設計師 A", "2,600"],
    ["護髮", "助理 B", "1,200"],
  ];
  return (
    <Frame title="BeautyOS 結帳" icon={Receipt} className={className}>
      <table className="w-full text-[13px] tabular-nums">
        <tbody>
          {rows.map(([a, b, c]) => (
            <tr key={a} className="border-b border-line last:border-0">
              <td className="py-2 text-ink">{a}</td>
              <td className="py-2 text-muted">{b}</td>
              <td className="py-2 text-right text-ink">{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-chip px-3.5 py-2.5 text-[13px]">
        <span className="text-body">本單抽成自動計算</span>
        <span className="font-bold text-lure">已入帳</span>
      </div>
    </Frame>
  );
}

const TOOL_MOCKS: Record<string, (p: { className?: string }) => React.ReactElement> = {
  luredash: LuredashMock,
  lurechat: LurechatMock,
  lurebiz: LurebizMock,
  beautyos: BeautyosMock,
  meimate: MeimateMock,
};
export function ToolMock({ slug, className }: { slug: string; className?: string }) {
  const M = TOOL_MOCKS[slug];
  return M ? <M className={className} /> : null;
}

/** 首頁 hero 下方：三張介面示意疊在一起，桌機有景深視差 */
export function HeroMockups() {
  return (
    <div className="relative mx-auto mt-16 max-w-[980px] md:mt-20" aria-hidden="true">
      <div className="grid items-start gap-4 md:grid-cols-[1fr_1.25fr_1fr] md:gap-5">
        <div className="hidden md:block md:pt-14" data-depth="-14">
          <LurechatMock />
        </div>
        <div data-depth="8">
          <LuredashMock />
        </div>
        <div className="hidden md:block md:pt-24" data-depth="-20">
          <MeimateMock />
        </div>
      </div>
    </div>
  );
}
