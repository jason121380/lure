"use client";

import { useEffect, useRef } from "react";
import { pointer } from "./pointer";

/**
 * 首頁主視覺：Orrery 風格的橘色液態光帶（WebGL fragment shader）。
 * - 先畫 CSS 漸層當底（SSR 就有，不擋 LCP），閒置後才啟動 WebGL 淡入
 * - 低解析度渲染再放大（本來就是柔焦），離開畫面／分頁隱藏即停
 * - prefers-reduced-motion 時只畫一幀靜態
 * - 光帶會被游標（手機：手指／陀螺儀）吸過去：局部彎向指標、相位跟著水平位置流動
 */
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float mi;
// 光帶：沿 x 流動的正弦曲線，用距離做柔邊
float band(vec2 p, float off, float amp, float freq, float speed, float w, float ph){
  float y = off + amp*sin(p.x*freq + t*speed + ph) + amp*0.45*sin(p.x*freq*2.1 - t*speed*1.3 + off*7.0 - ph*0.6);
  float d = abs(p.y - y);
  return exp(-d*d / (w*w));
}
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p = vec2(uv.x * r.x / r.y, uv.y);
  vec3 cream = vec3(0.980, 0.965, 0.949);
  vec3 c1 = vec3(1.0, 0.420, 0.173);  // #FF6B2C
  vec3 c2 = vec3(1.0, 0.604, 0.361);  // #FF9A5C
  vec3 c3 = vec3(1.0, 0.698, 0.478);  // #FFB27A
  vec3 c4 = vec3(1.0, 0.824, 0.690);  // #FFD2B0
  // 指標：越靠近，光帶越往指標的高度彎過去
  vec2 mp = vec2(m.x * r.x / r.y, m.y);
  float dm = length(p - mp);
  float pull = exp(-dm*dm / 0.16) * mi;
  float ph = (m.x - 0.5) * 1.6 * mi;
  float b1 = band(p, mix(0.55, m.y, pull*0.45), 0.10, 2.2, 0.18, 0.075 + pull*0.03, ph);
  float b2 = band(p + vec2(0.4, 0.0), mix(0.50, m.y, pull*0.3), 0.13, 1.6, -0.14, 0.16, -ph*0.7);
  float b3 = band(p - vec2(0.9, 0.0), mix(0.62, m.y, pull*0.55), 0.08, 2.9, 0.11, 0.05 + pull*0.02, ph*1.3);
  vec3 col = cream;
  col = mix(col, c4, clamp(b2, 0.0, 1.0) * 0.85);
  col = mix(col, c3, clamp(b1, 0.0, 1.0) * 0.9);
  col = mix(col, c2, clamp(b1 * b1, 0.0, 1.0) * 0.8);
  col = mix(col, c1, clamp(b3, 0.0, 1.0) * 0.7);
  // 指標下方一團暖光
  col = mix(col, c2, exp(-dm*dm / 0.03) * 0.32 * mi);
  // 上緣與下緣淡回米白，接住上下內容
  float fade = smoothstep(0.08, 0.4, uv.y) * smoothstep(1.0, 0.8, uv.y);
  gl_FragColor = vec4(mix(cream, col, fade), 1.0);
}`;
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export function LightBand({ className = "", parallax }: { className?: string; parallax?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let stop = false;
    let cleanup = () => {};
    const start = () => {
      if (stop) return;
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(prog, "r");
      const uT = gl.getUniformLocation(prog, "t");
      const uM = gl.getUniformLocation(prog, "m");
      const uMi = gl.getUniformLocation(prog, "mi");
      // 指標位置平滑追隨（在畫布座標，y 朝上）
      let mx = 0.5, my = 0.5, mi = 0;
      const scale = 0.35; // 柔焦畫面，低解析度就夠
      const resize = () => {
        canvas.width = Math.max(2, Math.round(canvas.clientWidth * scale));
        canvas.height = Math.max(2, Math.round(canvas.clientHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      const t0 = performance.now() - 8000;
      const draw = (now: number) => {
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, (now - t0) / 1000);
        if (pointer.source !== "none") {
          const rect = canvas.getBoundingClientRect();
          const tx = (pointer.tx * innerWidth - rect.left) / Math.max(1, rect.width);
          const ty = 1 - (pointer.ty * innerHeight - rect.top) / Math.max(1, rect.height);
          mx += (tx - mx) * 0.06;
          my += (Math.min(1.3, Math.max(-0.3, ty)) - my) * 0.06;
          mi += (1 - mi) * 0.03;
        }
        gl.uniform2f(uM, mx, my);
        gl.uniform1f(uMi, mi);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const loop = (now: number) => {
        draw(now);
        if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(loop);
        else raf = 0;
      };
      const resume = () => {
        if (!raf && !reduce && visible && !document.hidden) raf = requestAnimationFrame(loop);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = !!e?.isIntersecting;
        resume();
      });
      io.observe(canvas);
      document.addEventListener("visibilitychange", resume);
      raf = requestAnimationFrame(loop);
      canvas.dataset.on = "1";
      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", resume);
      };
    };
    const ric = typeof window.requestIdleCallback === "function";
    const id = ric ? window.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 600);
    return () => {
      stop = true;
      if (ric) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      cleanup();
    };
  }, []);
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute overflow-hidden ${className}`} data-parallax={parallax}>
      {/* CSS 底圖：WebGL 啟動前（或不支援時）就是這個樣子 */}
      <div className="absolute inset-0 [background:radial-gradient(60%_45%_at_30%_58%,#ffb27a99,transparent_70%),radial-gradient(50%_40%_at_75%_52%,#ff9a5c88,transparent_70%),radial-gradient(70%_30%_at_55%_62%,#ffd2b0,transparent_75%)] [mask-image:linear-gradient(180deg,transparent,#000_25%,#000_55%,transparent_92%)]" />
      <canvas
        ref={ref}
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[2000ms] data-[on]:opacity-100 [mask-image:linear-gradient(180deg,transparent,#000_22%,#000_55%,transparent_92%)]"
      />
    </div>
  );
}
