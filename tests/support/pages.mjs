/**
 * Renders the pages of the site in a test, as a visitor gets them: resolves the
 * imports of the site and compiles .tsx on the way. The session is the one in
 * `globalThis.__sessionClient()`, the cookies are `globalThis.__cookies`, and the
 * Supabase client of the browser is `globalThis.__browserClient()`. The menu and the footer are left out.
 */
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = new URL("../../", import.meta.url);
const stub = (source) => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
const STUBS = {
  "@/lib/supabase/server": "export const createClient = async () => globalThis.__sessionClient();",
  "@/lib/supabase/client": "export const createClient = () => globalThis.__browserClient();",
  "next/headers": "export const cookies = async () => globalThis.__cookies ?? { get: () => undefined, delete() {} };",
  "next/image": "export default () => null;",
  "@/components/navbar": "export const Navbar = () => null;",
  "@/components/site-footer": "export const SiteFooter = () => null;",
  "@/components/site/editorial-page": "export const EditorialPage = ({ children }) => children;",
};

registerHooks({
  resolve(specifier, context, next) {
    if (STUBS[specifier]) return stub(STUBS[specifier]);
    if (specifier.endsWith(".css")) return stub("export default new Proxy({}, { get: (_, name) => String(name) });");
    if (/^next\/[\w-]+$/.test(specifier)) return next(`${specifier}.js`, context);
    const base = specifier.startsWith("@/") ? new URL(specifier.slice(2), ROOT) : specifier.startsWith(".") && context.parentURL?.startsWith("file:") ? new URL(specifier, context.parentURL) : null;
    if (base && !base.pathname.includes("/node_modules/")) {
      for (const suffix of ["", ".ts", ".tsx", "/index.ts"]) {
        const url = new URL(base.href + suffix);
        if (/\.\w+$/.test(url.pathname) && existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { AppRouterContext } = (await import("next/dist/shared/lib/app-router-context.shared-runtime.js")).default;
const router = { push() {}, replace() {}, refresh() {}, back() {}, forward() {}, prefetch() {} };

/** The HTML of a page, or `{ redirect }` when it sends the visitor elsewhere. */
export async function open(page, searchParams = {}) {
  try {
    return { html: renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router }, await page({ searchParams: Promise.resolve(searchParams) }))) };
  } catch (err) {
    const [kind, , to] = String(err?.digest ?? "").split(";");
    if (kind !== "NEXT_REDIRECT") throw err;
    return { redirect: to };
  }
}

/** Only the words, for looking for a sentence. */
export const words = (html) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ");
