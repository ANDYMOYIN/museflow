// MuseFlow — Theme switcher (floating bottom-left button + panel)

import { useState } from 'react';
import { useThemeStore } from '../../stores/useThemeStore';
import { themes, themeOrder } from '../../lib/themes';
import type { ThemeId } from '../../types';

const accentDots: Record<ThemeId, string> = {
  minimal: '#c2853a',
  punk: '#e04070',
  scifi: '#40c8b0',
  space: '#5090d0',
  retro: '#d0a030',
  corridor: '#b08050',
};

export default function ThemeSwitcher() {
  const { theme, scene, setTheme, setScene, customAccent, setCustomAccent } = useThemeStore();
  const [open, setOpen] = useState(false);

  const themeDef = themes[theme];

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: 'fixed', bottom: 120, left: 24, zIndex: 'var(--layer-overlay)',
          width: 44, height: 44, borderRadius: '50%',
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          color: 'var(--tx-primary)', fontSize: 18, cursor: 'pointer',
          boxShadow: 'var(--shadow)', transition: 'all 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(12px)',
        }}
      >
        🎨
      </button>

      {/* Panel */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 'var(--layer-overlay)' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="glass-strong"
            style={{
              position: 'fixed', bottom: 175, left: 24, zIndex: 'var(--layer-menu)',
              width: 260, borderRadius: 'var(--radius-lg)',
              padding: 20, boxShadow: '0 16px 48px oklch(0 0 0 / 0.2)',
            }}
          >
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-primary)', marginBottom: 12 }}>主题</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {themeOrder.map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                    borderRadius: 'var(--radius)', border: 'none',
                    background: theme === t ? 'var(--accent-dim)' : 'transparent',
                    color: theme === t ? 'var(--accent)' : 'var(--tx-secondary)',
                    fontWeight: theme === t ? 700 : 400, fontSize: 13, cursor: 'pointer',
                    fontFamily: 'inherit', width: '100%', textAlign: 'left',
                  }}
                >
                  <span style={{ width: 16, height: 16, borderRadius: '50%', background: accentDots[t], flexShrink: 0 }} />
                  {themes[t].nameZh}
                </button>
              ))}
            </div>

            {/* Scene selector */}
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-primary)', marginTop: 16, marginBottom: 8 }}>场景</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {themeDef.scenes.map(s => (
                <button
                  key={s.id}
                  onClick={() => setScene(s.id)}
                  style={{
                    padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: 'none',
                    background: scene === s.id ? 'var(--accent-ghost)' : 'transparent',
                    color: scene === s.id ? 'var(--accent)' : 'var(--tx-muted)',
                    fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  }}
                >
                  {s.nameZh}
                </button>
              ))}
            </div>

            {/* Color picker */}
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-primary)', marginTop: 16, marginBottom: 8 }}>强调色</h4>
            <input
              type="color"
              value={customAccent || accentDots[theme]}
              onChange={e => setCustomAccent(e.target.value)}
              style={{ width: '100%', height: 32, borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
            />
          </div>
        </div>
      )}
    </>
  );
}
