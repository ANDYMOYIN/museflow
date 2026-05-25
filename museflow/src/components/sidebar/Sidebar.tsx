// MuseFlow — Sidebar (left drawer with navigation, library, weather)

import { useEffect, useState } from 'react';
import { useUIStore } from '../../stores/useUIStore';
import { useMusicStore } from '../../stores/useMusicStore';
import { api } from '../../lib/api';
import { fmtDuration, truncate } from '../../lib/format';
import type { Song } from '../../types';

export default function Sidebar() {
  const sidebarOpen = useUIStore(s => s.sidebarOpen);
  const setSearchOpen = useUIStore(s => s.setSearchOpen);
  const { playlist, currentSong, setSong } = useMusicStore();
  const [weather, setWeather] = useState<{ weather: string; city: string } | null>(null);
  const [sort, setSort] = useState('recent');

  // Re-fetch library when sort changes
  useEffect(() => {
    api.getLibrary(sort).then(data => {
      if (data.songs?.length) {
        useMusicStore.getState().setPlaylist(data.songs);
      }
    }).catch(() => {});
  }, [sort]);

  useEffect(() => {
    api.getWeather().then(setWeather).catch(() => {});
  }, []);

  const handlePlay = (song: Song) => {
    setSong(song);
  };

  return (
    <aside
      className="glass-strong"
      style={{
        gridRow: '1 / 3',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '28px 20px 16px',
        borderRight: '1px solid var(--border)',
        zIndex: 'var(--layer-panel)',
        overflow: 'hidden',
        transition: 'all 0.4s var(--ease-out)',
      }}
    >
      {/* Logo */}
      <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--tx-primary)' }}>
        <span style={{ width: 10, height: 10, background: 'var(--accent)', borderRadius: '50%', boxShadow: '0 0 16px var(--accent-glow)', animation: 'logo-pulse 3s ease-in-out infinite' }} />
        MuseFlow
      </div>

      {/* Nav */}
      <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 3, color: 'var(--tx-muted)', padding: '4px 12px 8px', fontWeight: 700 }}>
        浏览
      </div>
      <NavItem icon="⌂" label="首页" active />
      <NavItem icon="♫" label="音乐库" onClick={() => useUIStore.getState().setLibraryOpen(true)} />
      <NavItem icon="⌕" label="搜歌" onClick={() => setSearchOpen(true)} />

      {/* Sort selector */}
      {sidebarOpen && (
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          style={{
            margin: '8px 0',
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg-surface)',
            color: 'var(--tx-primary)',
            fontFamily: 'inherit',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          <option value="recent">最近添加</option>
          <option value="alpha">A-Z</option>
          <option value="artist">按艺人</option>
          <option value="last_played">最近听过</option>
        </select>
      )}

      {/* Library list */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {playlist.slice(0, 30).map((song, i) => (
          <div
            key={song.id}
            onClick={() => handlePlay(song)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px',
              borderRadius: 'var(--radius)',
              cursor: 'pointer',
              background: currentSong?.id === song.id ? 'var(--accent-dim)' : 'transparent',
              color: currentSong?.id === song.id ? 'var(--accent)' : 'var(--tx-secondary)',
              fontWeight: currentSong?.id === song.id ? 700 : 400,
              fontSize: 12,
              transition: 'all 0.15s var(--ease-out)',
            }}
            onMouseEnter={e => { if (currentSong?.id !== song.id) (e.currentTarget as HTMLElement).style.background = 'var(--accent-ghost)'; }}
            onMouseLeave={e => { if (currentSong?.id !== song.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
          >
            <span style={{ fontSize: 16, width: 22, textAlign: 'center' }}>{currentSong?.id === song.id ? '▶' : '♫'}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{truncate(song.title, 20)}</div>
              <div style={{ fontSize: 10, color: 'var(--tx-muted)', marginTop: 2 }}>{truncate(song.artist, 15)}</div>
            </div>
          </div>
        ))}
        {playlist.length === 0 && (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--tx-muted)', fontSize: 12 }}>
            音乐库是空的，去搜歌吧
          </div>
        )}
      </div>

      {/* Weather */}
      {weather && (
        <div
          className="glass"
          style={{
            marginTop: 'auto',
            padding: '12px 14px',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 12,
            color: 'var(--tx-secondary)',
          }}
        >
          <span style={{ fontSize: 22 }}>☀</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--tx-primary)' }}>{weather.weather}</div>
            <div style={{ fontSize: 11 }}>{weather.city}</div>
          </div>
        </div>
      )}
    </aside>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: string; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        borderRadius: 'var(--radius)',
        background: active ? 'var(--accent-dim)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--tx-secondary)',
        fontWeight: active ? 700 : 500,
        fontSize: 13,
        cursor: 'pointer',
        border: 'none',
        fontFamily: 'inherit',
        width: '100%',
        textAlign: 'left',
        transition: 'all 0.15s var(--ease-out)',
      }}
      onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--accent-ghost)'; }}
      onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
    >
      <span style={{ fontSize: 16, width: 22, textAlign: 'center' }}>{icon}</span>
      {label}
    </button>
  );
}
