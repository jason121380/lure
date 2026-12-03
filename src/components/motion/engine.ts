/**
 * 互動引擎（動態 import，瀏覽器閒置後才載入，不擋 LCP；prefers-reduced-motion 時整包不載入）
 *
 * 手機（沒有精準指標，含 iOS Safari）只保留便宜的效果：
 * - 不建立游標與游標光暈、不聽觸控／陀螺儀、沒有 3D 傾斜／spotlight／磁吸／逐字拆字／捲動視差
 * - 進場只有 CSS opacity＋transform 淡入；大光暈只剩 CSS transform 漂移
 * - 全站沒有 scroll 監聽：進場、暫停都用 IntersectionObserver
 * - 畫面外的光暈與跑馬燈暫停（IO），分頁在背景時全部暫停（visibilitychange → html.page-hidden）
 *
 * 全站常駐（mountGlobal，只裝一次）
 * - 自訂游標（桌機）：小點 1:1 即時（事件內直接設位置）、外圈與光暈輕微跟隨（約 50ms 追上）
 * - 大光暈 [data-bubble]（桌機）：輕微跟滑鼠，移動中才加 data-moving（will-change）
 * - hero 文字 [data-depth] 的景深視差（桌機）
 * - 站內連結點擊時標記 html.navd，讓 template 的換頁轉場只在換頁時播放
 *
 * 每頁掃描（mount，換頁重跑）
 * - [data-reveal]   捲動進場（批次 stagger；預設 blur-in，="scale" 為放大進場）
 * - [data-split]    標題逐字揭露（桌機）
 * - [data-count]    數字從 0 跑上來
 * - [data-parallax] 捲動視差（桌機；Motion scroll()，瀏覽器支援時走 ScrollTimeline）
 * - [data-marquee]  畫面外暫停；桌機在畫面內時依捲動速度加速
 * - [data-tilt]     卡片 3D 傾斜＋游標位置橘色反光（桌機）
 * - [data-spotlight] 卡片游標柔光（桌機）
 * - .btn / [data-magnetic] 磁吸按鈕（桌機）
 *
 * 只動 transform／translate／opacity／CSS 變數；每個 rAF 迴圈在靜止後自動停下。
 */
import { animate, inView, scroll, stagger } from "motion";
import { pointer } from "./pointer";

const EASE = [0.22, 1, 0.36, 1] as const;
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ------------------------------------------------------------------ */
/* 全站常駐                                                            */
/* ------------------------------------------------------------------ */

let depthEls: HTMLElement[] = [];
let heroVisible = true;

/** 泡泡：base 是沒有位移時的中心（fixed：視窗座標；其他：頁面座標） */
type Bubble = { el: HTMLElement; fixed: boolean; depth: number; bx: number; by: number; r: number; ox: number; oy: number };
let bubbles: Bubble[] = [];
const measureBubbles = (els: HTMLElement[]) =>
  els
    .filter((el) => el.offsetParent !== null || el.dataset.bubble === "fixed")
    .map((el) => {
      const prev = bubbles.find((b) => b.el === el);
      const ox = prev?.ox ?? 0;
      const oy = prev?.oy ?? 0;
      const r = el.getBoundingClientRect();
      const fixed = el.dataset.bubble === "fixed";
      return {
        el,
        fixed,
        depth: Number(el.dataset.depth) || 0,
        bx: r.left + r.width / 2 - ox,
        by: r.top + r.height / 2 - oy,
        r: r.width / 2,
        ox,
        oy,
      };
    });
let remeasure: () => void = () => {};
let wake: () => void = () => {};
let globalMounted = false;

export function mountGlobal() {
  if (globalMounted) return;
  globalMounted = true;
  const fine = finePointer();
  const html = document.documentElement;

  // 分頁在背景：CSS 動畫全部暫停
  const onVis = () => {
    html.classList.toggle("page-hidden", document.hidden);
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", onVis);
  onVis();

  // 換頁轉場：點站內連結時才開啟（首次載入不播，保護 LCP）
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) html.classList.add("navd");
    },
    { capture: true },
  );

  // 手機：到此為止。沒有游標、沒有指標跟隨、沒有 rAF 迴圈（光暈只剩 CSS 漂移）
  if (!fine) return;

  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  glow.setAttribute("aria-hidden", "true");
  glow.innerHTML = "<i></i>";
  document.body.append(glow);

  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  ring.innerHTML = "<i></i>";
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  for (const el of [ring, dot]) {
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
  }

  // 實際指標（px）與平滑後的位置
  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx, ry = my; // 外圈
  let gx = mx, gy = my; // 光暈
  let ax = 0, ay = 0; // 景深（-0.5..0.5）
  let raf = 0;

  const setTarget = (x: number, y: number, source: typeof pointer.source) => {
    mx = x;
    my = y;
    pointer.tx = x / innerWidth;
    pointer.ty = y / innerHeight;
    pointer.source = source;
    wake();
  };

  // 依實際經過時間換算追隨係數：60Hz、120Hz 螢幕追上的時間一樣
  let last = 0;
  const ease = (base: number, dt: number) => 1 - (1 - base) ** (dt / 16.67);
  const tick = (now: number) => {
    const dt = last ? Math.min(64, now - last) : 16.67;
    last = now;
    // 外圈、游標光暈：很輕微的跟隨，約 50ms 內追上（3 幀後只剩約 1 成距離）
    const kr = ease(0.5, dt);
    const kg = ease(0.45, dt);
    rx = lerp(rx, mx, kr);
    ry = lerp(ry, my, kr);
    gx = lerp(gx, mx, kg);
    gy = lerp(gy, my, kg);
    ax = lerp(ax, pointer.tx - 0.5, 0.06);
    ay = lerp(ay, pointer.ty - 0.5, 0.06);

    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
    // 光暈：景深＋輕微跟著滑鼠（沒有捲動視差，不讀 scrollY）
    let bubbleMoving = false;
    const follow = pointer.source === "mouse";
    for (const b of bubbles) {
      if (!b.fixed && !heroVisible) continue;
      let x = ax * b.depth * 1.2;
      let y = ay * b.depth * 1.2;
      if (follow) {
        // 往指標方向挪一點點（上限 90px），大光暈不會被拉走；base 是量測當下的視窗座標
        x += Math.max(-90, Math.min(90, (gx - b.bx) * 0.08));
        y += Math.max(-90, Math.min(90, (gy - b.by) * 0.08));
      }
      b.ox = lerp(b.ox, x, 0.08);
      b.oy = lerp(b.oy, y, 0.08);
      const m = Math.abs(b.ox - x) + Math.abs(b.oy - y) > 0.15;
      b.el.style.translate = `${b.ox.toFixed(2)}px ${b.oy.toFixed(2)}px`;
      // will-change 只給正在動的光暈
      if (m) b.el.dataset.moving = "";
      else delete b.el.dataset.moving;
      if (m) bubbleMoving = true;
    }
    if (heroVisible) {
      for (const el of depthEls) {
        const d = Number(el.dataset.depth) || 0;
        el.style.translate = `${(ax * d).toFixed(2)}px ${(ay * d).toFixed(2)}px`;
      }
    }
    const moving =
      bubbleMoving ||
      Math.abs(rx - mx) + Math.abs(ry - my) > 0.2 ||
      Math.abs(gx - mx) + Math.abs(gy - my) > 0.2 ||
      Math.abs(ax - (pointer.tx - 0.5)) + Math.abs(ay - (pointer.ty - 0.5)) > 0.0005;
    raf = moving && !document.hidden ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  wake = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  {
    // ---- 桌機：滑鼠 ----
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        if (!html.classList.contains("has-cursor")) {
          html.classList.add("has-cursor");
          rx = gx = e.clientX;
          ry = gy = e.clientY;
        }
        glow.dataset.on = ring.dataset.on = dot.dataset.on = "1";
        // 小圓點 1:1 即時：在事件裡直接設 transform，不 lerp、不等下一幀
        dot.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
        setTarget(e.clientX, e.clientY, "mouse");
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => {
      delete ring.dataset.on;
      delete dot.dataset.on;
      delete glow.dataset.on;
    });
    addEventListener("pointerdown", () => (ring.dataset.press = "1"), { passive: true });
    addEventListener("pointerup", () => delete ring.dataset.press, { passive: true });
    // 滑過可互動元素：外圈放大變色；輸入框時讓位給原生游標
    document.addEventListener("pointerover", (e) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      let state = "";
      if (t.closest("input, textarea, select, [contenteditable]")) state = "text";
      else if (t.closest(".btn-lure")) state = "cta";
      else if (t.closest("a, button, summary, label, [role=button], [data-cursor]")) state = "link";
      else if (t.closest("[data-tilt]")) state = "card";
      ring.dataset.state = dot.dataset.state = glow.dataset.state = state;
    });
  }

  let rt = 0;
  remeasure = () => {
    bubbles = measureBubbles([...document.querySelectorAll<HTMLElement>("[data-bubble]")]);
    wake();
  };
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = window.setTimeout(remeasure, 200);
  });

  wake();
}

/* ------------------------------------------------------------------ */
/* 每頁                                                                */
/* ------------------------------------------------------------------ */

export function mount(root: Document): () => void {
  const fine = finePointer();
  const cleanups: (() => void)[] = [hero(root, fine), reveals(root, fine), counters(root), marquee(root, fine)];
  // 重運算效果只給桌機；手機標題跟著所在區塊一起淡入
  if (fine) cleanups.push(splits(root), parallax(root), spotlight(root), magnetic(root), tilt(root));
  return () => cleanups.forEach((c) => c());
}

const inViewport = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top < innerHeight * 0.95 && r.bottom > 0;
};

function hero(root: Document, fine: boolean) {
  // 光暈容器離開畫面就暫停 CSS 漂移（fixed 的全站光暈一直在畫面上，不用看）
  const glowIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "";
    }
  });
  root.querySelectorAll<HTMLElement>(".bubbles:not(.bubbles-fixed)").forEach((el) => glowIO.observe(el));
  if (!fine) return () => glowIO.disconnect();

  depthEls = [...root.querySelectorAll<HTMLElement>("[data-depth]:not([data-bubble])")];
  remeasure();
  const heroEl = root.querySelector("[data-hero]");
  heroVisible = true;
  wake();
  if (!heroEl) {
    return () => {
      glowIO.disconnect();
      depthEls = [];
    };
  }
  const io = new IntersectionObserver(([e]) => {
    heroVisible = !!e?.isIntersecting;
    if (heroVisible) wake();
  });
  io.observe(heroEl);
  return () => {
    io.disconnect();
    glowIO.disconnect();
    depthEls = [];
  };
}

function reveals(root: Document, fine: boolean) {
  const queue = new Set<HTMLElement>();
  let flushing = 0;
  // 同一批進畫面的元素依 DOM 順序 stagger
  const flush = () => {
    flushing = 0;
    const batch = [...queue].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    queue.clear();
    batch.forEach((el, i) => {
      if (!fine) {
        // 手機：簡單淡入（CSS transition，只動 opacity／transform，合成器處理）
        el.style.transitionDelay = `${Math.min(i, 4) * 70}ms`;
        el.removeAttribute("data-pending");
        return;
      }
      const scale = el.dataset.reveal === "scale";
      el.removeAttribute("data-pending");
      const kf: Record<string, string[] | number[]> = {
        opacity: [0, 1],
        translate: scale ? ["0 36px", "0 0"] : ["0 28px", "0 0"],
      };
      if (scale) kf.scale = ["0.92", "1"];
      if (!scale) kf.filter = ["blur(10px)", "blur(0px)"];
      animate(el, kf, { duration: scale ? 1 : 0.9, delay: i * 0.09, ease: EASE }).then(() => {
        el.style.removeProperty("filter");
        el.style.removeProperty("translate");
        el.style.removeProperty("scale");
      });
    });
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        queue.add(e.target as HTMLElement);
        io.unobserve(e.target);
      }
      if (queue.size && !flushing) flushing = requestAnimationFrame(flush);
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
  );
  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    if (el.dataset.revealed) return;
    el.dataset.revealed = "1";
    if (inViewport(el)) return; // 已在畫面中：不隱藏，避免閃爍
    el.setAttribute("data-pending", "");
    io.observe(el);
  });
  return () => {
    io.disconnect();
    cancelAnimationFrame(flushing);
  };
}

function splitChars(el: HTMLElement) {
  const label = el.textContent?.replace(/\s+/g, " ").trim() ?? "";
  if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", label);
  const chars: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const tok of child.textContent?.match(/[A-Za-z0-9][A-Za-z0-9.'’-]*|\s+|./gu) ?? []) {
          if (/^\s+$/.test(tok)) {
            frag.append(tok);
            continue;
          }
          const word = document.createElement("span");
          word.className = "whitespace-nowrap";
          word.setAttribute("aria-hidden", "true");
          for (const ch of tok) {
            const s = document.createElement("span");
            s.className = "ch-s";
            s.textContent = ch;
            word.append(s);
            chars.push(s);
          }
          frag.append(word);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== "BR") {
        walk(child);
      }
    }
  };
  walk(el);
  return chars;
}

function splits(root: Document) {
  const stops: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = "1";
    if (inViewport(el)) return; // 已在畫面中就不重播
    const chars = splitChars(el);
    for (const c of chars) c.style.opacity = "0";
    stops.push(
      inView(
        el,
        () => {
          const kf: Record<string, string[] | number[]> = {
            opacity: [0, 1],
            transform: ["translate3d(0,0.55em,0) rotate(8deg)", "translate3d(0,0,0) rotate(0deg)"],
          };
          kf.filter = ["blur(8px)", "blur(0px)"];
          animate(chars, kf, { duration: 0.8, delay: stagger(Math.min(0.035, 0.6 / chars.length)), ease: EASE });
        },
        { margin: "0px 0px -10% 0px" },
      ),
    );
  });
  return () => stops.forEach((s) => s());
}

function counters(root: Document) {
  const stops: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const n = Number(el.dataset.count) || 0;
    stops.push(
      inView(el, () => {
        animate(0, n, { duration: 1.6, ease: EASE, onUpdate: (v) => (el.textContent = String(Math.round(v))) });
      }),
    );
  });
  return () => stops.forEach((s) => s());
}

function parallax(root: Document) {
  const stops: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
    const k = Number(el.dataset.parallax) || 0;
    if (!k) return;
    const dist = Math.round(k * 400);
    const anim = animate(el, { transform: [`translate3d(0,${-dist}px,0)`, `translate3d(0,${dist}px,0)`] }, { ease: "linear" });
    stops.push(scroll(anim, { target: el, offset: ["start end", "end start"] }));
  });
  return () => stops.forEach((s) => s());
}

function marquee(root: Document, fine: boolean) {
  const boxes = [...root.querySelectorAll<HTMLElement>("[data-marquee]")];
  if (!boxes.length) return () => {};
  const tracks = boxes.flatMap((b) => [...b.querySelectorAll<HTMLElement>(".marquee-track")]);
  let lastY = 0;
  let boost = 0;
  let raf = 0;
  let listening = false;
  const apply = () => {
    boost = lerp(boost, 0, 0.06);
    for (const t of tracks) {
      const a = t.getAnimations()[0];
      if (a) a.playbackRate = 1 + boost;
    }
    raf = Math.abs(boost) > 0.01 ? requestAnimationFrame(apply) : 0;
  };
  // 只讀 scrollY（不觸發 layout），而且只在跑馬燈出現在畫面上時才監聽
  const onScroll = () => {
    const dy = scrollY - lastY;
    lastY = scrollY;
    boost = Math.max(-6, Math.min(6, boost + dy * 0.06));
    if (!raf) raf = requestAnimationFrame(apply);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "";
    }
    const anyVisible = boxes.some((b) => !b.hasAttribute("data-paused"));
    if (fine && anyVisible && !listening) {
      lastY = scrollY;
      addEventListener("scroll", onScroll, { passive: true });
      listening = true;
    } else if ((!anyVisible || !fine) && listening) {
      removeEventListener("scroll", onScroll);
      listening = false;
    }
  });
  boxes.forEach((b) => io.observe(b));
  return () => {
    io.disconnect();
    if (listening) removeEventListener("scroll", onScroll);
    cancelAnimationFrame(raf);
  };
}

function spotlight(root: Document) {
  const onMove = (e: PointerEvent) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>("[data-spotlight]");
    if (!el || el.hasAttribute("data-tilt")) return; // tilt 卡片在 tilt() 裡一起更新
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  root.addEventListener("pointermove", onMove, { passive: true });
  return () => root.removeEventListener("pointermove", onMove);
}

function magnetic(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>(".btn, [data-magnetic]").forEach((el) => {
    if (el.closest(".admin")) return;
    const k = Number(el.dataset.magnetic) || 0.3;
    el.style.transition =
      "transform .7s cubic-bezier(.22,1,.36,1), background-color .4s cubic-bezier(.22,1,.36,1), border-color .4s cubic-bezier(.22,1,.36,1), box-shadow .4s cubic-bezier(.22,1,.36,1)";
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * k;
      const y = (e.clientY - r.top - r.height / 2) * k;
      el.style.transform = `translate3d(${x}px,${y}px,0) scale(1.04)`;
    };
    const leave = () => (el.style.transform = "");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
      el.style.transition = "";
    });
  });
  return () => offs.forEach((o) => o());
}

function tilt(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
    let tx = 0, ty = 0, cx = 0, cy = 0, lift = 0, tl = 0;
    let raf = 0;
    const MAX = 7;
    const tick = () => {
      cx = lerp(cx, tx, 0.12);
      cy = lerp(cy, ty, 0.12);
      lift = lerp(lift, tl, 0.12);
      el.style.transform = `perspective(1000px) rotateX(${(-cy * MAX).toFixed(3)}deg) rotateY(${(cx * MAX).toFixed(3)}deg) translate3d(0,${(-6 * lift).toFixed(2)}px,0) scale(${(1 + 0.015 * lift).toFixed(4)})`;
      if (Math.abs(cx - tx) + Math.abs(cy - ty) + Math.abs(lift - tl) > 0.001) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        if (!tl) el.style.transform = "";
      }
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tx = px - 0.5;
      ty = py - 0.5;
      tl = 1;
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      run();
    };
    const leave = () => {
      tx = ty = tl = 0;
      run();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    });
  });
  return () => offs.forEach((o) => o());
}
