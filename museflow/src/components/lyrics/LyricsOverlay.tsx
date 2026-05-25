// MuseFlow — Lyrics overlay with real-time highlighting + fallback

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMusicStore } from '../../stores/useMusicStore';
import { api } from '../../lib/api';
import { esc } from '../../lib/format';
import type { LyricLine } from '../../types';

export default function LyricsOverlay() {
  const currentSong = useMusicStore(s => s.currentSong);
  const progress = useMusicStore(s => s.progress);
  const isPlaying = useMusicStore(s => s.isPlaying);
  const [lines, setLines] = useState<LyricLine[]>([]);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [opacity, setOpacity] = useState(0.85);
  const [fontSize, setFontSize] = useState(16);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch lyrics when song changes
  useEffect(() => {
    if (!currentSong) {
      setLines([]);
      setActiveIdx(-1);
      setError(false);
      return;
    }

    setLoading(true);
    setError(false);
    setLines([]);

    api.getLyrics(
      currentSong.title || '',
      currentSong.artist || '',
      currentSong.songmid || '',
      currentSong.hash || ''
    ).then(data => {
      if (data.lines?.length) {
        setLines(data.lines);
      } else {
        setError(true);
      }
      setLoading(false);
    }).catch(() => {
      setError(true);
      setLoading(false);
    });
  }, [currentSong?.id]);

  // Track current lyric line
  useEffect(() => {
    if (!lines.length) return;
    let idx = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if ((lines[i].time || 0) <= progress) {
        idx = i;
        break;
      }
    }
    if (idx !== activeIdx) setActiveIdx(idx);

    // Auto-scroll
    if (containerRef.current && idx >= 0) {
      const el = containerRef.current.children[idx] as HTMLElement;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [progress, lines, activeIdx]);

  if (!currentSong) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 130,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 5,
        width: '88%',
        maxWidth: 520,
        opacity,
        transition: 'opacity 0.3s',
      }}
    >
      {/* Controls bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 4,
        marginBottom: 10,
        paddingRight: 4,
      }}>
        <LyricCtrl label="A-" onClick={() => setFontSize(s => Math.max(11, s - 1))} />
        <LyricCtrl label="A+" onClick={() => setFontSize(s => Math.min(26, s + 1))} />
        <LyricCtrl label="α-" onClick={() => setOpacity(o => Math.max(0.3, o - 0.1))} />
        <LyricCtrl label="α+" onClick={() => setOpacity(o => Math.min(1, o + 0.1))} />
      </div>

      {/* Lyrics area */}
      <div
        ref={containerRef}
        style={{
          maxHeight: 150,
          overflow: 'hidden',
          textAlign: 'center',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
        }}
      >
        {/* Loading */}
        {loading && (
          <div style={{ color: 'var(--tx-muted)', fontSize: 13, padding: '20px 0' }}>
            加载歌词中...
          </div>
        )}

        {/* Error / no lyrics */}
        {error && !loading && (
          <div style={{
            color: 'var(--tx-secondary)',
            fontSize: 14,
            padding: '20px 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}>
            <span>♪</span>
            <span style={{ fontSize: 12, color: 'var(--tx-muted)' }}>
              {currentSong.title} · {currentSong.artist}
            </span>
            <span style={{ fontSize: 11, color: 'var(--tx-muted)', opacity: 0.6 }}>
              暂无歌词，纯音乐享受中
            </span>
          </div>
        )}

        {/* Lyrics lines */}
        {!loading && !error && lines.map((line, i) => {
          const active = i === activeIdx;
          const distance = Math.abs(i - activeIdx);
          return (
            <motion.div
              key={i}
              animate={{
                scale: active ? 1.06 : 1,
                opacity: active ? 1 : distance <= 2 ? 0.55 : Math.max(0.15, 0.55 - distance * 0.12),
              }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontSize: active ? fontSize + 2 : fontSize - 1,
                color: active ? 'var(--accent)' : 'var(--tx-secondary)',
                fontWeight: active ? 700 : 400,
                lineHeight: 2.3,
                cursor: 'default',
                textShadow: active ? '0 0 18px var(--accent-glow)' : 'none',
                padding: '1px 0',
              }}
            >
              {esc(line.text)}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function LyricCtrl({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 28,
        height: 24,
        borderRadius: 6,
        border: '1px solid var(--border-light)',
        background: 'var(--bg-glass)',
        color: 'var(--tx-muted)',
        fontSize: 11,
        cursor: 'pointer',
        fontFamily: 'inherit',
        backdropFilter: 'blur(8px)',
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.color = 'var(--tx-primary)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.color = 'var(--tx-muted)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
      }}
    >
      {label}
    </button>
  );
}
