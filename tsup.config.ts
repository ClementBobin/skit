import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.tsx"],
  format: ["esm"],
  clean: true,
  sourcemap: true,
  dts: true,
  target: "node20",
  platform: "node",
  banner: {
    js: "#!/usr/bin/env node",
  },
});
