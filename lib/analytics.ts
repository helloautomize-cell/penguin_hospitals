/*
  GA4 event push through the dataLayer, same shape as the gtag() shim in
  components/Analytics.tsx. Events are consent-gated by Consent Mode, so
  pushing here is safe before or without an Accept decision.
*/
export function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js only reads Arguments objects, not arrays.
  (function (..._a: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  })(...(params ? ["event", name, params] : ["event", name]));
}
