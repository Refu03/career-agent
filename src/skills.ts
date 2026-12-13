import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import type { LoadedProjectConfig } from './config.js';
import type { SkillSummary } from './types.js';

const REQUIRED_SECTIONS = [
  'Purpose and Activation Conditions',
  'Required Inputs',
  'Step-by-Step Workflow',
  'Tools and Dependencies',
  'Output Format',
  'Safety and Approval Requirements',
  'Quality Checklist',
  'Example Task',
  'Evaluation Criteria',
];

function parseFrontmatter(content: string): {
  name: string;
  description: string;
  hasFrontmatter: boolean;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match?.[1]) {
    return { name: '', description: '', hasFrontmatter: false };
  }
  try {
    const parsed = YAML.parse(match[1]) as Record<string, unknown>;
    return {
      name: typeof parsed?.['name'] === 'string' ? parsed['name'] : '',
      description: typeof parsed?.['description'] === 'string' ? parsed['description'] : '',
      hasFrontmatter: true,
    };
  } catch {
    return { name: '', description: '', hasFrontmatter: false };
  }
}

function extractHeadings(content: string): string[] {
  const headings: string[] = [];
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m?.[1]) {
      headings.push(m[1]);
    }
  }
  return headings;
}

export function discoverSkills(config: LoadedProjectConfig): SkillSummary[] {
  const skillsDir = path.join(config.rootDir, config.agent.paths.skills_dir);
  if (!fs.existsSync(skillsDir)) {
    return [];
  }

  const registeredPaths = new Set(
    (config.skillsManifest.entries ?? []).map((entry) =>
      path.resolve(config.rootDir, entry.path).toLowerCase(),
    ),
  );
  const isRegisteredDir = registeredPaths.has(path.resolve(skillsDir).toLowerCase());

  const dirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const skills: SkillSummary[] = [];

  for (const dirName of dirs) {
    const skillPath = path.join(skillsDir, dirName, 'SKILL.md');
    if (!fs.existsSync(skillPath)) {
      continue;
    }
    const content = fs.readFileSync(skillPath, 'utf8');
    const fm = parseFrontmatter(content);
    const sections = extractHeadings(content);
    skills.push({
      id: dirName,
      name: fm.name || dirName,
      description: fm.description || '(missing frontmatter description)',
      directory: path.join(config.agent.paths.skills_dir, dirName),
      skillFile: path.join(config.agent.paths.skills_dir, dirName, 'SKILL.md'),
      hasFrontmatter: fm.hasFrontmatter && Boolean(fm.name) && Boolean(fm.description),
      sections,
      discoverableByAgy: isRegisteredDir && fm.hasFrontmatter && Boolean(fm.name) && Boolean(fm.description),
    });
  }

  return skills;
}

export function verifySkillCompleteness(skills: SkillSummary[]): {
  valid: boolean;
  count: number;
  issues: string[];
} {
  const issues: string[] = [];
  if (skills.length !== 20) {
    issues.push(`Expected exactly 20 skills, found ${skills.length}.`);
  }
  for (const skill of skills) {
    if (!skill.hasFrontmatter) {
      issues.push(`${skill.id}: missing valid YAML frontmatter (name/description).`);
    }
    if (!skill.discoverableByAgy) {
      issues.push(`${skill.id}: not discoverable via .agents/skills.json.`);
    }
    const lowerSections = new Set(skill.sections.map((s) => s.toLowerCase()));
    for (const req of REQUIRED_SECTIONS) {
      if (!lowerSections.has(req.toLowerCase())) {
        issues.push(`${skill.id}: missing required section "## ${req}".`);
      }
    }
  }
  return {
    valid: issues.length === 0,
    count: skills.length,
    issues,
  };
}
