import { useEffect, useRef } from 'react';

/**
 * "Ink in water" — soft colour washes drifting and recombining on a deep base.
 * Rendered at a low internal resolution and upscaled with a CSS blur, so it
 * stays smooth and gentle on battery. Respects prefers-reduced-motion.
 */

interface Blob {
  hue: number; // base hue
  sat: number;
  light: number;
  // drift parameters (fractions of the canvas)
  ox: number;
  oy: number;
  ax: number;
  ay: number;
  sx: number; // angular speed
  sy: number;
  phx: number; // phase
  phy: number;
  rad: number; // radius as fraction of min(w,h)
  radPulse: number;
  radSpeed: number;
}

const BLOBS: Blob[] = [
  { hue: 188, sat: 64, light: 46, ox: 0.30, oy: 0.32, ax: 0.16, ay: 0.12, sx: 0.045, sy: 0.037, phx: 0.0, phy: 1.1, rad: 0.62, radPulse: 0.10, radSpeed: 0.030 },
  { hue: 248, sat: 58, light: 48, ox: 0.70, oy: 0.40, ax: 0.18, ay: 0.16, sx: 0.033, sy: 0.052, phx: 2.0, phy: 0.4, rad: 0.70, radPulse: 0.12, radSpeed: 0.024 },
  { hue: 286, sat: 50, light: 50, ox: 0.50, oy: 0.70, ax: 0.20, ay: 0.14, sx: 0.041, sy: 0.029, phx: 3.4, phy: 2.2, rad: 0.58, radPulse: 0.10, radSpeed: 0.027 },
  { hue: 330, sat: 52, light: 50, ox: 0.34, oy: 0.74, ax: 0.15, ay: 0.17, sx: 0.028, sy: 0.046, phx: 1.3, phy: 3.0, rad: 0.50, radPulse: 0.12, radSpeed: 0.033 },
  { hue: 34, sat: 58, light: 48, ox: 0.74, oy: 0.74, ax: 0.13, ay: 0.13, sx: 0.050, sy: 0.034, phx: 4.2, phy: 1.7, rad: 0.42, radPulse: 0.10, radSpeed: 0.022 },
  { hue: 214, sat: 56, light: 46, ox: 0.50, oy: 0.24, ax: 0.22, ay: 0.10, sx: 0.036, sy: 0.040, phx: 0.7, phy: 4.0, rad: 0.55, radPulse: 0.11, radSpeed: 0.026 },
];

const BASE = '#070910';
const SCALE = 0.32; // internal render resolution (upscaled + blurred via CSS)
const FPS = 30;

export function FlowField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    const resize = () => {
      w = Math.max(1, Math.floor(window.innerWidth * SCALE));
      h = Math.max(1, Math.floor(window.innerHeight * SCALE));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let last = 0;
    const interval = 1000 / FPS;
    const t0 = Date.now();

    const draw = () => {
      // slow time, optionally frozen for reduced-motion
      const elapsed = reduced ? 6 : (Date.now() - t0) / 1000;
      const hueShift = reduced ? 0 : elapsed * 1.6; // gentle global hue drift

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = BASE;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'screen';
      const minDim = Math.min(w, h);
      for (const b of BLOBS) {
        const cx = (b.ox + Math.sin(elapsed * b.sx + b.phx) * b.ax) * w;
        const cy = (b.oy + Math.cos(elapsed * b.sy + b.phy) * b.ay) * h;
        const r = (b.rad + Math.sin(elapsed * b.radSpeed + b.phx) * b.radPulse) * minDim;
        const hue = (b.hue + hueShift) % 360;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, r));
        grad.addColorStop(0, `hsla(${hue}, ${b.sat}%, ${b.light}%, 0.55)`);
        grad.addColorStop(0.45, `hsla(${hue}, ${b.sat}%, ${b.light}%, 0.22)`);
        grad.addColorStop(1, `hsla(${hue}, ${b.sat}%, ${b.light}%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (reduced) return; // one frame is enough when motion is reduced
      raf = requestAnimationFrame(loop);
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (time - last < interval) return;
      last = time;
      draw();
    };

    if (reduced) {
      draw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className={className ?? 'flow-field'} aria-hidden="true" />;
}
