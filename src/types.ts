export type SkitConfig = {
  title?: string;
  scriptsDir: string;
  ignore: string[];
  env?: Record<string, string>;
};

export type ScriptEntry = {
  id: string;
  name: string;
  relativePath: string;
  absolutePath: string;
  size: number;
  description?: string;
};

export type RunResult = {
  exitCode: number | null;
  output: string[];
  startedAt: Date;
  finishedAt: Date;
};
