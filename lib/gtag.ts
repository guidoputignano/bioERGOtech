declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * The standard gtag shim. It must push the `arguments` object itself: gtag.js
 * ignores plain arrays, so a version with rest parameters (`...args`) queues
 * every call and none of them ever runs.
 */
export const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

/** The four Google Consent Mode v2 signals, from the two choices of the banner. */
export function consentSignals({ analytics, ads }: { analytics: boolean; ads: boolean }) {
  const state = (granted: boolean) => (granted ? "granted" : "denied");
  return {
    analytics_storage: state(analytics),
    ad_storage: state(ads),
    ad_user_data: state(ads),
    ad_personalization: state(ads),
  };
}
