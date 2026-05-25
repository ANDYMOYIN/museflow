// MuseFlow — Floating AI chat dialog (draggable, minimizable)

import { useState, useRef, useCallback } from 'react';
import { useChatStore } from '../../stores/useChatStore';
import { parseMarkdown } from '../../lib/format';

interface Props {
  sendMessage: (msg: string) => boolean;
}

export default function ChatDialog({ sendMessage }: Props) {
  const { messages, isOpen, isMinimized, setOpen, setMinimized, position, setPosition, subtitleOpacity, fontSize, clearUnread, unreadCount } = useChatStore();
  const [input, setInput] = useState('');
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ x: 0, y: 0 });
  const msgsRef = useRef<HTMLDivElement>(null);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    setDragging(true);
    dragRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  }, [position]);

  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!dragging) return;
    setPosition({
      x: Math.max(0, Math.min(window.innerWidth - 400, e.clientX - dragRef.current.x)),
      y: Math.max(0, Math.min(window.innerHeight - 500, e.clientY - dragRef.current.y)),
    });
  }, [dragging, setPosition]);

  const handleDragEnd = useCallback(() => setDragging(false), []);

  // Global mouse listeners for drag
  if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>)._chatDragMove = handleDragMove;
    (window as unknown as Record<string, unknown>)._chatDragEnd = handleDragEnd;
  }

  const handleSend = () => {
    if (!input.trim()) return;
    const msg = input.trim();
    useChatStore.getState().addMessage({ role: 'user', content: msg, timestamp: Date.now() });
    sendMessage(msg);
    setInput('');
    setTimeout(() => {
      if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }, 50);
  };

  if (!isOpen) return null;

  if (isMinimized) {
    return (
      <div
        onClick={() => { setMinimized(false); clearUnread(); }}
        style={{
          position: 'fixed', right: 24, bottom: 120, zIndex: 'var(--layer-overlay)',
          width: 50, height: 50, borderRadius: '50%', background: 'var(--accent)',
          border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer',
          boxShadow: '0 4px 24px var(--accent-glow)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        💬
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: '50%',
            background: 'oklch(0.62 0.25 20)', color: '#fff', fontSize: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed', left: position.x, top: position.y, zIndex: 'var(--layer-overlay)',
        width: 380, maxHeight: 480, borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface)', border: '1px solid var(--border)',
        boxShadow: '-4px 8px 32px oklch(0 0 0 / 0.15)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Header with drag handle */}
      <div
        onMouseDown={handleDragStart}
        style={{
          padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 8,
          borderBottom: '1px solid var(--border)', cursor: 'move',
          fontWeight: 700, fontSize: 14, color: 'var(--tx-primary)',
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'oklch(0.58 0.2 140)', boxShadow: '0 0 8px oklch(0.58 0.2 140 / 0.5)' }} />
        AI 对话
        <button
          onClick={() => setMinimized(true)}
          style={{
            marginLeft: 'auto', width: 28, height: 28, borderRadius: '50%',
            border: 'none', background: 'transparent', color: 'var(--tx-muted)',
            fontSize: 14, cursor: 'pointer',
          }}
        >
          _
        </button>
        <button
          onClick={() => setOpen(false)}
          style={{
            width: 28, height: 28, borderRadius: '50%',
            border: 'none', background: 'transparent', color: 'var(--tx-muted)',
            fontSize: 14, cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      {/* Messages */}
      <div ref={msgsRef} style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, opacity: subtitleOpacity }}>
        {messages.length === 0 && (
          <div style={{ color: 'var(--tx-muted)', fontSize: 12, textAlign: 'center', padding: 20 }}>
            嗨！我是你的 AI 音乐助手 🎵<br/>跟我说你想听什么？
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              padding: '10px 14px', borderRadius: 'var(--radius)',
              fontSize: `${fontSize}px`, lineHeight: 1.6, maxWidth: '90%',
              background: m.role === 'user' ? 'var(--accent-ghost)' : 'var(--bg-elevated)',
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              border: m.role === 'ai' ? '1px solid var(--border-light)' : 'none',
              color: 'var(--tx-primary)',
            }}
            dangerouslySetInnerHTML={{ __html: parseMarkdown(m.content) }}
          />
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 8, padding: '10px 12px', borderTop: '1px solid var(--border)' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder="跟 AI 聊聊音乐..."
          style={{
            flex: 1, padding: '8px 12px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'var(--bg-elevated)',
            color: 'var(--tx-primary)', fontFamily: 'inherit', fontSize: 13, outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          style={{
            width: 36, height: 36, borderRadius: 'var(--radius)',
            background: 'var(--accent)', border: 'none', color: '#fff',
            fontSize: 16, cursor: 'pointer',
          }}
        >
          →
        </button>
      </div>
    </div>
  );
}
