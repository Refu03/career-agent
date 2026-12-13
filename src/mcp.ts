import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { LoadedProjectConfig } from './config.js';
import { redactSecrets } from './logger.js';

export interface McpServerDiagnostic {
  name: string;
  transport: 'stdio' | 'http' | 'builtin';
  enabledInConfig: boolean;
  trusted: boolean;
  windowsCompatible: boolean;
  permissions: string;
  target: string;
  authConfigured: boolean | 'not_required';
  notes: string;
}

export interface McpStatusReport {
  agyCliAvailable: boolean;
  agyMcpListOutput: string;
  workspacePluginPath: string;
  workspacePluginDisabled: boolean;
  servers: McpServerDiagnostic[];
}

export interface McpProbeResult {
  server: string;
  ok: boolean;
  protocolVersion?: string;
  serverInfo?: Record<string, unknown>;
  toolCount?: number;
  tools?: string[];
  error?: string;
}

export function getMcpStatus(config: LoadedProjectConfig): McpStatusReport {
  let agyCliAvailable = false;
  let agyMcpListOutput = 'agy CLI not detected on PATH';
  try {
    agyMcpListOutput = redactSecrets(
      execFileSync('agy', ['mcp', 'list'], {
        encoding: 'utf8',
        timeout: 8000,
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim(),
    );
    agyCliAvailable = true;
  } catch (err) {
    agyMcpListOutput = err instanceof Error ? redactSecrets(err.message) : 'Failed to query agy mcp list';
  }

  const pluginDir = path.join(config.rootDir, config.integrations.antigravity.workspace_mcp_plugin);
  const pluginJsonPath = path.join(pluginDir, 'plugin.json');
  let workspacePluginDisabled = true;
  if (fs.existsSync(pluginJsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8')) as { disabled?: boolean };
      workspacePluginDisabled = parsed.disabled !== false;
    } catch {
      workspacePluginDisabled = true;
    }
  }

  const servers: McpServerDiagnostic[] = Object.entries(config.integrations.mcp_servers).map(
    ([name, entry]) => {
      const authConfigured: boolean | 'not_required' = entry.auth_env_var
        ? Boolean(process.env[entry.auth_env_var])
        : 'not_required';
      const target =
        entry.transport === 'http'
          ? (entry.url ?? '(unset)')
          : entry.transport === 'stdio'
            ? `${entry.command ?? ''} ${(entry.args ?? []).join(' ')}`.trim()
            : 'Antigravity built-in';

      return {
        name,
        transport: entry.transport,
        enabledInConfig: entry.enabled,
        trusted: entry.trust,
        windowsCompatible: entry.windows_compatible,
        permissions: entry.permissions,
        target,
        authConfigured,
        notes: entry.notes,
      };
    },
  );

  return {
    agyCliAvailable,
    agyMcpListOutput,
    workspacePluginPath: config.integrations.antigravity.workspace_mcp_plugin,
    workspacePluginDisabled,
    servers,
  };
}

/**
 * Probes a stdio MCP server by sending a standard JSON-RPC `initialize` + `tools/list` exchange
 * in a clean child process scoped to the workspace, without modifying any global Antigravity config.
 */
export async function probeStdioMcpServer(
  name: string,
  command: string,
  args: string[],
  cwd: string,
  timeoutMs = 15000,
): Promise<McpProbeResult> {
  return new Promise((resolve) => {
    const isWindows = process.platform === 'win32';
    const spawnCmd = isWindows && command === 'npx' ? 'npx.cmd' : command;
    const child = spawn(spawnCmd, args, {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: isWindows && spawnCmd.endsWith('.cmd'),
    });

    let stdoutBuffer = '';
    let stderrBuffer = '';
    let settled = false;
    let initResult: Record<string, unknown> | undefined;

    const finish = (result: McpProbeResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        child.kill();
      } catch {
        // ignore kill errors
      }
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish({
        server: name,
        ok: false,
        error: `Timed out after ${timeoutMs}ms waiting for MCP response. stderr=${redactSecrets(stderrBuffer.slice(0, 300))}`,
      });
    }, timeoutMs);

    child.on('error', (err) => {
      finish({ server: name, ok: false, error: redactSecrets(err.message) });
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderrBuffer += chunk.toString('utf8');
    });

    child.stdout.on('data', (chunk: Buffer) => {
      stdoutBuffer += chunk.toString('utf8');
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('{')) continue;
        try {
          const msg = JSON.parse(trimmed) as {
            id?: number;
            result?: Record<string, unknown>;
            error?: { message?: string };
          };
          if (msg.id === 1 && msg.result) {
            initResult = msg.result;
            const initializedNote = JSON.stringify({
              jsonrpc: '2.0',
              method: 'notifications/initialized',
            });
            const listReq = JSON.stringify({
              jsonrpc: '2.0',
              id: 2,
              method: 'tools/list',
              params: {},
            });
            child.stdin.write(`${initializedNote}\n${listReq}\n`);
          } else if (msg.id === 2 && msg.result) {
            const rawTools = Array.isArray(msg.result['tools'])
              ? (msg.result['tools'] as Array<{ name?: string }>)
              : [];
            const toolNames = rawTools
              .map((t) => t.name)
              .filter((t): t is string => typeof t === 'string');
            finish({
              server: name,
              ok: true,
              protocolVersion:
                typeof initResult?.['protocolVersion'] === 'string'
                  ? initResult['protocolVersion']
                  : undefined,
              serverInfo:
                initResult?.['serverInfo'] && typeof initResult['serverInfo'] === 'object'
                  ? (initResult['serverInfo'] as Record<string, unknown>)
                  : undefined,
              toolCount: toolNames.length,
              tools: toolNames,
            });
          } else if (msg.error) {
            finish({
              server: name,
              ok: false,
              error: redactSecrets(msg.error.message ?? 'Unknown MCP JSON-RPC error'),
            });
          }
        } catch {
          // ignore non-JSON stdout banner lines
        }
      }
    });

    const initReq = JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'career-agent-probe', version: '1.0.0' },
      },
    });
    child.stdin.write(`${initReq}\n`);
  });
}
