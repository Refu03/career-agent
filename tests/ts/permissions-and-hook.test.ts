import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadProjectConfig } from '../../src/config.js';
import { PermissionGate } from '../../src/permissions.js';
import { evaluateCommand } from '../../scripts/agy-safety-hook.mjs';

const ROOT = path.resolve(process.cwd());

describe('PermissionGate & Approval Enforcement', () => {
  it('defaults to READ_ONLY and blocks local writes and external writes', () => {
    const config = loadProjectConfig(ROOT);
    const gate = new PermissionGate(config.permissions);

    expect(gate.getMode()).toBe('READ_ONLY');
    expect(gate.evaluate('local_read').allowed).toBe(true);
    expect(gate.evaluate('local_write').allowed).toBe(false);
    expect(gate.evaluate('github_push_approved').allowed).toBe(false);
    expect(gate.evaluate('linkedin_publish_approved').allowed).toBe(false);
  });

  it('permanently blocks all forbidden actions even in EXECUTE_WITH_APPROVAL', () => {
    const config = loadProjectConfig(ROOT);
    const gate = new PermissionGate(config.permissions, 'EXECUTE_WITH_APPROVAL');

    for (const forbidden of [
      'password_collection',
      'cookie_extraction',
      'mfa_bypass',
      'captcha_bypass',
      'git_force_push',
      'github_repo_delete',
      'unapproved_publishing',
      'fabricated_personal_claim',
    ] as const) {
      const decision = gate.evaluate(forbidden);
      expect(decision.allowed).toBe(false);
      expect(decision.reason).toContain('permanently forbidden');
    }
  });

  it('enforces exact single-use current-session preview-bound approval tickets', () => {
    const config = loadProjectConfig(ROOT);
    const gate = new PermissionGate(config.permissions, 'EXECUTE_WITH_APPROVAL', 'session-1');

    // Missing ticket -> blocked
    expect(
      gate.evaluate('github_push_approved', {
        target: 'origin/feature-branch',
        previewContent: 'git push -u origin feature-branch',
      }).allowed,
    ).toBe(false);

    // Valid ticket for exact preview
    const ticket = gate.createApprovalTicket(
      'github_push_approved',
      'origin/feature-branch',
      'git push -u origin feature-branch',
      true,
    );

    // Tampered preview -> blocked
    expect(
      gate.evaluate('github_push_approved', {
        target: 'origin/feature-branch',
        previewContent: 'git push -u origin main',
        approval: ticket,
      }).allowed,
    ).toBe(false);

    // Wrong session -> blocked
    const staleTicket = { ...ticket, sessionId: 'old-session' };
    expect(
      gate.evaluate('github_push_approved', {
        target: 'origin/feature-branch',
        previewContent: 'git push -u origin feature-branch',
        approval: staleTicket,
      }).allowed,
    ).toBe(false);

    // Exact match -> allowed ONCE
    expect(
      gate.evaluate('github_push_approved', {
        target: 'origin/feature-branch',
        previewContent: 'git push -u origin feature-branch',
        approval: ticket,
      }).allowed,
    ).toBe(true);

    // Replay of same ticket -> blocked
    expect(
      gate.evaluate('github_push_approved', {
        target: 'origin/feature-branch',
        previewContent: 'git push -u origin feature-branch',
        approval: ticket,
      }).allowed,
    ).toBe(false);
  });
});

describe('Antigravity PreToolUse Safety Hook', () => {
  it('denies force-push and repo deletion', () => {
    expect(evaluateCommand('git push --force origin main').decision).toBe('deny');
    expect(evaluateCommand('gh repo delete owner/repo --yes').decision).toBe('deny');
  });

  it('requires force_ask before external git push or PR creation', () => {
    expect(evaluateCommand('git push -u origin feat/quant').decision).toBe('force_ask');
    expect(evaluateCommand('gh pr create --title "Test"').decision).toBe('force_ask');
  });

  it('allows routine local commands', () => {
    expect(evaluateCommand('npm test').decision).toBe('allow');
    expect(evaluateCommand('git status').decision).toBe('allow');
  });
});
