// MuseFlow — Right-click context menu

import { useUIStore } from '../../stores/useUIStore';
import { useThemeStore } from '../../stores/useThemeStore';
import { useMusicStore } from '../../stores/useMusicStore';
import { themes, themeOrder } from '../../lib/themes';
import { api } from '../../lib/api';
import { toast } from './Toast';

interface Props {
  x: number;
  y: number;
  onClose: () => void;
}

export default function ContextMenu({ x, y, onClose }: Props) {
  const setSearchOpen = useUIStore(s => s.setSearchOpen);
  const { theme, setTheme } = useThemeStore();
  const togglePlay = useMusicStore(s => s.togglePlay);

  const handleAction = (action: string) => {
    onClose();
    switch (action) {
      case 'search':
        setSearchOpen(true);
        break;
      case 'recommend':
        api.getRecommend().then(data => {
          if (data.recommendations?.length) {
            toast(`AI 推荐：${data.recommendations[0].title} - ${data.recommendations[0].artist}`);
          }
        }).catch(() => toast('推荐失败'));
        break;
      case 'playpause':
        togglePlay();
        break;
      case 'reminder': {
        const text = prompt('⏰ 提醒内容：');
        if (!text) return;
        const time = prompt('提醒时间（如 18:30）：');
        if (!time) return;
        api.createReminder({ text, remind_at: time }).then(() => toast('⏰ 提醒已设置')).catch(() => toast('设置失败'));
        break;
      }
    }
  };

  const accentDots: Record<string, string> = {
    minimal: '#c2853a', punk: '#e04070', scifi: '#40c8b0',
    space: '#5090d0', retro: '#d0a030', corridor: '#b08050',
  };

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 'var(--layer-menu)' }}
    >
      <div
        className="glass-strong"
        style={{
          position: 'fixed',
          left: Math.min(x, window.innerWidth - 240),
          top: Math.min(y, window.innerHeight - 300),
          minWidth: 200,
          borderRadius: 'var(--radius-lg)',
          padding: 6,
          boxShadow: '0 12px 40px oklch(0 0 0 / 0.2)',
        }}
      >
        {/* Actions */}
        <div style={{ padding: '4px 0' }}>
          <CMItem icon="⌕" label="搜歌" onClick={() => handleAction('search')} />
          <CMItem icon="✦" label="AI 推荐" onClick={() => handleAction('recommend')} />
          <CMItem icon="▶" label="播放 / 暂停" onClick={() => handleAction('playpause')} />
        </div>

        {/* Themes */}
        <div style={{ borderTop: '1px solid var(--border-light)', padding: '4px 0' }}>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', padding: '4px 14px' }}>主题切换</div>
          <div style={{ display: 'flex', gap: 6, padding: '4px 14px 8px' }}>
            {themeOrder.map(t => (
              <button
                key={t}
                onClick={() => { setTheme(t); onClose(); }}
                title={themes[t].nameZh}
                style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: accentDots[t],
                  border: theme === t ? '2px solid var(--tx-primary)' : '2px solid transparent',
                  cursor: 'pointer',
                  boxShadow: theme === t ? '0 0 8px var(--accent-glow)' : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div style={{ borderTop: '1px solid var(--border-light)', padding: '4px 0' }}>
          <CMItem icon="⏰" label="设置提醒" onClick={() => handleAction('reminder')} />
        </div>
      </div>
    </div>
  );
}

function CMItem({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px',
        borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent',
        color: 'var(--tx-secondary)', fontSize: 13, cursor: 'pointer',
        fontFamily: 'inherit', width: '100%', textAlign: 'left',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-ghost)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
    >
      <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{icon}</span>
      {label}
    </button>
  );
}
