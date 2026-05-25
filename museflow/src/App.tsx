// MuseFlow — Root App shell

import { useEffect, useState, useCallback } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { useMusicStore } from './stores/useMusicStore';
import { useChatStore } from './stores/useChatStore';
import { useUIStore } from './stores/useUIStore';
import ThreeStage from './components/three/ThreeStage';
import CustomCursor from './components/cursor/CustomCursor';
import Sidebar from './components/sidebar/Sidebar';
import PlayerBar from './components/player/PlayerBar';
import ChatDialog from './components/chat/ChatDialog';
import SearchModal from './components/sidebar/SearchModal';
import VisualizerCanvas from './components/visualizer/VisualizerCanvas';
import LyricsOverlay from './components/lyrics/LyricsOverlay';
import Toast from './components/ui/Toast';
import ContextMenu from './components/ui/ContextMenu';
import ThemeSwitcher from './components/settings/ThemeSwitcher';
import SettingsPanel from './components/settings/SettingsPanel';

export default function App() {
  const { send } = useWebSocket();
  const currentSong = useMusicStore(s => s.currentSong);
  const sidebarOpen = useUIStore(s => s.sidebarOpen);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Init
  useEffect(() => {
    fetch('/api/music/list').then(r => r.json()).then(data => {
      if (data.songs?.length) {
        useMusicStore.getState().setPlaylist(data.songs);
      }
    }).catch(() => {});
  }, []);

  // Right-click handler
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      e.preventDefault();
      setCtxMenu({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('contextmenu', handler);
    return () => window.removeEventListener('contextmenu', handler);
  }, []);

  return (
    <div className="app-shell" style={{
      display: 'grid',
      gridTemplateColumns: sidebarOpen ? '270px 1fr' : '0 1fr',
      gridTemplateRows: '1fr 100px',
      height: '100vh',
      position: 'relative',
      zIndex: 'var(--layer-panel)',
      transition: 'grid-template-columns 0.4s var(--ease-out)',
    }}>
      <ThreeStage />
      <CustomCursor />
      <Sidebar />

      <main style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
        <VisualizerCanvas />

        {/* Vinyl disc */}
        <div style={{ cursor: 'pointer', marginBottom: 28, zIndex: 3 }} onClick={() => useMusicStore.getState().togglePlay()}>
          <div style={{
            width: 220, height: 220, borderRadius: '50%',
            background: 'linear-gradient(150deg, var(--bg-surface), var(--bg-elevated))',
            boxShadow: '0 20px 60px var(--shadow-lg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
            animation: currentSong && useMusicStore.getState().isPlaying ? 'spin 2s linear infinite' : 'none',
          }}>
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 28, height: 28, borderRadius: '50%',
              background: 'var(--accent)', boxShadow: '0 0 20px var(--accent-glow)',
            }} />
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'var(--bg-elevated)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 11, color: 'var(--tx-secondary)', textAlign: 'center',
              zIndex: 1, fontWeight: 600,
            }}>
              {currentSong ? (currentSong.title || '?').slice(0, 15) : 'MuseFlow'}
            </div>
          </div>
        </div>

        {/* Lyrics */}
        <LyricsOverlay />

        {/* Song info */}
        <div style={{ textAlign: 'center', marginBottom: 16, zIndex: 3 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--tx-primary)' }}>
            {currentSong?.title || 'MuseFlow 已就绪'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--tx-secondary)', marginTop: 4 }}>
            {currentSong?.artist || '搜索歌曲开始你的音乐之旅'}
          </div>
        </div>
      </main>

      <PlayerBar />
      <ChatDialog sendMessage={send} />

      {/* Chat toggle */}
      <button
        onClick={() => {
          const store = useChatStore.getState();
          store.setOpen(!store.isOpen);
          if (!store.isOpen) store.clearUnread();
        }}
        style={{
          position: 'fixed', bottom: 120, right: 24, zIndex: 'var(--layer-overlay)',
          width: 50, height: 50, borderRadius: '50%',
          background: 'var(--accent)', border: 'none', color: '#fff',
          fontSize: 20, cursor: 'pointer', boxShadow: '0 4px 24px var(--accent-glow)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        💬
      </button>

      {/* Settings gear */}
      <button
        onClick={() => setSettingsOpen(!settingsOpen)}
        style={{
          position: 'fixed', bottom: 120, right: 82, zIndex: 'var(--layer-overlay)',
          width: 44, height: 44, borderRadius: '50%',
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          color: 'var(--tx-primary)', fontSize: 18, cursor: 'pointer',
          boxShadow: 'var(--shadow)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        ⚙
      </button>

      <SearchModal />
      <ThemeSwitcher />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <Toast />
      {ctxMenu && <ContextMenu x={ctxMenu.x} y={ctxMenu.y} onClose={() => setCtxMenu(null)} />}
    </div>
  );
}
