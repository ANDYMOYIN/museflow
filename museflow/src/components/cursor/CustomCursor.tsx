// MuseFlow — Custom cursor (canvas-rendered, zero React re-renders)

import { useEffect, useRef } from 'react';
import { useThemeStore } from '../../stores/useThemeStore';

const PARTICLE_COUNT = 20;
const MAX_SIZE = 10;
const MAX_DIST = 80;

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

export default function CustomCursor() {
  const enabled = useThemeStore(s => s.cursorEnabled);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -100, y: -100 });
  const particlesRef = useRef<Particle[]>(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: -100, y: -100, tx: -100, ty: -100,
    }))
  );
  const rafRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = particlesRef.current;
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { x: mx, y: my } = mouseRef.current;

      // Update & draw trailing particles (draw first so dot is on top)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.tx += (mx - p.tx) * 0.1 + (i * 0.004);
        p.ty += (my - p.ty) * 0.1 + (i * 0.004);
        const dx = mx - p.tx;
        const dy = my - p.ty;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const factor = Math.max(0, 1 - dist / MAX_DIST);
        p.x = p.tx;
        p.y = p.ty;
        const size = factor * MAX_SIZE * (1 - i * 0.04);

        if (size > 0.3) {
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.5 * (1 - i / PARTICLE_COUNT) * factor;
          ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;

      // Glowing dot
      ctx.beginPath();
      ctx.arc(mx, my, 4, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 'var(--layer-cursor)',
      }}
    />
  );
}
