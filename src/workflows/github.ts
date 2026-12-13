import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { LoadedProjectConfig } from '../config.js';
import { redactSecrets } from '../logger.js';
import { PermissionGate } from '../permissions.js';
import type { AuditFinding } from '../types.js';

export interface GitLocalStatus {
  isGitRepo: boolean;
  branch: string;
  hasUncommittedChanges: boolean;
  changedFiles: string[];
  remoteUrl: string | null;
}

export interface RepoAuditResult {
  targetDir: string;
  git: GitLocalStatus;
  detectedStack: string[];
  findings: AuditFinding[];
  reportPath: string | null;
}

export interface GitHubRemoteProfile {
  login: string;
  name: string | null;
  bio: string | null;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
  source: 'gh_cli' | 'github_rest_api';
  repositories: Array<{
    name: string;
    description: string | null;
    language: string | null;
    topics: string[];
    stargazersCount: number;
  }>;
}

export function inspectLocalGit(targetDir: string): GitLocalStatus {
  try {
    const inside = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: targetDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    if (inside !== 'true') {
      throw new Error('Not inside git work tree');
    }

    let branch = 'HEAD';
    try {
      branch = execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], {
        cwd: targetDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();
    } catch {
      try {
        branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
          cwd: targetDir,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        }).trim();
      } catch {
        branch = 'HEAD';
      }
    }

    const statusOut = execFileSync('git', ['status', '--porcelain'], {
      cwd: targetDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const changedFiles = statusOut
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let remoteUrl: string | null = null;
    try {
      remoteUrl = redactSecrets(
        execFileSync('git', ['remote', 'get-url', 'origin'], {
          cwd: targetDir,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        }).trim(),
      );
    } catch {
      remoteUrl = null;
    }

    return {
      isGitRepo: true,
      branch: branch || 'HEAD',
      hasUncommittedChanges: changedFiles.length > 0,
      changedFiles,
      remoteUrl,
    };
  } catch {
    return {
      isGitRepo: false,
      branch: 'none',
      hasUncommittedChanges: false,
      changedFiles: [],
      remoteUrl: null,
    };
  }
}

export function auditLocalRepository(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  options: { targetDir?: string; saveReport?: boolean } = {},
): RepoAuditResult {
  const decision = gate.evaluate('local_read');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  const targetDir = path.resolve(config.rootDir, options.targetDir ?? '.');
  if (!fs.existsSync(targetDir)) {
    throw new Error(`Target repository directory does not exist: ${targetDir}`);
  }

  const git = inspectLocalGit(targetDir);
  const findings: AuditFinding[] = [];
  const detectedStack: string[] = [];

  const checkFile = (rel: string) => fs.existsSync(path.join(targetDir, rel));

  if (checkFile('package.json')) detectedStack.push('Node.js / TypeScript');
  if (checkFile('pyproject.toml') || checkFile('requirements.txt')) detectedStack.push('Python');
  if (checkFile('AGENTS.md')) detectedStack.push('Antigravity CLI');

  if (!git.isGitRepo) {
    findings.push({
      severity: 'HIGH',
      category: 'VersionControl',
      location: targetDir,
      message: 'Directory is not a Git repository.',
      recommendation: 'Initialize version control with `git init -b main`.',
    });
  } else if (git.hasUncommittedChanges) {
    findings.push({
      severity: 'INFO',
      category: 'WorkingTree',
      location: targetDir,
      message: `Repository has ${git.changedFiles.length} uncommitted file(s) on branch "${git.branch}".`,
      recommendation: 'Review uncommitted changes before creating a new feature branch.',
    });
  }

  if (!checkFile('README.md')) {
    findings.push({
      severity: 'HIGH',
      category: 'Documentation',
      location: 'README.md',
      message: 'Missing root README.md file.',
      recommendation: 'Generate a code-verified README with `career-agent github readme`.',
    });
  }

  if (!checkFile('.gitignore')) {
    findings.push({
      severity: 'HIGH',
      category: 'Security',
      location: '.gitignore',
      message: 'Missing .gitignore file; risks committing secrets or build artifacts.',
      recommendation: 'Add a .gitignore excluding .env, node_modules/, .venv/, and build artifacts.',
    });
  }

  if (checkFile('.env')) {
    findings.push({
      severity: 'HIGH',
      category: 'Security',
      location: '.env',
      message: 'Local .env file exists in repository root. Ensure it is ignored by git and never committed.',
      recommendation: 'Verify `git check-ignore .env` succeeds and keep only .env.example tracked.',
    });
  }

  const testsDir = path.join(targetDir, 'tests');
  if (!fs.existsSync(testsDir)) {
    findings.push({
      severity: 'MEDIUM',
      category: 'Testing',
      location: 'tests/',
      message: 'No tests/ directory detected at repository root.',
      recommendation: 'Add automated unit and integration tests.',
    });
  }

  let reportPath: string | null = null;
  if (options.saveReport !== false) {
    const reportDecision = gate.evaluate('generate_report');
    if (reportDecision.allowed) {
      const auditsDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'audits');
      fs.mkdirSync(auditsDir, { recursive: true });
      const dateStamp = new Date().toISOString().slice(0, 10);
      reportPath = path.join(auditsDir, `github-repo-audit-${dateStamp}.md`);
      const md = [
        `# Repository Audit Report (${dateStamp})`,
        '',
        `- **Target:** \`${targetDir}\``,
        `- **Git Repository:** ${git.isGitRepo ? `Yes (branch: \`${git.branch}\`)` : 'No'}`,
        `- **Uncommitted Changes:** ${git.changedFiles.length}`,
        `- **Detected Stack:** ${detectedStack.join(', ') || 'Unknown'}`,
        '',
        '## Findings',
        ...(findings.length > 0
          ? findings.map(
              (f) =>
                `- **[${f.severity}] ${f.location}** (${f.category}): ${f.message}\n  - *Recommendation:* ${f.recommendation}`,
            )
          : ['- No issues detected by static repository checklist.']),
        '',
      ].join('\n');
      fs.writeFileSync(reportPath, md, 'utf8');
    }
  }

  return {
    targetDir,
    git,
    detectedStack,
    findings,
    reportPath,
  };
}

export async function inspectGitHubProfileReadOnly(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  username: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubRemoteProfile> {
  const decision = gate.evaluate('remote_read_authorized');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  const sanitizedUser = username.trim();
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(sanitizedUser)) {
    throw new Error(`Invalid GitHub username format: "${sanitizedUser}"`);
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'career-agent/1.0.0',
  };
  const token = process.env[config.integrations.github.token_env_var];
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const baseUrl = config.integrations.github.api_base_url.replace(/\/$/, '');
  const userResp = await fetchImpl(`${baseUrl}/users/${sanitizedUser}`, { headers });
  if (!userResp.ok) {
    throw new Error(`GitHub API user lookup failed with HTTP ${userResp.status} for "${sanitizedUser}".`);
  }
  const userData = (await userResp.json()) as {
    login: string;
    name: string | null;
    bio: string | null;
    public_repos: number;
    followers: number;
    html_url: string;
  };

  const reposResp = await fetchImpl(
    `${baseUrl}/users/${sanitizedUser}/repos?sort=updated&per_page=10`,
    { headers },
  );
  const reposJson = reposResp.ok
    ? ((await reposResp.json()) as Array<{
        name: string;
        description: string | null;
        language: string | null;
        topics?: string[];
        stargazers_count: number;
      }>)
    : [];

  return {
    login: userData.login,
    name: userData.name,
    bio: userData.bio,
    publicRepos: userData.public_repos,
    followers: userData.followers,
    htmlUrl: userData.html_url,
    source: 'github_rest_api',
    repositories: reposJson.map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      topics: r.topics ?? [],
      stargazersCount: r.stargazers_count,
    })),
  };
}

export function generateVerifiedReadmeDraft(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  options: { targetDir?: string; saveDraft?: boolean } = {},
): { draft: string; draftPath: string | null } {
  const decision = gate.evaluate('create_draft');
  if (!decision.allowed) {
    throw new Error(`${decision.reason} Use --mode PROPOSE to generate a local README draft.`);
  }

  const targetDir = path.resolve(config.rootDir, options.targetDir ?? '.');
  const pkgPath = path.join(targetDir, 'package.json');
  const pyPath = path.join(targetDir, 'pyproject.toml');
  let projectName = path.basename(targetDir);
  let description = 'Local software project.';
  const scripts: string[] = [];

  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
      name?: string;
      description?: string;
      scripts?: Record<string, string>;
    };
    if (pkg.name) projectName = pkg.name;
    if (pkg.description) description = pkg.description;
    if (pkg.scripts) {
      for (const [k, v] of Object.entries(pkg.scripts)) {
        scripts.push(`- \`npm run ${k}\` -> \`${v}\``);
      }
    }
  }

  const hasPython = fs.existsSync(pyPath);
  const draft = [
    `# ${projectName}`,
    '',
    description,
    '',
    '## Verified Stack',
    ...(fs.existsSync(pkgPath) ? ['- Node.js / TypeScript (`package.json` detected)'] : []),
    ...(hasPython ? ['- Python 3.11+ (`pyproject.toml` detected)'] : []),
    '',
    '## Verified Commands',
    ...(scripts.length > 0 ? scripts : ['- No npm scripts detected in package.json']),
    ...(hasPython ? ['- `uv sync --python 3.11` & `uv run --python 3.11 pytest`'] : []),
    '',
    '## Limitations & Review Note',
    'Generated from verified local manifests. Review and confirm all sections before replacing `README.md` or pushing to a remote repository.',
    '',
  ].join('\n');

  let draftPath: string | null = null;
  if (options.saveDraft !== false) {
    const draftsDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'drafts');
    fs.mkdirSync(draftsDir, { recursive: true });
    draftPath = path.join(draftsDir, `README-${projectName}-draft.md`);
    fs.writeFileSync(draftPath, draft, 'utf8');
  }

  return { draft, draftPath };
}

export function buildRemoteActionPreview(action: 'push' | 'pr' | 'metadata', branch: string, target: string): string {
  if (action === 'push') {
    return `PROPOSED REMOTE ACTION (NOT EXECUTED):\n  git push -u origin ${branch}\nTarget: ${target}\nPolicy: Requires explicit current-session EXECUTE_WITH_APPROVAL confirmation. Force-push is forbidden.`;
  }
  if (action === 'pr') {
    return `PROPOSED REMOTE ACTION (NOT EXECUTED):\n  gh pr create --head ${branch} --base main\nTarget: ${target}\nPolicy: Requires explicit current-session EXECUTE_WITH_APPROVAL confirmation.`;
  }
  return `PROPOSED REMOTE ACTION (NOT EXECUTED):\n  Update repository metadata on ${target}\nPolicy: Requires explicit current-session EXECUTE_WITH_APPROVAL confirmation.`;
}
