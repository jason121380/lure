/**
 * 互動引擎（動態 import，瀏覽器閒置後才載入；不用第三方動畫庫）
 * - [data-reveal]     進場：淡入＋上移＋去模糊（BlurFade）
 * - [data-spotlight]  卡片游標柔光
 * - [data-magnetic]   磁吸按鈕
 * - [data-tilt]       卡片輕微 3D 傾斜
 * 只動 transform / opacity / CSS 變數，維持 60fps。
 */
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export function mount(root: Document): () => void {
  const cleanups: (() => void)[] = [reveals(root)];
  if (finePointer()) cleanups.push(spotlight(root), magnetic(root), tilt(root));
  return () => cleanups.forEach((c) => c());
}

function reveals(root: Document) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).removeAttribute("data-pending");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
  );
  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    if (el.dataset.revealed) return;
    el.dataset.revealed = "1";
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.95 && r.bottom > 0) return; // 已在畫面中：不隱藏，避免閃爍
    el.setAttribute("data-pending", "");
    io.observe(el);
  });
  return () => io.disconnect();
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
    const k = Number(el.dataset.magnetic) || 0.25;
    el.style.transition = "transform .8s cubic-bezier(.22,1,.36,1)";
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * k}px,${(e.clientY - r.top - r.height / 2) * k}px,0)`;
    };
    const leave = () => (el.style.transform = "");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    });
  });
  return () => offs.forEach((o) => o());
}

function tilt(root: Document) {
  const offs: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
    el.style.transition = "transform .9s cubic-bezier(.22,1,.36,1)";
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1200px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-4px)`;
    };
    const leave = () => (el.style.transform = "");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  });
  return () => offs.forEach((o) => o());
}
