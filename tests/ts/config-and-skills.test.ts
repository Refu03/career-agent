import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadProjectConfig, PermissionsConfigSchema } from '../../src/config.js';
import { discoverSkills, verifySkillCompleteness } from '../../src/skills.js';

const ROOT = path.resolve(process.cwd());

describe('Configuration & Skills Discovery', () => {
  it('loads and validates all YAML and JSON configuration files', () => {
    const config = loadProjectConfig(ROOT);
    expect(config.agent.project.name).toBe('career-agent');
    expect(config.permissions.default_mode).toBe('READ_ONLY');
    expect(config.integrations.github.allow_force_push).toBe(false);
    expect(config.integrations.linkedin.allow_auto_publish).toBe(false);
    expect(config.agent.agents).toHaveLength(6);
  });

  it('rejects insecure permissions config that allows blanket approval', () => {
    const config = loadProjectConfig(ROOT);
    const badPermissions = {
      ...config.permissions,
      approval_policy: {
        ...config.permissions.approval_policy,
        allow_blanket_approval: true,
      },
    };
    expect(() => PermissionsConfigSchema.parse(badPermissions)).toThrow();
  });

  it('discovers exactly 20 complete, Antigravity-discoverable skills', () => {
    const config = loadProjectConfig(ROOT);
    const skills = discoverSkills(config);
    const check = verifySkillCompleteness(skills);

    expect(skills).toHaveLength(20);
    expect(check.issues).toEqual([]);
    expect(check.valid).toBe(true);
    expect(skills.every((s) => s.discoverableByAgy)).toBe(true);
  });
});
