"use client";

import { useEffect, useRef } from "react";

/**
 * Hero 動態：「吸引力場」— 原生 WebGL 片段著色器（約 3KB，不載 three.js）。
 * 等高線般的細線被指標位置吸引彎曲；閒置後才初始化，不擋 LCP。
 * 離開畫面或分頁隱藏時暫停；prefers-reduced-motion 只畫一張靜態畫面。
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPull;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p = uv; p.x *= uRes.x / uRes.y;
  vec2 m = uPointer; m.x *= uRes.x / uRes.y;

  float t = uTime * 0.045;
  // 指標的吸引：越靠近越把場拉向它
  vec2 d = p - m;
  float r = length(d);
  float pull = uPull * 0.22 * exp(-r * 2.4);
  vec2 q = p - normalize(d + 1e-4) * pull;

  float f = fbm(q * 1.6 + vec2(t, -t * 0.6));
  f += 0.35 * fbm(q * 3.2 - vec2(t * 0.8, t));
  f += 0.55 * exp(-r * 3.0) * uPull;

  // 等高線
  float bands = 26.0;
  float dist = 0.5 - abs(fract(f * bands) - 0.5);
  float line = 1.0 - smoothstep(0.0, 0.07, dist);

  vec3 base = vec3(0.149, 0.137, 0.129);
  vec3 lure = vec3(1.0, 0.42, 0.17);
  vec3 gold = vec3(0.867, 0.667, 0.38);
  float glow = smoothstep(1.3, 0.0, length(p - vec2(uRes.x/uRes.y * 0.78, 0.72)));
  vec3 lineCol = mix(gold, lure, clamp(glow + exp(-r * 2.0) * 0.8, 0.0, 1.0));
  float fade = smoothstep(0.0, 0.55, uv.x) * (0.55 + 0.45 * uv.y);
  vec3 col = base + lure * 0.16 * glow * glow;
  col += lineCol * line * 0.42 * fade;
  gl_FragColor = vec4(col, 1.0);
}
`;

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

export function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let raf = 0;

    const start = () => {
      if (disposed) return;
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uRes = gl.getUniformLocation(prog, "uRes");
      const uTime = gl.getUniformLocation(prog, "uTime");
      const uPointer = gl.getUniformLocation(prog, "uPointer");
      const uPull = gl.getUniformLocation(prog, "uPull");

      const reduced = !document.documentElement.classList.contains("motion");
      const mobile = matchMedia("(max-width: 767px)").matches;
      const scale = Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5) * (mobile ? 0.6 : 0.75);

      const resize = () => {
        const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
        const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uRes, w, h);
      };
      resize();

      const pointer = { x: 0.72, y: 0.6, tx: 0.72, ty: 0.6, pull: 0.6, tpull: 0.6 };
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        pointer.tx = (e.clientX - r.left) / r.width;
        pointer.ty = 1 - (e.clientY - r.top) / r.height;
        pointer.tpull = 1;
      };
      const onLeave = () => {
        pointer.tx = 0.72;
        pointer.ty = 0.6;
        pointer.tpull = 0.6;
      };
      const host = canvas.parentElement!;
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);

      let visible = true;
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !reduced) loop(performance.now());
      });
      io.observe(canvas);
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      const t0 = performance.now();
      const draw = (now: number) => {
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
        pointer.pull += (pointer.tpull - pointer.pull) * 0.04;
        gl.uniform1f(uTime, reduced ? 12 : (now - t0) / 1000 + 12);
        gl.uniform2f(uPointer, pointer.x, pointer.y);
        gl.uniform1f(uPull, pointer.pull);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const loop = (now: number) => {
        cancelAnimationFrame(raf);
        if (disposed || !visible || document.hidden) return;
        draw(now);
        raf = requestAnimationFrame(loop);
      };
      const onVis = () => !document.hidden && !reduced && loop(performance.now());
      document.addEventListener("visibilitychange", onVis);

      draw(performance.now());
      canvas.style.opacity = "1";
      if (!reduced) loop(performance.now());

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", onVis);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    let cleanup = () => {};
    const hasIdle = "requestIdleCallback" in window;
    const id = hasIdle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 600);
    return () => {
      disposed = true;
      if (hasIdle) window.cancelIdleCallback(id);
      else clearTimeout(id);
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1600ms] ease-out"
    />
  );
}
