import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // Build output, not source: without this, linting after a build reports it.
  { ignores: [".next/**", ".open-next/**", "out/**", "build/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // One-off CommonJS codemods kept at the repository root, run with node.
    files: ["*.js"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  {
    // Classic browser scripts of the static pages: their functions are called
    // from inline handlers in the HTML, which eslint cannot see.
    files: ["public/assets/js/**/*.js"],
    rules: { "@typescript-eslint/no-unused-vars": "off" },
  },
];

export default eslintConfig;
