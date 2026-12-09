import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      // Records and captured bundles, not app code.
      "docs/**",
      // The Draco decoder copied unchanged from three (scripts/world-kit-sync.mjs).
      "public/world-kit/draco/**",
    ],
  },
];

export default config;
