declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Same queue as Google's own gtag() snippet. gtag.js reads only the `arguments` object from this queue and silently
 * ignores a plain array, so this must stay a normal function that pushes `arguments`: until 2026-12-28 it pushed an
 * array, and no custom event and no landing page view ever reached Google Analytics.
 * Calls made before the script has loaded are kept in the queue and sent once it loads.
 */
function queue(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

export function gtagPush(...args: unknown[]) {
  if (typeof window === "undefined") return;
  queue(...args);
}
