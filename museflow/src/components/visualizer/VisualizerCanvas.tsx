// MuseFlow — Visualizer canvas (3 modes)

import { useRef, useEffect } from 'react';
import { useMusicStore } from '../../stores/useMusicStore';
import { useThemeStore } from '../../stores/useThemeStore';

export default function VisualizerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visualizerMode = useMusicStore(s => s.visualizerMode);
  const isPlaying = useMusicStore(s => s.isPlaying);
  const animIntensity = useThemeStore(s => s.animationIntensity);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.parentElement?.offsetWidth || 400;
      canvas.height = canvas.parentElement?.offsetHeight || 200;
    };
    resize();
    window.addEventListener('resize', resize);

    let running = true;

    const draw = () => {
      if (!running) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#fff';
      const t = Date.now() / 1000;

      if (visualizerMode === 'ripple-blocks') {
        const cols = 32;
        const barW = w / cols;
        for (let i = 0; i < cols; i++) {
          let hh: number;
          if (isPlaying) {
            hh = Math.abs(Math.sin(t * 3 + i * 0.4 + Math.sin(i * 0.5))) * h * 0.6 * animIntensity + h * 0.08;
          } else {
            hh = Math.random() * h * 0.1 + h * 0.02;
          }
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.5 + (i / cols) * 0.5;
          ctx.shadowBlur = isPlaying ? 10 : 3;
          ctx.shadowColor = accent;
          ctx.fillRect(i * barW, h - hh, barW - 2, hh);
        }
      } else if (visualizerMode === 'diffusion-halo') {
        const cx = w / 2, cy = h / 2;
        for (let j = 0; j < 3; j++) {
          ctx.beginPath();
          const baseR = 60 + j * 30;
          const r = isPlaying ? baseR + Math.sin(t * 4 + j) * 20 * animIntensity : baseR + Math.sin(t * 1.5) * 8;
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = (0.5 - j * 0.12) * (isPlaying ? 1 : 0.4);
          ctx.lineWidth = 2 + j;
          ctx.shadowBlur = isPlaying ? 15 : 5;
          ctx.shadowColor = accent;
          ctx.stroke();
        }
      } else if (visualizerMode === 'particle-spectrum') {
        const bars = 50;
        for (let i = 0; i < bars; i++) {
          const x = (i / bars) * w;
          let amp: number;
          if (isPlaying) {
            amp = Math.abs(Math.sin(t * 5 + i * 0.3 + Math.sin(i * 0.2))) * h * 0.4 * animIntensity;
          } else {
            amp = Math.random() * h * 0.05;
          }
          const y = h / 2;
          ctx.beginPath();
          ctx.moveTo(x, y - amp);
          ctx.lineTo(x, y + amp);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = 0.3 + (i / bars) * 0.5;
          ctx.lineWidth = 2;
          ctx.shadowBlur = isPlaying ? 8 : 2;
          ctx.shadowColor = accent;
          ctx.stroke();
        }
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };

    draw();

    return () => {
      running = false;
      window.removeEventListener('resize', resize);
    };
  }, [visualizerMode, isPlaying, animIntensity]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '40%', pointerEvents: 'none', zIndex: 1 }}
    />
  );
}
