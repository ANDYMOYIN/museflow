// MuseFlow — UI store (sidebar, modals, responsive breakpoint)

import { create } from 'zustand';

type Breakpoint = 'mobile' | 'tablet' | 'desktop' | 'wide';

interface UIState {
  sidebarOpen: boolean;
  searchOpen: boolean;
  settingsOpen: boolean;
  libraryOpen: boolean;
  breakpoint: Breakpoint;

  toggleSidebar: () => void;
  setSidebarOpen: (val: boolean) => void;
  setSearchOpen: (val: boolean) => void;
  setSettingsOpen: (val: boolean) => void;
  setLibraryOpen: (val: boolean) => void;
  setBreakpoint: (bp: Breakpoint) => void;
}

function getBreakpoint(width: number): Breakpoint {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width < 1920) return 'desktop';
  return 'wide';
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  searchOpen: false,
  settingsOpen: false,
  libraryOpen: false,
  breakpoint: getBreakpoint(window.innerWidth),

  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (val) => set({ sidebarOpen: val }),
  setSearchOpen: (val) => set({ searchOpen: val }),
  setSettingsOpen: (val) => set({ settingsOpen: val }),
  setLibraryOpen: (val) => set({ libraryOpen: val }),
  setBreakpoint: (bp) => set({ breakpoint: bp }),
}));

// Listen for resize
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    useUIStore.setState({ breakpoint: getBreakpoint(window.innerWidth) });
  });
}
