/**
 * Lets a part of the page ask the preloader to stay up until it is ready (the hero's 3D band builds
 * behind it). Plain module, shared by Preloader.tsx and whoever holds it; the preloader still opens
 * after MAX_SHOW_MS whatever is pending.
 */
type HoldWindow = Window & { __karyaloHolds?: Promise<unknown>[] };

export function holdPreloader(p: Promise<unknown>) {
  const w = window as HoldWindow;
  (w.__karyaloHolds ??= []).push(p);
}

export function preloaderHolds(): Promise<unknown>[] {
  return (window as HoldWindow).__karyaloHolds ?? [];
}

/** Fired on window when the preloader starts to open: entrances held under it play from here. */
export const REVEAL_EVENT = "karyalo:reveal";
