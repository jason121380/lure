/**
 * 互動引擎（動態 import，閒置後才載入）
 * - [data-reveal]       進場揭露（fade / mask / lines）
 * - [data-count]        數字滾動
 * - [data-magnetic]     磁吸按鈕
 * - [data-tilt]         卡片 3D 傾斜
 * - [data-parallax]     視差（GSAP ScrollTrigger）
 * - [data-hscroll]      桌機版釘選橫向捲動（案例）
 * - 游標跟隨（僅精確指標）
 * 全部只動 transform / opacity / clip-path，維持 60fps。
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export function mount(root: Document): () => void {
  const cleanups: (() => void)[] = [];
  cleanups.push(reveals(root));
  cleanups.push(counters(root));
  if (finePointer()) {
    cleanups.push(magnetic(root));
    cleanups.push(tilt(root));
    cleanups.push(cursor());
  }
  cleanups.push(scrollScenes(root));
  cleanups.push(progress());
  return () => cleanups.forEach((c) => c());
}

function inViewport(el: Element) {
  const r = el.getBoundingClientRect();
  return r.top < innerHeight * 0.92 && r.bottom > 0;
}

function reveals(root: Document) {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  // clip-path 完全遮住的元素不會觸發 IntersectionObserver，所以改觀察其父層
  const targets = new Map<Element, HTMLElement[]>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        targets.get(e.target)?.forEach((el) => el.removeAttribute("data-pending"));
        targets.delete(e.target);
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
  );
  for (const el of els) {
    // 已在畫面中的元素不再隱藏（避免閃爍），只處理下方內容
    if (inViewport(el) || el.dataset.revealed) continue;
    el.dataset.revealed = "1";
    el.setAttribute("data-pending", "");
    const target = el.dataset.reveal === "mask" || el.dataset.reveal === "lines" ? (el.parentElement ?? el) : el;
    if (!targets.has(target)) {
      targets.set(target, []);
      io.observe(target);
    }
    targets.get(target)!.push(el);
  }
  return () => io.disconnect();
}

function counters(root: Document) {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const final = el.textContent ?? "";
        const m = final.match(/^(\D*)([\d,]+)(.*)$/);
        if (!m) continue;
        const end = Number(m[2].replace(/,/g, ""));
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 2.2,
          ease: "expo.out",
          onUpdate: () => {
            const n = Math.round(obj.v);
            el.textContent = `${m[1]}${m[2].includes(",") ? n.toLocaleString("en-US") : n}${m[3]}`;
          },
          onComplete: () => {
            el.textContent = final;
          },
        });
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

function magnetic(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const strength = Number(el.dataset.magnetic || 0.35);
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { x: 0, y: 0 });
    });
  });
  return () => offs.forEach((o) => o());
}

function tilt(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
    const max = Number(el.dataset.tilt || 6);
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(0)`;
        el.style.setProperty("--gx", `${px * 100}%`);
        el.style.setProperty("--gy", `${py * 100}%`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  });
  return () => offs.forEach((o) => o());
}

let cursorEls: { dot: HTMLElement; ring: HTMLElement } | null = null;
function cursor() {
  if (!cursorEls) {
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    cursorEls = { dot, ring };
  }
  const { dot, ring } = cursorEls;
  document.documentElement.classList.add("has-cursor");
  const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
  const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
  const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
  const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });
  let shown = false;
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (!shown) {
      shown = true;
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
    }
    dx(e.clientX);
    dy(e.clientY);
    rx(e.clientX);
    ry(e.clientY);
    const t = (e.target as Element | null)?.closest?.("a,button,[data-cursor],summary,input,textarea,select,label");
    const label = t?.closest("[data-cursor]")?.getAttribute("data-cursor");
    ring.classList.toggle("is-hover", Boolean(t) && !label);
    ring.classList.toggle("is-label", Boolean(label));
    ring.textContent = label ?? "";
  };
  const hide = () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
  const show = () => shown && gsap.to([dot, ring], { opacity: 1, duration: 0.2 });
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", hide);
  document.addEventListener("pointerenter", show);
  return () => {
    window.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", hide);
    document.removeEventListener("pointerenter", show);
  };
}

function scrollScenes(root: Document) {
  const ctx = gsap.context(() => {
    root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
      const amount = Number(el.dataset.parallax || 12);
      gsap.fromTo(
        el,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      root.querySelectorAll<HTMLElement>("[data-hscroll]").forEach((section) => {
        const track = section.querySelector<HTMLElement>("[data-hscroll-track]");
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });
    });
  });
  const t = setTimeout(() => ScrollTrigger.refresh(), 400);
  return () => {
    clearTimeout(t);
    ctx.revert();
  };
}

function progress() {
  const bar = document.querySelector<HTMLElement>("[data-scroll-progress]");
  if (!bar) return () => {};
  let raf = 0;
  const update = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--p", String(max > 0 ? scrollY / max : 0));
    });
  };
  update();
  addEventListener("scroll", update, { passive: true });
  return () => removeEventListener("scroll", update);
}
