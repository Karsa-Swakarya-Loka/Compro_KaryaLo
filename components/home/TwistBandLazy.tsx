"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { preload } from "react-dom";
import type { BandProject } from "@/components/home/TwistBand";
import { holdPreloader } from "@/components/layout/preloaderHold";

/*
 * three.js (~150 KB gzipped) is split out of the page bundle: it loads only on
 * the client, after the page is up and the browser is idle, never during SSR.
 */
const TwistBand = dynamic(() => import("@/components/home/TwistBand"), { ssr: false, loading: () => null });

type Mode = "poster" | "3d";

/** When the preloader's logo has finished assembling, from navigation start (see .preloader-piece in globals.css). */
const LOGO_DONE_MS = 750;

/** Phones that would struggle, visitors saving data or asking for less motion, and browsers without WebGL keep the picture. */
function wants3D(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return false;
  const phone = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 810;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
  if (phone && weak) return false;
  try {
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return false;
  } catch {
    return false;
  }
  return true;
}

/**
 * The hero band, loaded late. The static preview (a still of the band itself)
 * is in the server HTML, so the hero is complete at first paint; the 3D is
 * fetched when the browser is idle and fades in over the preview once its
 * covers are drawn. Where the 3D is not worth it, the preview simply stays.
 */
export default function TwistBandLazy({ projects }: { projects: BandProject[] }) {
  const [mode, setMode] = useState<Mode>("poster");
  const [ready, setReady] = useState(false);
  const releaseRef = useRef<(() => void) | null>(null);

  /*
   * When to start the 3D. The heavy part (three.js parse, WebGL set-up, the card textures) used to start on
   * the visitor's first gesture, which was nearly always their first scroll: the page froze for a beat right
   * as they began to move. Now:
   *  - on a full page load the preloader is still covering the screen, so the band builds behind it and the
   *    preloader waits for it (holdPreloader) before it opens, at most a few seconds;
   *  - on a client-side visit (no preloader) it starts in an idle slot after the page is up, not on a scroll.
   */
  useEffect(() => {
    if (!wants3D()) return;
    if (document.documentElement.hasAttribute("data-preload")) {
      releaseRef.current?.(); // a second run (Strict Mode) must not leave the first hold pending
      holdPreloader(new Promise<void>((resolve) => (releaseRef.current = resolve)));
      // The WebGL set-up is one ~300 ms main-thread task: start it once the loader's logo has assembled (its SVG
      // pieces animate on the main thread and would freeze mid-way); what still moves then runs on the compositor.
      const timer = window.setTimeout(() => setMode("3d"), Math.max(0, LOGO_DONE_MS - performance.now()));
      return () => window.clearTimeout(timer);
    }
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId = 0;
    let timer = 0;
    const start = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(() => setMode("3d"), { timeout: 1500 });
      else timer = window.setTimeout(() => setMode("3d"), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idleId) w.cancelIdleCallback?.(idleId);
      window.clearTimeout(timer);
    };
  }, []);

  const onReady = useCallback(() => {
    setReady(true);
    releaseRef.current?.();
    releaseRef.current = null;
  }, []);

  // The poster is the home page's LCP image: hint it to the browser at the right size per breakpoint,
  // instead of letting the 28px navbar logo take the only image preload.
  preload("/images/band/poster-mobile.webp", { as: "image", media: "(max-width: 809px)", fetchPriority: "high" });
  preload("/images/band/poster-desktop.webp", { as: "image", media: "(min-width: 810px)", fetchPriority: "high" });

  return (
    <div className="agx-twist" data-ready={ready ? "" : undefined}>
      <div className="agx-twist-dots" aria-hidden="true" />
      <div className="agx-twist-floor" aria-hidden="true" />
      {/* Decorative (alt=""): the projects are listed as real links beside the band. A plain <picture>
          because the stills are pre-sized per breakpoint already. */}
      <picture className="agx-twist-poster">
        <source media="(max-width: 809px)" srcSet="/images/band/poster-mobile.webp" />
        <img src="/images/band/poster-desktop.webp" alt="" width={2145} height={1140} decoding="async" fetchPriority="high" />
      </picture>
      {mode === "3d" && <TwistBand projects={projects} onReady={onReady} />}
    </div>
  );
}
