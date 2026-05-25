// MuseFlow — Settings panel (visualizer mode, animation intensity, cursor toggle)

import { useMusicStore } from '../../stores/useMusicStore';
import { useThemeStore } from '../../stores/useThemeStore';
import type { VisualizerMode } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SettingsPanel({ open, onClose }: Props) {
  const visualizerMode = useMusicStore(s => s.visualizerMode);
  const setVisualizerMode = useMusicStore(s => s.setVisualizerMode);
  const animIntensity = useThemeStore(s => s.animationIntensity);
  const setAnimIntensity = useThemeStore(s => s.setAnimationIntensity);
  const cursorEnabled = useThemeStore(s => s.cursorEnabled);
  const setCursorEnabled = useThemeStore(s => s.setCursorEnabled);

  if (!open) return null;

  const modes: { id: VisualizerMode; label: string }[] = [
    { id: 'ripple-blocks', label: '波纹方块' },
    { id: 'diffusion-halo', label: '扩散光晕' },
    { id: 'particle-spectrum', label: '粒子频谱' },
  ];

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 'var(--layer-overlay)' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="glass-strong"
        style={{
          position: 'fixed',
          bottom: 175,
          left: 290,
          width: 260,
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: '0 16px 48px oklch(0 0 0 / 0.2)',
        }}
      >
        <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-primary)', marginBottom: 12 }}>设置</h4>

        {/* Visualizer mode */}
        <label style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>可视化</label>
        <div style={{ display: 'flex', gap: 4, marginTop: 6, marginBottom: 14 }}>
          {modes.map(m => (
            <button
              key={m.id}
              onClick={() => setVisualizerMode(m.id)}
              style={{
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: visualizerMode === m.id ? 'var(--accent-dim)' : 'transparent',
                color: visualizerMode === m.id ? 'var(--accent)' : 'var(--tx-muted)',
                fontSize: 11,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Animation intensity */}
        <label style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>动画强度</label>
        <input
          type="range"
          min="0"
          max="100"
          value={animIntensity * 100}
          onChange={e => setAnimIntensity(parseInt(e.target.value) / 100)}
          style={{ width: '100%', marginTop: 4, marginBottom: 14, accentColor: 'var(--accent)' }}
        />

        {/* Cursor toggle */}
        <label style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>光标特效</label>
        <button
          onClick={() => setCursorEnabled(!cursorEnabled)}
          style={{
            width: '100%',
            padding: '8px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            background: cursorEnabled ? 'var(--accent-dim)' : 'transparent',
            color: cursorEnabled ? 'var(--accent)' : 'var(--tx-muted)',
            fontSize: 12,
            cursor: 'pointer',
            fontFamily: 'inherit',
            marginTop: 4,
          }}
        >
          {cursorEnabled ? '✓ 开启' : '✗ 关闭'}
        </button>
      </div>
    </div>
  );
}
