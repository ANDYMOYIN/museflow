// MuseFlow — WebSocket hook for AI chat

import { useEffect, useRef, useCallback } from 'react';
import { useChatStore } from '../stores/useChatStore';
import { useMusicStore } from '../stores/useMusicStore';
import type { WSMessage } from '../types';

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout>>();
  const attemptsRef = useRef(0);
  const mountedRef = useRef(true);
  const { addMessage, incrementUnread, setConnecting } = useChatStore();
  const { setSong } = useMusicStore();

  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN || wsRef.current?.readyState === WebSocket.CONNECTING) return;

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    wsRef.current = ws;
    setConnecting(true);

    ws.onopen = () => {
      attemptsRef.current = 0;
      setConnecting(false);
    };

    ws.onmessage = (event) => {
      try {
        const data: WSMessage = JSON.parse(event.data);
        if (data.type === 'message' && data.content) {
          addMessage({ role: 'ai', content: data.content, timestamp: Date.now() });
          if (!useChatStore.getState().isOpen) incrementUnread();
        }
        if (data.type === 'play_result' && data.found && data.song) {
          setSong(data.song);
          addMessage({ role: 'ai', content: `来听 \u{1F3B5} **${data.song.title}**`, timestamp: Date.now() });
        }
        if (data.type === 'reminder_added' && data.text) {
          addMessage({ role: 'ai', content: `已设置提醒 ⏰ **${data.text}**`, timestamp: Date.now() });
        }
        if (data.type === 'reminder_fired' && data.text) {
          addMessage({ role: 'ai', content: `⏰ 提醒：**${data.text}**`, timestamp: Date.now() });
          incrementUnread();
        }
      } catch { /* ignore */ }
    };

    ws.onclose = () => {
      setConnecting(false);
      wsRef.current = null;
      if (!mountedRef.current) return;
      // Exponential backoff: 3s, 6s, 12s, max 30s
      const delay = Math.min(3000 * Math.pow(2, attemptsRef.current), 30000);
      attemptsRef.current++;
      reconnectRef.current = setTimeout(connect, delay);
    };

    ws.onerror = () => {
      // Silent — ws.onclose will fire next and handle reconnection
    };
  }, [addMessage, incrementUnread, setConnecting, setSong]);

  useEffect(() => {
    mountedRef.current = true;
    // Delay initial connection so the page loads first
    const init = setTimeout(connect, 500);
    return () => {
      mountedRef.current = false;
      clearTimeout(init);
      clearTimeout(reconnectRef.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [connect]);

  const send = useCallback((message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
      return true;
    }
    return false;
  }, []);

  return { send, reconnect: connect };
}
