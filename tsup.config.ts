import { defineConfig } from "tsup";
import { copyFileSync, mkdirSync } from "node:fs";

export default defineConfig({
  entry: ["./index.ts"],
  dts: true,
  clean: true,
  sourcemap: false,
  format: ["esm"],
  ignoreWatch: [".storybook", "stories"],
  banner: {
    js: '"use client";',
  },
  external: [
    "react",
    "react-dom",
    "next",
    "next/link",
    "react-icons",
    "react-icons/*",
    "vaul",
    "@radix-ui/*",
  ],
  onSuccess: async () => {
    mkdirSync("dist", { recursive: true });
    copyFileSync("src/styles/global.css", "dist/styles.css");
  },
});
