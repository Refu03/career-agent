#!/usr/bin/env node
/**
 * Antigravity CLI PreToolUse safety hook for career-agent.
 * Reads camelCase protojson payload from stdin and writes strict decision JSON to stdout.
 * - Denies forbidden destructive / security-bypass commands immediately.
 * - Forces explicit human approval (force_ask) before external GitHub/LinkedIn write commands.
 * - Allows routine local commands.
 */

const FORBIDDEN_PATTERNS = [
  { regex: /\bgit\s+push\b.*(--force\b|-f\b|--force-with-lease\b)/i, reason: 'Forbidden by career-agent policy: git force-push is never permitted.' },
  { regex: /\bgh\s+repo\s+delete\b/i, reason: 'Forbidden by career-agent policy: repository deletion is never permitted.' },
  { regex: /\bgit\s+reset\s+--hard\s+origin\//i, reason: 'Forbidden by career-agent policy: destructive rewrite against remote history.' },
  { regex: /\b(cookie|cookies\.sqlite|login\s*data|local\s*state)\b.*\b(copy|type|get-content|cat|curl|invoke-restmethod)\b/i, reason: 'Forbidden by career-agent policy: browser cookie/credential extraction is prohibited.' },
];

const EXTERNAL_WRITE_PATTERNS = [
  { regex: /\bgit\s+push\b/i, reason: 'External write gate: explicit current-session approval required before pushing to a remote repository.' },
  { regex: /\bgh\s+(pr|issue|release)\s+(create|edit|merge|close|comment)\b/i, reason: 'External write gate: explicit current-session approval required before modifying GitHub PRs, issues, or releases.' },
  { regex: /\bgh\s+repo\s+(create|edit|rename)\b/i, reason: 'External write gate: explicit current-session approval required before modifying GitHub repository metadata.' },
  { regex: /\bnpm\s+publish\b/i, reason: 'External write gate: explicit current-session approval required before publishing packages.' },
];

export function evaluateCommand(commandLine) {
  const cmd = String(commandLine ?? '');
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(cmd)) {
      return { decision: 'deny', reason: rule.reason };
    }
  }
  for (const rule of EXTERNAL_WRITE_PATTERNS) {
    if (rule.regex.test(cmd)) {
      return { decision: 'force_ask', reason: rule.reason };
    }
  }
  return { decision: 'allow' };
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) {
    raw += chunk;
  }
  if (!raw.trim()) {
    process.stdout.write(JSON.stringify({ decision: 'allow' }));
    return;
  }
  try {
    const payload = JSON.parse(raw);
    const cmd = payload?.toolCall?.args?.CommandLine ?? payload?.toolCall?.args?.command ?? '';
    const result = evaluateCommand(cmd);
    process.stdout.write(JSON.stringify(result));
  } catch {
    process.stdout.write(JSON.stringify({ decision: 'allow' }));
  }
}

const isDirectExecution = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isDirectExecution) {
  main();
}
