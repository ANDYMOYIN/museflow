// MuseFlow — Toast notification system

import { useState, useEffect, useCallback } from 'react';

interface ToastItem {
  id: number;
  message: string;
}

let toastId = 0;
let addToastFn: ((msg: string) => void) | null = null;

export function toast(msg: string) {
  addToastFn?.(msg);
}

export default function Toast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((msg: string) => {
    const id = ++toastId;
    setToasts(prev => [...prev.slice(-4), { id, message: msg }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2800);
  }, []);

  useEffect(() => {
    addToastFn = addToast;
    return () => { addToastFn = null; };
  }, [addToast]);

  return (
    <div style={{
      position: 'fixed', bottom: 110, left: '50%', transform: 'translateX(-50%)',
      zIndex: 'var(--layer-toast)', display: 'flex', flexDirection: 'column-reverse',
      gap: 8, pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          style={{
            padding: '10px 20px', borderRadius: 20,
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            color: 'var(--tx-primary)', fontSize: 13,
            boxShadow: '0 4px 16px oklch(0 0 0 / 0.12)',
            animation: 'toast-in 0.35s var(--ease-out)',
            pointerEvents: 'auto',
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
