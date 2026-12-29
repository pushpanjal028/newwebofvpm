import { defineConfig } from "oxlint";

export default defineConfig({
  jsPlugins: ["./lint/no-enum.mjs"],
  plugins: ["typescript", "unicorn", "oxc"],
  ignorePatterns: [
    "**/node_modules/",
    "/server/",
    "/uploads/",
    "/*.js",
    "/*.cjs",
    "/scripts/",
  ],
  overrides: [
    {
      // Enforce full strict rules on migrated TypeScript source files
      files: ["src/**/*.ts"],
      rules: {
        "project/no-enum": "error",
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["./**", "../**"],
                message: "Use the @/ alias for imports inside src/.",
              },
            ],
          },
        ],
        "no-unused-vars": [
          "error",
          {
            argsIgnorePattern: "^_",
            ignoreRestSiblings: true,
          },
        ],
        "no-var": "error",
        "prefer-const": "error",
        "no-empty": "error",
        "preserve-caught-error": [
          "error",
          {
            requireCatchParameter: false,
          },
        ],
        "typescript/ban-ts-comment": "error",
        "typescript/no-empty-object-type": "error",
        "typescript/no-namespace": "error",
        "typescript/no-require-imports": "error",
      },
    },
    {
      // Allow legacy JS modules during incremental migration while enforcing @/ imports
      files: ["src/**/*.js", "src/**/*.cjs"],
      rules: {
        "no-unused-vars": "off",
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["./**", "../**"],
                message: "Use the @/ alias for imports inside src/.",
              },
            ],
          },
        ],
      },
    },
  ],
});
