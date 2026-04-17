import fs from "fs/promises";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { discoverScripts } from "../discovery.js";
import { SkitConfig } from "../types.js";

const baseConfig: SkitConfig = {
  scriptsDir: "scripts",
  ignore: ["node_modules", ".git"],
  env: {},
  title: "test",
};

describe("discoverScripts", () => {
  const tmpDir = path.join(os.tmpdir(), `skit-test-${Date.now()}`);
  const scriptsDir = path.join(tmpDir, "scripts");

  beforeAll(async () => {
    await fs.mkdir(path.join(scriptsDir, "nested"), { recursive: true });
    await fs.writeFile(path.join(scriptsDir, "one.sh"), "echo one");
    await fs.writeFile(path.join(scriptsDir, "nested", "two.sh"), "echo two");
  });

  afterAll(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("finds scripts recursively", async () => {
    const scripts = await discoverScripts(tmpDir, baseConfig);
    const paths = scripts.map((s) => s.relativePath);
    expect(paths).toEqual(["nested/two.sh", "one.sh"].sort());
  });

  it("ignores configured paths", async () => {
    const scripts = await discoverScripts(tmpDir, { ...baseConfig, ignore: ["nested"] });
    const paths = scripts.map((s) => s.relativePath);
    expect(paths).toEqual(["one.sh"]);
  });
});
