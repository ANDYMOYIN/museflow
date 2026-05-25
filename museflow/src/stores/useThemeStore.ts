// MuseFlow — Theme store (theme, scene, customization)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeId, SceneId } from '../types';
import { themes, applyThemeCSS, themeOrder } from '../lib/themes';

interface ThemeState {
  theme: ThemeId;
  scene: SceneId;
  customAccent: string | null;
  animationIntensity: number;
  cursorEnabled: boolean;

  setTheme: (theme: ThemeId) => void;
  setScene: (scene: SceneId) => void;
  setCustomAccent: (color: string | null) => void;
  setAnimationIntensity: (val: number) => void;
  setCursorEnabled: (val: boolean) => void;
  cycleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'minimal',
      scene: 'morning-light',
      customAccent: null,
      animationIntensity: 0.7,
      cursorEnabled: true,

      setTheme: (theme) => {
        const themeDef = themes[theme];
        set({ theme, scene: themeDef.scenes[0].id });
        applyThemeCSS(theme, get().customAccent || undefined);
      },
      setScene: (scene) => set({ scene }),
      setCustomAccent: (color) => {
        set({ customAccent: color });
        applyThemeCSS(get().theme, color || undefined);
      },
      setAnimationIntensity: (val) => set({ animationIntensity: Math.max(0, Math.min(1, val)) }),
      setCursorEnabled: (val) => set({ cursorEnabled: val }),
      cycleTheme: () => {
        const currentIdx = themeOrder.indexOf(get().theme);
        const next = themeOrder[(currentIdx + 1) % themeOrder.length];
        get().setTheme(next);
      },
    }),
    { name: 'museflow-theme' }
  )
);

// Apply theme on load
const saved = localStorage.getItem('museflow-theme');
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    if (parsed.state?.theme) {
      applyThemeCSS(parsed.state.theme, parsed.state.customAccent || undefined);
    }
  } catch { /* ignore */ }
}
