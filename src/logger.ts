export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

const LEVEL_ORDER: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const SECRET_PATTERNS: Array<{ regex: RegExp; replacement: string }> = [
  { regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g, replacement: '[REDACTED_GITHUB_TOKEN]' },
  { regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, replacement: '[REDACTED_GITHUB_PAT]' },
  { regex: /\bBearer\s+[A-Za-z0-9._\-+/=]{12,}\b/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
  { regex: /\b(sk|pk)_[A-Za-z0-9_-]{16,}\b/g, replacement: '[REDACTED_API_KEY]' },
  {
    regex: /((?:token|secret|password|passwd|api[_-]?key|cookie|authorization)\s*[:=]\s*["']?)([^\s"',;}{]+)/gi,
    replacement: '$1[REDACTED]',
  },
];

export function redactSecrets(input: string): string {
  let output = input;
  for (const { regex, replacement } of SECRET_PATTERNS) {
    output = output.replace(regex, replacement);
  }
  return output;
}

export function sanitizeValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return redactSecrets(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (/(token|secret|password|passwd|cookie|authorization|apikey|api_key)/i.test(key)) {
        result[key] = '[REDACTED]';
      } else {
        result[key] = sanitizeValue(val);
      }
    }
    return result;
  }
  return value;
}

export class StructuredLogger {
  private readonly minLevel: LogLevel;
  private readonly stream: NodeJS.WritableStream;

  constructor(level?: LogLevel, stream: NodeJS.WritableStream = process.stderr) {
    const envLevel = (process.env['CAREER_AGENT_LOG_LEVEL'] ?? 'info').toLowerCase() as LogLevel;
    this.minLevel = level ?? (envLevel in LEVEL_ORDER ? envLevel : 'info');
    this.stream = stream;
  }

  log(level: LogLevel, event: string, data?: Record<string, unknown>): void {
    if (LEVEL_ORDER[level] > LEVEL_ORDER[this.minLevel]) {
      return;
    }
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      event: redactSecrets(event),
      ...(data ? { data: sanitizeValue(data) } : {}),
    };
    this.stream.write(`${JSON.stringify(entry)}\n`);
  }

  error(event: string, data?: Record<string, unknown>): void {
    this.log('error', event, data);
  }

  warn(event: string, data?: Record<string, unknown>): void {
    this.log('warn', event, data);
  }

  info(event: string, data?: Record<string, unknown>): void {
    this.log('info', event, data);
  }

  debug(event: string, data?: Record<string, unknown>): void {
    this.log('debug', event, data);
  }
}
