/**
 * Public measurement IDs. Values already used on the live site are the defaults,
 * and each one can be overridden at build time with a NEXT_PUBLIC_ variable.
 * An empty override turns that tag off.
 */
function publicId(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return value.trim();
}

export const GA_MEASUREMENT_ID = publicId(
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
  "G-GWKKXQ2S7M",
);

export const GOOGLE_ADS_ID = publicId(
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  "AW-17391421551",
);

export const GOOGLE_ADS_CONVERSION_LABEL = publicId(
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL,
  "WzWCCLW5-tEcEO-Q8ORA",
);

/** Set after the Cloudflare Web Analytics site is created. Empty means off. */
export const CF_WEB_ANALYTICS_TOKEN = publicId(
  process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN,
  "",
);

export function googleAdsConversionSendTo(): string {
  if (!GOOGLE_ADS_ID || !GOOGLE_ADS_CONVERSION_LABEL) return "";
  return `${GOOGLE_ADS_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`;
}
