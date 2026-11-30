// Rigenera lib/eventi/attestato/asset.ts dai file in lib/eventi/attestato/asset/.
// Font e immagini diventano stringhe base64 in un modulo TypeScript: le rotte
// del PDF li importano senza leggere dal disco a runtime.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "lib/eventi/attestato/asset");
const b64 = (f) => readFileSync(join(DIR, f)).toString("base64");
const voci = [
  ["POPPINS_400_TTF", b64("Poppins-400.ttf")],
  ["POPPINS_500_TTF", b64("Poppins-500.ttf")],
  ["POPPINS_600_TTF", b64("Poppins-600.ttf")],
  ["LOGO_BIOERGOTECH_PNG", "data:image/png;base64," + b64("logo-bioergotech.png")],
  ["LOGO_SAFESPRO_PNG", "data:image/png;base64," + b64("logo-safespro.png")],
];
// Le firme non stanno nel repository: arrivano da un archivio privato
// quando si genera il PDF (vedi lib/eventi/attestato/asset/LEGGIMI.md).
const testo =
  "// File generato da scripts/genera-asset-attestato.mjs: non modificarlo a mano.\n" +
  "// Solo server: lo importano le rotte del PDF, mai un componente client.\n\n" +
  voci.map(([n, v]) => `export const ${n} =\n  "${v}";\n`).join("\n");
writeFileSync(join(process.cwd(), "lib/eventi/attestato/asset.ts"), testo);
console.log("lib/eventi/attestato/asset.ts:", Math.round(testo.length / 1024), "KB");
