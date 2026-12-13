#!/usr/bin/env node
import { Command } from 'commander';
import { loadProjectConfig } from './config.js';
import { inspectIdentityStore } from './identity.js';
import { redactSecrets, StructuredLogger } from './logger.js';
import { getMcpStatus, probeStdioMcpServer } from './mcp.js';
import { CareerOrchestrator } from './orchestrator.js';
import { discoverSkills, verifySkillCompleteness } from './skills.js';
import type { PermissionMode } from './types.js';
import {
  auditLocalRepository,
  buildRemoteActionPreview,
  generateVerifiedReadmeDraft,
  inspectGitHubProfileReadOnly,
} from './workflows/github.js';
import { createLinkedInDraft, runLinkedInAudit } from './workflows/linkedin.js';
import {
  auditLocalProjects,
  createResearchBrief,
  reviewLocalDiff,
} from './workflows/research.js';

function parseMode(raw?: string): PermissionMode {
  const val = (raw ?? process.env['CAREER_AGENT_MODE'] ?? 'READ_ONLY').toUpperCase();
  if (val === 'READ_ONLY' || val === 'PROPOSE' || val === 'EXECUTE_WITH_APPROVAL') {
    return val;
  }
  throw new Error(
    `Invalid mode "${raw}". Expected one of: READ_ONLY, PROPOSE, EXECUTE_WITH_APPROVAL.`,
  );
}

export function buildCli(rootDir: string = process.cwd()): Command {
  const program = new Command();

  program
    .name('career-agent')
    .description(
      'Personal AI career, software engineering, and quantitative-finance CLI for Google Antigravity (agy).',
    )
    .version('1.0.0')
    .option('--mode <mode>', 'Permission mode (READ_ONLY | PROPOSE | EXECUTE_WITH_APPROVAL)')
    .option('--json', 'Output machine-readable JSON', false);

  const initContext = () => {
    const opts = program.opts<{ mode?: string; json?: boolean }>();
    const config = loadProjectConfig(rootDir);
    const mode = parseMode(opts.mode);
    const logger = new StructuredLogger(config.agent.orchestrator.log_level);
    const orchestrator = new CareerOrchestrator(config, { mode, logger });
    return { config, mode, json: Boolean(opts.json), orchestrator, logger };
  };

  program
    .command('status')
    .description('Validate configuration, identity provenance, skills discovery, and active permission mode')
    .action(() => {
      const { config, mode, json } = initContext();
      const skills = discoverSkills(config);
      const skillCheck = verifySkillCompleteness(skills);
      const identity = inspectIdentityStore(config.rootDir);
      const payload = {
        project: config.agent.project.name,
        version: config.agent.project.version,
        mode,
        configValid: true,
        agentsCount: config.agent.agents.length,
        skills: {
          count: skillCheck.count,
          valid: skillCheck.valid,
          issues: skillCheck.issues,
        },
        identity: {
          filesLoaded: identity.files.length,
          provenanceCounts: identity.counts,
        },
      };

      if (json) {
        console.log(JSON.stringify(payload, null, 2));
        return;
      }

      console.log(`career-agent v${payload.version} — Status`);
      console.log(`  Permission Mode : ${payload.mode} (default: ${config.permissions.default_mode})`);
      console.log(`  Config Valid    : YES (agent.yaml, permissions.yaml, integrations.yaml, .agents/skills.json)`);
      console.log(`  Agents          : ${payload.agentsCount}`);
      console.log(
        `  Skills          : ${payload.skills.count}/20 (${payload.skills.valid ? 'ALL VALID & DISCOVERABLE' : `${payload.skills.issues.length} issue(s)`})`,
      );
      console.log(
        `  Identity Store  : ${payload.identity.filesLoaded} files (VERIFIED=${identity.counts.VERIFIED}, USER-PROVIDED=${identity.counts['USER-PROVIDED']}, UNKNOWN=${identity.counts.UNKNOWN})`,
      );
      if (!payload.skills.valid) {
        for (const issue of payload.skills.issues) {
          console.log(`    - ${issue}`);
        }
      }
    });

  const skillsCmd = program.command('skills').description('Inspect and validate specialist skills');
  skillsCmd
    .command('list')
    .description('List all registered specialist skills and their Antigravity discovery status')
    .action(() => {
      const { config, json } = initContext();
      const skills = discoverSkills(config);
      const verification = verifySkillCompleteness(skills);

      if (json) {
        console.log(JSON.stringify({ count: skills.length, verification, skills }, null, 2));
        return;
      }

      console.log(`Specialist Skills (${skills.length}/20):`);
      for (const s of skills) {
        const badge = s.discoverableByAgy ? 'AGY-OK' : 'CHECK';
        console.log(`  [${badge}] ${s.id} (${s.name})`);
        console.log(`          ${s.description}`);
      }
      if (!verification.valid) {
        console.log('\nValidation issues:');
        for (const issue of verification.issues) {
          console.log(`  - ${issue}`);
        }
        process.exitCode = 1;
      }
    });

  const mcpCmd = program.command('mcp').description('Inspect MCP configuration and run connection diagnostics');
  mcpCmd
    .command('status')
    .description('Display Antigravity MCP status, configured servers, and least-privilege flags')
    .option('--probe <server>', 'Run a live stdio JSON-RPC initialize + tools/list probe for a configured stdio server')
    .action(async (cmdOpts: { probe?: string }) => {
      const { config, json } = initContext();
      const report = getMcpStatus(config);

      let probeResult = null;
      if (cmdOpts.probe) {
        const entry = config.integrations.mcp_servers[cmdOpts.probe];
        if (!entry) {
          throw new Error(`Unknown MCP server "${cmdOpts.probe}".`);
        }
        if (entry.transport !== 'stdio' || !entry.command) {
          throw new Error(`Server "${cmdOpts.probe}" is transport "${entry.transport}" (stdio probe not applicable).`);
        }
        probeResult = await probeStdioMcpServer(
          cmdOpts.probe,
          entry.command,
          entry.args ?? [],
          config.rootDir,
        );
      }

      if (json) {
        console.log(JSON.stringify({ report, probeResult }, null, 2));
        return;
      }

      console.log('MCP Integration Status:');
      console.log(`  agy CLI available       : ${report.agyCliAvailable ? 'YES' : 'NO'}`);
      console.log(`  agy mcp list            : ${report.agyMcpListOutput}`);
      console.log(
        `  Workspace plugin        : ${report.workspacePluginPath} (${report.workspacePluginDisabled ? 'DISABLED by default (safe)' : 'ENABLED'})`,
      );
      console.log('\nConfigured Server Definitions (config/integrations.yaml):');
      for (const s of report.servers) {
        console.log(
          `  - ${s.name} [${s.transport}] enabled=${s.enabledInConfig} trust=${s.trusted} win=${s.windowsCompatible} auth=${s.authConfigured}`,
        );
        console.log(`      target: ${s.target}`);
        console.log(`      scope : ${s.permissions}`);
      }
      if (probeResult) {
        console.log(`\nLive Stdio Probe (${probeResult.server}):`);
        console.log(`  ok       : ${probeResult.ok}`);
        if (probeResult.ok) {
          console.log(`  protocol : ${probeResult.protocolVersion ?? 'unknown'}`);
          console.log(`  tools    : ${probeResult.toolCount ?? 0} (${(probeResult.tools ?? []).join(', ')})`);
        } else {
          console.log(`  error    : ${probeResult.error}`);
          process.exitCode = 1;
        }
      }
    });

  const linkedinCmd = program
    .command('linkedin')
    .description('LinkedIn profile auditing and safe side-by-side drafting');

  linkedinCmd
    .command('audit')
    .description('Audit a LinkedIn profile from a user-provided Markdown/text file or export')
    .option('-i, --input <file>', 'Path to LinkedIn profile input Markdown/text file')
    .option('--no-save', 'Do not write report to workspace/audits/')
    .action((cmdOpts: { input?: string; save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const result = runLinkedInAudit(config, orchestrator.gate, {
        inputFile: cmdOpts.input,
        saveReport: cmdOpts.save,
      });
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(`LinkedIn Profile Audit — Completeness: ${result.completenessScore}%`);
      console.log(`  Findings : ${result.findings.length}`);
      for (const f of result.findings) {
        console.log(`    [${f.severity}] ${f.location}: ${f.message}`);
      }
      if (result.reportPath) {
        console.log(`  Report   : ${result.reportPath}`);
      }
    });

  linkedinCmd
    .command('draft')
    .description('Create a side-by-side LinkedIn improvement or content draft (requires PROPOSE mode)')
    .option(
      '-f, --field <field>',
      'Target field (headline | about | education | experience | projects | skills | featured | post | connection_note)',
      'headline',
    )
    .option('-o, --original <text>', 'Observed original text')
    .option('-t, --topic <topic>', 'Focus topic grounded in verified profile facts')
    .option('--no-save', 'Do not save draft to workspace/drafts/')
    .action((cmdOpts: { field: string; original?: string; topic?: string; save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const validFields = new Set([
        'headline',
        'about',
        'education',
        'experience',
        'projects',
        'skills',
        'featured',
        'post',
        'connection_note',
      ]);
      if (!validFields.has(cmdOpts.field)) {
        throw new Error(`Unsupported LinkedIn draft field "${cmdOpts.field}".`);
      }
      const result = createLinkedInDraft(config, orchestrator.gate, {
        field: cmdOpts.field as Parameters<typeof createLinkedInDraft>[2]['field'],
        originalText: cmdOpts.original,
        topic: cmdOpts.topic,
        saveDraft: cmdOpts.save,
      });
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(`LinkedIn Side-by-Side Draft (${result.field}):`);
      console.log(`  Original : ${result.originalText}`);
      console.log(`  Proposed :\n${result.proposedText}`);
      console.log(`  Approval : Required before any online edit/publish`);
      if (result.draftPath) {
        console.log(`  Saved to : ${result.draftPath}`);
      }
    });

  const githubCmd = program
    .command('github')
    .description('GitHub repository auditing, README drafting, and read-only profile inspection');

  githubCmd
    .command('audit')
    .description('Audit a local Git repository for architecture, security, tests, and docs')
    .option('-p, --path <dir>', 'Target repository directory', '.')
    .option('--no-save', 'Do not save report to workspace/audits/')
    .action((cmdOpts: { path: string; save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const result = auditLocalRepository(config, orchestrator.gate, {
        targetDir: cmdOpts.path,
        saveReport: cmdOpts.save,
      });
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(`GitHub Local Repository Audit (${result.targetDir}):`);
      console.log(`  Git Branch : ${result.git.branch} (uncommitted: ${result.git.changedFiles.length})`);
      console.log(`  Stack      : ${result.detectedStack.join(', ') || 'Unknown'}`);
      console.log(`  Findings   : ${result.findings.length}`);
      for (const f of result.findings) {
        console.log(`    [${f.severity}] ${f.location}: ${f.message}`);
      }
      if (result.reportPath) {
        console.log(`  Report     : ${result.reportPath}`);
      }
    });

  githubCmd
    .command('readme')
    .description('Generate a code-verified README draft locally (requires PROPOSE mode)')
    .option('-p, --path <dir>', 'Target repository directory', '.')
    .option('--preview-push', 'Show exact remote push approval preview (never executes push)', false)
    .option('--no-save', 'Do not write draft to workspace/drafts/')
    .action((cmdOpts: { path: string; previewPush?: boolean; save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const result = generateVerifiedReadmeDraft(config, orchestrator.gate, {
        targetDir: cmdOpts.path,
        saveDraft: cmdOpts.save,
      });
      const preview = cmdOpts.previewPush
        ? buildRemoteActionPreview('push', 'docs/update-readme', cmdOpts.path)
        : null;
      if (json) {
        console.log(JSON.stringify({ ...result, remotePreview: preview }, null, 2));
        return;
      }
      console.log(result.draft);
      if (result.draftPath) {
        console.log(`Saved draft to: ${result.draftPath}`);
      }
      if (preview) {
        console.log(`\n${preview}`);
      }
    });

  githubCmd
    .command('profile')
    .description('Perform a read-only audit of a public GitHub profile via GitHub REST API')
    .option('-u, --user <username>', 'GitHub username (or set CAREER_AGENT_GITHUB_USER)')
    .action(async (cmdOpts: { user?: string }) => {
      const { config, orchestrator, json } = initContext();
      const username = cmdOpts.user ?? process.env['CAREER_AGENT_GITHUB_USER'];
      if (!username) {
        throw new Error(
          'No GitHub username provided. Pass --user <username> or set CAREER_AGENT_GITHUB_USER.',
        );
      }
      const profile = await inspectGitHubProfileReadOnly(config, orchestrator.gate, username);
      if (json) {
        console.log(JSON.stringify(profile, null, 2));
        return;
      }
      console.log(`GitHub Profile Audit (Read-Only) — ${profile.login}`);
      console.log(`  URL          : ${profile.htmlUrl}`);
      console.log(`  Name         : ${profile.name ?? '[empty]'}`);
      console.log(`  Bio          : ${profile.bio ?? '[empty]'}`);
      console.log(`  Public Repos : ${profile.publicRepos}`);
      console.log('  Recent Repos :');
      for (const r of profile.repositories.slice(0, 6)) {
        console.log(
          `    - ${r.name} (${r.language ?? 'n/a'}, stars=${r.stargazersCount}) — ${r.description ?? '[missing description]'}`,
        );
      }
    });

  const projectsCmd = program.command('projects').description('Audit local quantitative and software projects');
  projectsCmd
    .command('audit')
    .description('Audit local quantitative Python modules and workspace projects')
    .option('--no-save', 'Do not write report to workspace/reports/')
    .action((cmdOpts: { save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const result = auditLocalProjects(config, orchestrator.gate, { saveReport: cmdOpts.save });
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log('Local Projects Audit:');
      console.log(`  Projects Checked : ${result.projectsChecked.join(', ') || 'None'}`);
      console.log(`  Python Modules   : ${result.pythonModules.join(', ') || 'None'}`);
      console.log(`  Findings         : ${result.findings.length}`);
      for (const f of result.findings) {
        console.log(`    [${f.severity}] ${f.location}: ${f.message}`);
      }
      if (result.reportPath) {
        console.log(`  Report           : ${result.reportPath}`);
      }
    });

  program
    .command('research')
    .description('Generate a structured, source-tracked research brief in workspace/research/')
    .argument('<topic>', 'Research topic (firm, career track, technical domain)')
    .option('-s, --source <url...>', 'Verified primary source URLs to record')
    .option('--no-save', 'Do not save brief to workspace/research/')
    .action((topic: string, cmdOpts: { source?: string[]; save?: boolean }) => {
      const { config, orchestrator, json } = initContext();
      const result = createResearchBrief(config, orchestrator.gate, topic, {
        sources: cmdOpts.source,
        saveReport: cmdOpts.save,
      });
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(`Research Brief Created: ${result.topic}`);
      if (result.briefPath) {
        console.log(`  Saved to: ${result.briefPath}`);
      }
    });

  program
    .command('review')
    .description('Review local uncommitted git diffs for security, secrets, and maintainability issues')
    .option('-p, --path <dir>', 'Target git repository directory', '.')
    .action((cmdOpts: { path: string }) => {
      const { config, orchestrator, json } = initContext();
      const result = reviewLocalDiff(config, orchestrator.gate, cmdOpts.path);
      if (json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(`Local Diff Review (${result.targetDir}):`);
      console.log(`  Diff Lines : ${result.diffLines}`);
      console.log(`  Findings   : ${result.findings.length}`);
      for (const f of result.findings) {
        console.log(`    [${f.severity}] ${f.location}: ${f.message}`);
      }
    });

  return program;
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/')) ||
    process.argv[1].replace(/\\/g, '/').endsWith('/dist/cli.js') ||
    process.argv[1].replace(/\\/g, '/').endsWith('/src/cli.ts'));

if (isEntrypoint) {
  const cli = buildCli();
  cli.parseAsync(process.argv).catch((err: unknown) => {
    const msg = err instanceof Error ? redactSecrets(err.message) : String(err);
    console.error(JSON.stringify({ level: 'error', event: 'cli.failed', message: msg }));
    process.exitCode = 1;
  });
}
