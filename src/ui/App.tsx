import React, { useEffect, useMemo, useState } from "react";
import { Box, Text } from "ink";
import BigText from "ink-big-text";
import SelectInput from "ink-select-input";
import TextInput from "ink-text-input";
import Spinner from "ink-spinner";
import { discoverScripts } from "../discovery.js";
import { runScript } from "../runner.js";
import { ScriptEntry } from "../types.js";
import { LoadedConfig } from "../config.js";

type AppProps = {
  loadedConfig: LoadedConfig;
};

type ScriptItem = {
  label: string;
  value: string;
  script: ScriptEntry;
};

export function App({ loadedConfig }: AppProps) {
  const { config, rootDir, configPath } = loadedConfig;
  const [loading, setLoading] = useState(true);
  const [scripts, setScripts] = useState<ScriptEntry[]>([]);
  const [search, setSearch] = useState("");
  const [runningId, setRunningId] = useState<string | null>(null);
  const [output, setOutput] = useState<string[]>([]);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const discovered = await discoverScripts(rootDir, config);
        setScripts(discovered);
        if (discovered.length === 0) {
          setError(`No scripts found in ${config.scriptsDir}`);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unable to discover scripts";
        setError(message);
      } finally {
        setLoading(false);
      }
    })();
  }, [config, rootDir]);

  const filteredScripts = useMemo(() => {
    if (!search.trim()) {
      return scripts;
    }
    const lower = search.toLowerCase();
    return scripts.filter(
      (script) =>
        script.name.toLowerCase().includes(lower) ||
        script.relativePath.toLowerCase().includes(lower),
    );
  }, [scripts, search]);

  const items: ScriptItem[] = filteredScripts.map((script) => ({
    label: `${script.name} (${script.relativePath})`,
    value: script.id,
    script,
  }));

  const handleSelect = async (item: ScriptItem) => {
    setRunningId(item.value);
    setExitCode(null);
    setOutput([]);

    try {
      const result = await runScript(item.script, {
        cwd: rootDir,
        config,
        onData: (chunk) => setOutput((prev) => [...prev, chunk]),
      });
      setExitCode(result.exitCode);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to run script";
      setOutput((prev) => [...prev, message]);
      setExitCode(1);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <BigText text={config.title ?? "skit"} />
      </Box>

      <Box flexDirection="column" marginBottom={1}>
        <Text>
          Root: {rootDir} {configPath ? `(config: ${configPath})` : ""}
        </Text>
        <Text>Scripts: {config.scriptsDir}</Text>
      </Box>

      {loading && (
        <Box>
          <Text>
            <Spinner type="dots" /> Discovering scripts...
          </Text>
        </Box>
      )}

      {!loading && error && (
        <Box marginBottom={1}>
          <Text color="red">{error}</Text>
        </Box>
      )}

      {!loading && !error && (
        <Box flexDirection="column">
          <Box>
            <Text>Search: </Text>
            <TextInput value={search} onChange={setSearch} placeholder="type to filter..." />
          </Box>

          {items.length === 0 ? (
            <Box marginTop={1}>
              <Text dimColor>No scripts match this filter.</Text>
            </Box>
          ) : (
            <Box marginTop={1}>
              <SelectInput
                items={items}
                isFocused={!runningId}
                // ink-select-input typings do not preserve extra fields, so cast here.
                onSelect={(item) => handleSelect(item as ScriptItem)}
                itemComponent={SelectItemRow}
              />
            </Box>
          )}

          <Box marginTop={1} flexDirection="column">
            <Text dimColor>
              Enter runs selected script. Output streams below. Ctrl+C to exit.
            </Text>
            {runningId && (
              <Text color="yellow">
                <Spinner type="dots" /> Running {runningId}...
              </Text>
            )}
            {exitCode !== null && (
              <Text color={exitCode === 0 ? "green" : "red"}>
                Finished with exit code {exitCode}
              </Text>
            )}
            {output.length > 0 && (
              <Box
                flexDirection="column"
                borderStyle="round"
                borderColor="cyan"
                padding={1}
                marginTop={1}
              >
                {output.map((line, idx) => (
                  <Text key={idx}>{line.trimEnd()}</Text>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}

type SelectItemRowProps = {
  label: string;
  isSelected?: boolean;
};

function SelectItemRow({ label, isSelected }: SelectItemRowProps) {
  return <Text color={isSelected ? "cyan" : undefined}>{label}</Text>;
}
