/**
 * 輕量 60fps 互動引擎（動態 import，瀏覽器閒置載入，絕不擋 LCP；prefers-reduced-motion 停用）
 *
 * 設計重點：
 * 1. 零延遲滑鼠跟隨：保留原生精準游標，柔光與卡片聚光在 pointermove 事件內 1:1 即時更新，絕不拖尾延遲。
 * 2. iPhone 與行動裝置絕對順暢：僅保留 IntersectionObserver CSS 淡入與合成器 transform 動畫，不掛載多餘 rAF。
 * 3. 所有進場動畫只動 transform 與 opacity（不用 filter: blur），無版面重排。
 */
import { animate, inView, scroll } from "motion";
import { pointer } from "./pointer";

const EASE = [0.16, 1, 0.3, 1] as const;
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

let globalMounted = false;
let bloomEls: HTMLElement[] = [];
let depthEls: HTMLElement[] = [];
let heroVisible = true;

export function mountGlobal() {
  if (globalMounted) return;
  globalMounted = true;
  const fine = finePointer();
  const html = document.documentElement;

  const onVis = () => {
    html.classList.toggle("page-hidden", document.hidden);
  };
  document.addEventListener("visibilitychange", onVis);
  onVis();

  // 僅站內換頁才啟用 page-enter，首次進站不播以保護 LCP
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

  // 頂部閱讀進度條（僅桌機與支援硬體合成時啟動）
  if (fine) {
    const rail = document.createElement("div");
    rail.className = "scroll-rail";
    rail.setAttribute("aria-hidden", "true");
    document.body.append(rail);
    scroll(animate(rail, { transform: ["scaleX(0)", "scaleX(1)"] }, { ease: "linear" }));
  }

  // 行動裝置不啟動滑鼠跟隨與游標柔光，確保 iPhone 60fps 零耗電
  if (!fine) return;

  const halo = document.createElement("div");
  halo.className = "pointer-halo";
  halo.setAttribute("aria-hidden", "true");
  document.body.append(halo);

  // 1:1 即時跟隨（零延遲）：pointermove 同步更新柔光與景深，不經過多幀慢速拖尾
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const nx = e.clientX / innerWidth - 0.5;
    const ny = e.clientY / innerHeight - 0.5;
    pointer.tx = nx + 0.5;
    pointer.ty = ny + 0.5;
    pointer.source = "mouse";

    halo.dataset.on = "1";
    halo.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

    if (heroVisible) {
      for (const el of depthEls) {
        const d = Number(el.dataset.depth) || 0;
        el.style.transform = `translate3d(${(nx * d).toFixed(1)}px, ${(ny * d).toFixed(1)}px, 0)`;
      }
      for (const b of bloomEls) {
        if (b.dataset.bloom === "hero") {
          const d = Number(b.dataset.depth) || 0;
          b.style.transform = `translate3d(${(nx * d * 2.1).toFixed(1)}px, ${(ny * d * 2.1).toFixed(1)}px, 0)`;
        }
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    delete halo.dataset.on;
  });
}

export function mount(root: Document): () => void {
  const fine = finePointer();
  const cleanups: (() => void)[] = [
    glows(root, fine),
    reveals(root),
    counters(root),
    marquee(root, fine),
  ];
  if (fine) cleanups.push(parallax(root), spotlight(root), magnetic(root), tilt(root));
  return () => cleanups.forEach((c) => c());
}

const inViewport = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top < innerHeight * 0.96 && r.bottom > 0;
};

function glows(root: Document, fine: boolean) {
  const glowIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "";
    }
  });
  root.querySelectorAll<HTMLElement>("[data-glow-stage]").forEach((el) => {
    if (el.dataset.glowStage !== "ambient") glowIO.observe(el);
  });

  if (!fine) return () => glowIO.disconnect();

  bloomEls = [...root.querySelectorAll<HTMLElement>("[data-bloom]")];
  depthEls = [...root.querySelectorAll<HTMLElement>("[data-depth]:not([data-bloom])")];
  const heroEl = root.querySelector("[data-hero]");
  heroVisible = true;

  if (!heroEl) {
    return () => {
      glowIO.disconnect();
      bloomEls = [];
      depthEls = [];
    };
  }

  const heroIO = new IntersectionObserver(([e]) => {
    heroVisible = !!e?.isIntersecting;
  });
  heroIO.observe(heroEl);

  return () => {
    heroIO.disconnect();
    glowIO.disconnect();
    bloomEls = [];
    depthEls = [];
  };
}

function reveals(root: Document) {
  const queue = new Set<HTMLElement>();
  let flushing = 0;

  const flush = () => {
    flushing = 0;
    const batch = [...queue].sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    queue.clear();
    batch.forEach((el, i) => {
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", `${Math.min(i, 4) * 65}ms`);
      }
      el.removeAttribute("data-pending");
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
    { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
  );

  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    if (el.dataset.revealed) return;
    el.dataset.revealed = "1";
    if (inViewport(el)) return;
    el.setAttribute("data-pending", "");
    io.observe(el);
  });

  return () => {
    io.disconnect();
    cancelAnimationFrame(flushing);
  };
}

function counters(root: Document) {
  const stops: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const n = Number(el.dataset.count) || 0;
    const pad = el.dataset.pad === "2";
    stops.push(
      inView(el, () => {
        animate(0, n, {
          duration: 1.25,
          ease: EASE,
          onUpdate: (v) => {
            const val = Math.round(v);
            el.textContent = pad && val < 10 ? `0${val}` : String(val);
          },
        });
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
    const dist = Math.round(k * 260);
    const anim = animate(
      el,
      { transform: [`translate3d(0,${-dist}px,0)`, `translate3d(0,${dist}px,0)`] },
      { ease: "linear" },
    );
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
    boost = lerp(boost, 0, 0.08);
    for (const t of tracks) {
      const a = t.getAnimations()[0];
      if (a) a.playbackRate = 1 + boost;
    }
    raf = Math.abs(boost) > 0.01 ? requestAnimationFrame(apply) : 0;
  };

  const onScroll = () => {
    const dy = scrollY - lastY;
    lastY = scrollY;
    boost = Math.max(-4, Math.min(4, boost + dy * 0.04));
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
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  root.addEventListener("pointermove", onMove, { passive: true });
  return () => root.removeEventListener("pointermove", onMove);
}

function magnetic(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    if (el.closest(".admin")) return;
    const k = Number(el.dataset.magnetic) || 0.22;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * k;
      const y = (e.clientY - r.top - r.height / 2) * k;
      el.style.transitionDuration = "90ms";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    const leave = () => {
      el.style.transitionDuration = "420ms";
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
      el.style.transitionDuration = "";
    });
  });
  return () => offs.forEach((o) => o());
}

function tilt(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let lift = 0;
    let tl = 0;
    let raf = 0;
    const MAX = 5;

    const tick = () => {
      cx = lerp(cx, tx, 0.32);
      cy = lerp(cy, ty, 0.32);
      lift = lerp(lift, tl, 0.32);
      el.style.transform = `perspective(1100px) rotateX(${(-cy * MAX).toFixed(2)}deg) rotateY(${(cx * MAX).toFixed(2)}deg) translate3d(0, ${(-4 * lift).toFixed(2)}px, 0)`;
      if (Math.abs(cx - tx) + Math.abs(cy - ty) + Math.abs(lift - tl) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        if (!tl) el.style.transform = "";
      }
    };

    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      tl = 1;
      run();
    };

    const leave = () => {
      tx = ty = tl = 0;
      run();
    };

    el.addEventListener("pointermove", move, { passive: true });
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
