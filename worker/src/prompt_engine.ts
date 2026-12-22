// AITokenMaximizer Prompt & Quota Breakage Engine
// License: 0BSD (code) / CC0-1.0 (data) - @advancedsuperintelligence

import { AgentTool, BudgetTier } from "./types";

export type ResetWindow = "lt-15m" | "lt-2h" | "today-24h" | "2-3d" | "mid-week";

export type WebDeliverableTarget =
  | "skybench-3d-html"
  | "colossus-chamber-html"
  | "openbounds-math"
  | "playbook-json"
  | "livingclassics-json"
  | "media-burst";

export interface QuotaPlanInput {
  tool: AgentTool;
  reset_window: ResetWindow;
  remaining_pct: number;
  plan_tier_usd: number;
  focus_mode: "balanced" | "personal-repos" | "public-good-bounties" | "save-runway";
  preferred_platform?: string;
  parallel_tabs?: number;
  web_deliverable?: WebDeliverableTarget;
}

export interface QuotaPlanOutput {
  mode: "BURN_NOW" | "PACED_HYBRID" | "SAVE_RUNWAY";
  headline: string;
  urgency_badge: string;
  est_recoverable_tokens: number;
  est_recoverable_usd: number;
  recommended_tier: BudgetTier;
  recommended_bounty_categories: string[];
  master_audit_prompt: string;
  autopilot_schedule_recipe: string;
  local_cli_commands: string[];
  is_one_shot?: boolean;
  parallel_tabs?: number;
  web_deliverable?: WebDeliverableTarget;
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
  "web-chat",
  "antigravity",
  "claude-code",
  "codex",
  "cursor",
  "multi-agent",
]);

const VALID_RESET_WINDOWS: ReadonlySet<ResetWindow> = new Set([
  "lt-15m",
  "lt-2h",
  "today-24h",
  "2-3d",
  "mid-week",
]);

const VALID_FOCUS_MODES: ReadonlySet<QuotaPlanInput["focus_mode"]> = new Set([
  "balanced",
  "personal-repos",
  "public-good-bounties",
  "save-runway",
]);

const VALID_WEB_DELIVERABLES: ReadonlySet<WebDeliverableTarget> = new Set([
  "skybench-3d-html",
  "colossus-chamber-html",
  "openbounds-math",
  "playbook-json",
  "livingclassics-json",
  "media-burst",
]);

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeOrigin(origin?: string): string {
  const raw = (origin || "https://aitokenmaximizer.advancedsuperintelligence.workers.dev").trim();
  return raw.replace(/\/+$/, "") || "https://aitokenmaximizer.advancedsuperintelligence.workers.dev";
}

function mapPlatformToCategory(platform?: string): string | null {
  if (!platform) return null;
  const p = platform.toLowerCase().trim();
  if (p.includes("skybench") || p.includes("3d")) return "3d-worlds";
  if (p.includes("colossus") || p.includes("mech")) return "mech-puzzles";
  if (p.includes("virtualcell") || p.includes("bio")) return "open-biology";
  if (p.includes("openbounds") || p.includes("math")) return "formal-math";
  if (p.includes("livingclassic") || p.includes("book")) return "classic-books";
  if (p.includes("howeverythingworks") || p.includes("tech")) return "tech-tree";
  if (p.includes("aitokenmaximizer") || p.includes("token") || p.includes("self")) return "self-upgrade";
  return null;
}

function selectRecommendedCategories(
  mode: QuotaPlanOutput["mode"],
  focusMode: QuotaPlanInput["focus_mode"],
  preferredPlatform?: string
): string[] {
  let base: string[];
  if (focusMode === "public-good-bounties" || mode === "BURN_NOW") {
    base = ["3d-worlds", "open-biology", "formal-math", "mech-puzzles", "classic-books", "tech-tree"];
  } else if (focusMode === "personal-repos" || mode === "SAVE_RUNWAY") {
    base = ["self-upgrade", "tech-tree", "formal-math"];
  } else {
    base = ["self-upgrade", "open-biology", "3d-worlds", "tech-tree", "mech-puzzles"];
  }

  const preferredCat = mapPlatformToCategory(preferredPlatform);
  if (preferredCat) {
    return [preferredCat, ...base.filter((c) => c !== preferredCat)];
  }
  return base;
}

function buildWebDeliverableInlineSpec(
  target: WebDeliverableTarget,
  parallelTabs: number
): {
  title: string;
  fenceLang: string;
  bountySlug: string;
  requirements: string[];
  tabVariants: string[];
} {
  switch (target) {
    case "colossus-chamber-html":
      return {
        title: "COLOSSUS Traversable Clockwork Gear & Escapement Chamber (Single-File 3D HTML)",
        fenceLang: "html",
        bountySlug: "colossus-clockwork-limb-chamber",
        requirements: [
          "Emit a single complete, self-contained <!DOCTYPE html> file (<120 KB) rendering a 60 FPS interactive 3D mechanical puzzle chamber using pure WebGL2 or CDN Three.js (https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js) with zero external images, audio files, or binary GLBs.",
          "Model interlocking spur and planetary brass/steel gears obeying exact angular velocity kinematics (omega_out = -omega_in * N_in / N_out), movable clutch levers, and reciprocating counterweight pistons.",
          "Include mouse/touch orbit camera controls, clickable/keyboard lever toggles (keys 1-4 + on-screen touch buttons for mobile), live RPM/torque telemetry HUD, and a deterministic solve-state banner when all 3 lock rings align.",
          "Synthesize mechanical ratchet clicks and steam release sound effects purely via Web Audio API oscillators and filtered noise buffers.",
        ],
        tabVariants: [
          "Tab 1: Planetary Gyroscope Core Chamber (3-ring brass gimbal alignment puzzle)",
          "Tab 2: Hydraulic Forearm Counterweight & Cam Catwalk Chamber",
          "Tab 3: Escapement Pendulum & Ratchet Differential Vault",
          "Tab 4: Steam Manifold Pressure-Routing & Drive-Clutch Chamber",
        ].slice(0, Math.max(1, parallelTabs)),
      };

    case "openbounds-math":
      return {
        title: "OpenBounds Machine-Verified Extremal Combinatorics Proof / Witness Certificate (Lean 4)",
        fenceLang: "lean",
        bountySlug: "openbounds-lean4-lower-bound-construction",
        requirements: [
          "Emit a single complete, self-contained Lean 4 formal proof module using pure core Lean 4 (Int / Nat / List + omega / induction tactics, zero external Mathlib download required so it compiles in <2 seconds).",
          "Contain ZERO `sorry` axioms, ZERO `admit` placeholders, and ZERO unproven postulates.",
          "Define a crisp extremal combinatorics predicate (such as Sidon B_2 sequences, Golomb ruler pairwise difference distinctness, sum-free Schur partitions, or modular affine difference sets) and prove at least 4 structural and counting bound theorems end-to-end.",
          "Include clear doc-comments stating the exact verification command (`lean ModuleName.lean`) and mathematical significance.",
        ],
        tabVariants: [
          "Tab 1: Sidon B_2 Set Difference Injectivity, Affine Pullback & Elementary Quadratic Bound",
          "Tab 2: Modular Golomb Ruler Difference Distinctness & Reflection Symmetry Invariance",
          "Tab 3: Sum-Free Set Partition (Schur Number) Dilation & Pigeonhole Obstruction Lemmas",
          "Tab 4: Constant-Weight Binary Code Hamming Distance & Johnson Bound Core Inequalities",
        ].slice(0, Math.max(1, parallelTabs)),
      };

    case "playbook-json":
      return {
        title: "AITokenMaximizer Benchmarked 50-Turn Token-Compression Playbook Pack (JSON)",
        fenceLang: "json",
        bountySlug: "aitokenmaximizer-verified-playbook-benchmark",
        requirements: [
          "Emit a single valid JSON object containing a `playbooks` array of 3 deeply engineered, distinct 50-turn coding-agent token compression playbooks.",
          "Each playbook object MUST include: `title` (10-120 chars), `tagline` (20-240 chars), `category` (one of: cache-pinning, context-diet, model-routing, mcp-hygiene, parallel-batching, reset-automation), `tools` (array from: web-chat, antigravity, claude-code, codex, cursor, multi-agent), `before_tokens_50t` (integer >= 250000), `after_tokens_50t` (integer < before_tokens_50t), `reduction_pct` (exact integer matching round((1 - after/before)*100)), `cache_hit_gain_pct` (0-95), `mechanism` (detailed causal transformer KV-cache / context growth analysis), `rule_snippet` (copy-pasteable rule >= 120 chars), `verification_note`, and `author_handle` ('@community').",
          "Use strictly ASCII hyphens (`-`) rather than punctuation dashes, and ensure 100% mathematical consistency between before_tokens_50t, after_tokens_50t, and reduction_pct.",
        ],
        tabVariants: [
          "Tab 1: KV Prefix-Cache Pinning & Volatile Header Isolation Playbooks",
          "Tab 2: Subagent Model-Tier Routing & Zero-Prose JSON Return Contracts",
          "Tab 3: Lazy Tool Schema Discovery & Local Script Offloading (>20KB Data)",
          "Tab 4: Parallel Browser Tab / Worktree Pre-Reset Quota Sweep Automation",
        ].slice(0, Math.max(1, parallelTabs)),
      };

    case "livingclassics-json":
      return {
        title: "LivingClassicBooks Spoiler-Gated Character Graph & Chronology Companion Pack (JSON)",
        fenceLang: "json",
        bountySlug: "livingclassics-character-graph-timeline",
        requirements: [
          "Emit a single valid CC0-1.0 JSON object enriching a major public-domain Project Gutenberg classic (such as Sherlock Holmes: A Study in Scarlet, Pride and Prejudice, Frankenstein, Moby-Dick, or Twenty Thousand Leagues Under the Seas).",
          "Include top-level keys: `book_slug`, `title`, `author`, `gutenberg_id`, `chapter_count`, `characters` (at least 12 characters, each with `id`, `canonical_name`, `aliases`, `first_chapter` integer gate, `spoiler_safe_intro`, and `relationships` array gated by `reveal_chapter`), `timeline` (at least 15 chronological events gated by `chapter`), and `socratic_study_questions` (8 chapter-anchored synthesis questions).",
          "Enforce strict spoiler monotonicity: no entry gated at chapter N may reveal plot twists from chapters > N. Use clean ASCII punctuation throughout.",
        ],
        tabVariants: [
          "Tab 1: Frankenstein (Mary Shelley) - Frame-Narrative Chronology & Character Graph",
          "Tab 2: Twenty Thousand Leagues Under the Seas (Jules Verne) - Route Coordinates & Specimen Ledger",
          "Tab 3: Pride and Prejudice (Jane Austen) - Estate Social Graph & Chapter-Gated Epistolary Timeline",
          "Tab 4: The Time Machine (H.G. Wells) - Epoch Chronology & First-Principles Socratic Guide",
        ].slice(0, Math.max(1, parallelTabs)),
      };

    case "media-burst":
      return {
        title: "Separate Daily Media Quota Burst: SkyBench & COLOSSUS PBR Concept Plates + Veo Camera Scripts",
        fenceLang: "json",
        bountySlug: "skybench-featherweight-shader-diorama",
        requirements: [
          "Remember that paid browser/mobile AI plans include SEPARATE daily media pools (Nano Banana 3: 50 to 1,000 images/day; Veo / Sora: 3 to 5 videos/day) that reset on their own daily clock independent of text quota.",
          " First, if image generation is available in this chat turn, generate 1 flagship widescreen (16:9) golden-hour industrial sci-fi concept plate of a giant brass-and-titanium clockwork reactor harbor right now.",
          "Second, emit a single structured JSON production pack containing 8 copy-pasteable ultra-detailed prompts (6 Nano Banana 3 seamless PBR material / isometric diorama plates + 2 Veo / Sora 5-second physically plausible camera move scripts) ready to fire across your remaining daily media allowance.",
        ],
        tabVariants: [
          "Tab 1: Golden-Hour Titan Compute Foundry & Clockwork Reactor Exterior Plates",
          "Tab 2: COLOSSUS Interior Brass Planetary Gear & Steam Gyroscope Cutaways",
          "Tab 3: SkyBench Floating Low-Poly Canyon Glider & Bioluminescent Reef Biomes",
          "Tab 4: Seamless Tileable Brushed Titanium, Anisotropic Brass & Engraved Slate PBR Maps",
        ].slice(0, Math.max(1, parallelTabs)),
      };

    case "skybench-3d-html":
    default:
      return {
        title: "SkyBench Playable Zero-Asset 3D WebGL Arcade World (Single-File HTML)",
        fenceLang: "html",
        bountySlug: "skybench-zero-asset-webgl-arcade",
        requirements: [
          "Emit a single complete, self-contained <!DOCTYPE html> playable 3D WebGL2 / Three.js game (<120 KB) using pure procedural geometry and procedural Web Audio synthesis (zero external image, audio, or 3D model URLs; you may use inline WebGL2 or https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js).",
          "Build a complete playable spatial challenge (canyon ring-glider, orbital grapple course, or kinetic pinball arena) with deterministic seeded PRNG level generation, smooth 60 FPS delta-time physics, collision detection, combo/score + FPS telemetry HUD, and 1-click restart.",
          "Support both desktop keyboard/mouse AND mobile touch controls (`0px` horizontal overflow on 360px mobile and 1440px desktop viewports).",
          "Synthesize thruster hum, wind, collision impacts, and checkpoint chimes via Web Audio API oscillators/filters unlocked on first user tap/key.",
        ],
        tabVariants: [
          "Tab 1: Canyon Thermal Ring-Glider 3D (Seeded Procedural Arches + Wind Updrafts)",
          "Tab 2: Orbital Tether & Zero-G Asteroid Grapple Time-Trial 3D",
          "Tab 3: Titan Harbor Kinetic Bumper & Multiball Reactor Arena 3D",
          "Tab 4: Procedural Voxel Lighthouse & Storm-Wave Buoyancy Navigator 3D",
        ].slice(0, Math.max(1, parallelTabs)),
      };
  }
}

function buildToolSpecificProfile(
  tool: AgentTool,
  mode: QuotaPlanOutput["mode"],
  cleanOrigin: string,
  parallelTabs: number,
  webDeliverable: WebDeliverableTarget
): {
  toolLabel: string;
  localCommands: string[];
  inspectionDirective: string;
  executionMechanics: string;
  autopilotRecipe: string;
} {
  if (tool === "web-chat") {
    const spec = buildWebDeliverableInlineSpec(webDeliverable, parallelTabs);
    return {
      toolLabel: "Web / Phone Chat AI (Gemini Web, ChatGPT, Claude.ai)",
      localCommands: [
        "1. Check Siloed Web Meter: Gemini Web -> https://gemini.google.com/usage (Sidebar -> Settings -> Usage Limits) | Claude Web -> https://claude.ai/settings/usage",
        `2. Multi-Tab Parallel Multiplier: Open ${parallelTabs} parallel browser tabs (or mobile chat threads) and paste this 1-shot prompt into each (assigning Tab Variant 1..${parallelTabs}).`,
        "3. Anti-Throttle Guard: Keep streaming Canvas/code tabs visible or pinned until generation finishes so Chrome/mobile background throttling never drops an in-flight stream!",
        "4. Separate Daily Media Pool: Burn unused Nano Banana 3 images (50-1,000/day) & Veo/Sora clips (3-5/day) before their independent daily reset.",
        `5. Harvest & Host in 1 Click: Paste the AI reply into ${cleanOrigin}/burn (#sec-web-ingest) to extract your file, live-preview it, and publish a permanent /artifact/:id URL!`,
      ],
      inspectionDirective: `Self-contained browser/mobile sandbox synthesis targeting ${spec.title}.`,
      executionMechanics: `1-Shot immediate Turn-1 full-file synthesis across ${parallelTabs} parallel browser tabs with paste-back extraction to ${cleanOrigin}/burn.`,
      autopilotRecipe:
        `Web & Phone Pre-Reset Playbook: (1) Open your web usage meter (gemini.google.com/usage or claude.ai/settings/usage) 20 minutes before your 5-hour or weekly window resets; ` +
        `(2) Spawn ${parallelTabs} parallel browser tabs and fire 1-Shot Full-Throttle prompts (no 2-turn menu delay!) keeping tabs foregrounded until completion; ` +
        `(3) Spend separate daily Nano Banana / Veo / Sora media allowances on PBR textures or concept plates; ` +
        `(4) Paste each completed chat output into ${cleanOrigin}/burn to publish a live sandboxed /artifact/:id URL and log your CC0-1.0 Burn Receipt.`,
    };
  }

  const mcpUrl = `${cleanOrigin}/mcp`;
  const canonicalMcp = "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/mcp";
  const mcpTarget =
    cleanOrigin === "https://aitokenmaximizer.advancedsuperintelligence.workers.dev"
      ? canonicalMcp
      : `${mcpUrl} (canonical: ${canonicalMcp})`;

  switch (tool) {
    case "antigravity":
      return {
        toolLabel: "Antigravity Agent IDE",
        localCommands: [
          "git status -sb ; git branch --list ; git log -n 5 --oneline",
          "/compact (run first if active session exceeds 40 turns to pin fresh prefix cache)",
          "/goal (arm bounded execution loop once menu choice 1-4 is confirmed)",
          "/schedule (register recurring 6h pre-reset quota checkpoint with 8% reserve stop)",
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
          `(4) Query ${canonicalMcp} tool optimize_knapsack_burn or list_bounties and execute items sequentially until all tests pass or remaining quota reaches the 8% safety reserve, then write HANDOFF_PRE_RESET.md.`,
      };

    case "claude-code":
      return {
        toolLabel: "Claude Code CLI",
        localCommands: [
          "npx ccusage@latest",
          'claude "/status"  # inspect current 5-hour block and 7-day quota reset clock',
          'claude "/cost"    # verify session token burn and prefix-cache hit ratio',
          "git status -sb && git worktree list",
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

    case "codex":
      return {
        toolLabel: "Codex CLI",
        localCommands: [
          "git status -sb && git branch -v",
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

    case "cursor":
      return {
        toolLabel: "Cursor IDE / Composer",
        localCommands: [
          'test -f .cursorignore || printf "node_modules/\\ndist/\\n.next/\\ncoverage/\\n*.lock\\n*.map\\n" > .cursorignore',
          "ls -la .cursor/rules/ 2>/dev/null || true",
          "git status -sb && npm test --if-present",
        ],
        inspectionDirective:
          `Audit \`.cursorignore\` and \`.cursor/rules/*.mdc\` Composer rule pinning first so large lockfiles, sourcemaps, and generated bundles stop polluting every turn. ` +
          `Scan local git branches, failing tests, and TODO/FIXME hotspots using zero secrets and zero external credentials.`,
        executionMechanics:
          `Pin concise deterministic rules in \`.cursor/rules/\`, scope Composer file @-mentions only to target modules, and pair every code generation pass with local test runner verification (${mode === "BURN_NOW" ? "batching multi-file hardening passes before reset" : "conserving fast-request runway"}).`,
        autopilotRecipe:
          `Cursor Pre-Reset Recipe: (1) Harden \`.cursorignore\` and pin static \`.cursor/rules/00-core.mdc\` rules; ` +
          `(2) Switch Composer to an isolated git branch prior to quota reset; ` +
          `(3) Run sequential local test-runner-verified passes across top backlog items or an open public-good bounty until quota reaches the 8% safety reserve, saving HANDOFF_PRE_RESET.md.`,
      };

    case "multi-agent":
    default:
      return {
        toolLabel: "Multi-Agent Worktree Fleet",
        localCommands: [
          "git status -sb && git worktree list",
          "git worktree add ../wt-hardening -b chore/wt-hardening",
          "git worktree add ../wt-bounty -b feat/wt-bounty",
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
  origin = "https://aitokenmaximizer.advancedsuperintelligence.workers.dev"
): QuotaPlanOutput {
  const cleanOrigin = normalizeOrigin(origin);
  const tool: AgentTool = VALID_TOOLS.has(input?.tool) ? input.tool : "antigravity";
  const resetWindow: ResetWindow = VALID_RESET_WINDOWS.has(input?.reset_window)
    ? input.reset_window
    : "today-24h";
  const remainingPct = clampNum(input?.remaining_pct, 0, 100, 50);
  const planTierUsd = clampNum(input?.plan_tier_usd, 5, 5000, 200);
  const focusMode: QuotaPlanInput["focus_mode"] = VALID_FOCUS_MODES.has(input?.focus_mode)
    ? input.focus_mode
    : "balanced";
  const preferredPlatform =
    typeof input?.preferred_platform === "string"
      ? input.preferred_platform.trim().slice(0, 80)
      : undefined;
  const parallelTabs = Math.round(
    clampNum(input?.parallel_tabs, 1, 6, tool === "web-chat" ? 3 : 2)
  );
  const webDeliverable: WebDeliverableTarget = VALID_WEB_DELIVERABLES.has(
    input?.web_deliverable as WebDeliverableTarget
  )
    ? (input.web_deliverable as WebDeliverableTarget)
    : "skybench-3d-html";

  let mode: QuotaPlanOutput["mode"];
  if (
    (resetWindow === "lt-15m" && remainingPct >= 10) ||
    ((resetWindow === "lt-2h" || resetWindow === "today-24h") && remainingPct >= 20)
  ) {
    mode = "BURN_NOW";
  } else if (
    remainingPct < 20 ||
    focusMode === "save-runway" ||
    (resetWindow === "mid-week" && remainingPct < 45)
  ) {
    mode = "SAVE_RUNWAY";
  } else {
    mode = "PACED_HYBRID";
  }

  const weeklyBudgetTokens = Math.max(250_000, Math.round(planTierUsd * 30_000));
  const weeklySliceUsd = planTierUsd / 4.33;

  let estRecoverableTokens: number;
  let estRecoverableUsd: number;
  let headline: string;
  let urgencyBadge: string;

  if (mode === "BURN_NOW") {
    const reserveFloor = tool === "web-chat" && resetWindow === "lt-15m" ? 0 : 8;
    const deployableFrac = Math.max(0.08, (remainingPct - reserveFloor) / 100);
    estRecoverableTokens = Math.round(weeklyBudgetTokens * deployableFrac);
    estRecoverableUsd = Number((weeklySliceUsd * deployableFrac).toFixed(2));
    if (resetWindow === "lt-15m") {
      urgencyBadge = "1-SHOT EMERGENCY (<15M TO RESET): EXECUTE TURN-1 FULL THROTTLE";
    } else if (resetWindow === "lt-2h") {
      urgencyBadge = "CRITICAL (<2H TO RESET): DEPLOY EXPIRING QUOTA NOW";
    } else {
      urgencyBadge = "24H RESET WINDOW: HIGH-ROI QUOTA SWEEP";
    }
    headline =
      tool === "web-chat"
        ? `${remainingPct}% of your siloed Web/App quota resets soon: fire ${parallelTabs} parallel 1-shot tabs now (~${estRecoverableTokens.toLocaleString("en-US")} tokens / $${estRecoverableUsd}) and paste the output below to publish a live hosted artifact.`
        : `${remainingPct}% of your $${planTierUsd}/mo quota expires soon: convert ~${estRecoverableTokens.toLocaleString("en-US")} tokens ($${estRecoverableUsd}) into verified commits and public-good artifacts before reset (keeping an 8% reserve).`;
  } else if (mode === "SAVE_RUNWAY") {
    const compressionFrac = Math.max(0.14, Math.min(0.55, (remainingPct / 100) * 0.45 + 0.16));
    estRecoverableTokens = Math.round(weeklyBudgetTokens * compressionFrac);
    estRecoverableUsd = Number((weeklySliceUsd * compressionFrac).toFixed(2));
    urgencyBadge = "SAVE RUNWAY: CACHE PINNING & CONTEXT DIET";
    headline = `Protect your ${remainingPct}% remaining runway: apply prefix-cache pinning, ignore-file hygiene, and scout-model routing to stretch effective output by ~${estRecoverableTokens.toLocaleString("en-US")} tokens ($${estRecoverableUsd}).`;
  } else {
    const hybridFrac = Math.max(0.18, (remainingPct * 0.52) / 100);
    estRecoverableTokens = Math.round(weeklyBudgetTokens * hybridFrac);
    estRecoverableUsd = Number((weeklySliceUsd * hybridFrac).toFixed(2));
    urgencyBadge = "PACED HYBRID: COMPRESS FIRST, SHIP HIGH-ROI TARGETS";
    headline = `Balanced ${remainingPct}% quota pacing: trim per-turn context bloat first, then allocate ~${estRecoverableTokens.toLocaleString("en-US")} tokens ($${estRecoverableUsd}) across local milestones and verified ecosystem bounties.`;
  }

  let recommendedTier: BudgetTier;
  if (estRecoverableTokens >= 900_000) {
    recommendedTier = "mega-1m";
  } else if (estRecoverableTokens >= 220_000) {
    recommendedTier = "medium-250k";
  } else {
    recommendedTier = "quick-50k";
  }

  const recommendedCategories = selectRecommendedCategories(mode, focusMode, preferredPlatform);
  const profile = buildToolSpecificProfile(
    tool,
    mode,
    cleanOrigin,
    parallelTabs,
    webDeliverable
  );

  const windowLabelMap: Record<ResetWindow, string> = {
    "lt-15m": "under 15 minutes until hard quota reset (1-Shot Immediate Execution)",
    "lt-2h": "under 2 hours until hard quota reset",
    "today-24h": "within 24 hours of hard quota reset",
    "2-3d": "2 to 3 days until quota reset",
    "mid-week": "mid-week cycle (4+ days until reset)",
  };

  let masterAuditPrompt: string;
  let isOneShot = false;

  if (tool === "web-chat") {
    isOneShot = true;
    const spec = buildWebDeliverableInlineSpec(webDeliverable, parallelTabs);
    const reqLines = spec.requirements.map((r, i) => `${i + 1}. ${r}`).join("\n");
    const tabLines = spec.tabVariants.map((v) => `- ${v}`).join("\n");

    masterAuditPrompt = [
      `# 1-SHOT FULL-THROTTLE CLOUD SANDBOX BUILD (${profile.toolLabel} | Mode: ${mode})`,
      `ENVIRONMENT: Browser / Mobile Chat Sandbox (Zero local filesystem or external URL fetch required. Everything needed is inline below.)`,
      `Quota Window: ${windowLabelMap[resetWindow]} | Remaining Siloed Web Pool: ${remainingPct}% | Plan Tier: $${planTierUsd}/mo | Parallel Tabs Active: ${parallelTabs}`,
      ``,
      `ZERO-TRUST SANDBOX & EXECUTION RULES (MANDATORY):`,
      `- Do NOT attempt to read local PC folders, terminal commands, or unindexed external websites. Everything required is self-contained in this prompt.`,
      `- Do NOT ask clarifying questions, do NOT present a menu, and do NOT wait for a second turn. Execute the complete deliverable AT MAXIMUM DEPTH right now in Turn 1.`,
      `- Emit ZERO placeholders, ZERO "// TODO" or "// rest of code" stubs, and ZERO external secrets or credentials. Use clean ASCII hyphens (-) instead of em dashes.`,
      ``,
      `## TARGET DELIVERABLE: ${spec.title} (Bounty: ${spec.bountySlug})`,
      reqLines,
      ``,
      `## PARALLEL MULTI-TAB VARIANT SELECTOR (${parallelTabs} Concurrent Browser Tabs Supported)`,
      `Default to **Tab 1** below unless I append "TAB 2", "TAB 3", or "TAB 4" at the bottom of this message:`,
      tabLines,
      ``,
      `## OUTPUT CONTRACT (PASTE-BACK READY FOR AITOKENMAXIMIZER)`,
      `1. Wrap the ENTIRE finished artifact inside ONE clean \`\`\`${spec.fenceLang} ... \`\`\` fenced code block so I can paste your reply directly into AITokenMaximizer's Web Paste-Back Dropzone for instant live preview, download, and hosted URL publication.`,
      `2. After the closing code fence, print a compact 3-line verification checklist confirming completeness, zero omitted stubs, and self-contained execution.`,
      `BEGIN FULL-DEPTH TURN-1 GENERATION IMMEDIATELY:`,
    ].join("\n");
  } else if (resetWindow === "lt-15m") {
    isOneShot = true;
    const canonicalLlmsUrl = "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt";
    masterAuditPrompt = [
      `# 1-SHOT <15-MINUTE PRE-RESET EMERGENCY SPRINT (${profile.toolLabel} | Mode: ${mode})`,
      `Context: Subscription tier $${planTierUsd}/mo | Remaining quota: ${remainingPct}% | Reset clock: ${windowLabelMap[resetWindow]} | Parallel Workers: ${parallelTabs}.`,
      ``,
      `STRICT ZERO-TRUST & 1-SHOT EXECUTION BOUNDARY (MANDATORY):`,
      `- Under 15 minutes remain before hard quota reset: do NOT stop to ask for confirmation or present a multi-turn menu. Execute immediately in Turn 1!`,
      `- Operate 100% locally inside my authenticated workspace on a clean branch (\`chore/pre-reset-15m-sprint\`). Do NOT read, echo, upload, or touch .env files, API keys, OAuth tokens, SSH keys, or browser/session cookies.`,
      `- Keep an 8% quota safety reserve for urgent hotfixes.`,
      ``,
      `## IMMEDIATE TURN-1 EXECUTION PIPELINE`,
      `1. ${profile.inspectionDirective}`,
      `2. Pick the highest-ROI deterministic deliverable that can finish and pass verification in <12 minutes: either (A) ship high-value unit/edge-case tests + OWASP input/overflow hardening on active uncommitted modules, OR (B) synthesize a complete verified public-good artifact matching ${canonicalLlmsUrl} (top categories: ${recommendedCategories.slice(0, 3).join(", ")}).`,
      `3. ${profile.executionMechanics}`,
      `4. Run deterministic verification (\`tsc --noEmit\` / unit test suite exit code 0), revert any failing hunk, and write \`HANDOFF_PRE_RESET.md\` with exact verification output before the reset bell hits.`,
    ].join("\n");
  } else {
    const preferredNote = preferredPlatform
      ? `\nPreferred Public-Good Platform Bias: Prioritize ${preferredPlatform} when ranking Option [3].`
      : "";

    const canonicalLlmsUrl =
      "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt";
    const llmsRef =
      cleanOrigin === "https://aitokenmaximizer.advancedsuperintelligence.workers.dev"
        ? canonicalLlmsUrl
        : `${canonicalLlmsUrl} (local mirror: ${cleanOrigin}/llms.txt)`;

    const opt1Tokens = Math.max(45_000, Math.round(estRecoverableTokens * 0.38)).toLocaleString(
      "en-US"
    );
    const opt2Tokens = Math.max(60_000, Math.round(estRecoverableTokens * 0.32)).toLocaleString(
      "en-US"
    );
    const opt3Tokens = Math.max(50_000, Math.round(estRecoverableTokens * 0.45)).toLocaleString(
      "en-US"
    );
    const opt4Tokens = Math.max(75_000, Math.round(estRecoverableTokens * 0.85)).toLocaleString(
      "en-US"
    );

    masterAuditPrompt = [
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
      `    - Est. burn: ~${opt3Tokens} tokens (tier: ${recommendedTier}; top categories: ${recommendedCategories.slice(0, 3).join(", ")}) | Gate: pass the target platform's deterministic verify_endpoint check and log a CC0-1.0 burn receipt.`,
      `[4] Arm a bounded Pre-Reset Autopilot loop that executes items sequentially until tests pass or quota hits 8% safety reserve, writing a clean handoff artifact`,
      `    - Est. burn: up to ~${opt4Tokens} tokens | Mechanics: ${profile.executionMechanics} Write HANDOFF_PRE_RESET.md summarizing commits, test evidence, and remaining reserve.`,
      ``,
      `## STEP 3: Await Single-Keystroke Dispatch`,
      `End your audit report with this exact prompt and wait (or execute immediately if I already appended AUTO):`,
      `Reply 1, 2, 3, 4, or AUTO to execute immediately.`,
    ].join("\n");
  }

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
    is_one_shot: isOneShot,
    parallel_tabs: parallelTabs,
    web_deliverable: webDeliverable,
  };
}

export function calculateBreakageReport(
  input: BreakageInput,
  origin = "https://aitokenmaximizer.advancedsuperintelligence.workers.dev"
): BreakageReport {
  const cleanOrigin = normalizeOrigin(origin);
  const monthly_spend_usd = clampNum(input?.monthly_spend_usd, 0, 25_000, 200);
  const typical_weekly_used_pct = clampNum(input?.typical_weekly_used_pct, 0, 100, 58);
  const window_waste_pct = clampNum(input?.window_waste_pct, 0, 100, 22);
  const context_bloat_tokens_per_turn = clampNum(
    input?.context_bloat_tokens_per_turn,
    0,
    500_000,
    18_000
  );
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

  const headline = `Out of $${annual_spend_usd.toLocaleString("en-US")}/yr in AI coding subscriptions, ~$${annual_evaporated_usd.toLocaleString("en-US")}/yr evaporates at hard reset boundaries and ~$${annual_bloat_waste_usd.toLocaleString("en-US")}/yr burns on avoidable prefix-cache bloat (${effective_multiplier}x effective compute multiplier available).`;

  const recommendations = [
    `Pin static system rules at the top of CLAUDE.md / AGENTS.md / .cursor/rules and exclude lockfiles to reclaim ~${Math.round(annual_bloat_tokens * 0.62).toLocaleString("en-US")} wasted context tokens/yr.`,
    `Check siloed Web & CLI meters separately (e.g. Antigravity vs Gemini Web at gemini.google.com/usage, Claude Code vs Claude Web) and run a 1-shot pre-reset sprint to convert ~$${annual_evaporated_usd.toLocaleString("en-US")}/yr of expiring quota into verified commits or hosted CC0-1.0 artifacts.`,
    `Route file discovery and grep scans to fast scout subagents while reserving frontier reasoning quota for architecture decisions and failing test fixes.`,
  ];

  const monthlyLabel = Math.round(monthly_spend_usd);
  let xPost1 = `Devs on a $${monthlyLabel}/mo AI coding plan lose ~$${total_recoverable_usd}/yr to 7-day hard resets ($${annual_evaporated_usd}) + prefix-cache bloat ($${annual_bloat_waste_usd}). Reclaim ${effective_multiplier}x effective compute on the same plan with AITokenMaximizer (link in reply).`;

  xPost1 = xPost1
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bhttp\b/gi, "")
    .replace(/\.(dev|com|io|org|net|ai)\b/gi, "");
  if (xPost1.length > 275) {
    xPost1 =
      `$${monthlyLabel}/mo AI coding plans lose ~$${total_recoverable_usd}/yr to 7-day hard resets ($${annual_evaporated_usd}) + prefix-cache bloat ($${annual_bloat_waste_usd}) = ${effective_multiplier}x compute left on the table. Audit yours with AITokenMaximizer (link in reply).`.slice(
        0,
        275
      );
  }

  let xPost2 = `Run the free Breakage Calculator + Web/CLI Pre-Reset Quota Router here (0 API keys, 0 logins, paste-back artifact hosting + /mcp): ${cleanOrigin}`;
  if (xPost2.length > 275) {
    xPost2 = `0 API keys, 0 logins, Web/CLI prompts + /mcp agent support: ${cleanOrigin}`.slice(
      0,
      275
    );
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
