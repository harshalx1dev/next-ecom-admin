"use client";

import { create } from "zustand";

type PaletteMode = "root" | "stores";

interface UseCommandPaletteStore {
  isOpen: boolean;
  mode: PaletteMode;
  open: (mode?: PaletteMode) => void;
  close: () => void;
  setMode: (mode: PaletteMode) => void;
}

export const useCommandPalette = create<UseCommandPaletteStore>((set) => ({
  isOpen: false,
  mode: "root",
  open: (mode = "root") => set({ isOpen: true, mode }),
  close: () => set({ isOpen: false }),
  setMode: (mode) => set({ mode }),
}));
