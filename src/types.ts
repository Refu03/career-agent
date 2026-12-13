export type PermissionMode = 'READ_ONLY' | 'PROPOSE' | 'EXECUTE_WITH_APPROVAL';

export type ProvenanceTag = 'VERIFIED' | 'USER-PROVIDED' | 'SUGGESTED' | 'UNKNOWN';

export type ActionType =
  | 'local_read'
  | 'remote_read_authorized'
  | 'research_query'
  | 'generate_report'
  | 'local_write'
  | 'create_draft'
  | 'prepare_git_branch'
  | 'run_local_tests'
  | 'github_push_approved'
  | 'github_pr_approved'
  | 'github_metadata_approved'
  | 'linkedin_edit_approved'
  | 'linkedin_publish_approved'
  | 'linkedin_message_approved'
  | 'password_collection'
  | 'cookie_extraction'
  | 'mfa_bypass'
  | 'captcha_bypass'
  | 'access_control_bypass'
  | 'rate_limit_evasion'
  | 'unapproved_publishing'
  | 'unapproved_messaging'
  | 'git_force_push'
  | 'github_repo_delete'
  | 'secret_disclosure'
  | 'fabricated_personal_claim';

export interface ApprovalTicket {
  sessionId: string;
  action: ActionType;
  target: string;
  previewHash: string;
  approvedAt: string;
  approvedByUser: boolean;
}

export interface PermissionDecision {
  allowed: boolean;
  reason: string;
  mode: PermissionMode;
  action: ActionType;
  requiresApproval: boolean;
}

export interface SkillSummary {
  id: string;
  name: string;
  description: string;
  directory: string;
  skillFile: string;
  hasFrontmatter: boolean;
  sections: string[];
  discoverableByAgy: boolean;
}

export interface AuditFinding {
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  category: string;
  location: string;
  message: string;
  recommendation: string;
}

export interface IdentitySummary {
  files: string[];
  counts: Record<ProvenanceTag, number>;
  verifiedStatements: string[];
  unknownFields: string[];
}
