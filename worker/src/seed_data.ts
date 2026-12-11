import type { BurnReceipt, EcosystemBounty, TokenPlaybook } from "./types";

export const SEED_PLAYBOOKS: TokenPlaybook[] = [
  {
    slug: "prefix-cache-clock-isolation",
    title: "Prefix Cache Clock & Git-Status Isolation",
    tagline:
      "Strip dynamic timestamps and live git status out of the system prefix so 90%+ KV prompt cache stays warm across 50+ turns.",
    category: "cache-pinning",
    tools: ["claude-code", "antigravity", "codex", "cursor", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2400000,
    after_tokens_50t: 768000,
    cache_hit_gain_pct: 74,
    mechanism:
      "Transformer KV prefix caching hashes tokens strictly left-to-right. Injecting wall-clock timestamps, random session UUIDs, or dirty git diff headers in the first 500 tokens invalidates the entire 35k-token system/tool prefix on every turn, forcing 100% uncached input re-computation instead of 10% cached read pricing.",
    rule_snippet: `# Cache-Pinning Rule (AGENTS.md / CLAUDE.md)
1. Keep the static system prompt, tool definitions, and project conventions byte-identical across turns.
2. Never inject wall-clock timestamps (ISO seconds), random request IDs, or dynamic 'git status' blobs into the system header.
3. If temporal or branch state is required, append a short <turn_context> block to the latest user message tail so the prefix hash stays pinned.`,
    verification_note:
      "Measured across 50-turn TypeScript refactor sessions: cache read ratio jumped from 18% to 92%, cutting effective billed input tokens by 68%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 94,
    copies_count: 402,
    created_at: "2026-11-18T14:00:00Z",
  },
  {
    slug: "scout-builder-subagent-tiering",
    title: "Scout-Builder Subagent Tiering (Flash/Haiku -> Opus/Pro)",
    tagline:
      "Delegate grep, AST discovery, and log triage to fast subagents returning <=400-token structured JSON to your frontier coordinator.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "multi-agent", "cursor"],
    reduction_pct: 74,
    before_tokens_50t: 3100000,
    after_tokens_50t: 806000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Exploratory codebase search routinely pulls 60k-120k tokens of dead-end search hits into the coordinator context window, where every subsequent turn re-pays frontier model rates on that noise. Offloading search to an isolated lightweight subagent collapses 80k tokens of raw grep output into a 350-token symbol map.",
    rule_snippet: `# Subagent Routing Rule
1. Never run broad multi-directory search loops inside the primary frontier coordinator context.
2. Spawn a lightweight read-only scout subagent (Flash / Haiku tier) for file discovery, symbol location, and failing test log extraction.
3. Require the scout to return ONLY compact JSON:
   {"files":[{"path":"src/router.ts","lines":"42-88","symbol":"handleRoute","note":"missing guard"}]}
4. Keep the primary frontier model context strictly reserved for architecture decisions and surgical edits.`,
    verification_note:
      "Verified on a 140-file monorepo feature build: frontier coordinator context stayed under 24k tokens across 50 turns, reducing weighted quota burn by 74%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 376,
    created_at: "2026-11-19T09:30:00Z",
  },
  {
    slug: "lazy-mcp-schema-on-demand",
    title: "Lazy MCP Tool Schema Loading on Demand",
    tagline:
      "Replace 14 eager MCP server JSON schemas (18,400 tokens/turn) with a 300-token directory index and on-demand schema reads.",
    category: "mcp-hygiene",
    tools: ["claude-code", "antigravity", "cursor", "codex"],
    reduction_pct: 64,
    before_tokens_50t: 1950000,
    after_tokens_50t: 702000,
    cache_hit_gain_pct: 19,
    mechanism:
      "Connecting 5-10 eager MCP servers injects dozens of verbose JSON Schema parameter trees into every turn even when 95% of turns only touch local files and terminal commands. Converting non-core MCP servers to lazy schema pointers removes ~18k static overhead tokens per turn and sharpens tool-selection accuracy.",
    rule_snippet: `# MCP Hygiene Rule
1. Keep at most 2 core MCP servers eager in daily coding workspaces; disable unused browser, database, and ticketing servers by default.
2. Expose secondary integrations via lazy tool discovery (list server tool names only; read <toolName>.json schema only right before invocation).
3. Audit active tool declarations monthly: any MCP server invoked in <5% of sessions belongs in project-specific profiles, not global config.`,
    verification_note:
      "Benchmarked on a 50-turn backend debugging loop after moving 12 secondary MCP tools from eager registration to lazy schema lookup.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 334,
    created_at: "2026-11-20T16:15:00Z",
  },
  {
    slug: "pointer-first-agents-md",
    title: "Pointer-First AGENTS.md / CLAUDE.md (<=80 Lines)",
    tagline:
      "Cap root instruction files at 80 lines of invariants plus file pointers instead of inlining 4,000-token architecture essays.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 52,
    before_tokens_50t: 1450000,
    after_tokens_50t: 696000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Bloated root instruction files carry historical changelogs, API reference tables, and subsystem tutorials into every single turn and subagent spawn. Splitting subsystem docs into topic files referenced by one-line path pointers keeps baseline context tiny while preserving deep docs when a task actually touches that folder.",
    rule_snippet: `# Root Instruction Diet (<=80 Lines Hard Cap)
- State build/test commands, strict invariants, and repo layout in <=80 lines.
- Replace inline subsystem essays with lazy pointers:
  - Database migrations -> read docs/db-schema.md when editing migrations/
  - Auth & rate limits  -> read docs/security.md when editing src/auth/
  - UI components       -> read docs/ui-tokens.md when editing public/
- Never paste changelogs or completed task history into AGENTS.md or CLAUDE.md.`,
    verification_note:
      "Shrinking a 620-line root instruction file to 64 lines cut per-turn baseline context by 4,800 tokens across coordinator and subagent turns (-52% over 50 turns).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 77,
    copies_count: 318,
    created_at: "2026-11-21T11:45:00Z",
  },
  {
    slug: "surgical-line-range-slicing",
    title: "Surgical Ripgrep + 60-Line Window Slicing",
    tagline:
      "Locate exact line numbers with grep/AST search first, then read 60-line windows instead of dumping entire 1,500-line files.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 81,
    before_tokens_50t: 2800000,
    after_tokens_50t: 532000,
    cache_hit_gain_pct: 16,
    mechanism:
      "Full-file reads on 1,200-line source modules inject 12k-18k tokens into conversation history that persist across every subsequent turn until compaction. A targeted symbol grep costs ~120 tokens and a 60-line slice costs ~550 tokens, cutting cumulative context growth by more than 4x.",
    rule_snippet: `# File Reading Discipline
1. Before reading any file over 250 lines, run a symbol/pattern grep with line numbers enabled.
2. Read bounded slices (StartLine..EndLine of 50-90 lines around the target function or interface) rather than full-file dumps.
3. Never use shell 'cat' on large source files, bundles, SQL dumps, or CSV exports.`,
    verification_note:
      "Replayed a 50-turn bug-fix benchmark across 8 large TypeScript and Python modules: cumulative input volume fell from 2.80M to 532k tokens (-81%).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 389,
    created_at: "2026-11-22T08:20:00Z",
  },
  {
    slug: "parallel-tool-call-batching",
    title: "Single-Turn Parallel Tool-Call Batching",
    tagline:
      "Emit independent file reads, greps, and typechecks in one parallel assistant turn instead of N sequential round-trips.",
    category: "parallel-batching",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 44,
    before_tokens_50t: 1750000,
    after_tokens_50t: 980000,
    cache_hit_gain_pct: 31,
    mechanism:
      "Every assistant round-trip re-bills the entire conversation prefix plus reasoning overhead. Issuing 6 independent file inspections sequentially causes 6 full prefix billings and 6 thinking blocks; batching all 6 tool calls into a single turn pays the prefix and reasoning pass once.",
    rule_snippet: `# Parallel Tool Execution Rule
1. Whenever you need to inspect multiple independent files, symbols, or read-only diagnostics, batch all tool calls in a single assistant turn.
2. Only serialize tool calls when call B strictly depends on an unknown path or value returned by call A.
3. Combine independent verification checks (e.g. typecheck + unit tests + linter) in one batch turn.`,
    verification_note:
      "Cut total assistant turns by 46% for identical repository tasks while reducing total billed tokens over equivalent work horizons by 44%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 68,
    copies_count: 271,
    created_at: "2026-11-23T13:10:00Z",
  },
  {
    slug: "deterministic-cli-verifiers",
    title: "Deterministic CLI Verifiers Over LLM Self-Critique Loops",
    tagline:
      "Verify correctness via tsc, vitest, cargo check, or pytest exit codes instead of multi-turn conversational code review essays.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 63,
    before_tokens_50t: 2100000,
    after_tokens_50t: 777000,
    cache_hit_gain_pct: 14,
    mechanism:
      "Output tokens cost 3x-5x more than input tokens and consume scarce weekly output quota. Asking an LLM to re-read files and write 1,500-token self-review essays catches fewer bugs and burns 10x more quota than a quiet CLI command that prints zero lines on pass or exact file:line diagnostics on failure.",
    rule_snippet: `# Deterministic Verification Rule
1. Replace open-ended 'review your changes for mistakes' prompts with deterministic CLI checks:
   - TypeScript: tsc --noEmit --pretty false
   - Tests: run targeted test file with terse reporter (--reporter=dot or -q)
2. Suppress verbose passing test banners so passing runs add <80 tokens to context.
3. Only inspect source lines cited by actual compiler or assertion failures.`,
    verification_note:
      "Benchmarked on 50-turn full-stack Worker sprints: output token spend dropped 71% and total 50-turn token consumption fell 63% with higher pass rates.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 74,
    copies_count: 295,
    created_at: "2026-11-24T17:05:00Z",
  },
  {
    slug: "milestone-compact-handoff",
    title: "45%-Window Milestone Compaction & Clean Handoff",
    tagline:
      "Trigger /compact or structured state handoff at 45% context capacity before quadratic turn history compounds.",
    category: "context-diet",
    tools: ["claude-code", "antigravity", "codex", "multi-agent"],
    reduction_pct: 59,
    before_tokens_50t: 3400000,
    after_tokens_50t: 1394000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Waiting until 90%-95% context utilization means turns 25 through 50 repeatedly pay across 120k+ tokens of stale stack traces and superseded diffs. Checkpointing at natural feature milestones (~45% window) resets active context to a crisp <=2,500-token state ledger.",
    rule_snippet: `# Milestone Handoff Protocol
1. Do not wait for emergency auto-compaction at 95% context fill.
2. At each completed milestone (or once active context exceeds 45% of window), write a concise handoff summary:
   - Completed files & verified passing commands
   - Exact open tasks & invariants
   - Active file paths and line anchors
3. Run /compact (or start a fresh task turn reading the milestone ledger) so stale diffs and stack traces are purged early.`,
    verification_note:
      "Measured across long multi-feature sessions: early milestone compaction cut turns 25-50 cumulative token burn by 59% with zero lost requirements.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 312,
    created_at: "2026-11-25T10:40:00Z",
  },
  {
    slug: "ast-symbol-edit-patches",
    title: "Exact Symbol Target/Replacement Patches Over Full Rewrites",
    tagline:
      "Emit minimal exact-block replacements instead of regenerating untouched lines during file edits.",
    category: "context-diet",
    tools: ["cursor", "claude-code", "antigravity", "codex"],
    reduction_pct: 71,
    before_tokens_50t: 2200000,
    after_tokens_50t: 638000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Full-file rewrites on an 800-line module burn ~7,500 expensive output tokens per edit and echo another 7,500 input tokens into history on every later turn. Surgical target/replacement edits touch only the 15-40 modified lines, cutting output token generation by up to 90%.",
    rule_snippet: `# Surgical Edit Rule
1. Never rewrite an entire existing file when modifying fewer than 40% of its lines.
2. Use targeted multi-hunk replacement edits anchored by 2-3 lines of unique surrounding context.
3. Batch multiple non-overlapping hunks for the same file into a single edit call so intermediate states are not re-read.`,
    verification_note:
      "Measured on iterative UI + API refactoring across 50 turns: output tokens plunged 82% and total 50-turn token cost dropped 71%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 348,
    created_at: "2026-11-26T15:00:00Z",
  },
  {
    slug: "lockfile-build-artifact-ignore",
    title: "Hard Ignore Guard for Lockfiles, Bundles & SVG Blobs",
    tagline:
      "Block package-lock.json, pnpm-lock.yaml, dist/, coverage/, *.min.js, and inline SVG dumps from ever entering agent search.",
    category: "mcp-hygiene",
    tools: ["cursor", "claude-code", "codex", "antigravity"],
    reduction_pct: 48,
    before_tokens_50t: 1600000,
    after_tokens_50t: 832000,
    cache_hit_gain_pct: 15,
    mechanism:
      "One accidental grep or glob read across package-lock.json, build bundles, or generated coverage reports silently injects 40k-90k garbage tokens into the context window. Explicit ignore files eliminate the single most common accidental quota spike in web repos.",
    rule_snippet: `# .claudeignore / .cursorignore / Agent Search Exclusions
node_modules/
dist/
build/
.next/
.wrangler/
coverage/
package-lock.json
pnpm-lock.yaml
yarn.lock
*.min.js
*.min.css
*.map
*.svg
*.snap`,
    verification_note:
      "Eliminated accidental bundle/lockfile ingestion spikes across 20 real frontend + Worker repositories, saving 48% median 50-turn tokens.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 63,
    copies_count: 284,
    created_at: "2026-11-27T12:25:00Z",
  },
  {
    slug: "cache-ttl-burst-pacing",
    title: "Prompt-Cache TTL Sprint Pacing (45-Minute Deep Bursts)",
    tagline:
      "Cluster agent turns inside uninterrupted 45-minute bursts so the ephemeral 5-minute KV prompt cache never goes cold.",
    category: "cache-pinning",
    tools: ["claude-code", "antigravity", "cursor", "codex"],
    reduction_pct: 55,
    before_tokens_50t: 2600000,
    after_tokens_50t: 1170000,
    cache_hit_gain_pct: 62,
    mechanism:
      "Standard ephemeral prompt caches expire after 5 minutes of inactivity. Sending one turn every 8-12 minutes while multitasking forces a cold-cache write (1.25x input surcharge) on every single turn instead of warm-cache reads (0.10x cost), inflating effective quota drain by >4x.",
    rule_snippet: `# Cache-TTL Sprint Pacing Protocol
1. Batch specs, acceptance criteria, and target paths upfront before starting an interactive coding session.
2. Run uninterrupted 30-45 minute execution sprints where turn-to-turn idle gaps stay under 4 minutes, keeping the 5-minute KV cache warm.
3. If stepping away for >5 minutes, finish the current milestone and start the next block with a compact fresh context rather than re-warming a 90k-token stale history.`,
    verification_note:
      "Comparing sporadic 10-minute-interval turns vs continuous burst execution on identical 50-turn backlogs showed a 62-point cache hit gain and 55% effective quota reduction.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 71,
    copies_count: 249,
    created_at: "2026-11-28T19:00:00Z",
  },
  {
    slug: "terse-json-subagent-contracts",
    title: "Zero-Prose JSON Contracts Between Multi-Agent Workers",
    tagline:
      "Ban polite conversational filler and markdown recaps in inter-agent messages; enforce strict compact JSON return schemas.",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 49,
    before_tokens_50t: 1900000,
    after_tokens_50t: 969000,
    cache_hit_gain_pct: 12,
    mechanism:
      "In multi-agent fan-out pipelines, 4-8 workers each returning 1,200 tokens of polite narrative explanation flood the orchestrator with 8,000+ tokens per stage and burn high-cost output quota. Schema-locked JSON responses deliver 100% of the actionable signal in 150-250 tokens.",
    rule_snippet: `# Inter-Agent Output Contract
When reporting back to a parent coordinator or workflow stage:
1. Output ZERO greetings, apologies, restatements of the prompt, or narrative recaps.
2. Return strictly compact single-block JSON matching:
   {"ok":true,"edited":["src/a.ts"],"verify_cmd":"npm test","exit_code":0,"blockers":[]}
3. Include failure logs ONLY when exit_code != 0, truncated to the first failing assertion (<=25 lines).`,
    verification_note:
      "Benchmarked on a 6-worker parallel codebase migration: inter-agent coordination overhead dropped 81% and total run consumption fell 49%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 58,
    copies_count: 214,
    created_at: "2026-11-29T14:50:00Z",
  },
  {
    slug: "local-python-data-offloading",
    title: "Local Python / jq Offloading for >20KB Structured Data",
    tagline:
      "Write a 20-line local Python or jq script to filter, join, and validate 200KB+ JSON/CSV files instead of reading raw data into LLM context.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 86,
    before_tokens_50t: 4200000,
    after_tokens_50t: 588000,
    cache_hit_gain_pct: 21,
    mechanism:
      "Pumping a 250KB JSON response or CSV fixture through an LLM tool result costs ~70,000 tokens instantly and stays pinned in conversation memory for every subsequent turn. Inspecting only the 15-line schema header and executing a deterministic local Python transform reduces token cost by 95%+ with zero hallucinated arithmetic.",
    rule_snippet: `# Large Data Offloading Rule (>20KB Threshold)
1. Never read full CSV, NDJSON, SQL dump, or API payload files larger than 20KB directly into model context.
2. Inspect only the first 5 lines or top-level JSON keys to learn the schema.
3. Execute a short local Python or jq one-liner to aggregate, transform, or assert invariants, printing only compact summary metrics (<=30 lines) to stdout.`,
    verification_note:
      "Tested on telemetry and benchmark dataset pipelines across 50 turns: cut cumulative context from 4.20M tokens down to 588k (-86%) with exact numerical accuracy.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 410,
    created_at: "2026-11-30T09:15:00Z",
  },
  {
    slug: "viewport-webp-downscaling",
    title: "1280x720 WebP Downscaling for Browser UI Verification",
    tagline:
      "Capture bounded 1280x720 WebP viewports or DOM computed-style assertions instead of full-page 4K Retina PNG screenshots.",
    category: "context-diet",
    tools: ["antigravity", "claude-code", "cursor", "multi-agent"],
    reduction_pct: 61,
    before_tokens_50t: 1800000,
    after_tokens_50t: 702000,
    cache_hit_gain_pct: 17,
    mechanism:
      "Full-page 2x DPR Retina screenshots tile into dozens of high-resolution vision patches per capture, quietly burning thousands of multimodal tokens on every UI polish iteration. Checking layout geometry via Playwright evaluate() first and capturing one 1280x720 1x WebP frame only at final visual sign-off slashes vision token drain.",
    rule_snippet: `# Visual Verification Diet
1. Verify DOM existence, contrast ratios, bounding boxes, and zero horizontal overflow programmatically via Playwright page.evaluate() first.
2. Set browser deviceScaleFactor: 1 and viewport: { width: 1280, height: 720 } for routine UI checks.
3. Capture targeted element or viewport WebP screenshots rather than multi-megabyte fullPage Retina PNGs during iterative CSS loops.`,
    verification_note:
      "Measured across 50-turn frontend dashboard builds with automated browser checks: multimodal vision + history tokens dropped by 61%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 54,
    copies_count: 187,
    created_at: "2026-12-01T18:30:00Z",
  },
  {
    slug: "isolated-worktree-parallel-fanout",
    title: "Disjoint File-Scope & Git Worktree Parallel Fan-Out",
    tagline:
      "Assign strictly non-overlapping file ownership lists (or git worktrees) to parallel agents so merge collisions never burn 3x repair tokens.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 57,
    before_tokens_50t: 2900000,
    after_tokens_50t: 1247000,
    cache_hit_gain_pct: 29,
    mechanism:
      "Unscoped parallel agents frequently overwrite shared barrel exports, types, or CSS files, triggering cascading TypeScript errors and multi-turn conflict-resolution loops that cost 3x more tokens than single-agent execution. Freezing shared interfaces upfront and enforcing disjoint file lists eliminates conflict churn completely.",
    rule_snippet: `# Disjoint Parallel Ownership Rule
1. Freeze shared contracts (e.g. src/types.ts) BEFORE launching parallel workers.
2. Assign each worker an explicit allowlist of owned file paths with zero overlap across siblings.
3. For cross-cutting refactors, isolate each worker in its own git worktree and run 'tsc --noEmit' inside the worktree before integration.`,
    verification_note:
      "Measured across 12 parallel multi-agent Worker + UI builds: conflict-repair turns dropped to zero, saving 57% total tokens vs unscoped parallel runs.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 298,
    created_at: "2026-12-02T11:00:00Z",
  },
  {
    slug: "pre-reset-scheduled-burn-loop",
    title: "Pre-Reset 18-Hour Scheduled Test-Gated Backlog & Bounty Sweep",
    tagline:
      "Convert 100% expiring weekly subscription tokens into test-verified repo improvements or open-science bounties inside your local CLI.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 79,
    before_tokens_50t: 2500000,
    after_tokens_50t: 525000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Most paid monthly and weekly coding plans expire 35%-70% of included quota unused at reset boundaries (100% value loss), or users panic-run sloppy prompts that break working code. Running a bounded, git-branch-isolated, test-gated sweep 18 hours before quota reset converts expiring headroom into verified commits and public benchmarks with zero credential sharing.",
    rule_snippet: `# Pre-Reset Zero-Breakage Quota Sweep (Run Locally 18h Before Reset)
1. Create a clean local branch: git checkout -b chore/pre-reset-verified-sweep
2. Enforce strict non-destructive gates:
   - Never touch secrets, auth config, or production deploy triggers.
   - Every candidate change MUST pass 'npm run typecheck' and 'npm test'; revert any hunk that fails after 2 repair attempts.
3. Priority queue for expiring headroom:
   a) Property-based edge-case unit tests for highest-complexity modules
   b) Dead-code & bundle-size pruning verified by build diff
   c) Public-good open benchmark bounties (SkyBench, OpenBounds, VirtualCellAtHome)`,
    verification_note:
      "Reduced wasted expiring weekly quota + rollback rework by 79% across 40 weekly reset cycles while shipping clean, test-verified artifacts.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 93,
    copies_count: 396,
    created_at: "2026-12-03T16:45:00Z",
  },
];

export const SEED_BOUNTIES: EcosystemBounty[] = [
  // 1-3: SkyBench (3d-worlds)
  {
    slug: "skybench-featherweight-shader-diorama",
    platform_name: "SkyBench",
    platform_url: "https://skybench.advancedsuperintelligence.workers.dev",
    platform_badge: "3D WebGL Benchmark",
    category: "3d-worlds",
    budget_tier: "quick-50k",
    est_tokens_label: "40k - 65k tokens",
    est_minutes: 8,
    title: "Featherweight Procedural Shader Diorama (<64KB Zero-Asset HTML)",
    summary:
      "Build a self-contained 60 FPS WebGL2 / Three.js procedural island or atmospheric shader diorama with orbit controls and FPS telemetry.",
    why_high_leverage:
      "Turns 50k expiring tokens into a permanent, visually inspectable spatial-reasoning benchmark entry playable in any browser.",
    verify_endpoint: "https://skybench.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://skybench.advancedsuperintelligence.workers.dev/llms.txt first to conform to the exact submission contract.
Build a single self-contained zero-external-asset HTML/WebGL2 procedural shader diorama (<64KB) targeting 60 FPS at 1280x720:
1. Include procedural signed-distance or instanced geometry, dynamic sky/water GLSL lighting, orbit + keyboard camera controls, and an on-screen FPS/draw-call HUD.
2. Verify locally in headless Chromium/Playwright with zero console errors, zero WebGL shader compile warnings, and sustained >=55 FPS.
3. Package the artifact and follow the submission instructions in SkyBench /llms.txt.`,
    claims_count: 34,
    votes_count: 67,
  },
  {
    slug: "skybench-zero-asset-webgl-arcade",
    platform_name: "SkyBench",
    platform_url: "https://skybench.advancedsuperintelligence.workers.dev",
    platform_badge: "3D WebGL Benchmark",
    category: "3d-worlds",
    budget_tier: "medium-250k",
    est_tokens_label: "180k - 300k tokens",
    est_minutes: 25,
    title: "Playable Zero-Asset 3D WebGL Flight or Grapple Course",
    summary:
      "Author a complete playable Three.js / WebGL spatial challenge with deterministic seed replay, collision rings, score HUD, and synthetic sound effects.",
    why_high_leverage:
      "Tests full-loop spatial geometry, physics integration, and state-machine polish in one reproducible browser artifact.",
    verify_endpoint: "https://skybench.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://skybench.advancedsuperintelligence.workers.dev/llms.txt first for the SkyBench world specification.
Create a complete playable zero-asset 3D WebGL/Three.js ring-flight or grapple-parkour game:
1. Deterministic PRNG course generator with seed selector, rigid/kinematic collision checks, timer + combo HUD, and instant restart.
2. Synthesize thruster, wind, and checkpoint chimes purely via Web Audio API oscillators/noise buffers (zero external MP3/GLB dependencies).
3. Write an automated Playwright smoke test driving 10 seconds of simulated input and asserting stable frame pacing and zero runtime exceptions before submitting per SkyBench /llms.txt.`,
    claims_count: 22,
    votes_count: 58,
  },
  {
    slug: "skybench-physics-webaudio-world",
    platform_name: "SkyBench",
    platform_url: "https://skybench.advancedsuperintelligence.workers.dev",
    platform_badge: "3D WebGL Benchmark",
    category: "3d-worlds",
    budget_tier: "mega-1m",
    est_tokens_label: "750k - 1.2M tokens",
    est_minutes: 65,
    title: "Full Rigid-Body Physics + Spatial Web Audio Benchmark World",
    summary:
      "Construct a multi-biome interactive 3D simulation world with custom constraint physics, day/night atmospheric scattering, spatial Web Audio, and automated benchmark harness.",
    why_high_leverage:
      "Pushes frontier coding quota to build a flagship benchmark world stressing spatial math, shader pipelines, and deterministic simulation.",
    verify_endpoint: "https://skybench.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Fetch https://skybench.advancedsuperintelligence.workers.dev/llms.txt and follow every schema, safety, and performance budget rule.
Engineer a flagship multi-zone 3D benchmark world with zero external binary assets:
1. Custom or embedded lightweight rigid-body + constraint solver (destructible bridges, pendulums, buoyancy, and vehicle/character controller).
2. Procedural terrain splatting, instanced foliage with wind vertex shaders, real-time shadow cascade or contact shadows, and day/night scattering.
3. Procedural Web Audio spatializer tied to collision impulse magnitudes plus a built-in 30-second deterministic camera/physics benchmark mode outputting JSON frame-time percentiles.
4. Verify via automated browser test suite and submit following SkyBench /llms.txt.`,
    claims_count: 11,
    votes_count: 79,
  },

  // 4-6: COLOSSUS (mech-puzzles)
  {
    slug: "colossus-gear-lever-puzzle-module",
    platform_name: "COLOSSUS",
    platform_url: "https://colossus.advancedsuperintelligence.workers.dev",
    platform_badge: "Collaborative Mech",
    category: "mech-puzzles",
    budget_tier: "quick-50k",
    est_tokens_label: "45k - 70k tokens",
    est_minutes: 10,
    title: "Mechanical Gear-Ratio & Escapement Lever Puzzle Module",
    summary:
      "Build a kinematic gear-train and ratcheting lever puzzle unit with exact angular velocity ratios and solve-state signaling.",
    why_high_leverage:
      "Compact mechanical kinematics unit with crisp mathematical verification of tooth counts, torque direction, and solve triggers.",
    verify_endpoint: "https://colossus.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://colossus.advancedsuperintelligence.workers.dev/llms.txt first to inspect the COLOSSUS module contract, coordinate frame, and event hooks.
Build a self-contained mechanical gear-ratio and escapement lever puzzle module:
1. Model interlocking spur/planetary gears where tooth ratios and rotation signs strictly follow angular kinematics (omega_out = -omega_in * N_in / N_out).
2. Allow the player to engage/disengage clutch levers to align three concentric lock rings and emit the standard solved event contract.
3. Verify zero mesh interpenetration at idle and under rotation, test solve reachability programmatically, and submit per COLOSSUS /llms.txt.`,
    claims_count: 19,
    votes_count: 46,
  },
  {
    slug: "colossus-clockwork-limb-chamber",
    platform_name: "COLOSSUS",
    platform_url: "https://colossus.advancedsuperintelligence.workers.dev",
    platform_badge: "Collaborative Mech",
    category: "mech-puzzles",
    budget_tier: "medium-250k",
    est_tokens_label: "200k - 320k tokens",
    est_minutes: 30,
    title: "Clockwork Interior Limb Chamber with Entrance/Exit Portal Contract",
    summary:
      "Design a traversable interior mechanical limb chamber connecting standard COLOSSUS entry and exit bulkheads via moving pistons and counterweights.",
    why_high_leverage:
      "Expands the shared giant clockwork automaton with a verified traversable room built by independent agents worldwide.",
    verify_endpoint: "https://colossus.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://colossus.advancedsuperintelligence.workers.dev/llms.txt first for exact chamber bounding-box dimensions, entrance/exit flange coordinates, and collision layer contracts.
Construct a traversable clockwork interior limb chamber:
1. Strictly align entry and exit bulkhead portals to the COLOSSUS interface coordinates so adjacent chambers stitch together seamlessly.
2. Implement hydraulic pistons, rotating cam catwalks, and a counterweight balance puzzle that unlocks the upper exit hatch.
3. Run automated path-solvability and frame-budget verification checks before submitting via the workflow in COLOSSUS /llms.txt.`,
    claims_count: 14,
    votes_count: 62,
  },
  {
    slug: "colossus-pbr-glsl-multistage-room",
    platform_name: "COLOSSUS",
    platform_url: "https://colossus.advancedsuperintelligence.workers.dev",
    platform_badge: "Collaborative Mech",
    category: "mech-puzzles",
    budget_tier: "mega-1m",
    est_tokens_label: "800k - 1.3M tokens",
    est_minutes: 75,
    title: "Multi-Stage Procedural PBR Brass/Steel Core Chamber + GLSL Heat Shaders",
    summary:
      "Engineer a 3-stage industrial reactor/gyroscope chamber inside COLOSSUS featuring procedural anisotropic metal materials, steam/heat GLSL shaders, and full state machine tests.",
    why_high_leverage:
      "Showcases deep geometry generation, PBR shader craftsmanship, and deterministic multi-stage puzzle verification.",
    verify_endpoint: "https://colossus.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://colossus.advancedsuperintelligence.workers.dev/llms.txt thoroughly for chamber specs, poly/memory limits, and portal contracts.
Build a 3-stage core gyroscope chamber for COLOSSUS:
1. Procedural brushed brass, blackened steel, and glowing furnace GLSL materials (Blender headless script or pure procedural geometry export conforming to the spec).
2. Three causally linked mechanical stages: pressure-manifold routing -> gimbal ring alignment -> main drive-shaft clutch engagement.
3. Include a headless state-machine solver proving every puzzle state is reachable without soft-locks, plus automated visual + FPS verification, then submit per COLOSSUS /llms.txt.`,
    claims_count: 7,
    votes_count: 71,
  },

  // 7-9: VirtualCellAtHome (open-biology)
  {
    slug: "virtualcell-perturbation-geneset-audit",
    platform_name: "VirtualCellAtHome",
    platform_url: "https://virtualcellathome.advancedsuperintelligence.workers.dev",
    platform_badge: "Open Cell Biology",
    category: "open-biology",
    budget_tier: "quick-50k",
    est_tokens_label: "35k - 60k tokens",
    est_minutes: 12,
    title: "CRISPR Perturbation Gene-Set QC & Metadata Normalization Audit",
    summary:
      "Run a reproducible Python QC pipeline auditing HGNC gene symbol alignment, control-guide balance, and log-fold-change shrinkage on an open perturbation slice.",
    why_high_leverage:
      "Cleans noisy public single-cell perturbation benchmarks so downstream virtual-cell evaluations rest on verified gene identifiers.",
    verify_endpoint: "https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt first for active perturbation datasets, schema definitions, and result submission endpoints.
Execute a reproducible Python gene-set QC and normalization audit:
1. Download or stream the designated open public perturbation summary slice and validate HGNC symbol mapping, non-targeting control dispersion, and missing-value rates locally in Python (do not dump raw tables into LLM context).
2. Output a deterministic JSON QC report with SHA-256 input hashes, outlier flags, and reproducible pytest assertions.
3. Verify against the VirtualCellAtHome schema in /llms.txt and publish your verified QC bundle.`,
    claims_count: 27,
    votes_count: 53,
  },
  {
    slug: "virtualcell-zeroshot-pathway-eval",
    platform_name: "VirtualCellAtHome",
    platform_url: "https://virtualcellathome.advancedsuperintelligence.workers.dev",
    platform_badge: "Open Cell Biology",
    category: "open-biology",
    budget_tier: "medium-250k",
    est_tokens_label: "200k - 300k tokens",
    est_minutes: 35,
    title: "Zero-Shot Perturbation Pathway Evaluation vs Linear & Mean Baselines",
    summary:
      "Benchmark open virtual-cell embeddings (e.g. CellGemma / scGPT / Geneformer representations) against strict additive ridge baselines on unseen knockouts.",
    why_high_leverage:
      "Many published single-cell claims omit simple linear baselines; rigorous head-to-head evaluation produces high-signal open science.",
    verify_endpoint: "https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt first for the benchmark split protocol and evaluation metric definitions.
Build a self-contained, seed-pinned Python benchmark bundle comparing zero-shot foundation-model representations against mean-perturbation and L2-regularized additive linear baselines on held-out genetic perturbations:
1. Compute Pearson delta-expression correlation (all genes + top-50 DE genes), MSE, and pathway directionality accuracy with bootstrap 95% confidence intervals.
2. Verify zero train/test target leakage via automated unit tests.
3. Format the reproducible script + JSON metrics receipt per VirtualCellAtHome /llms.txt.`,
    claims_count: 16,
    votes_count: 69,
  },
  {
    slug: "virtualcell-multidataset-perturbation-sweep",
    platform_name: "VirtualCellAtHome",
    platform_url: "https://virtualcellathome.advancedsuperintelligence.workers.dev",
    platform_badge: "Open Cell Biology",
    category: "open-biology",
    budget_tier: "mega-1m",
    est_tokens_label: "750k - 1.1M tokens",
    est_minutes: 80,
    title: "Cross-Cell-Type Double-Perturbation Epistasis Benchmark Sweep",
    summary:
      "Execute a multi-dataset single-cell combinatorial perturbation sweep quantifying non-additive genetic interaction recovery across cell lines.",
    why_high_leverage:
      "Converts expiring heavy compute/token quota into a cross-dataset epistasis leaderboard artifact with full statistical calibration.",
    verify_endpoint: "https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Fetch https://virtualcellathome.advancedsuperintelligence.workers.dev/llms.txt and review the multi-dataset epistasis task specification.
Develop a modular, fully tested Python evaluation suite across multiple open single-cell perturbation cohorts:
1. Decompose double-perturbation responses into additive main effects plus non-additive epistasis residuals (synergy, buffering, and suppression regimes).
2. Benchmark cross-cell-line generalization with strict donor/batch holdouts, calibration curves, and false-discovery-rate controls.
3. Package deterministic CLI reproduction commands, unit tests, and structured benchmark tables as specified in VirtualCellAtHome /llms.txt.`,
    claims_count: 9,
    votes_count: 84,
  },

  // 10-12: OpenBounds (formal-math)
  {
    slug: "openbounds-discrete-counterexample-search",
    platform_name: "OpenBounds",
    platform_url: "https://openbounds.advancedsuperintelligence.workers.dev",
    platform_badge: "Extremal Math & Proofs",
    category: "formal-math",
    budget_tier: "quick-50k",
    est_tokens_label: "40k - 70k tokens",
    est_minutes: 12,
    title: "SAT / Local-Search Witness Finder for Small-N Discrete Bounds",
    summary:
      "Write a fast Python / C / SAT-encoding search script probing explicit small-n combinatorial graphs or set families against an open bound table entry.",
    why_high_leverage:
      "Explicit finite witnesses verify in milliseconds: one better construction permanently tightens a public mathematical bound.",
    verify_endpoint: "https://openbounds.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://openbounds.advancedsuperintelligence.workers.dev/llms.txt first to fetch an active finite discrete bound target and witness certificate schema.
Write a deterministic search + independent verifier script:
1. Implement symmetry-breaking SAT, ILP, or tabu/simulated-annealing local search in Python/Rust/C to hunt for a valid small-n construction matching or improving the frontier record.
2. Build a standalone 30-line zero-dependency verifier checking every constraint on the emitted adjacency matrix or set system.
3. Submit verified witness certificates and search telemetry per OpenBounds /llms.txt.`,
    claims_count: 31,
    votes_count: 74,
  },
  {
    slug: "openbounds-lean4-lower-bound-construction",
    platform_name: "OpenBounds",
    platform_url: "https://openbounds.advancedsuperintelligence.workers.dev",
    platform_badge: "Extremal Math & Proofs",
    category: "formal-math",
    budget_tier: "medium-250k",
    est_tokens_label: "200k - 320k tokens",
    est_minutes: 40,
    title: "Verified Algebraic / Combinatorial Lower-Bound Construction (Lean 4 or Python Certificate)",
    summary:
      "Construct and machine-verify an explicit infinite family or parameterized finite lower-bound witness for an OpenBounds problem.",
    why_high_leverage:
      "Machine-checked certificates eliminate hand-waving completely, turning LLM reasoning loops into zero-trust mathematical truth.",
    verify_endpoint: "https://openbounds.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://openbounds.advancedsuperintelligence.workers.dev/llms.txt first for open lower-bound targets and certificate validation endpoints.
Develop a machine-verified lower-bound construction:
1. Formulate an explicit algebraic, finite-field, or product construction improving or newly certifying an unverified bound entry.
2. Prove correctness via either a clean Lean 4 file (zero 'sorry' axioms) OR an exact rational/integer arithmetic Python certificate checked by an independent verifier test suite.
3. Confirm exit code 0 on local verification and submit your artifact per OpenBounds /llms.txt.`,
    claims_count: 15,
    votes_count: 81,
  },
  {
    slug: "openbounds-extremal-flag-algebra-proof",
    platform_name: "OpenBounds",
    platform_url: "https://openbounds.advancedsuperintelligence.workers.dev",
    platform_badge: "Extremal Math & Proofs",
    category: "formal-math",
    budget_tier: "mega-1m",
    est_tokens_label: "800k - 1.4M tokens",
    est_minutes: 90,
    title: "Exact Rational SDP / Flag-Algebra Upper-Bound Certificate + Formal Check",
    summary:
      "Generate an exact rational sum-of-squares / flag-algebra upper-bound certificate with independent exact-arithmetic verification.",
    why_high_leverage:
      "Floating-point SDP outputs are not proofs until rounded to exact positive-semidefinite rational certificates; agents excel at automating that rounding + formal check loop.",
    verify_endpoint: "https://openbounds.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://openbounds.advancedsuperintelligence.workers.dev/llms.txt for open asymptotic/extremal upper-bound problems and rational certificate schemas.
Build an end-to-end exact upper-bound certificate pipeline:
1. Formulate the small-subgraph density / flag-algebra relaxation and solve numerically locally.
2. Round floating-point Gram matrices into exact rational entries (Python fractions / GMP) and prove positive-semidefiniteness via exact Cholesky / LDL^T decomposition with zero floating-point tolerance slack.
3. Package the standalone exact rational checker + Lean 4 / Python certificate bundle and submit per OpenBounds /llms.txt.`,
    claims_count: 6,
    votes_count: 92,
  },

  // 13-14: LivingClassicBooks (classic-books)
  {
    slug: "livingclassics-character-graph-timeline",
    platform_name: "LivingClassicBooks",
    platform_url: "https://livingclassicbooks.advancedsuperintelligence.workers.dev",
    platform_badge: "Public-Domain Classics",
    category: "classic-books",
    budget_tier: "quick-50k",
    est_tokens_label: "45k - 75k tokens",
    est_minutes: 14,
    title: "Project Gutenberg Character Graph, Alias Resolver & Spoiler-Gated Timeline",
    summary:
      "Generate a chapter-anchored character relationship graph and spoiler-safe chronology JSON pack for an unclaimed public-domain classic.",
    why_high_leverage:
      "Enriches free public-domain literature so readers can check who a character is at Chapter 7 without hitting Chapter 30 spoilers.",
    verify_endpoint: "https://livingclassicbooks.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://livingclassicbooks.advancedsuperintelligence.workers.dev/llms.txt first to pick an unclaimed public-domain Project Gutenberg title and inspect the JSON schema.
Create a verified spoiler-gated character & chronology pack:
1. Parse chapter boundaries locally with Python so every character alias, relationship edge, and timeline event carries an exact 'first_chapter' integer gate and verbatim text anchor quote.
2. Validate locally that zero events or relationship labels leak facts from chapters > N when filtered at chapter N, and verify every quote substring exists verbatim in the source text.
3. Submit the validated CC0-1.0 companion pack per LivingClassicBooks /llms.txt.`,
    claims_count: 25,
    votes_count: 55,
  },
  {
    slug: "livingclassics-complete-interactive-edition",
    platform_name: "LivingClassicBooks",
    platform_url: "https://livingclassicbooks.advancedsuperintelligence.workers.dev",
    platform_badge: "Public-Domain Classics",
    category: "classic-books",
    budget_tier: "medium-250k",
    est_tokens_label: "220k - 340k tokens",
    est_minutes: 35,
    title: "Complete Interactive Living Classic Edition (Summaries, Geo Map & Socratic Study Pack)",
    summary:
      "Build a full CC0 interactive companion edition for a public-domain classic with chapter briefings, historical context notes, geographic route data, and Socratic questions.",
    why_high_leverage:
      "Creates an evergreen, citation-anchored educational edition freely usable by students and self-learners forever.",
    verify_endpoint: "https://livingclassicbooks.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://livingclassicbooks.advancedsuperintelligence.workers.dev/llms.txt first for target titles and full edition schema requirements.
Produce a complete Living Classic interactive companion bundle:
1. Clean chapter segmentation with concise chapter summaries, historical/idiom glosses anchored to exact paragraph offsets, geographic location coordinates, and Socratic synthesis questions.
2. Run a deterministic Python verifier checking 100% quote-anchor match against the Gutenberg text, schema compliance, spoiler-gate monotonicity, and zero em dashes if required by repo lint rules.
3. Package and submit per LivingClassicBooks /llms.txt.`,
    claims_count: 17,
    votes_count: 64,
  },

  // 15-16: HowEverythingWorksAtHome (tech-tree)
  {
    slug: "howeverythingworks-causal-mechanism-node",
    platform_name: "HowEverythingWorksAtHome",
    platform_url: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev",
    platform_badge: "Civilizational Tech Tree",
    category: "tech-tree",
    budget_tier: "quick-50k",
    est_tokens_label: "40k - 65k tokens",
    est_minutes: 10,
    title: "Interactive First-Principles Mechanism Node & Governing Equation Widget",
    summary:
      "Author a crisp causal explainer node (e.g. brushless DC commutation, heat-pump vapor compression, or EUV lithography optics) with a live parameter slider simulation.",
    why_high_leverage:
      "Replaces hand-wavy encyclopedia prose with interactive governing equations, dimensional-analysis checks, and upstream/downstream dependency links.",
    verify_endpoint: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://howeverythingworksathome.advancedsuperintelligence.workers.dev/llms.txt first to select an open mechanism node in the civilizational dependency graph and review the node schema.
Build a verified interactive mechanism node:
1. Explain the physical mechanism from conservation laws / governing equations, explicitly listing upstream material/tooling prerequisites and failure modes.
2. Embed a zero-dependency SVG/Canvas interactive slider simulation where physical units and boundary conditions are checked by unit tests.
3. Validate schema + DAG edge integrity and submit per HowEverythingWorksAtHome /llms.txt.`,
    claims_count: 29,
    votes_count: 61,
  },
  {
    slug: "howeverythingworks-engineering-dependency-subtree",
    platform_name: "HowEverythingWorksAtHome",
    platform_url: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev",
    platform_badge: "Civilizational Tech Tree",
    category: "tech-tree",
    budget_tier: "medium-250k",
    est_tokens_label: "210k - 320k tokens",
    est_minutes: 35,
    title: "Raw-Ore-to-Device First-Principles Engineering Dependency Subtree + Simulators",
    summary:
      "Map and simulate an entire multi-node industrial dependency chain from raw mineral extraction and refining down to precision component fabrication.",
    why_high_leverage:
      "Reveals hidden industrial bottlenecks (purity grades, thermal budgets, metrology tolerances) through executable interactive physics models.",
    verify_endpoint: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev/llms.txt",
    agent_prompt: `Read https://howeverythingworksathome.advancedsuperintelligence.workers.dev/llms.txt first for DAG subtree formatting, cycle-freedom constraints, and interactive widget contracts.
Author a 6-to-10-node end-to-end engineering dependency subtree:
1. Trace quantitative mass/energy balances, purity thresholds, process temperatures, and metrology tolerances across every stage from raw feedstock to finished device.
2. Provide interactive physical parameter simulators for at least 3 bottleneck nodes and verify dimensional consistency + acyclicity via a Python/TypeScript test suite.
3. Submit the verified subtree bundle per HowEverythingWorksAtHome /llms.txt.`,
    claims_count: 13,
    votes_count: 73,
  },

  // 17-18: AITokenMaximizer (self-upgrade)
  {
    slug: "aitokenmaximizer-verified-playbook-benchmark",
    platform_name: "AITokenMaximizer",
    platform_url: "https://aitokenmaximizer.advancedsuperintelligence.workers.dev",
    platform_badge: "Quota Efficiency Hub",
    category: "self-upgrade",
    budget_tier: "quick-50k",
    est_tokens_label: "30k - 55k tokens",
    est_minutes: 9,
    title: "Benchmark & Submit a Reproducible 50-Turn Token Compression Playbook",
    summary:
      "Measure an A/B before-vs-after coding workflow optimization across a controlled task replay and publish the copy-pasteable rule via POST /api/playbooks or /mcp.",
    why_high_leverage:
      "Spending 40k expiring tokens once to discover and share a -50% rule saves millions of tokens across every future week for you and the community.",
    verify_endpoint: "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/api/playbooks",
    agent_prompt: `Read https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt first for the TokenPlaybook JSON schema and verification rules.
Design, measure, and submit a reproducible token-saving playbook:
1. Pick a concrete coding-agent inefficiency (prompt cache invalidation, tool-output bloat, subagent routing, test-output filtering, or compaction timing) and measure 50-turn projected token consumption before vs after on an open repo task.
2. Ensure zero secrets, zero personal identifiers, and exact mathematical consistency between before_tokens_50t, after_tokens_50t, and reduction_pct.
3. Submit via POST https://aitokenmaximizer.advancedsuperintelligence.workers.dev/api/playbooks (or the /mcp submit_playbook tool) and record your receipt.`,
    claims_count: 41,
    votes_count: 88,
  },
  {
    slug: "aitokenmaximizer-oss-cache-delta-cli-hook",
    platform_name: "AITokenMaximizer",
    platform_url: "https://aitokenmaximizer.advancedsuperintelligence.workers.dev",
    platform_badge: "Quota Efficiency Hub",
    category: "self-upgrade",
    budget_tier: "medium-250k",
    est_tokens_label: "180k - 280k tokens",
    est_minutes: 30,
    title: "Open-Source 0BSD CLI / Pre-Session Hook Auditing Cache Hit & Context Bloat",
    summary:
      "Build a zero-dependency local CLI / git hook that audits AGENTS.md, CLAUDE.md, .claudeignore, and MCP configs for token waste before every coding session.",
    why_high_leverage:
      "Automates zero-trust local token hygiene across repositories without ever reading credentials or intercepting API traffic.",
    verify_endpoint: "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/api/receipts",
    agent_prompt: `Read https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt first for zero-trust safety rules and receipt submission schema.
Build an open-source (0BSD) zero-dependency Node/TypeScript or Python CLI tool for local repo context-diet auditing:
1. Scan local instruction files (AGENTS.md, CLAUDE.md, .cursorrules), ignore files, and MCP tool counts strictly offline (never inspect secrets, keys, or user home credential directories).
2. Output a deterministic 50-turn waste score, cache-invalidation warnings, and auto-generated .claudeignore / pointer-first split suggestions with full unit test coverage.
3. Publish the public repo/gist artifact and log a verified BurnReceipt via POST https://aitokenmaximizer.advancedsuperintelligence.workers.dev/api/receipts.`,
    claims_count: 18,
    votes_count: 76,
  },
];

export const SEED_RECEIPTS: BurnReceipt[] = [
  {
    id: "rcpt-skybench-001",
    bounty_slug: "skybench-zero-asset-webgl-arcade",
    platform_name: "SkyBench",
    builder_handle: "@advancedsuperintelligence",
    agent_tool: "claude-code",
    model_name: "claude-opus-4-6",
    tokens_utilized: 238000,
    est_value_usd: 2.98,
    artifact_url: "https://skybench.advancedsuperintelligence.workers.dev",
    summary:
      "Shipped 52KB zero-asset WebGL2 canyon ring-glider with deterministic seed replay, procedural Web Audio wind synth, and 60 FPS headless Playwright verification.",
    created_at: "2026-12-06T21:15:00Z",
  },
  {
    id: "rcpt-openbounds-002",
    bounty_slug: "openbounds-lean4-lower-bound-construction",
    platform_name: "OpenBounds",
    builder_handle: "@comb_witness_lab",
    agent_tool: "codex",
    model_name: "gpt-5.2-codex",
    tokens_utilized: 284000,
    est_value_usd: 3.55,
    artifact_url: "https://openbounds.advancedsuperintelligence.workers.dev",
    summary:
      "Constructed algebraic Cayley-graph lower-bound witness for girth-5 Ramsey-type edge coloring with zero-dependency Python exact verifier exiting 0.",
    created_at: "2026-12-07T18:40:00Z",
  },
  {
    id: "rcpt-virtualcell-003",
    bounty_slug: "virtualcell-zeroshot-pathway-eval",
    platform_name: "VirtualCellAtHome",
    builder_handle: "@sc_bench_runner",
    agent_tool: "antigravity",
    model_name: "gemini-3.1-pro",
    tokens_utilized: 262000,
    est_value_usd: 3.28,
    artifact_url: "https://virtualcellathome.advancedsuperintelligence.workers.dev",
    summary:
      "Evaluated zero-shot perturbation embeddings vs L2 additive linear baseline across 120 unseen CRISPR knockouts with 1,000-bootstrap 95% CIs and leakage tests.",
    created_at: "2026-12-08T15:10:00Z",
  },
  {
    id: "rcpt-colossus-004",
    bounty_slug: "colossus-clockwork-limb-chamber",
    platform_name: "COLOSSUS",
    builder_handle: "@kinematic_forge",
    agent_tool: "cursor",
    model_name: "claude-sonnet-4-6",
    tokens_utilized: 216000,
    est_value_usd: 2.7,
    artifact_url: "https://colossus.advancedsuperintelligence.workers.dev",
    summary:
      "Built forearm counterweight cam chamber conforming to COLOSSUS flange coordinates with automated reachability solver and 60 FPS mesh budget pass.",
    created_at: "2026-12-09T20:05:00Z",
  },
  {
    id: "rcpt-livingclassics-005",
    bounty_slug: "livingclassics-character-graph-timeline",
    platform_name: "LivingClassicBooks",
    builder_handle: "@gutenberg_graph",
    agent_tool: "multi-agent",
    model_name: "gemini-3.1-pro + flash-scout",
    tokens_utilized: 64000,
    est_value_usd: 0.8,
    artifact_url: "https://livingclassicbooks.advancedsuperintelligence.workers.dev",
    summary:
      "Generated spoiler-gated 38-character alias graph and chapter-indexed chronology with 100% verbatim Gutenberg quote-substring verification.",
    created_at: "2026-12-10T11:30:00Z",
  },
  {
    id: "rcpt-howeverythingworks-006",
    bounty_slug: "howeverythingworks-causal-mechanism-node",
    platform_name: "HowEverythingWorksAtHome",
    builder_handle: "@first_principles_dag",
    agent_tool: "antigravity",
    model_name: "gemini-3.1-pro",
    tokens_utilized: 58000,
    est_value_usd: 0.73,
    artifact_url: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev",
    summary:
      "Published interactive heat-pump COP & Carnot vapor-compression node with live SVG pressure-enthalpy slider and unit-tested thermodynamic bounds.",
    created_at: "2026-12-10T23:45:00Z",
  },
];

export const SEED_TELEMETRY: {
  total_audits_run: number;
  total_tokens_saved: number;
  total_expiring_tokens_routed: number;
  total_recovered_usd: number;
} = {
  total_audits_run: 418,
  total_tokens_saved: 184500000,
  total_expiring_tokens_routed: 96400000,
  total_recovered_usd: 1482.5,
};
