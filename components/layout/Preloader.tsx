"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Locale } from "@/lib/i18n";
import { preloaderHolds, REVEAL_EVENT } from "@/components/layout/preloaderHold";

/**
 * Runs inline at the top of <body>, before the page paints. It decides whether
 * this page view gets the loader: every full page load, so a first visit and a
 * refresh look the same (owner's call, 2026-10-15), but never when the visitor
 * asked for reduced motion. Moving between pages inside the site is a
 * client-side navigation, which does not run this script again. The decision
 * is a single attribute on <html>; CSS does the rest, so nothing flashes.
 * A failsafe opens the page after 6.5 s even if the app's JavaScript never runs.
 */
export const PRELOAD_SCRIPT = `(function(){try{if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=document.documentElement;h.setAttribute('data-preload','');setTimeout(function(){if(h.hasAttribute('data-preload')){h.removeAttribute('data-preload');window.dispatchEvent(new Event('${REVEAL_EVENT}'));}},6500);}catch(e){}})();`;

/** Just long enough for the logo to assemble; a fast load opens right after it. */
const MIN_SHOW_MS = 650;
/**
 * Never hold the page longer than this. The 3D band usually finishes behind the loader; on a slow device
 * the page opens anyway and the band swaps in over its still a moment later (its uploads are spread out).
 */
const MAX_SHOW_MS = 1800;
/**
 * Phones wait longer for the band (owner's call, 2026-11-29): building it after the page opens meant a
 * stall right as the visitor started to scroll, so on a phone the loader holds until the band is ready.
 */
const MAX_SHOW_MS_PHONE = 5000;
/** The doors sliding apart (matches #site-preloader[data-leaving] in globals.css). */
const LEAVE_MS = 600;

const COPY: Record<Locale, { lead: string; accent: string; status: string }> = {
  id: { lead: "Menyiapkan", accent: "karya terbaik.", status: "Memuat karya" },
  en: { lead: "Preparing", accent: "our best work.", status: "Loading the work" },
};

/**
 * The KaryaLo loader, kept quiet: the page's own white and dot grid, split into
 * two doors on a stepped seam, and in the middle only the KaryaLo logo (the K
 * assembling on its tile), a
 * one-line headline in the hero's style (ink lead, light brand accent) and three
 * bars filling. Once the page is loaded and the hero's 3D band is built behind
 * it (see preloaderHold.ts), the centre drops away and the doors slide apart onto
 * the hero. The motion keeps pandauth.com's habits (an overshooting 0.5 s settle
 * after 0.15 s, a 9 px knock, a scale-1.14 slam, skewed bars filling in turn, a
 * split open). In the server HTML but hidden unless PRELOAD_SCRIPT armed it;
 * aria-hidden.
 */
export default function Preloader({ lang }: { lang: Locale }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-preload")) return;
    const started = 0; // timed from navigation start (performance.now() origin), not from hydration
    let leaveTimer = 0;
    let doneTimer = 0;
    let left = false;

    const leave = () => {
      if (left) return;
      left = true;
      const wait = Math.max(0, MIN_SHOW_MS - (performance.now() - started));
      leaveTimer = window.setTimeout(() => {
        ref.current?.setAttribute("data-leaving", "");
        root.setAttribute("data-preload-leaving", "");
        window.dispatchEvent(new Event(REVEAL_EVENT));
        doneTimer = window.setTimeout(() => {
          root.removeAttribute("data-preload");
          root.removeAttribute("data-preload-leaving");
        }, LEAVE_MS);
      }, wait);
    };

    // Loaded, then whatever asked to be waited for (the 3D band); a tick later so every effect has registered.
    const onLoad = () => window.setTimeout(() => Promise.all(preloaderHolds()).then(leave), 0);
    const phone = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 810;
    const cap = window.setTimeout(leave, Math.max(0, (phone ? MAX_SHOW_MS_PHONE : MAX_SHOW_MS) - performance.now()));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      window.clearTimeout(cap);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  const c = COPY[lang];

  return (
    <div id="site-preloader" ref={ref} aria-hidden="true">
      <div className="pl-door pl-door--l" />
      <div className="pl-door pl-door--r" />
      <div className="pl-center">
        <svg className="pl-mark" viewBox="0 0 1040.1 1040.1" focusable="false">
          <defs>
          <linearGradient id="pl-g1" x1="216.66" y1="518.9" x2="513.42" y2="815.66" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1d439a" />
          <stop offset=".44" stopColor="#244ba0" />
          <stop offset=".74" stopColor="#3f64af" />
          <stop offset="1" stopColor="#3f64af" />
          </linearGradient>
          <linearGradient id="pl-g2" x1="295.74" y1="116.76" x2="295.74" y2="471.69" gradientUnits="userSpaceOnUse">
          <stop offset=".02" stopColor="#3abbce" />
          <stop offset=".16" stopColor="#2fc1d6" />
          <stop offset=".49" stopColor="#2254a5" />
          <stop offset=".67" stopColor="#194797" />
          <stop offset="1" stopColor="#202b5e" />
          </linearGradient>
          <linearGradient id="pl-g3" x1="232.43" y1="370.77" x2="746.19" y2="370.77" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#25346e" />
          <stop offset="1" stopColor="#4195d1" />
          </linearGradient>
          <linearGradient id="pl-g4" x1="544.26" y1="862.32" x2="785.24" y2="723.18" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4066b0" />
          <stop offset=".38" stopColor="#3f64af" />
          <stop offset="1" stopColor="#243e8b" />
          </linearGradient>
          <linearGradient id="pl-g5" x1="496.11" y1="505.39" x2="841.12" y2="704.59" gradientUnits="userSpaceOnUse">
          <stop offset=".09" stopColor="#3b6fb7" />
          <stop offset=".37" stopColor="#329fd9" />
          <stop offset=".71" stopColor="#2e72b9" />
          <stop offset="1" stopColor="#274ea2" />
          </linearGradient>
          </defs>
          {/* The logo tile, as in public/images/icon.svg. */}
          <rect width="1040.1" height="1040.1" rx="166.47" ry="166.47" fill="#08172c" />
          <path className="preloader-piece" style={{ "--i": 0 } as CSSProperties} fill="url(#pl-g2)" d="M359.04,116.76v268.13l-126.61,86.8V215.68c0-7.58,3.74-14.68,9.99-18.97l116.62-79.95Z" />
          <polygon className="preloader-piece" style={{ "--i": 1 } as CSSProperties} fill="url(#pl-g3)" points="746.19 119.58 746.19 274.74 578.43 389.75 498.6 444.4 476.02 459.87 359.04 540.06 232.43 621.97 232.43 503.13 232.43 471.69 359.04 384.89 476.02 304.78 498.6 289.3 578.43 234.58 746.19 119.58" />
          <polygon className="preloader-piece" style={{ "--i": 2 } as CSSProperties} fill="#1d469d" points="359.04 540.06 359.04 589.23 319.46 562.32 359.04 540.06" />
          <path className="preloader-piece" style={{ "--i": 3 } as CSSProperties} fill="url(#pl-g1)" d="M498.6,684.18v146.3l-22.58-14.98-116.97-77.51-87.29-57.82-29.28-19.43c-6.27-4.16-10.04-11.19-10.04-18.71v-138.9l90.6,61.62,36.01,24.48,22.79,15.54,94.18,64.01,22.58,15.4Z" />
          <path className="preloader-piece" style={{ "--i": 4 } as CSSProperties} fill="url(#pl-g5)" d="M796.03,619.55c6.01,4.09,9.62,10.87,9.66,18.14l.15,26.87v101.15s-227.4-151.65-227.4-151.65l-79.83-54.3-22.58-15.33v-4.22l22.58-15.47,78.71-53.95,1.13.84,167.76,114.02,49.84,33.91Z" />
          <polygon className="preloader-piece" style={{ "--i": 5 } as CSSProperties} fill="url(#pl-g4)" points="805.69 637.69 805.83 765.71 803.65 767.18 746.19 806.57 578.43 921.51 578.43 781.74 701.31 697.55 746.19 666.81 805.62 636.34 805.69 637.69" />
        </svg>
        <p className="pl-title">
          {c.lead} <em>{c.accent}</em>
        </p>
        <div className="pl-status">
          <span className="pl-bars">
            <i />
            <i />
            <i />
          </span>
          <span className="pl-label">{c.status}</span>
        </div>
      </div>
    </div>
  );
}
