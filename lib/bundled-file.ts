import fs from "fs";
import path from "path";

/**
 * Read a file that Next traces into the server bundle.
 * Workers may not use the repository root as process.cwd(), so a few
 * known bundle locations are tried before giving up.
 */
export function readBundledFile(relativePath: string): Buffer | null {
  const candidates = [
    path.join(process.cwd(), relativePath),
    path.join(process.cwd(), ".open-next", "server-functions", "default", relativePath),
    path.join("/bundle", relativePath),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return fs.readFileSync(candidate);
    } catch {
      // Try the next location. A missing optional file is not fatal.
    }
  }
  return null;
}
