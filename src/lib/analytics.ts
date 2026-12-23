// Thin wrapper around GA4 (gtag is loaded in the layouts). Events are used
// to see which features people actually use before deciding what to charge
// for. Never send personal data (names, emails, score titles) here.

type Params = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Params) => void;
  }
}

export function track(name: string, params?: Params) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", name, params);
  } catch {
    // Analytics must never break the app.
  }
}
