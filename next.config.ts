import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Cloudflare Images, via the IMAGES binding, resizes and serves modern formats.
    // The source images are very large (several are 6000px+ wide), so
    // optimization is a major page-weight win.
    formats: ["image/avif", "image/webp"],
  },
  // These files are read from disk at runtime. Include them in the Worker bundle
  // so article pages, outreach attachments, and certificates keep working.
  outputFileTracingIncludes: {
    "/*": [
      "./bioERGOtech-saved-before/articles/**/*",
      "./intro.pdf",
      "./lib/certificate/**/*",
      "./public/assets/images/Logo/**/*",
    ],
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
