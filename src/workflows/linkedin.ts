import fs from 'node:fs';
import path from 'node:path';
import type { LoadedProjectConfig } from '../config.js';
import { inspectIdentityStore } from '../identity.js';
import { PermissionGate } from '../permissions.js';
import type { AuditFinding } from '../types.js';

export interface LinkedInProfileSections {
  headline: string;
  about: string;
  education: string;
  experience: string;
  projects: string;
  skills: string;
  featured: string;
}

export interface LinkedInAuditResult {
  sourceFile: string | null;
  observedSections: LinkedInProfileSections;
  completenessScore: number;
  findings: AuditFinding[];
  keywordMatches: string[];
  missingDomainKeywords: string[];
  reportPath: string | null;
}

export interface LinkedInDraftResult {
  field: keyof LinkedInProfileSections | 'post' | 'connection_note';
  originalText: string;
  proposedText: string;
  factualChanges: string[];
  rationale: string;
  approvalRequired: true;
  manualFallbackNote: string;
  draftPath: string | null;
}

const DOMAIN_KEYWORDS = [
  'python',
  'quantitative',
  'financial mathematics',
  'stochastic',
  'econometrics',
  'statistics',
  'derivatives',
  'monte carlo',
  'portfolio',
  'risk',
  'modelling',
  'modeling',
  'data analysis',
  'software engineering',
];

export function parseLinkedInProfileMarkdown(raw: string): LinkedInProfileSections {
  const sections: LinkedInProfileSections = {
    headline: '',
    about: '',
    education: '',
    experience: '',
    projects: '',
    skills: '',
    featured: '',
  };

  let currentKey: keyof LinkedInProfileSections | null = null;
  const lines = raw.split(/\r?\n/);

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(headline|about|education|experience|projects|skills|featured)\s*$/i);
    if (headingMatch?.[1]) {
      currentKey = headingMatch[1].toLowerCase() as keyof LinkedInProfileSections;
      continue;
    }
    if (currentKey) {
      if (line.trim().startsWith('<!--') && line.trim().endsWith('-->')) {
        continue;
      }
      sections[currentKey] = sections[currentKey] ? `${sections[currentKey]}\n${line}` : line;
    }
  }

  for (const key of Object.keys(sections) as Array<keyof LinkedInProfileSections>) {
    sections[key] = sections[key].trim();
  }

  return sections;
}

export function runLinkedInAudit(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  options: { inputFile?: string; rawText?: string; saveReport?: boolean },
): LinkedInAuditResult {
  const decision = gate.evaluate('local_read');
  if (!decision.allowed) {
    throw new Error(decision.reason);
  }

  let content = options.rawText ?? '';
  let sourceFile: string | null = null;

  if (!content && options.inputFile) {
    const resolved = path.resolve(config.rootDir, options.inputFile);
    if (!fs.existsSync(resolved)) {
      throw new Error(`LinkedIn profile input file not found: ${resolved}`);
    }
    content = fs.readFileSync(resolved, 'utf8');
    sourceFile = resolved;
  }

  const sections = parseLinkedInProfileMarkdown(content);
  const findings: AuditFinding[] = [];
  let filledCount = 0;

  const sectionOrder: Array<{ key: keyof LinkedInProfileSections; label: string; highPriority: boolean }> = [
    { key: 'headline', label: 'Headline', highPriority: true },
    { key: 'about', label: 'About', highPriority: true },
    { key: 'education', label: 'Education', highPriority: true },
    { key: 'experience', label: 'Experience', highPriority: true },
    { key: 'projects', label: 'Projects', highPriority: false },
    { key: 'skills', label: 'Skills', highPriority: false },
    { key: 'featured', label: 'Featured', highPriority: false },
  ];

  for (const item of sectionOrder) {
    const val = sections[item.key];
    if (!val) {
      findings.push({
        severity: item.highPriority ? 'HIGH' : 'MEDIUM',
        category: 'Completeness',
        location: `LinkedIn:${item.label}`,
        message: `${item.label} section is empty or not supplied (UNKNOWN).`,
        recommendation: `Provide your current ${item.label} text in templates/linkedin/profile-input.md before drafting improvements.`,
      });
    } else {
      filledCount += 1;
      if (item.key === 'headline' && val.length < 30) {
        findings.push({
          severity: 'MEDIUM',
          category: 'Positioning',
          location: 'LinkedIn:Headline',
          message: `Observed headline is short (${val.length} chars) and may under-utilize recruiter search terms.`,
          recommendation: 'Draft a concise role/domain headline grounded strictly in verified background.',
        });
      }
      if (item.key === 'about' && val.length < 150) {
        findings.push({
          severity: 'MEDIUM',
          category: 'Narrative',
          location: 'LinkedIn:About',
          message: `Observed About section is brief (${val.length} chars).`,
          recommendation: 'Expand with verified technical focus, projects, and target career direction.',
        });
      }
    }
  }

  const lowerAll = content.toLowerCase();
  const keywordMatches = DOMAIN_KEYWORDS.filter((kw) => lowerAll.includes(kw));
  const missingDomainKeywords = DOMAIN_KEYWORDS.filter((kw) => !lowerAll.includes(kw));

  if (content.trim().length === 0) {
    findings.push({
      severity: 'INFO',
      category: 'InputRequired',
      location: 'LinkedIn:Input',
      message:
        'No LinkedIn profile text was provided. Automated scraping or login-wall bypass is disabled by policy.',
      recommendation:
        'Copy your profile into templates/linkedin/profile-input.md or export your LinkedIn data archive and rerun with --input <file>.',
    });
  }

  const completenessScore = Math.round((filledCount / sectionOrder.length) * 100);
  let reportPath: string | null = null;

  if (options.saveReport !== false) {
    const reportDecision = gate.evaluate('generate_report');
    if (reportDecision.allowed) {
      const auditsDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'audits');
      fs.mkdirSync(auditsDir, { recursive: true });
      const dateStamp = new Date().toISOString().slice(0, 10);
      reportPath = path.join(auditsDir, `linkedin-audit-${dateStamp}.md`);
      const identity = inspectIdentityStore(config.rootDir);

      const md = [
        `# LinkedIn Profile Audit Report (${dateStamp})`,
        '',
        `- **Source:** ${sourceFile ?? 'Inline / Not provided'}`,
        `- **Completeness Score:** ${completenessScore}% (${filledCount}/${sectionOrder.length} sections observed)`,
        `- **Identity Verified Facts Count:** ${identity.counts.VERIFIED} VERIFIED, ${identity.counts['USER-PROVIDED']} USER-PROVIDED, ${identity.counts.UNKNOWN} UNKNOWN`,
        '',
        '## Observed Content Summary',
        ...sectionOrder.map(
          (s) =>
            `- **${s.label}:** ${sections[s.key] ? `${sections[s.key].slice(0, 120)}${sections[s.key].length > 120 ? '...' : ''}` : '`UNKNOWN` (not observed)'}`,
        ),
        '',
        '## Prioritized Findings',
        ...(findings.length > 0
          ? findings.map(
              (f) =>
                `- **[${f.severity}] ${f.location}** (${f.category}): ${f.message}\n  - *Recommendation:* ${f.recommendation}`,
            )
          : ['- No critical issues found in observed sections.']),
        '',
        '## Domain Keyword Coverage (Observed Only)',
        `- **Matched:** ${keywordMatches.length > 0 ? keywordMatches.join(', ') : 'None observed'}`,
        `- **Unmatched (do NOT add unless verified):** ${missingDomainKeywords.join(', ')}`,
        '',
        '## Safety Notice',
        'No external LinkedIn requests or edits were performed. All suggested edits require explicit side-by-side user approval.',
        '',
      ].join('\n');

      fs.writeFileSync(reportPath, md, 'utf8');
    }
  }

  return {
    sourceFile,
    observedSections: sections,
    completenessScore,
    findings,
    keywordMatches,
    missingDomainKeywords,
    reportPath,
  };
}

export function createLinkedInDraft(
  config: LoadedProjectConfig,
  gate: PermissionGate,
  options: {
    field: LinkedInDraftResult['field'];
    originalText?: string;
    topic?: string;
    saveDraft?: boolean;
  },
): LinkedInDraftResult {
  const decision = gate.evaluate('create_draft');
  if (!decision.allowed) {
    throw new Error(
      `${decision.reason} Switch to PROPOSE mode (--mode PROPOSE) to generate local drafts.`,
    );
  }

  const original = (options.originalText ?? '').trim() || '[UNKNOWN — original text not supplied]';
  const topic = (options.topic ?? 'Financial Mathematics & Quantitative Python Engineering').trim();

  let proposed = '';
  let rationale = '';
  const factualChanges: string[] = [
    'No unverified qualifications, grades, employers, or metrics were added.',
    'All placeholders marked [VERIFIED: ...] must be confirmed against identity/verified-facts.md before external use.',
  ];

  if (options.field === 'headline') {
    proposed = `[VERIFIED: Current Role/Student Status] | Financial Mathematics & Quantitative Finance | Python, Econometrics & Statistical Modelling`;
    rationale =
      'Structures headline around clear target domain and core technical stack while keeping unverified role status explicitly bracketed.';
  } else if (options.field === 'about') {
    proposed = [
      `Focused on ${topic}, with practical emphasis on reproducible Python modelling, statistical analysis, and well-tested software engineering.`,
      '',
      'Selected verified focus areas:',
      '- Financial mathematics and derivatives pricing models (Black-Scholes-Merton, binomial trees, Monte Carlo simulation)',
      '- Portfolio risk analytics, econometric diagnostics, and reproducible research workflows',
      '- [VERIFIED: Insert confirmed education, internship, or open-source repository links here]',
    ].join('\n');
    rationale =
      'Clarifies technical focus and project discipline without fabricating career history or unverified performance claims.';
  } else if (options.field === 'post') {
    proposed = [
      `Working through ${topic} highlighted a practical lesson: mathematical elegance matters far less if numerical assumptions go untested.`,
      '',
      'Three checks worth running on every quantitative finance implementation:',
      '1. Verify closed-form limits and identities (such as put-call parity for European options).',
      '2. Track numerical convergence and seed reproducibility in Monte Carlo simulations.',
      '3. Separate statistical signal from data leakage and multiple-testing bias.',
      '',
      'Educational engineering notes only — not investment advice.',
    ].join('\n');
    rationale =
      'Shares verifiable technical methodology without inventing personal stories, returns, or unverified claims.';
  } else if (options.field === 'connection_note') {
    proposed = `Hello [Name], I came across your public work in ${topic}. I am building open-source quantitative finance and Python research projects and would value connecting to follow your insights.`;
    rationale = 'Concise, individualized, respectful note with zero inferred private information.';
  } else {
    proposed = `[SUGGESTED DRAFT for ${options.field}] Refine observed content using only VERIFIED entries from identity/verified-facts.md focusing on ${topic}.`;
    rationale = 'Preserves factual accuracy and flags unverified details for manual confirmation.';
  }

  const manualFallbackNote =
    'External LinkedIn editing/publishing is blocked until explicit current-session approval. If browser automation is unavailable or blocked by platform controls, copy the approved text manually into LinkedIn.';

  let draftPath: string | null = null;
  if (options.saveDraft !== false) {
    const draftsDir = path.join(config.rootDir, config.agent.paths.workspace_dir, 'drafts');
    fs.mkdirSync(draftsDir, { recursive: true });
    const dateStamp = new Date().toISOString().slice(0, 10);
    draftPath = path.join(draftsDir, `linkedin-${options.field}-${dateStamp}.md`);

    const md = [
      `# LinkedIn Proposed Draft — ${options.field}`,
      '',
      `- **Generated:** ${new Date().toISOString()}`,
      '- **Provenance Status:** `SUGGESTED` (requires user review & approval)',
      '- **Approval Required Before Online Edit/Publish:** `YES (EXECUTE_WITH_APPROVAL)`',
      '',
      '## Original Text',
      '```text',
      original,
      '```',
      '',
      '## Proposed Text',
      '```text',
      proposed,
      '```',
      '',
      '## Factual Changes & Rationale',
      ...factualChanges.map((item) => `- ${item}`),
      `- **Rationale:** ${rationale}`,
      '',
      '## Next Step & Manual Fallback',
      manualFallbackNote,
      '',
    ].join('\n');

    fs.writeFileSync(draftPath, md, 'utf8');
  }

  return {
    field: options.field,
    originalText: original,
    proposedText: proposed,
    factualChanges,
    rationale,
    approvalRequired: true,
    manualFallbackNote,
    draftPath,
  };
}
