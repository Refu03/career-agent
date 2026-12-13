import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { LoadedProjectConfig } from '../config.js';
import { PermissionGate } from '../permissions.js';
import type { AuditFinding } from '../types.js';

export interface ProjectAuditSummary {
  projectsChecked: string[];
  pythonModules: string[];
  findings: AuditFinding[];
  reportPath: string | null;
}

export interface ResearchBriefResult {
  topic: string;
  retrievalDate: string;
  briefPath: string | null;
  content: string;
}

export interface ReviewResult {
  targetDir: string;
  diffLines: number;
  findings: AuditFinding[];
}

export function auditLocalProjects(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  options: { saveReport?: boolean } = {},
): ProjectAuditSummary {
  const decision = gate.evaluate('local_read');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  const quantDir = path.join(config.rootDir, config.agent.paths.python_dir, 'quant_lab');
  const workspaceProjectsDir = path.join(
    config.rootDir,
    config.agent.paths.workspace_dir,
    'projects',
  );

  const pythonModules: string[] = [];
  const projectsChecked: string[] = [];
  const findings: AuditFinding[] = [];

  if (fs.existsSync(quantDir)) {
    projectsChecked.push('python/quant_lab');
    for (const file of fs.readdirSync(quantDir)) {
      if (file.endsWith('.py') && file !== '__init__.py') {
        pythonModules.push(file);
        const fullPath = path.join(quantDir, file);
        const src = fs.readFileSync(fullPath, 'utf8');
        if (!src.includes('"""')) {
          findings.push({
            severity: 'MEDIUM',
            category: 'Documentation',
            location: `python/quant_lab/${file}`,
            message: 'Python module is missing a module docstring documenting assumptions and units.',
            recommendation: 'Add a top-level docstring covering formulas, assumptions, and limitations.',
          });
        }
      }
    }
  } else {
    findings.push({
      severity: 'HIGH',
      category: 'QuantitativeModules',
      location: 'python/quant_lab',
      message: 'Quantitative Python package directory not found.',
      recommendation: 'Create tested starter quantitative modules under python/quant_lab/.',
    });
  }

  if (fs.existsSync(workspaceProjectsDir)) {
    for (const entry of fs.readdirSync(workspaceProjectsDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        projectsChecked.push(`workspace/projects/${entry.name}`);
      }
    }
  }

  let reportPath: string | null = null;
  if (options.saveReport !== false && gate.evaluate('generate_report').allowed) {
    const reportsDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'reports');
    fs.mkdirSync(reportsDir, { recursive: true });
    const dateStamp = new Date().toISOString().slice(0, 10);
    reportPath = path.join(reportsDir, `projects-audit-${dateStamp}.md`);
    const md = [
      `# Local Projects Audit (${dateStamp})`,
      '',
      `- **Projects Checked:** ${projectsChecked.join(', ') || 'None'}`,
      `- **Quantitative Python Modules:** ${pythonModules.join(', ') || 'None'}`,
      '',
      '## Findings',
      ...(findings.length > 0
        ? findings.map(
            (f) => `- **[${f.severity}] ${f.location}**: ${f.message} (${f.recommendation})`,
          )
        : ['- All inspected project modules passed baseline documentation and structure checks.']),
      '',
    ].join('\n');
    fs.writeFileSync(reportPath, md, 'utf8');
  }

  return {
    projectsChecked,
    pythonModules,
    findings,
    reportPath,
  };
}

export function createResearchBrief(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  topic: string,
  options: { sources?: string[]; saveReport?: boolean } = {},
): ResearchBriefResult {
  const decision = gate.evaluate('research_query');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  const trimmedTopic = topic.trim();
  if (!trimmedTopic) {
    throw new Error('Research topic must be non-empty.');
  }

  const retrievalDate = new Date().toISOString().slice(0, 10);
  const sources = options.sources ?? [];
  const slug = trimmedTopic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  const content = [
    `# Research Brief: ${trimmedTopic}`,
    '',
    `- **Retrieval Date:** ${retrievalDate}`,
    '- **Mode:** `READ_ONLY` (local brief generation)',
    '- **Epistemic Policy:** Separate sourced facts from strategic recommendations; label uncertainty explicitly.',
    '',
    '## 1. Research Questions',
    `- What primary-source evidence defines current hiring, technical requirements, or research standards for "${trimmedTopic}"?`,
    '- Which verifiable skills and portfolio projects provide the highest signal?',
    '',
    '## 2. Sourced Facts Log',
    ...(sources.length > 0
      ? sources.map((s, i) => `${i + 1}. ${s} *(Retrieved: ${retrievalDate})*`)
      : [
          `- \`UNKNOWN\`: No external URLs were passed to the offline CLI command. Run this brief inside Antigravity CLI (\`agy\`) with Skill \`20-research-intelligence-agent\` to fetch primary sources and record URL, publisher, and retrieval date.`,
        ]),
    '',
    '## 3. Strategic Recommendations (Clearly Separated from Facts)',
    '- Cross-check every requirement against `identity/verified-facts.md` before adding keywords to resumes or LinkedIn.',
    '- Build reproducible quantitative or software artifacts demonstrating domain depth rather than relying on unverified claims.',
    '',
    '## 4. Uncertainty & Verification Checklist',
    '- [ ] Primary source URL recorded',
    '- [ ] Publisher and publication/retrieval date verified',
    '- [ ] Important claims cross-checked across at least two primary sources',
    '',
  ].join('\n');

  let briefPath: string | null = null;
  if (options.saveReport !== false && gate.evaluate('generate_report').allowed) {
    const researchDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'research');
    fs.mkdirSync(researchDir, { recursive: true });
    briefPath = path.join(researchDir, `${retrievalDate}-${slug || 'brief'}.md`);
    fs.writeFileSync(briefPath, content, 'utf8');
  }

  return {
    topic: trimmedTopic,
    retrievalDate,
    briefPath,
    content,
  };
}

export function reviewLocalDiff(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  targetDir = '.',
): ReviewResult {
  const decision = gate.evaluate('local_read');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  const resolvedDir = path.resolve(config.rootDir, targetDir);
  let diffText = '';
  try {
    diffText = execFileSync('git', ['diff', '--unified=1'], {
      cwd: resolvedDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    diffText = '';
  }

  const lines = diffText ? diffText.split(/\r?\n/) : [];
  const findings: AuditFinding[] = [];

  const secretLike = /(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|BEGIN\s+PRIVATE\s+KEY)/;
  let currentFile = '(diff)';

  lines.forEach((line, idx) => {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6);
      return;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) {
      if (secretLike.test(line)) {
        findings.push({
          severity: 'HIGH',
          category: 'Security',
          location: `${currentFile}:diff-line-${idx + 1}`,
          message: 'Potential hardcoded credential or private key detected in added diff line.',
          recommendation: 'Remove secret immediately, rotate credential, and load via environment variable.',
        });
      }
      if (/\bconsole\.log\(.*(token|secret|password|cookie)/i.test(line)) {
        findings.push({
          severity: 'HIGH',
          category: 'Security',
          location: `${currentFile}:diff-line-${idx + 1}`,
          message: 'Potential logging of sensitive credential detected.',
          recommendation: 'Use StructuredLogger with automatic secret redaction instead.',
        });
      }
      if (/\bTODO\b|\bFIXME\b/.test(line)) {
        findings.push({
          severity: 'LOW',
          category: 'Maintainability',
          location: `${currentFile}:diff-line-${idx + 1}`,
          message: 'Unresolved TODO/FIXME marker introduced in diff.',
          recommendation: 'Resolve before merging or link to a tracked issue.',
        });
      }
    }
  });

  return {
    targetDir: resolvedDir,
    diffLines: lines.length,
    findings,
  };
}
