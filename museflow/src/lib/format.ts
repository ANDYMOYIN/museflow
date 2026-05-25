// MuseFlow — formatting utilities

export function fmtDuration(seconds: number): string {
  if (!seconds || !isFinite(seconds)) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function fmtTime(seconds: number): string {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function esc(str: string): string {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function truncate(str: string, max: number): string {
  if (!str || str.length <= max) return str || '';
  return str.slice(0, max - 1) + '…';
}

export function parseMarkdown(text: string): string {
  return text
    .replace(/\[PLAY\](.*?)\[\/PLAY\]/g, '<span style="color:var(--accent);font-weight:600">▶ $1</span>')
    .replace(/\[REMIND\](.*?)\|(.*?)\[\/REMIND\]/g, '<span style="color:var(--accent)">⏰ $2 — $1</span>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}
