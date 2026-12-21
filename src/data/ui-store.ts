import { create } from 'zustand';
import { CardProfile } from './models';

export interface ToastMsg { id: number; text: string; action?: { label: string; run: () => void } }
interface UIState {
  reveal: { card: CardProfile; onDone?: () => void } | null;
  unlock: { card: CardProfile; onUnlocked: () => void; origin?: { x: number; y: number } } | null;
  toast: ToastMsg | null;
  showReveal: (card: CardProfile, onDone?: () => void) => void;
  closeReveal: () => void;
  showUnlock: (card: CardProfile, onUnlocked: () => void, origin?: { x: number; y: number }) => void;
  closeUnlock: () => void;
  say: (text: string, action?: ToastMsg['action']) => void;
  dismissToast: () => void;
}
let n = 0;
export const useUI = create<UIState>((set) => ({
  reveal: null, unlock: null, toast: null,
  showReveal: (card, onDone) => set({ reveal: { card, onDone } }),
  closeReveal: () => set({ reveal: null }),
  showUnlock: (card, onUnlocked, origin) => set({ unlock: { card, onUnlocked, origin } }),
  closeUnlock: () => set({ unlock: null }),
  say: (text, action) => set({ toast: { id: ++n, text, action } }),
  dismissToast: () => set({ toast: null })
}));
