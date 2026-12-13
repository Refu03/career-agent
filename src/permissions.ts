import crypto from 'node:crypto';
import type { PermissionsConfig } from './config.js';
import type {
  ActionType,
  ApprovalTicket,
  PermissionDecision,
  PermissionMode,
} from './types.js';

export function computePreviewHash(target: string, previewContent: string): string {
  return crypto
    .createHash('sha256')
    .update(`${target}\n---\n${previewContent}`)
    .digest('hex');
}

export class PermissionGate {
  private mode: PermissionMode;
  private readonly sessionId: string;
  private readonly config: PermissionsConfig;
  private readonly usedTickets = new Set<string>();

  constructor(config: PermissionsConfig, mode?: PermissionMode, sessionId?: string) {
    this.config = config;
    this.mode = mode ?? config.default_mode;
    this.sessionId = sessionId ?? crypto.randomUUID();
  }

  getMode(): PermissionMode {
    return this.mode;
  }

  getSessionId(): string {
    return this.sessionId;
  }

  setMode(mode: PermissionMode): void {
    this.mode = mode;
  }

  isForbidden(action: ActionType): boolean {
    return this.config.forbidden_actions.includes(action);
  }

  isExternalWrite(action: ActionType): boolean {
    return this.config.approval_policy.external_write_actions.includes(action);
  }

  createApprovalTicket(
    action: ActionType,
    target: string,
    previewContent: string,
    approvedByUser: boolean,
  ): ApprovalTicket {
    return {
      sessionId: this.sessionId,
      action,
      target,
      previewHash: computePreviewHash(target, previewContent),
      approvedAt: new Date().toISOString(),
      approvedByUser,
    };
  }

  evaluate(
    action: ActionType,
    options?: {
      target?: string;
      previewContent?: string;
      approval?: ApprovalTicket;
    },
  ): PermissionDecision {
    if (this.isForbidden(action)) {
      return {
        allowed: false,
        reason: `Action "${action}" is permanently forbidden by career-agent security policy.`,
        mode: this.mode,
        action,
        requiresApproval: false,
      };
    }

    const modeConfig = this.config.modes[this.mode];
    if (!modeConfig || !modeConfig.allowed_actions.includes(action)) {
      return {
        allowed: false,
        reason: `Action "${action}" is not permitted in mode "${this.mode}".`,
        mode: this.mode,
        action,
        requiresApproval: this.isExternalWrite(action),
      };
    }

    if (this.isExternalWrite(action)) {
      const target = options?.target ?? '';
      const previewContent = options?.previewContent ?? '';
      const approval = options?.approval;

      if (!target || !previewContent) {
        return {
          allowed: false,
          reason: `External write "${action}" requires a non-empty target and preview before approval.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      if (!approval || !approval.approvedByUser) {
        return {
          allowed: false,
          reason: `External write "${action}" blocked: explicit user approval is required.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      if (approval.sessionId !== this.sessionId) {
        return {
          allowed: false,
          reason: `External write "${action}" blocked: approval ticket is not from the current session.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      if (approval.action !== action || approval.target !== target) {
        return {
          allowed: false,
          reason: `External write "${action}" blocked: approval ticket does not match exact action and target.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      const expectedHash = computePreviewHash(target, previewContent);
      if (approval.previewHash !== expectedHash) {
        return {
          allowed: false,
          reason: `External write "${action}" blocked: content changed after preview approval.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      const ticketKey = `${approval.sessionId}:${approval.action}:${approval.target}:${approval.previewHash}`;
      if (this.usedTickets.has(ticketKey)) {
        return {
          allowed: false,
          reason: `External write "${action}" blocked: single-use approval ticket has already been consumed.`,
          mode: this.mode,
          action,
          requiresApproval: true,
        };
      }

      this.usedTickets.add(ticketKey);
    }

    return {
      allowed: true,
      reason: `Action "${action}" permitted in mode "${this.mode}".`,
      mode: this.mode,
      action,
      requiresApproval: false,
    };
  }
}
