#!/usr/bin/env node
import "dotenv/config";
import fs from "fs/promises";
import process from "process";
import { render } from "ink";
import { loadConfig } from "./config.js";
import { App } from "./ui/App.js";

type CliFlags = {
  help: boolean;
  version: boolean;
};

function parseArgs(argv: string[]): CliFlags {
  const flags: CliFlags = {
    help: argv.includes("--help") || argv.includes("-h"),
    version: argv.includes("--version") || argv.includes("-v"),
  };
  return flags;
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));

  if (flags.help) {
    printHelp();
    process.exit(0);
  }

  if (flags.version) {
    const pkgPath = new URL("../package.json", import.meta.url);
    const pkgRaw = await fs.readFile(pkgPath, "utf8");
    const { version } = JSON.parse(pkgRaw) as { version: string };
    // eslint-disable-next-line no-console
    console.log(version);
    process.exit(0);
  }

  const loaded = await loadConfig(process.cwd());
  render(<App loadedConfig={loaded} />);
}

function printHelp() {
  // eslint-disable-next-line no-console
  console.log(`skit — browse and run repo scripts

Usage:
  skit             Start the interactive TUI
  skit --help      Show this help
  skit --version   Show version
`);
}

await main();
