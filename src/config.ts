import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { z } from 'zod';

const PermissionModeSchema = z.enum(['READ_ONLY', 'PROPOSE', 'EXECUTE_WITH_APPROVAL']);

export const AgentConfigSchema = z.object({
  project: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    environment: z.string().min(1),
    antigravity_cli_min_version: z.string().min(1),
  }),
  orchestrator: z.object({
    default_mode: PermissionModeSchema,
    max_delegation_depth: z.number().int().min(1).max(5),
    log_level: z.enum(['error', 'warn', 'info', 'debug']),
    redact_secrets: z.boolean(),
  }),
  paths: z.object({
    identity_dir: z.string().min(1),
    agents_dir: z.string().min(1),
    skills_dir: z.string().min(1),
    templates_dir: z.string().min(1),
    workspace_dir: z.string().min(1),
    python_dir: z.string().min(1),
  }),
  focus_areas: z.array(z.string().min(1)).min(1),
  agents: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        spec: z.string().min(1),
        default_mode: PermissionModeSchema,
        skills: z.array(z.string()),
      }),
    )
    .min(1),
});

export const PermissionsConfigSchema = z.object({
  default_mode: PermissionModeSchema,
  modes: z.record(
    PermissionModeSchema,
    z.object({
      description: z.string().min(1),
      allowed_actions: z.array(z.string().min(1)),
    }),
  ),
  approval_policy: z.object({
    require_explicit_current_session_approval: z.literal(true),
    require_preview_before_approval: z.literal(true),
    action_specific_only: z.literal(true),
    allow_blanket_approval: z.literal(false),
    external_write_actions: z.array(z.string().min(1)).min(1),
  }),
  forbidden_actions: z.array(z.string().min(1)).min(1),
});

const McpServerEntrySchema = z.object({
  enabled: z.boolean(),
  trust: z.boolean(),
  transport: z.enum(['stdio', 'http', 'builtin']),
  package: z.string().optional(),
  command: z.string().optional(),
  args: z.array(z.string()).optional(),
  url: z.string().url().optional(),
  auth_env_var: z.string().optional(),
  scope: z.string().optional(),
  permissions: z.string().min(1),
  windows_compatible: z.boolean(),
  notes: z.string().min(1),
});

export const IntegrationsConfigSchema = z.object({
  antigravity: z.object({
    project_rules_file: z.string().min(1),
    skills_manifest: z.string().min(1),
    hooks_file: z.string().min(1),
    global_mcp_config: z.string().min(1),
    workspace_mcp_plugin: z.string().min(1),
  }),
  github: z.object({
    preferred_interface: z.string().min(1),
    api_base_url: z.string().url(),
    token_env_var: z.string().min(1),
    read_only_default: z.boolean(),
    require_new_branch_for_changes: z.boolean(),
    allow_force_push: z.literal(false),
  }),
  linkedin: z.object({
    automation_policy: z.string().min(1),
    allow_auto_publish: z.literal(false),
    allow_auto_message: z.literal(false),
    allow_cookie_or_password_storage: z.literal(false),
    manual_fallback_required: z.literal(true),
  }),
  mcp_servers: z.record(z.string(), McpServerEntrySchema),
});

export const AgySkillsManifestSchema = z.object({
  entries: z
    .array(
      z.object({
        path: z.string().min(1),
        include_only: z.array(z.string()).optional(),
        exclude: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  inherits: z
    .array(
      z.object({
        path: z.string().min(1),
        include_only: z.array(z.string()).optional(),
        exclude: z.array(z.string()).optional(),
      }),
    )
    .optional(),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;
export type PermissionsConfig = z.infer<typeof PermissionsConfigSchema>;
export type IntegrationsConfig = z.infer<typeof IntegrationsConfigSchema>;
export type AgySkillsManifest = z.infer<typeof AgySkillsManifestSchema>;

export interface LoadedProjectConfig {
  rootDir: string;
  agent: AgentConfig;
  permissions: PermissionsConfig;
  integrations: IntegrationsConfig;
  skillsManifest: AgySkillsManifest;
}

function readYamlFile(filePath: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Required configuration file not found: ${filePath}`);
  }
  const content = fs.readFileSync(filePath, 'utf8');
  return YAML.parse(content);
}

export function loadProjectConfig(rootDir: string = process.cwd()): LoadedProjectConfig {
  const agent = AgentConfigSchema.parse(readYamlFile(path.join(rootDir, 'config', 'agent.yaml')));
  const permissions = PermissionsConfigSchema.parse(
    readYamlFile(path.join(rootDir, 'config', 'permissions.yaml')),
  );
  const integrations = IntegrationsConfigSchema.parse(
    readYamlFile(path.join(rootDir, 'config', 'integrations.yaml')),
  );

  const manifestPath = path.join(rootDir, integrations.antigravity.skills_manifest);
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Antigravity skills manifest not found: ${manifestPath}`);
  }
  const skillsManifest = AgySkillsManifestSchema.parse(
    JSON.parse(fs.readFileSync(manifestPath, 'utf8')),
  );

  return {
    rootDir,
    agent,
    permissions,
    integrations,
    skillsManifest,
  };
}
