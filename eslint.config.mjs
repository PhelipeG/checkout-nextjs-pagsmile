import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import simpleImportSort from "eslint-plugin-simple-import-sort";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // O plugin "import" já é registrado pelo eslint-config-next.
    plugins: { "simple-import-sort": simpleImportSort },
    settings: {
      "import/resolver": {
        // Entende os caminhos do tsconfig (ex.: "@/domain/cart").
        typescript: { alwaysTryTypes: true, project: `${import.meta.dirname}/tsconfig.json` },
      },
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "import/first": "error",
      "import/newline-after-import": "error",
      "import/no-duplicates": "error",
      "import/no-unresolved": "error",
      // Fronteiras da arquitetura: `target` não pode importar nada de `from`.
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: "./src/application",
              from: ["./src/infrastructure", "./src/components", "./src/app"],
              message: "A aplicação só depende do domínio.",
            },
            {
              target: "./src/infrastructure",
              from: ["./src/application", "./src/components", "./src/app"],
              message: "A infraestrutura só depende do domínio.",
            },
            {
              target: "./src/components",
              from: ["./src/infrastructure", "./src/app"],
              message: "Componentes recebem a infraestrutura por props, de app/storefront.tsx.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/domain/**/*.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\./)",
              message: "O domínio é TypeScript puro: só importa arquivos da própria pasta.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
