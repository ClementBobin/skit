import { spawn } from "child_process";
import { RunResult, ScriptEntry, SkitConfig } from "./types.js";

type RunOptions = {
  cwd: string;
  config: SkitConfig;
  onData?: (chunk: string) => void;
};

export async function runScript(
  script: ScriptEntry,
  { cwd, config, onData }: RunOptions,
): Promise<RunResult> {
  const startedAt = new Date();
  const output: string[] = [];
  const env = { ...process.env, ...(config.env ?? {}) };

  const child = spawn(script.absolutePath, {
    cwd,
    shell: true,
    env,
  });

  child.stdout?.on("data", (data: Buffer) => {
    const text = data.toString();
    output.push(text);
    onData?.(text);
  });

  child.stderr?.on("data", (data: Buffer) => {
    const text = data.toString();
    output.push(text);
    onData?.(text);
  });

  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.on("error", (error) => {
      reject(error);
    });
    child.on("close", (code) => {
      resolve(code);
    });
  });

  const finishedAt = new Date();

  return { exitCode, output, startedAt, finishedAt };
}
