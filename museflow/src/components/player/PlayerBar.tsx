// MuseFlow — Bottom player bar

import { useRef, useEffect } from 'react';
import { useMusicStore } from '../../stores/useMusicStore';
import { fmtTime, truncate } from '../../lib/format';
import ProgressTrack from './ProgressTrack';

export default function PlayerBar() {
  const { currentSong, isPlaying, volume, togglePlay, next, prev, setVolume } = useMusicStore();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = volume;
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    const url = `/api/music/stream/${currentSong.id}`;
    audio.src = url;
    audio.play().then(() => useMusicStore.getState().play()).catch(() => {});

    const onTime = () => useMusicStore.getState().setProgress(audio.currentTime);
    const onDur = () => useMusicStore.getState().setDuration(audio.duration);
    const onEnd = () => {
      useMusicStore.getState().pause();
      useMusicStore.getState().next();
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onDur);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onDur);
      audio.removeEventListener('ended', onEnd);
    };
  }, [currentSong?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying]);

  return (
    <div
      className="glass-strong"
      style={{
        gridColumn: 2,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 20,
        borderTop: '1px solid var(--border)',
        zIndex: 'var(--layer-panel)',
      }}
    >
      {/* Now Playing */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 180 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 'var(--radius)',
          background: 'linear-gradient(135deg, var(--bg-surface), var(--bg-elevated))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, boxShadow: '0 2px 8px oklch(0 0 0 / 0.08)',
          animation: isPlaying ? 'spin 3s linear infinite' : 'none',
        }}>
          ♫
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentSong ? truncate(currentSong.title, 20) : '未在播放'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', marginTop: 2 }}>
            {currentSong ? truncate(currentSong.artist, 15) : 'MuseFlow Radio'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <BarBtn icon="⏮" onClick={prev} />
        <button
          onClick={togglePlay}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--accent)', border: 'none', color: '#fff',
            fontSize: 14, cursor: 'pointer', transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <BarBtn icon="⏭" onClick={next} />
      </div>

      {/* Progress */}
      <div style={{ flex: 1, maxWidth: 400 }}>
        <ProgressTrack audioRef={audioRef} />
      </div>

      {/* Volume */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        <span style={{ fontSize: 14 }}>{volume > 0.5 ? '🔊' : volume > 0 ? '🔉' : '🔇'}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={volume * 100}
          onChange={e => setVolume(parseInt(e.target.value) / 100)}
          style={{
            width: 100, height: 4, WebkitAppearance: 'none',
            background: 'var(--border-light)', borderRadius: 2, outline: 'none',
            accentColor: 'var(--accent)',
          }}
        />
      </div>
    </div>
  );
}

function BarBtn({ icon, onClick }: { icon: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 36, height: 36, borderRadius: '50%',
        border: '1px solid var(--border)', background: 'var(--bg-elevated)',
        color: 'var(--tx-primary)', fontSize: 14, cursor: 'pointer',
        transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
    >
      {icon}
    </button>
  );
}
