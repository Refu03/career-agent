import type { LoadedProjectConfig } from './config.js';
import { StructuredLogger } from './logger.js';
import { PermissionGate } from './permissions.js';
import { discoverSkills } from './skills.js';
import type { ActionType, PermissionMode, SkillSummary } from './types.js';

export interface RoutePlan {
  intent: string;
  agentId: string;
  agentName: string;
  selectedSkills: SkillSummary[];
  mode: PermissionMode;
  requiredAction: ActionType;
  permitted: boolean;
  reason: string;
}

const INTENT_ROUTING: Array<{
  keywords: string[];
  agentId: string;
  skillIds: string[];
  defaultAction: ActionType;
}> = [
  {
    keywords: ['linkedin', 'headline', 'about', 'post', 'networking', 'connection'],
    agentId: 'linkedin-agent',
    skillIds: [
      '01-linkedin-profile-auditor',
      '02-linkedin-profile-optimization',
      '03-linkedin-content-strategist',
      '04-linkedin-networking-intelligence',
    ],
    defaultAction: 'local_read',
  },
  {
    keywords: ['resume', 'cv', 'ats', 'keyword', 'recruiter'],
    agentId: 'linkedin-agent',
    skillIds: ['05-recruiter-keyword-intelligence', '07-resume-engineering'],
    defaultAction: 'create_draft',
  },
  {
    keywords: ['github', 'readme', 'repository', 'repo', 'profile', 'pr'],
    agentId: 'github-agent',
    skillIds: [
      '08-github-profile-optimization',
      '09-github-repository-auditor',
      '10-github-readme-engineer',
    ],
    defaultAction: 'local_read',
  },
  {
    keywords: [
      'quant',
      'black-scholes',
      'binomial',
      'monte carlo',
      'portfolio',
      'stochastic',
      'econometrics',
      'statistics',
      'python',
      'chart',
      'plot',
    ],
    agentId: 'quantitative-agent',
    skillIds: [
      '11-python-engineering',
      '12-quantitative-finance-researcher',
      '13-financial-mathematics-engineer',
      '14-statistical-analysis-engineer',
      '15-data-visualization-engineer',
    ],
    defaultAction: 'local_write',
  },
  {
    keywords: ['research', 'career', 'firm', 'bank', 'hedge fund', 'strategy'],
    agentId: 'research-agent',
    skillIds: ['06-career-strategy-analyst', '20-research-intelligence-agent'],
    defaultAction: 'research_query',
  },
  {
    keywords: ['review', 'test', 'qa', 'security', 'lint', 'docs', 'architecture'],
    agentId: 'quality-agent',
    skillIds: [
      '16-software-architecture-engineer',
      '17-code-review-engineer',
      '18-testing-quality-assurance',
      '19-technical-documentation-engineer',
    ],
    defaultAction: 'local_read',
  },
];

export class CareerOrchestrator {
  readonly config: LoadedProjectConfig;
  readonly gate: PermissionGate;
  readonly logger: StructuredLogger;
  private readonly skillsById: Map<string, SkillSummary>;

  constructor(
    config: LoadedProjectConfig,
    options?: { mode?: PermissionMode; logger?: StructuredLogger },
  ) {
    this.config = config;
    this.gate = new PermissionGate(config.permissions, options?.mode);
    this.logger = options?.logger ?? new StructuredLogger(config.agent.orchestrator.log_level);
    this.skillsById = new Map(discoverSkills(config).map((s) => [s.id, s]));
  }

  route(intent: string, overrideAction?: ActionType): RoutePlan {
    const lower = intent.toLowerCase();
    const matched =
      INTENT_ROUTING.find((entry) => entry.keywords.some((kw) => lower.includes(kw))) ??
      INTENT_ROUTING[4]!;

    const agent = this.config.agent.agents.find((a) => a.id === matched.agentId) ?? {
      id: 'orchestrator',
      name: 'Career Orchestrator',
    };

    const selectedSkills = matched.skillIds
      .map((id) => this.skillsById.get(id))
      .filter((s): s is SkillSummary => Boolean(s));

    const requiredAction = overrideAction ?? matched.defaultAction;
    const decision = this.gate.evaluate(requiredAction);

    this.logger.info('orchestrator.route', {
      agentId: agent.id,
      skillCount: selectedSkills.length,
      requiredAction,
      permitted: decision.allowed,
      mode: decision.mode,
    });

    return {
      intent,
      agentId: agent.id,
      agentName: agent.name,
      selectedSkills,
      mode: decision.mode,
      requiredAction,
      permitted: decision.allowed,
      reason: decision.reason,
    };
  }
}
