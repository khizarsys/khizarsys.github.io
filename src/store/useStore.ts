import { create } from 'zustand';

/**
 * Global UI state (Zustand).
 * The 3D project world reads/writes the cat + modal state from here so the
 * HTML list, the billboards and the modal stay in sync.
 */
export type Theme = 'dark' | 'light';

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface State {
  /* App */
  loaded: boolean;
  setLoaded: (v: boolean) => void;
  theme: Theme;
  toggleTheme: () => void;
  sound: boolean;
  toggleSound: () => void;

  /* Cursor label ("View", "Drag", ...) */
  cursorLabel: string | null;
  setCursorLabel: (v: string | null) => void;

  /* Projects world */
  /** Billboard index the cat is walking to / standing at (-1 = start) */
  catTarget: number;
  /** True while the cat walks */
  catWalking: boolean;
  /** Open the modal when the cat arrives */
  openOnArrive: boolean;
  /** Billboard currently highlighted (pulse) */
  activeBillboard: number;
  /** Project open in the modal, or null */
  modalProject: number | null;
  listView: boolean;
  /** True while the 3D road is rendered (false = list view / no WebGL) */
  worldEnabled: boolean;
  setWorldEnabled: (v: boolean) => void;
  /** Increments every time a walk is requested (lets the scene react to repeat clicks) */
  walkRequest: number;
  goToProject: (index: number, openOnArrive?: boolean) => void;
  setCatWalking: (v: boolean) => void;
  arrive: (index: number) => void;
  openModal: (index: number) => void;
  closeModal: () => void;
  setListView: (v: boolean) => void;

  /* Toasts */
  toasts: Toast[];
  toast: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
}

const initialTheme = (): Theme => {
  try {
    return localStorage.getItem('kh-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

let toastId = 0;

export const useStore = create<State>((set, get) => ({
  loaded: false,
  setLoaded: (loaded) => set({ loaded }),

  theme: initialTheme(),
  toggleTheme: () => {
    const theme: Theme = get().theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.toggle('light', theme === 'light');
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('kh-theme', theme);
    } catch {
      /* private mode */
    }
    set({ theme });
  },

  sound: false,
  toggleSound: () => set({ sound: !get().sound }),

  cursorLabel: null,
  setCursorLabel: (cursorLabel) => set({ cursorLabel }),

  catTarget: -1,
  catWalking: false,
  openOnArrive: false,
  activeBillboard: -1,
  modalProject: null,
  listView: false,
  worldEnabled: false,
  setWorldEnabled: (worldEnabled) => set({ worldEnabled }),
  walkRequest: 0,

  goToProject: (index, openOnArrive = false) => {
    const s = get();
    // No 3D world (list view / no WebGL): open the details directly.
    if (!s.worldEnabled) {
      set({ modalProject: index, activeBillboard: index });
      return;
    }
    // The cat is already standing there: just pulse / open.
    if (s.catTarget === index && !s.catWalking) {
      set({ activeBillboard: index, walkRequest: s.walkRequest + 1 });
      if (openOnArrive) set({ modalProject: index });
      return;
    }
    set({
      catTarget: index,
      openOnArrive,
      activeBillboard: -1,
      modalProject: null,
      walkRequest: s.walkRequest + 1,
    });
  },
  setCatWalking: (catWalking) => set({ catWalking }),
  arrive: (index) => {
    const s = get();
    set({
      catWalking: false,
      activeBillboard: index,
      modalProject: s.openOnArrive ? index : s.modalProject,
      openOnArrive: false,
    });
  },
  openModal: (modalProject) => set({ modalProject }),
  closeModal: () => set({ modalProject: null }),
  setListView: (listView) => set({ listView }),

  toasts: [],
  toast: (message, tone = 'success') => {
    const id = ++toastId;
    set({ toasts: [...get().toasts, { id, message, tone }] });
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
