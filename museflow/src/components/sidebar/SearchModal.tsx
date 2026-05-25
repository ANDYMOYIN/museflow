// MuseFlow — Search modal for online music search

import { useState } from 'react';
import { useUIStore } from '../../stores/useUIStore';
import { useMusicStore } from '../../stores/useMusicStore';
import { api } from '../../lib/api';
import { fmtDuration, esc } from '../../lib/format';
import type { Song } from '../../types';

export default function SearchModal() {
  const searchOpen = useUIStore(s => s.searchOpen);
  const setSearchOpen = useUIStore(s => s.setSearchOpen);
  const { setSong } = useMusicStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  if (!searchOpen) return null;

  const doSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await api.searchOnline(query.trim());
      setResults(data.songs || []);
    } catch { setResults([]); }
    setLoading(false);
  };

  const handlePlay = async (song: Song) => {
    setSearchOpen(false);
    try {
      const params: Record<string, string> = {
        source: song.source || 'kugou',
        title: song.title,
        artist: song.artist,
        song_id: song.id,
        hash_val: song.hash || '',
        songmid: song.songmid || '',
      };
      const data = await api.downloadSong(params);
      if (data.success && data.song) {
        setSong(data.song);
      }
    } catch { /* silently fail */ }
  };

  return (
    <div
      onClick={() => setSearchOpen(false)}
      style={{
        position: 'fixed', inset: 0, zIndex: 'var(--layer-overlay)',
        background: 'oklch(0 0 0 / 0.3)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="glass-strong"
        style={{
          width: 560, maxHeight: '70vh', borderRadius: 'var(--radius-xl)',
          padding: 28, display: 'flex', flexDirection: 'column', gap: 16,
          boxShadow: '0 24px 80px oklch(0 0 0 / 0.25)',
        }}
      >
        <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--tx-primary)' }}>⌕ 搜歌</h3>
        <input
          autoFocus
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doSearch()}
          placeholder="歌名、艺人..."
          style={{
            width: '100%', padding: '14px 18px', borderRadius: 'var(--radius)',
            border: '2px solid var(--border)', background: 'var(--bg-surface)',
            color: 'var(--tx-primary)', fontSize: 16, fontFamily: 'inherit', outline: 'none',
          }}
        />
        <div style={{ maxHeight: 400, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {loading && <p style={{ color: 'var(--tx-muted)', textAlign: 'center', padding: 20 }}>搜索中...</p>}
          {!loading && results.length === 0 && query && (
            <p style={{ color: 'var(--tx-muted)', textAlign: 'center', padding: 20 }}>没有结果</p>
          )}
          {results.map((song, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                borderRadius: 'var(--radius)', cursor: 'pointer',
                border: '1px solid transparent', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-ghost)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            >
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'var(--tx-muted)', fontWeight: 700, flexShrink: 0 }}>
                {i + 1}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
                <div style={{ fontSize: 11, color: 'var(--tx-muted)', marginTop: 2 }}>
                  {song.artist} · {fmtDuration(song.duration)}
                  <span style={{ color: 'var(--accent)', marginLeft: 8, fontSize: 10 }}>{song.platform || ''}</span>
                </div>
              </div>
              <button
                onClick={() => handlePlay(song)}
                style={{
                  padding: '6px 14px', borderRadius: 20, background: 'var(--accent)', color: '#fff',
                  border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                }}
              >
                ▶ 播放
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
