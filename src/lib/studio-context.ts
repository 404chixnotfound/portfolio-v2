import { createContext, useContext } from "react";

export type StudioApi = {
  depart: (slug: string) => void;
  toast: (text: string) => void;
  copy: (value: string, done: string) => void;
  openSearch: () => void;
};

export const StudioContext = createContext<StudioApi | null>(null);
export const ClockContext = createContext("--:--");

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("Studio missing");
  return ctx;
}

/** Local time in Abuja, HH:MM. */
export function useClock() {
  return useContext(ClockContext);
}
