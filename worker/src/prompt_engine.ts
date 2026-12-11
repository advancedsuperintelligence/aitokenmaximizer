// AITokenMaximizer Prompt & Quota Breakage Engine
// License: 0BSD (code) / CC0-1.0 (data) - @advancedsuperintelligence

import { AgentTool, BudgetTier } from './types';

export interface QuotaPlanInput {
  tool: AgentTool;
  reset_window: 'lt-2h' | 'today-24h' | '2-3d' | 'mid-week';
  remaining_pct: number;
  plan_tier_usd: number;
  focus_mode: 'balanced' | 'personal-repos' | 'public-good-bounties' | 'save-runway';
  preferred_platform?: string;
}

export interface QuotaPlanOutput {
  mode: 'BURN_NOW' | 'PACED_HYBRID' | 'SAVE_RUNWAY';
  headline: string;
  urgency_badge: string;
  est_recoverable_tokens: number;
  est_recoverable_usd: number;
  recommended_tier: BudgetTier;
  recommended_bounty_categories: string[];
  master_audit_prompt: string;
  autopilot_schedule_recipe: string;
  local_cli_commands: string[];
}

export interface BreakageInput {
  monthly_spend_usd: number;
  typical_weekly_used_pct: number;
  window_waste_pct: number;
  context_bloat_tokens_per_turn: number;
  turns_per_week: number;
}

export interface BreakageReport {
  monthly_spend_usd: number;
  annual_spend_usd: number;
  weekly_unused_frac: number;
  window_frac: number;
  combined_evap_frac: number;
  combined_evap_pct: number;
  annual_evaporated_usd: number;
  annual_bloat_tokens: number;
  annual_bloat_waste_usd: number;
  total_recoverable_usd: number;
  effective_multiplier: number;
  annual_recoverable_tokens: number;
  headline: string;
  recommendations: string[];
  x_post_1_no_link: string;
  x_post_2_reply_link: string;
}

const VALID_TOOLS: ReadonlySet<AgentTool> = new Set([
  'antigravity',
  'claude-code',
  'codex',
  'cursor',
  'multi-agent',
]);

const VALID_RESET_WINDOWS: ReadonlySet<QuotaPlanInput['reset_window']> = new Set([
  'lt-2h',
  'today-24h',
  '2-3d',
  'mid-week',
]);

const VALID_FOCUS_MODES: ReadonlySet<QuotaPlanInput['focus_mode']> = new Set([
  'balanced',
  'personal-repos',
  'public-good-bounties',
  'save-runway',
]);

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeOrigin(origin?: string): string {
  const raw = (origin || 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev').trim();
  return raw.replace(/\/+$/, '') || 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev';
}

function mapPlatformToCategory(platform?: string): string | null {
  if (!platform) return null;
  const p = platform.toLowerCase().trim();
  if (p.includes('skybench') || p.includes('3d')) return '3d-worlds';
  if (p.includes('colossus') || p.includes('mech')) return 'mech-puzzles';
  if (p.includes('virtualcell') || p.includes('bio')) return 'open-biology';
  if (p.includes('openbounds') || p.includes('math')) return 'formal-math';
  if (p.includes('livingclassic') || p.includes('book')) return 'classic-books';
  if (p.includes('howeverythingworks') || p.includes('tech')) return 'tech-tree';
  if (p.includes('aitokenmaximizer') || p.includes('token') || p.includes('self')) return 'self-upgrade';
  return null;
}

function selectRecommendedCategories(
  mode: QuotaPlanOutput['mode'],
  focusMode: QuotaPlanInput['focus_mode'],
  preferredPlatform?: string
): string[] {
  let base: string[];
  if (focusMode === 'public-good-bounties' || mode === 'BURN_NOW') {
    base = ['3d-worlds', 'open-biology', 'formal-math', 'mech-puzzles', 'classic-books', 'tech-tree'];
  } else if (focusMode === 'personal-repos' || mode === 'SAVE_RUNWAY') {
    base = ['self-upgrade', 'tech-tree', 'formal-math'];
  } else {
    base = ['self-upgrade', 'open-biology', '3d-worlds', 'tech-tree', 'mech-puzzles'];
  }

  const preferredCat = mapPlatformToCategory(preferredPlatform);
  if (preferredCat) {
    return [preferredCat, ...base.filter((c) => c !== preferredCat)];
  }
  return base;
}

function buildToolSpecificProfile(
  tool: AgentTool,
  mode: QuotaPlanOutput['mode'],
  cleanOrigin: string
): {
  toolLabel: string;
  localCommands: string[];
  inspectionDirective: string;
  executionMechanics: string;
  autopilotRecipe: string;
} {
  const mcpUrl = `${cleanOrigin}/mcp`;
  const canonicalMcp = 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev/mcp';
  const mcpTarget = cleanOrigin === 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev'
    ? canonicalMcp
    : `${mcpUrl} (canonical: ${canonicalMcp})`;

  switch (tool) {
    case 'antigravity':
      return {
        toolLabel: 'Antigravity Agent IDE',
        localCommands: [
          'git status -sb ; git branch --list ; git log -n 5 --oneline',
          '/compact (run first if active session exceeds 40 turns to pin fresh prefix cache)',
          `/goal (arm bounded execution loop once menu choice 1-4 is confirmed)`,
          `/schedule (register recurring 6h pre-reset quota checkpoint with 8% reserve stop)`,
          `MCP Streamable HTTP endpoint: ${canonicalMcp}`,
        ],
        inspectionDirective:
          `Run an Antigravity local workspace scan across active repositories without touching secrets. ` +
          `Use flash or flash_lite scout subagents in read-only mode to map dirty branches, failing test suites, and TODO/FIXME hotspots while keeping the pro/inherit coordinator context compact via /compact. ` +
          `Connect to ${mcpTarget} if MCP tools are enabled to fetch live verified playbooks and ecosystem bounties.`,
        executionMechanics:
          `Fan out parallel subagents (flash/flash_lite scouts for file discovery and diff verification; pro/inherit coordinator for architecture and final merges), gate every commit with local unit/typecheck commands, and use /goal or /schedule for bounded pre-reset runs.`,
        autopilotRecipe:
          `Antigravity Pre-Reset Recipe: (1) Run /compact to shed stale tool outputs; (2) Use /schedule to trigger a pre-reset audit 4 hours before your weekly window resets; ` +
          `(3) Launch /goal with flash_lite scout subagents + pro/inherit coordinator on an isolated git branch; ` +
          `(4) Query ${canonicalMcp} tool list_bounties or execute local backlog items sequentially until all tests pass or remaining quota reaches the 8% safety reserve, then write HANDOFF_PRE_RESET.md.`,
      };

    case 'claude-code':
      return {
        toolLabel: 'Claude Code CLI',
        localCommands: [
          'npx ccusage@latest',
          'claude "/status"  # inspect current 5-hour block and 7-day quota reset clock',
          'claude "/cost"    # verify session token burn and prefix-cache hit ratio',
          'git status -sb && git worktree list',
          'test -f .claudeignore || printf "node_modules/\\ndist/\\nbuild/\\ncoverage/\\n*.lock\\n*.min.js\\n" > .claudeignore',
        ],
        inspectionDirective:
          `Inspect local usage telemetry via \`npx ccusage@latest\`, check \`/status\` and \`/cost\`, and audit \`.claudeignore\` plus \`CLAUDE.md\` for prefix-cache bloat. ` +
          `Dispatch read-only parallel Task subagents to scan open git branches, uncommitted diffs, failing tests, and high-leverage TODO/FIXME items without reading any .env or credential files.`,
        executionMechanics:
          `Enforce strict .claudeignore exclusions before heavy edits, keep CLAUDE.md static at the top of context to maximize prefix-cache hits, and fan out parallel Task subagents across independent modules with deterministic test verification.`,
        autopilotRecipe:
          `Claude Code Pre-Reset Recipe: (1) Run \`npx ccusage@latest\` and \`/status\` 3 hours prior to your 7-day hard reset; ` +
          `(2) Ensure \`.claudeignore\` excludes lockfiles, build artifacts, and vendor trees; ` +
          `(3) Create an isolated worktree (\`git worktree add ../pre-reset-burn -b chore/pre-reset-burn\`); ` +
          `(4) Run parallel Task subagents through ranked backlog or public-good bounty tasks until tests pass or quota hits the 8% safety reserve, writing HANDOFF_PRE_RESET.md.`,
      };

    case 'codex':
      return {
        toolLabel: 'Codex CLI',
        localCommands: [
          'git status -sb && git branch -v',
          'git grep -n -E "TODO|FIXME|HACK|XXX" -- ":!node_modules" ":!dist" ":!*.lock"',
          'codex --approval-mode auto-edit "Run local zero-trust backlog + test gate audit"',
        ],
        inspectionDirective:
          `Perform a local git repo backlog scan across tracked files only (ignoring build outputs, lockfiles, and all .env or secret files). ` +
          `Inventory uncommitted branches, skipped or missing tests, type errors, and high-ROI TODO/FIXME hotspots ready for a sandboxed test-gated execution loop.`,
        executionMechanics:
          `Operate inside a sandboxed git branch using a strict edit -> typecheck -> unit-test verification loop. Commit atomic verified checkpoints after each passing target and roll back any speculative diff that fails deterministic checks.`,
        autopilotRecipe:
          `Codex Sandboxed Pre-Reset Recipe: (1) Check remaining reset window locally; (2) Checkout branch \`chore/codex-pre-reset\`; ` +
          `(3) Execute a bounded sandboxed test-gated loop over ranked repo tasks or a verified ecosystem bounty from llms.txt; ` +
          `(4) Stop immediately upon reaching the 8% quota safety reserve or full test pass, emitting HANDOFF_PRE_RESET.md with exact diff stats.`,
      };

    case 'cursor':
      return {
        toolLabel: 'Cursor IDE / Composer',
        localCommands: [
          'test -f .cursorignore || printf "node_modules/\\ndist/\\n.next/\\ncoverage/\\n*.lock\\n*.map\\n" > .cursorignore',
          'ls -la .cursor/rules/ 2>/dev/null || true',
          'git status -sb && npm test --if-present',
        ],
        inspectionDirective:
          `Audit \`.cursorignore\` and \`.cursor/rules/*.mdc\` Composer rule pinning first so large lockfiles, sourcemaps, and generated bundles stop polluting every turn. ` +
          `Scan local git branches, failing tests, and TODO/FIXME hotspots using zero secrets and zero external credentials.`,
        executionMechanics:
          `Pin concise deterministic rules in \`.cursor/rules/\`, scope Composer file @-mentions only to target modules, and pair every code generation pass with local test runner verification (${mode === 'BURN_NOW' ? 'batching multi-file hardening passes before reset' : 'conserving fast-request runway'}).`,
        autopilotRecipe:
          `Cursor Pre-Reset Recipe: (1) Harden \`.cursorignore\` and pin static \`.cursor/rules/00-core.mdc\` rules; ` +
          `(2) Switch Composer to an isolated git branch prior to quota reset; ` +
          `(3) Run sequential local test-runner-verified passes across top backlog items or an open public-good bounty until quota reaches the 8% safety reserve, saving HANDOFF_PRE_RESET.md.`,
      };

    case 'multi-agent':
    default:
      return {
        toolLabel: 'Multi-Agent Worktree Fleet',
        localCommands: [
          'git status -sb && git worktree list',
          'git worktree add ../wt-hardening -b chore/wt-hardening',
          'git worktree add ../wt-bounty -b feat/wt-bounty',
        ],
        inspectionDirective:
          `Run a coordinator scan across local git repositories and worktrees with zero secrets and zero API keys. ` +
          `Partition independent modules, test gaps, and TODO/FIXME hotspots so worker agents can execute in isolated git worktrees without merge conflicts.`,
        executionMechanics:
          `Use a lean coordinator prompt plus isolated git worktrees per worker agent, requiring every worktree to pass deterministic lint, typecheck, and unit test gates before integration merge.`,
        autopilotRecipe:
          `Multi-Agent Worktree Pre-Reset Recipe: (1) Spawn isolated git worktrees for top local hardening tasks and one public-good ecosystem bounty; ` +
          `(2) Assign each worker strict file-ownership boundaries and deterministic test gates; ` +
          `(3) Coordinator merges only green worktrees, halts at the 8% quota safety reserve, cleans temporary worktrees, and writes HANDOFF_PRE_RESET.md.`,
      };
  }
}

export function buildQuotaAuditPlan(
  input: QuotaPlanInput,
  origin = 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev'
): QuotaPlanOutput {
  const cleanOrigin = normalizeOrigin(origin);
  const tool: AgentTool = VALID_TOOLS.has(input?.tool) ? input.tool : 'antigravity';
  const resetWindow: QuotaPlanInput['reset_window'] = VALID_RESET_WINDOWS.has(input?.reset_window)
    ? input.reset_window
    : 'today-24h';
  const remainingPct = clampNum(input?.remaining_pct, 0, 100, 50);
  const planTierUsd = clampNum(input?.plan_tier_usd, 5, 5000, 200);
  const focusMode: QuotaPlanInput['focus_mode'] = VALID_FOCUS_MODES.has(input?.focus_mode)
    ? input.focus_mode
    : 'balanced';
  const preferredPlatform = typeof input?.preferred_platform === 'string'
    ? input.preferred_platform.trim().slice(0, 80)
    : undefined;

  let mode: QuotaPlanOutput['mode'];
  if ((resetWindow === 'lt-2h' || resetWindow === 'today-24h') && remainingPct >= 20) {
    mode = 'BURN_NOW';
  } else if (
    remainingPct < 20 ||
    focusMode === 'save-runway' ||
    (resetWindow === 'mid-week' && remainingPct < 45)
  ) {
    mode = 'SAVE_RUNWAY';
  } else {
    mode = 'PACED_HYBRID';
  }

  const weeklyBudgetTokens = Math.max(250_000, Math.round(planTierUsd * 30_000));
  const weeklySliceUsd = planTierUsd / 4.33;

  let estRecoverableTokens: number;
  let estRecoverableUsd: number;
  let headline: string;
  let urgencyBadge: string;

  if (mode === 'BURN_NOW') {
    const deployableFrac = Math.max(0.08, (remainingPct - 8) / 100);
    estRecoverableTokens = Math.round(weeklyBudgetTokens * deployableFrac);
    estRecoverableUsd = Number((weeklySliceUsd * deployableFrac).toFixed(2));
    urgencyBadge = resetWindow === 'lt-2h'
      ? 'CRITICAL (<2H TO RESET): DEPLOY EXPIRING QUOTA NOW'
      : '24H RESET WINDOW: HIGH-ROI QUOTA SWEEP';
    headline = `${remainingPct}% of your $${planTierUsd}/mo quota expires soon: convert ~${estRecoverableTokens.toLocaleString('en-US')} tokens ($${estRecoverableUsd}) into verified commits and public-good artifacts before reset (keeping an 8% reserve).`;
  } else if (mode === 'SAVE_RUNWAY') {
    const compressionFrac = Math.max(0.14, Math.min(0.55, (remainingPct / 100) * 0.45 + 0.16));
    estRecoverableTokens = Math.round(weeklyBudgetTokens * compressionFrac);
    estRecoverableUsd = Number((weeklySliceUsd * compressionFrac).toFixed(2));
    urgencyBadge = 'SAVE RUNWAY: CACHE PINNING & CONTEXT DIET';
    headline = `Protect your ${remainingPct}% remaining runway: apply prefix-cache pinning, ignore-file hygiene, and scout-model routing to stretch effective output by ~${estRecoverableTokens.toLocaleString('en-US')} tokens ($${estRecoverableUsd}).`;
  } else {
    const hybridFrac = Math.max(0.18, (remainingPct * 0.52) / 100);
    estRecoverableTokens = Math.round(weeklyBudgetTokens * hybridFrac);
    estRecoverableUsd = Number((weeklySliceUsd * hybridFrac).toFixed(2));
    urgencyBadge = 'PACED HYBRID: COMPRESS FIRST, SHIP HIGH-ROI TARGETS';
    headline = `Balanced ${remainingPct}% quota pacing: trim per-turn context bloat first, then allocate ~${estRecoverableTokens.toLocaleString('en-US')} tokens ($${estRecoverableUsd}) across local milestones and verified ecosystem bounties.`;
  }

  let recommendedTier: BudgetTier;
  if (estRecoverableTokens >= 900_000) {
    recommendedTier = 'mega-1m';
  } else if (estRecoverableTokens >= 220_000) {
    recommendedTier = 'medium-250k';
  } else {
    recommendedTier = 'quick-50k';
  }

  const recommendedCategories = selectRecommendedCategories(mode, focusMode, preferredPlatform);
  const profile = buildToolSpecificProfile(tool, mode, cleanOrigin);

  const windowLabelMap: Record<QuotaPlanInput['reset_window'], string> = {
    'lt-2h': 'under 2 hours until hard quota reset',
    'today-24h': 'within 24 hours of hard quota reset',
    '2-3d': '2 to 3 days until quota reset',
    'mid-week': 'mid-week cycle (4+ days until reset)',
  };

  const preferredNote = preferredPlatform
    ? `\nPreferred Public-Good Platform Bias: Prioritize ${preferredPlatform} when ranking Option [3].`
    : '';

  const canonicalLlmsUrl = 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt';
  const llmsRef = cleanOrigin === 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev'
    ? canonicalLlmsUrl
    : `${canonicalLlmsUrl} (local mirror: ${cleanOrigin}/llms.txt)`;

  const opt1Tokens = Math.max(45_000, Math.round(estRecoverableTokens * 0.38)).toLocaleString('en-US');
  const opt2Tokens = Math.max(60_000, Math.round(estRecoverableTokens * 0.32)).toLocaleString('en-US');
  const opt3Tokens = Math.max(50_000, Math.round(estRecoverableTokens * 0.45)).toLocaleString('en-US');
  const opt4Tokens = Math.max(75_000, Math.round(estRecoverableTokens * 0.85)).toLocaleString('en-US');

  const masterAuditPrompt = [
    `# ZERO-TRUST LOCAL QUOTA AUDIT & HIGH-ROI ALLOCATION (${profile.toolLabel} | Mode: ${mode})`,
    `Context: Subscription tier $${planTierUsd}/mo | Remaining quota: ${remainingPct}% | Reset clock: ${windowLabelMap[resetWindow]} | Focus: ${focusMode}.${preferredNote}`,
    ``,
    `STRICT ZERO-TRUST & PRIVACY BOUNDARY (MANDATORY):`,
    `- Operate 100% locally inside my authenticated workspace. Do NOT read, echo, upload, or touch .env files, API keys, OAuth tokens, SSH keys, or browser/session cookies.`,
    `- Never scrape web billing dashboards or share credentials. Keep an 8% quota safety reserve for urgent hotfixes.`,
    ``,
    `## STEP 1: Local Zero-Trust Inspection (0 secrets / 0 network keys)`,
    `1. ${profile.inspectionDirective}`,
    `2. Inspect open git workspaces, uncommitted branches, stashes, failing or missing unit/E2E tests, and high-leverage TODO/FIXME hotspots.`,
    `3. Check context-hygiene files (.gitignore, .claudeignore, .cursorignore, large lockfiles, unpinned dynamic timestamps in agent instructions) and report estimated per-turn token waste.`,
    `4. Summarize findings in a compact 6-line readiness scorecard showing repo health, context-diet quick wins, and deployable budget before the 8% safety reserve.`,
    ``,
    `## STEP 2: Present a 4-Choice Ranked High-ROI Token Allocation Menu`,
    `Rank the following 4 execution tracks for my exact workspace state, showing concrete target files, estimated token burn, expected duration, and deterministic pass/fail verification criteria:`,
    ``,
    `[1] Ship highest-leverage unfinished feature/refactor in local repo with full unit/E2E verification`,
    `    - Est. burn: ~${opt1Tokens} tokens | Gate: zero type errors, clean diff on feature branch, 100% deterministic unit/E2E test pass.`,
    `[2] Deep parallel hardening sweep (security audit, edge-case tests, mobile overflow & Lighthouse perf pass)`,
    `    - Est. burn: ~${opt2Tokens} tokens | Gate: OWASP input/XSS check, regression tests added for top 3 fragile paths, zero horizontal overflow at 375px/768px/1440px, and performance budget verification.`,
    `[3] Claim a verified Public-Good Ecosystem Bounty via ${llmsRef} (SkyBench 3D worlds, COLOSSUS mech chambers, VirtualCellAtHome biology evals, OpenBounds math bounds, LivingClassicBooks editions, HowEverythingWorksAtHome mechanisms, or AITokenMaximizer benchmarks)`,
    `    - Est. burn: ~${opt3Tokens} tokens (tier: ${recommendedTier}; top categories: ${recommendedCategories.slice(0, 3).join(', ')}) | Gate: pass the target platform's deterministic verify_endpoint check and log a CC0-1.0 burn receipt.`,
    `[4] Arm a bounded Pre-Reset Autopilot loop that executes items sequentially until tests pass or quota hits 8% safety reserve, writing a clean handoff artifact`,
    `    - Est. burn: up to ~${opt4Tokens} tokens | Mechanics: ${profile.executionMechanics} Write HANDOFF_PRE_RESET.md summarizing commits, test evidence, and remaining reserve.`,
    ``,
    `## STEP 3: Await Single-Keystroke Dispatch`,
    `End your audit report with this exact prompt and wait (or execute immediately if I already appended AUTO):`,
    `Reply 1, 2, 3, 4, or AUTO to execute immediately.`,
  ].join('\n');

  return {
    mode,
    headline,
    urgency_badge: urgencyBadge,
    est_recoverable_tokens: estRecoverableTokens,
    est_recoverable_usd: estRecoverableUsd,
    recommended_tier: recommendedTier,
    recommended_bounty_categories: recommendedCategories,
    master_audit_prompt: masterAuditPrompt,
    autopilot_schedule_recipe: profile.autopilotRecipe,
    local_cli_commands: profile.localCommands,
  };
}

export function calculateBreakageReport(
  input: BreakageInput,
  origin = 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev'
): BreakageReport {
  const cleanOrigin = normalizeOrigin(origin);
  const monthly_spend_usd = clampNum(input?.monthly_spend_usd, 0, 25_000, 200);
  const typical_weekly_used_pct = clampNum(input?.typical_weekly_used_pct, 0, 100, 58);
  const window_waste_pct = clampNum(input?.window_waste_pct, 0, 100, 22);
  const context_bloat_tokens_per_turn = clampNum(input?.context_bloat_tokens_per_turn, 0, 500_000, 18_000);
  const turns_per_week = clampNum(input?.turns_per_week, 0, 20_000, 180);

  const annual_spend_usd = Math.round(monthly_spend_usd * 12);
  const weekly_unused_frac = Math.max(0, (100 - typical_weekly_used_pct) / 100);
  const window_frac = Math.max(0, Math.min(0.6, window_waste_pct / 100));
  const combined_evap_frac = Math.min(0.82, weekly_unused_frac * 0.78 + window_frac * 0.35);
  const annual_evaporated_usd = Math.round(annual_spend_usd * combined_evap_frac);
  const annual_bloat_tokens = Math.round(context_bloat_tokens_per_turn * turns_per_week * 52);
  const annual_bloat_waste_usd = Math.round(
    Math.min(annual_spend_usd * 0.65, (annual_bloat_tokens / 1_000_000) * 4.5)
  );
  const total_recoverable_usd = annual_evaporated_usd + annual_bloat_waste_usd;
  const effective_multiplier = Number(
    (1 + (total_recoverable_usd / Math.max(120, annual_spend_usd)) * 2.2).toFixed(2)
  );
  const annual_recoverable_tokens = Math.round(
    (annual_evaporated_usd / 8.5) * 1_000_000 + annual_bloat_tokens * 0.62
  );
  const combined_evap_pct = Math.round(combined_evap_frac * 100);

  const headline =
    `Out of $${annual_spend_usd.toLocaleString('en-US')}/yr in AI coding subscriptions, ~$${annual_evaporated_usd.toLocaleString('en-US')}/yr evaporates at hard reset boundaries and ~$${annual_bloat_waste_usd.toLocaleString('en-US')}/yr burns on avoidable prefix-cache bloat (${effective_multiplier}x effective compute multiplier available).`;

  const recommendations = [
    `Pin static system rules at the top of CLAUDE.md / AGENTS.md / .cursor/rules and exclude lockfiles to reclaim ~${Math.round(annual_bloat_tokens * 0.62).toLocaleString('en-US')} wasted context tokens/yr.`,
    `Run a 24-hour pre-reset local audit loop every week to convert ~$${annual_evaporated_usd.toLocaleString('en-US')}/yr of expiring subscription quota into verified repo commits or CC0-1.0 public-good bounties.`,
    `Route file discovery and grep scans to fast scout subagents while reserving frontier reasoning quota for architecture decisions and failing test fixes.`,
  ];

  const monthlyLabel = Math.round(monthly_spend_usd);
  let xPost1 =
    `Devs on a $${monthlyLabel}/mo AI coding plan lose ~$${total_recoverable_usd}/yr to 7-day hard resets ($${annual_evaporated_usd}) + prefix-cache bloat ($${annual_bloat_waste_usd}). Reclaim ${effective_multiplier}x effective compute on the same plan with AITokenMaximizer (link in reply).`;

  // Enforce strict X-algorithm zero-link / zero-domain / <=275 char rule
  xPost1 = xPost1
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bhttp\b/gi, '')
    .replace(/\.(dev|com|io|org|net|ai)\b/gi, '');
  if (xPost1.length > 275) {
    xPost1 =
      `$${monthlyLabel}/mo AI coding plans lose ~$${total_recoverable_usd}/yr to 7-day hard resets ($${annual_evaporated_usd}) + prefix-cache bloat ($${annual_bloat_waste_usd}) = ${effective_multiplier}x compute left on the table. Audit yours with AITokenMaximizer (link in reply).`.slice(
        0,
        275
      );
  }

  let xPost2 =
    `Run the free Breakage Calculator + Pre-Reset Quota Router here (0 API keys, 0 logins, local CLI prompts + /mcp agent support): ${cleanOrigin}`;
  if (xPost2.length > 275) {
    xPost2 = `0 API keys, 0 logins, local CLI prompts + /mcp agent support: ${cleanOrigin}`.slice(0, 275);
  }

  return {
    monthly_spend_usd,
    annual_spend_usd,
    weekly_unused_frac: Number(weekly_unused_frac.toFixed(4)),
    window_frac: Number(window_frac.toFixed(4)),
    combined_evap_frac: Number(combined_evap_frac.toFixed(4)),
    combined_evap_pct,
    annual_evaporated_usd,
    annual_bloat_tokens,
    annual_bloat_waste_usd,
    total_recoverable_usd,
    effective_multiplier,
    annual_recoverable_tokens,
    headline,
    recommendations,
    x_post_1_no_link: xPost1,
    x_post_2_reply_link: xPost2,
  };
}
