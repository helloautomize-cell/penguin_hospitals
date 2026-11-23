/*
  GA4 event push through the dataLayer, same shape as the gtag() shim in
  components/Analytics.tsx. Events are consent-gated by Consent Mode, so
  pushing here is safe before or without an Accept decision.
*/
export function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(params ? ["event", name, params] : ["event", name]);
}
