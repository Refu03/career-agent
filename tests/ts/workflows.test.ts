import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { loadProjectConfig } from '../../src/config.js';
import { CareerOrchestrator } from '../../src/orchestrator.js';
import { PermissionGate } from '../../src/permissions.js';
import {
  auditLocalRepository,
  buildRemoteActionPreview,
  generateVerifiedReadmeDraft,
  inspectGitHubProfileReadOnly,
} from '../../src/workflows/github.js';
import { createLinkedInDraft, runLinkedInAudit } from '../../src/workflows/linkedin.js';
import { auditLocalProjects, createResearchBrief } from '../../src/workflows/research.js';

const ROOT = path.resolve(process.cwd());

describe('LinkedIn, GitHub, Research & Orchestrator Workflows', () => {
  it('routes domain requests to the appropriate specialist agent and skills', () => {
    const config = loadProjectConfig(ROOT);
    const orchestrator = new CareerOrchestrator(config, { mode: 'READ_ONLY' });

    const liPlan = orchestrator.route('audit my linkedin headline');
    expect(liPlan.agentId).toBe('linkedin-agent');
    expect(liPlan.permitted).toBe(true);
    expect(liPlan.selectedSkills.length).toBeGreaterThan(0);

    const quantPlan = orchestrator.route('implement black-scholes monte carlo');
    expect(quantPlan.agentId).toBe('quantitative-agent');
    // local_write blocked in READ_ONLY
    expect(quantPlan.permitted).toBe(false);
  });

  it('audits LinkedIn profile text in READ_ONLY and blocks drafting until PROPOSE', () => {
    const config = loadProjectConfig(ROOT);
    const readGate = new PermissionGate(config.permissions, 'READ_ONLY');

    const audit = runLinkedInAudit(config, readGate, {
      rawText: [
        '## Headline',
        'Mathematics Student | Python & Quantitative Finance',
        '## About',
        'Building reproducible Python financial mathematics and econometrics tools.',
      ].join('\n'),
      saveReport: false,
    });

    expect(audit.completenessScore).toBeGreaterThan(0);
    expect(audit.keywordMatches).toContain('python');
    expect(audit.keywordMatches).toContain('quantitative');

    // Drafting blocked in READ_ONLY
    expect(() =>
      createLinkedInDraft(config, readGate, { field: 'headline', saveDraft: false }),
    ).toThrow(/PROPOSE/);

    // Drafting allowed in PROPOSE with side-by-side output and approval gate
    const proposeGate = new PermissionGate(config.permissions, 'PROPOSE');
    const draft = createLinkedInDraft(config, proposeGate, {
      field: 'headline',
      originalText: 'Student',
      saveDraft: false,
    });
    expect(draft.originalText).toBe('Student');
    expect(draft.approvalRequired).toBe(true);
  });

  it('inspects mocked GitHub profile in READ_ONLY without touching live accounts', async () => {
    const config = loadProjectConfig(ROOT);
    const gate = new PermissionGate(config.permissions, 'READ_ONLY');

    const mockFetch = vi.fn(async (url: string | URL | Request) => {
      const u = String(url);
      if (u.endsWith('/users/quant-dev-mock')) {
        return new Response(
          JSON.stringify({
            login: 'quant-dev-mock',
            name: 'Quant Dev',
            bio: 'Financial mathematics & Python',
            public_repos: 2,
            followers: 10,
            html_url: 'https://github.com/quant-dev-mock',
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify([
          {
            name: 'bsm-pricer',
            description: 'Black-Scholes pricing library',
            language: 'Python',
            topics: ['quantitative-finance', 'python'],
            stargazers_count: 5,
          },
        ]),
        { status: 200 },
      );
    }) as unknown as typeof fetch;

    const profile = await inspectGitHubProfileReadOnly(
      config,
      gate,
      'quant-dev-mock',
      mockFetch,
    );
    expect(profile.login).toBe('quant-dev-mock');
    expect(profile.repositories).toHaveLength(1);
    expect(profile.repositories[0]?.name).toBe('bsm-pricer');
  });

  it('audits local repository, generates verified README draft in PROPOSE, and previews remote push', () => {
    const config = loadProjectConfig(ROOT);
    const readGate = new PermissionGate(config.permissions, 'READ_ONLY');
    const repoAudit = auditLocalRepository(config, readGate, { saveReport: false });
    expect(repoAudit.detectedStack).toContain('Node.js / TypeScript');
    expect(repoAudit.detectedStack).toContain('Python');

    const proposeGate = new PermissionGate(config.permissions, 'PROPOSE');
    const readme = generateVerifiedReadmeDraft(config, proposeGate, { saveDraft: false });
    expect(readme.draft).toContain('career-agent');

    const preview = buildRemoteActionPreview('push', 'feat/test', 'origin');
    expect(preview).toContain('NOT EXECUTED');
    expect(preview).toContain('Force-push is forbidden');
  });

  it('audits quantitative Python modules and creates structured research briefs', () => {
    const config = loadProjectConfig(ROOT);
    const gate = new PermissionGate(config.permissions, 'READ_ONLY');

    const proj = auditLocalProjects(config, gate, { saveReport: false });
    expect(proj.pythonModules).toContain('black_scholes.py');
    expect(proj.pythonModules).toContain('binomial.py');
    expect(proj.pythonModules).toContain('monte_carlo.py');
    expect(proj.pythonModules).toContain('portfolio.py');
    expect(proj.pythonModules).toContain('timeseries.py');

    const brief = createResearchBrief(config, gate, 'Quantitative Research Recruiting', {
      sources: ['https://example.org/primary-source'],
      saveReport: false,
    });
    expect(brief.content).toContain('https://example.org/primary-source');
    expect(brief.content).toContain('Sourced Facts Log');
  });
});
