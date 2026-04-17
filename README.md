# skit (skripts kit)

Cross-platform TUI toolkit for browsing, searching, and running repository scripts from a single place.

## Features
- Auto-discovers scripts in a configurable `scripts/` directory
- Fast fuzzy filtering and keyboard navigation with Ink
- Streams script output live; shows exit codes
- Configurable via `skit.config.toml` and `.env`
- Ready for CI, linting, tests, and standalone binaries via `pkg`

## Quick start
```bash
npm install
npm run build
node dist/index.js
```

Or run directly in dev mode:
```bash
npm run dev
```

## Configuration
Create `skit.config.toml` in your repo root (one is included by default):
```toml
title = "Skit Demo"
scripts_dir = "scripts"
ignore = ["node_modules", ".git", ".github", "dist"]

[env]
SKIT_HELLO = "world"
```

- `title`: heading shown in the TUI
- `scripts_dir`: relative path to scripts root
- `ignore`: directory names to skip during discovery
- `env`: key/value pairs injected into script processes

Environment variables can also be provided through `.env` (see `.env.example`).

## Usage
- Arrow keys / `j` `k` to move through the list, `Enter` to run a script.
- Type in the search box to filter by name or relative path.
- Output streams live; exit code is displayed when the process ends.
- `Ctrl+C` to quit.

CLI flags:
- `--help` / `-h`: show help
- `--version` / `-v`: show version

## Project scripts
- `npm run dev` – watch build and run the CLI demo
- `npm run build` – build with tsup (emits `dist/`)
- `npm run lint` – ESLint
- `npm run format` – Prettier check
- `npm run test` – Vitest
- `npm run typecheck` – TypeScript strict check
- `npm run release` – build and package binaries with `pkg`

## Testing
```bash
npm test
```

## Releasing
Create a tag matching `v*` and push; GitHub Actions builds and uploads pkg binaries to the release.
