import fs from "fs/promises";
import path from "path";
import { parse as parseToml } from "@iarna/toml";
import { SkitConfig } from "./types.js";

export type LoadedConfig = {
  config: SkitConfig;
  rootDir: string;
  configPath?: string;
};

const DEFAULT_CONFIG: SkitConfig = {
  title: "skit",
  scriptsDir: "scripts",
  ignore: ["node_modules", ".git", ".github", "dist"],
  env: {},
};

const CONFIG_NAME = "skit.config.toml";

export async function loadConfig(cwd = process.cwd()): Promise<LoadedConfig> {
  const configPath = path.join(cwd, CONFIG_NAME);
  let fileConfig: Partial<SkitConfig> = {};
  let hasConfigFile = false;

  try {
    const raw = await fs.readFile(configPath, "utf8");
    fileConfig = normalizeConfig(parseToml(raw) as Record<string, unknown>);
    hasConfigFile = true;
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  const config: SkitConfig = {
    ...DEFAULT_CONFIG,
    ...fileConfig,
    ignore: [...DEFAULT_CONFIG.ignore, ...(fileConfig.ignore ?? [])],
    env: {
      ...DEFAULT_CONFIG.env,
      ...(fileConfig.env ?? {}),
    },
  };

  return {
    config,
    rootDir: cwd,
    configPath: hasConfigFile ? configPath : undefined,
  };
}

function normalizeConfig(raw: Record<string, unknown>): Partial<SkitConfig> {
  const normalized: Partial<SkitConfig> = {};

  if (typeof raw.title === "string") {
    normalized.title = raw.title;
  }

  const scriptsDir = (raw.scriptsDir ?? raw.scripts_dir) as unknown;
  if (typeof scriptsDir === "string") {
    normalized.scriptsDir = scriptsDir;
  }

  const ignore = (raw.ignore as unknown) ?? (raw.ignore_paths as unknown);
  if (Array.isArray(ignore)) {
    normalized.ignore = ignore.filter((item): item is string => typeof item === "string");
  }

  if (typeof raw.env === "object" && raw.env !== null) {
    const entries = Object.entries(raw.env).filter(
      ([key, value]) => typeof key === "string" && typeof value === "string",
    );
    normalized.env = Object.fromEntries(entries);
  }

  return normalized;
}
