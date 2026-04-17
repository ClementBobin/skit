import fs from "fs/promises";
import { Dirent } from "fs";
import path from "path";
import { ScriptEntry, SkitConfig } from "./types.js";

export async function discoverScripts(rootDir: string, config: SkitConfig): Promise<ScriptEntry[]> {
  const scriptsRoot = path.resolve(rootDir, config.scriptsDir);
  const entries: ScriptEntry[] = [];

  await walkDirectory(scriptsRoot, scriptsRoot, config.ignore ?? [], entries);

  return entries.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

async function walkDirectory(
  root: string,
  current: string,
  ignore: string[],
  collector: ScriptEntry[],
): Promise<void> {
  let items: Dirent[];
  try {
    items = await fs.readdir(current, { withFileTypes: true });
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return;
    }
    throw error;
  }

  for (const item of items) {
    const itemPath = path.join(current, item.name);
    const relativePath = path.relative(root, itemPath);

    if (shouldIgnore(relativePath, ignore)) {
      continue;
    }

    if (item.isDirectory()) {
      await walkDirectory(root, itemPath, ignore, collector);
      continue;
    }

    if (!item.isFile()) {
      continue;
    }

    const stats = await fs.stat(itemPath);

    const normalized = relativePath.split(path.sep).join("/");

    collector.push({
      id: normalized,
      name: item.name,
      relativePath: normalized,
      absolutePath: itemPath,
      size: stats.size,
    });
  }
}

function shouldIgnore(relativePath: string, ignoreList: string[]): boolean {
  const segments = relativePath.split(path.sep);
  return segments.some((segment) => ignoreList.includes(segment));
}
