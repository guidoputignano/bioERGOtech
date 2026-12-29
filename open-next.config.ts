import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Incremental cache stays in the Worker isolate until an R2 bucket named
// bioergotech-opennext-cache is created and bound as NEXT_INC_CACHE_R2_BUCKET.
// The site does not depend on Vercel ISR, so this is safe for the first deploy.
export default defineCloudflareConfig();
