import path from 'node:path';
import { Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { inspectIdentityStore, validateNoSilentPromotion } from '../../src/identity.js';
import { redactSecrets, sanitizeValue, StructuredLogger } from '../../src/logger.js';

const ROOT = path.resolve(process.cwd());

describe('StructuredLogger & Secret Redaction', () => {
  it('redacts GitHub tokens, Bearer headers, and password/cookie fields', () => {
    const raw =
      'Authorization: Bearer supersecretvalue123456 token=ghp_1234567890abcdefghij1234567890 password=myPass99';
    const clean = redactSecrets(raw);
    expect(clean).not.toContain('supersecretvalue123456');
    expect(clean).not.toContain('ghp_1234567890abcdefghij1234567890');
    expect(clean).not.toContain('myPass99');
  });

  it('redacts sensitive object properties when logging structured JSON', () => {
    const chunks: string[] = [];
    const sink = new Writable({
      write(chunk, _enc, cb) {
        chunks.push(chunk.toString());
        cb();
      },
    });
    const logger = new StructuredLogger('info', sink);
    logger.info('test.event', {
      githubToken: 'github_pat_1234567890abcdefghij123456',
      cookie: 'li_at=secretcookie',
      safeField: 'hello',
    });

    const parsed = JSON.parse(chunks.join('')) as { data: Record<string, string> };
    expect(parsed.data['githubToken']).toBe('[REDACTED]');
    expect(parsed.data['cookie']).toBe('[REDACTED]');
    expect(parsed.data['safeField']).toBe('hello');
    expect(sanitizeValue({ apiKey: 'abc' })).toEqual({ apiKey: '[REDACTED]' });
  });
});

describe('Identity Provenance Store', () => {
  it('loads all 6 identity files and tracks provenance tags', () => {
    const summary = inspectIdentityStore(ROOT);
    expect(summary.files).toHaveLength(6);
    expect(summary.counts.UNKNOWN).toBeGreaterThan(0);
  });

  it('blocks silent promotion from SUGGESTED or UNKNOWN to VERIFIED', () => {
    expect(validateNoSilentPromotion('SUGGESTED', 'VERIFIED', false).valid).toBe(false);
    expect(validateNoSilentPromotion('UNKNOWN', 'VERIFIED', false).valid).toBe(false);
    expect(validateNoSilentPromotion('USER-PROVIDED', 'VERIFIED', true).valid).toBe(true);
  });
});
