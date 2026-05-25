// MuseFlow — Theme definitions with CSS custom properties and scenes

import type { ThemeId, SceneId, ThemeDefinition } from '../types';

const minimal: ThemeDefinition = {
  id: 'minimal',
  name: 'Minimal',
  nameZh: '极简·留白之境',
  cssVars: {
    '--bg-root': 'oklch(0.96 0.003 85)',
    '--bg-surface': 'oklch(0.99 0.001 85)',
    '--bg-elevated': 'oklch(1 0 0)',
    '--bg-glass': 'oklch(0.97 0.003 85 / 0.72)',
    '--tx-primary': 'oklch(0.15 0.005 85)',
    '--tx-secondary': 'oklch(0.42 0.01 85)',
    '--tx-muted': 'oklch(0.62 0.01 85)',
    '--accent': 'oklch(0.56 0.19 42)',
    '--accent-hover': 'oklch(0.51 0.2 42)',
    '--accent-glow': 'oklch(0.56 0.19 42 / 0.35)',
    '--accent-ghost': 'oklch(0.56 0.19 42 / 0.07)',
    '--accent-dim': 'oklch(0.56 0.19 42 / 0.18)',
    '--border': 'oklch(0.15 0.005 85 / 0.08)',
    '--border-light': 'oklch(0.15 0.005 85 / 0.04)',
    '--shadow': '0 4px 24px oklch(0 0 0 / 0.08)',
    '--shadow-lg': '0 16px 48px oklch(0 0 0 / 0.12)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'morning-light', name: 'Morning Light', nameZh: '晨光素白', component: 'galaxy', params: { warmth: 'warm', density: 0.3 } },
    { id: 'midnight-ink', name: 'Midnight Ink', nameZh: '午夜墨染', component: 'galaxy', params: { warmth: 'cool', density: 0.5 } },
    { id: 'misty-haze', name: 'Misty Haze', nameZh: '雾霭流岚', component: 'galaxy', params: { warmth: 'neutral', density: 0.2, fog: true } },
  ],
  cursorStyle: 'dot',
};

const punk: ThemeDefinition = {
  id: 'punk',
  name: 'Punk',
  nameZh: '朋克·霓虹废墟',
  cssVars: {
    '--bg-root': 'oklch(0.06 0.015 260)',
    '--bg-surface': 'oklch(0.09 0.02 255)',
    '--bg-elevated': 'oklch(0.12 0.025 250)',
    '--bg-glass': 'oklch(0.06 0.015 260 / 0.88)',
    '--tx-primary': 'oklch(0.85 0.06 230)',
    '--tx-secondary': 'oklch(0.7 0.08 220)',
    '--tx-muted': 'oklch(0.45 0.04 240)',
    '--accent': 'oklch(0.65 0.2 240)',
    '--accent-hover': 'oklch(0.72 0.22 240)',
    '--accent-glow': 'oklch(0.65 0.2 240 / 0.55)',
    '--accent-ghost': 'oklch(0.65 0.2 240 / 0.12)',
    '--accent-dim': 'oklch(0.65 0.2 240 / 0.22)',
    '--border': 'oklch(0.65 0.2 240 / 0.22)',
    '--border-light': 'oklch(0.65 0.2 240 / 0.06)',
    '--shadow': '0 4px 24px oklch(0.65 0.2 240 / 0.2)',
    '--shadow-lg': '0 16px 48px oklch(0.65 0.2 240 / 0.3)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'rainy-street', name: 'Rainy Street', nameZh: '雨夜街头', component: 'galaxy', params: { rain: true, neon: true } },
    { id: 'cyber-factory', name: 'Cyber Factory', nameZh: '赛博工厂', component: 'galaxy', params: { mechanical: true } },
    { id: 'digital-abyss', name: 'Digital Abyss', nameZh: '数字深渊', component: 'galaxy', params: { glitch: true } },
  ],
  cursorStyle: 'neon',
};

const scifi: ThemeDefinition = {
  id: 'scifi',
  name: 'Sci-Fi',
  nameZh: '科幻·星际联邦',
  cssVars: {
    '--bg-root': 'oklch(0.07 0.02 215)',
    '--bg-surface': 'oklch(0.1 0.025 210)',
    '--bg-elevated': 'oklch(0.13 0.03 205)',
    '--bg-glass': 'oklch(0.07 0.02 215 / 0.85)',
    '--tx-primary': 'oklch(0.82 0.08 180)',
    '--tx-secondary': 'oklch(0.66 0.06 195)',
    '--tx-muted': 'oklch(0.38 0.04 200)',
    '--accent': 'oklch(0.72 0.12 175)',
    '--accent-hover': 'oklch(0.78 0.14 175)',
    '--accent-glow': 'oklch(0.72 0.12 175 / 0.5)',
    '--accent-ghost': 'oklch(0.72 0.12 175 / 0.1)',
    '--accent-dim': 'oklch(0.72 0.12 175 / 0.2)',
    '--border': 'oklch(0.72 0.12 175 / 0.16)',
    '--border-light': 'oklch(0.72 0.12 175 / 0.05)',
    '--shadow': '0 4px 24px oklch(0.72 0.12 175 / 0.12)',
    '--shadow-lg': '0 16px 48px oklch(0.72 0.12 175 / 0.22)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'bridge-command', name: 'Bridge Command', nameZh: '舰桥指挥舱', component: 'galaxy', params: { hud: true } },
    { id: 'deep-space-dock', name: 'Deep Space Dock', nameZh: '深空维修港', component: 'galaxy', params: { mechanical: true } },
    { id: 'quantum-comm', name: 'Quantum Comm', nameZh: '量子通讯站', component: 'galaxy', params: { particles: true } },
  ],
  cursorStyle: 'hologram',
};

const space: ThemeDefinition = {
  id: 'space',
  name: 'Space',
  nameZh: '太空·静谧星辰',
  cssVars: {
    '--bg-root': 'oklch(0.04 0.01 260)',
    '--bg-surface': 'oklch(0.07 0.015 255)',
    '--bg-elevated': 'oklch(0.1 0.02 250)',
    '--bg-glass': 'oklch(0.04 0.01 260 / 0.85)',
    '--tx-primary': 'oklch(0.88 0.04 220)',
    '--tx-secondary': 'oklch(0.7 0.03 210)',
    '--tx-muted': 'oklch(0.45 0.02 200)',
    '--accent': 'oklch(0.65 0.08 250)',
    '--accent-hover': 'oklch(0.72 0.1 250)',
    '--accent-glow': 'oklch(0.65 0.08 250 / 0.5)',
    '--accent-ghost': 'oklch(0.65 0.08 250 / 0.1)',
    '--accent-dim': 'oklch(0.65 0.08 250 / 0.2)',
    '--border': 'oklch(0.65 0.08 250 / 0.16)',
    '--border-light': 'oklch(0.65 0.08 250 / 0.05)',
    '--shadow': '0 4px 24px oklch(0.65 0.08 250 / 0.12)',
    '--shadow-lg': '0 16px 48px oklch(0.65 0.08 250 / 0.22)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'low-orbit', name: 'Low Orbit', nameZh: '近地轨道', component: 'space', params: { earth: true } },
    { id: 'nebula', name: 'Nebula', nameZh: '星云深处', component: 'space', params: { nebula: true } },
    { id: 'asteroid-belt', name: 'Asteroid Belt', nameZh: '小行星带', component: 'space', params: { asteroids: true } },
  ],
  cursorStyle: 'star',
};

const retro: ThemeDefinition = {
  id: 'retro',
  name: 'Retro',
  nameZh: '复古·1984 之夏',
  cssVars: {
    '--bg-root': 'oklch(0.14 0.03 58)',
    '--bg-surface': 'oklch(0.18 0.035 55)',
    '--bg-elevated': 'oklch(0.22 0.04 50)',
    '--bg-glass': 'oklch(0.14 0.03 58 / 0.85)',
    '--tx-primary': 'oklch(0.9 0.09 75)',
    '--tx-secondary': 'oklch(0.78 0.07 68)',
    '--tx-muted': 'oklch(0.52 0.05 58)',
    '--accent': 'oklch(0.72 0.18 70)',
    '--accent-hover': 'oklch(0.78 0.2 70)',
    '--accent-glow': 'oklch(0.72 0.18 70 / 0.5)',
    '--accent-ghost': 'oklch(0.72 0.18 70 / 0.1)',
    '--accent-dim': 'oklch(0.72 0.18 70 / 0.22)',
    '--border': 'oklch(0.9 0.09 75 / 0.14)',
    '--border-light': 'oklch(0.9 0.09 75 / 0.05)',
    '--shadow': '0 4px 24px oklch(0 0 0 / 0.4)',
    '--shadow-lg': '0 16px 48px oklch(0 0 0 / 0.55)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'synthwave-sunset', name: 'Synthwave Sunset', nameZh: '合成波日落', component: 'galaxy', params: { sunset: true } },
    { id: 'arcade-pixel', name: 'Arcade Pixel', nameZh: '街机像素风', component: 'galaxy', params: { pixel: true } },
    { id: 'cassette-deck', name: 'Cassette Deck', nameZh: '磁带卡座', component: 'galaxy', params: { cassette: true } },
  ],
  cursorStyle: 'pixel',
};

const corridor: ThemeDefinition = {
  id: 'corridor',
  name: 'Corridor',
  nameZh: '无尽回廊·记忆美术馆',
  cssVars: {
    '--bg-root': 'oklch(0.12 0.01 70)',
    '--bg-surface': 'oklch(0.16 0.015 65)',
    '--bg-elevated': 'oklch(0.2 0.02 60)',
    '--bg-glass': 'oklch(0.12 0.01 70 / 0.88)',
    '--tx-primary': 'oklch(0.9 0.02 80)',
    '--tx-secondary': 'oklch(0.72 0.015 75)',
    '--tx-muted': 'oklch(0.5 0.01 70)',
    '--accent': 'oklch(0.62 0.15 45)',
    '--accent-hover': 'oklch(0.68 0.17 45)',
    '--accent-glow': 'oklch(0.62 0.15 45 / 0.4)',
    '--accent-ghost': 'oklch(0.62 0.15 45 / 0.08)',
    '--accent-dim': 'oklch(0.62 0.15 45 / 0.18)',
    '--border': 'oklch(0.9 0.02 80 / 0.12)',
    '--border-light': 'oklch(0.9 0.02 80 / 0.04)',
    '--shadow': '0 4px 24px oklch(0 0 0 / 0.25)',
    '--shadow-lg': '0 16px 48px oklch(0 0 0 / 0.4)',
    '--font-mono': "'JetBrains Mono', monospace",
  },
  scenes: [
    { id: 'stone-corridor', name: 'Stone Corridor', nameZh: '经典石砌回廊', component: 'corridor', params: { style: 'stone' } },
    { id: 'glass-tube', name: 'Glass Tube', nameZh: '未来玻璃回廊', component: 'corridor', params: { style: 'glass' } },
    { id: 'mirror-void', name: 'Mirror Void', nameZh: '虚空镜像回廊', component: 'corridor', params: { style: 'mirror' } },
  ],
  cursorStyle: 'simple',
};

export const themes: Record<ThemeId, ThemeDefinition> = {
  minimal, punk, scifi, space, retro, corridor,
};

export const themeOrder: ThemeId[] = ['minimal', 'punk', 'scifi', 'space', 'retro', 'corridor'];

export function getThemeScene(themeId: ThemeId, sceneId: SceneId) {
  const theme = themes[themeId];
  return theme.scenes.find(s => s.id === sceneId) || theme.scenes[0];
}

export function applyThemeCSS(themeId: ThemeId, customAccent?: string) {
  const theme = themes[themeId];
  const root = document.documentElement;
  for (const [key, value] of Object.entries(theme.cssVars)) {
    root.style.setProperty(key, value);
  }
  if (customAccent) {
    root.style.setProperty('--accent', customAccent);
    root.style.setProperty('--accent-glow', customAccent.replace(')', ' / 0.4)').replace('oklch(', 'oklch('));
  }
  root.setAttribute('data-theme', themeId);
}
