// MuseFlow — Progress track with click + drag seek

import { useRef, useCallback } from 'react';
import { useMusicStore } from '../../stores/useMusicStore';
import { fmtTime } from '../../lib/format';

interface Props {
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export default function ProgressTrack({ audioRef }: Props) {
  const progress = useMusicStore(s => s.progress);
  const duration = useMusicStore(s => s.duration);
  const dragging = useRef(false);

  const seekTo = useCallback((e: React.MouseEvent | MouseEvent, el: HTMLElement) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = pct * duration;
  }, [audioRef, duration]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragging.current = true;
    seekTo(e, e.currentTarget);

    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      const track = document.getElementById('progress-track');
      if (track) seekTo(ev, track);
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [seekTo]);

  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div style={{ width: '100%' }}>
      <div
        id="progress-track"
        onMouseDown={handleMouseDown}
        style={{
          width: '100%', height: 4, background: 'var(--border-light)',
          borderRadius: 2, cursor: 'pointer', position: 'relative',
          transition: 'height 0.15s var(--ease-out)',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.height = '6px'; }}
        onMouseLeave={e => { if (!dragging.current) (e.currentTarget as HTMLElement).style.height = '4px'; }}
      >
        <div style={{
          height: '100%', width: `${pct}%`,
          background: 'var(--accent)', borderRadius: 2,
          position: 'relative', transition: 'width 0.05s linear',
        }}>
          {/* Drag thumb */}
          <div style={{
            position: 'absolute', right: -7, top: '50%', transform: 'translateY(-50%)',
            width: 14, height: 14, borderRadius: '50%',
            background: 'var(--accent)',
            boxShadow: '0 0 8px var(--accent-glow)',
            opacity: 0, transition: 'opacity 0.15s',
          }}
          className="progress-thumb"
          />
        </div>
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 11, color: 'var(--tx-muted)', marginTop: 6,
        fontFamily: 'var(--font-mono)',
      }}>
        <span>{fmtTime(progress)}</span>
        <span>{fmtTime(duration)}</span>
      </div>
      {/* Style for thumb visibility on hover */}
      <style>{`
        #progress-track:hover .progress-thumb,
        #progress-track:active .progress-thumb { opacity: 1; }
      `}</style>
    </div>
  );
}
