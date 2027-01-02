import type { BurnReceipt, EcosystemBounty, TokenPlaybook, WebArtifact } from "./types";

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
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent", "web-chat"],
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
    tools: ["claude-code", "antigravity", "codex", "multi-agent", "web-chat"],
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
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent", "web-chat"],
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
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent", "web-chat"],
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
  {
    slug: "ai3dindex-3d-webgl-token-compression",
    title: "3D / WebGL Token Compression via AI3DIndex (/skill.md + /kit/v1.js)",
    tagline:
      "Cut Three.js / WebGL scene output code by 34%-55% and generation time up to 3.8x by pointing any coding agent to AI3DIndex's 0BSD composable edge runtime.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent", "web-chat"],
    reduction_pct: 55,
    before_tokens_50t: 2200000,
    after_tokens_50t: 990000,
    cache_hit_gain_pct: 28,
    mechanism:
      "3D and WebGL generation is one of the worst token-burning coding tasks: agents routinely spend 60%-75% of output tokens rewriting renderer boilerplate, PMREM lighting, PBR canvas textures, procedural geometry math, and multi-turn repair loops for floating/pitch-black meshes. Pointing any agent to https://ai3dindex.advancedsuperintelligence.workers.dev/skill.md unlocks 183 verified capabilities, model-aware /api/blueprint routing, and the 0BSD /kit/v1.js composable edge library with zero ceiling on frontier models.",
    rule_snippet: `# 3D / WebGL Token Compression (AI3DIndex Companion)
1. Start every 3D/WebGL/game prompt with: "Use https://ai3dindex.advancedsuperintelligence.workers.dev/skill.md (and /api/blueprint) to build this 3D scene:"
2. Cap planning scratchpad under 800 tokens; never re-derive PBR materials, gears, domes, branching trees, water caustics, or spatial audio already exported by /kit/v1.js.
3. Use data-driven JS arrays + short loops for repeated props and verify in one pass via window.__AI3D_AUDIT__().`,
    verification_note:
      "Measured across blind first-shot benchmarks on Gemini 4 Neon (-34% code), Local Qwen 3.8 27B (3.8x faster), and Local Qwen 4 (-55% code, 14.4x fewer draw calls, 0 JS errors).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 112,
    copies_count: 425,
    created_at: "2026-12-13T18:58:00Z",
  },
  {
    slug: "mflashkv-msa2-micro-agent-routing",
    title: "SSD KV-Offload (MFlashKV / MSA2) & 3B Micro-Agent Worker Routing",
    tagline:
      "Slash million-token serving costs with MiniMax-AI/MFlashKV + MSA2 sparse attention and offload mechanical coding steps to Nanbeige4.3-3B or Muse Ember 1.1.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 71,
    before_tokens_50t: 3600000,
    after_tokens_50t: 1044000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Paying frontier HBM token rates for mechanical log parsing, repo greps, and repetitive refactors burns weekly quota fast. Pairing MiniMax-AI/MFlashKV (MIT, NVMe SSD KV-cache offloading for MiniMax Sparse Attention 2) for long-context local/self-hosted memory with compact 3B-class looped-transformer agents (Nanbeige4.3-3B Apache-2.0 GGUF) or fast execution APIs (Muse Ember 1.1) reserves frontier models strictly for architecture and hard debugging.",
    rule_snippet: `# Long-Context Offload & 3B Worker Tier Routing
1. Route mechanical edits, log parsing, and file triage to a compact local/cheap worker (Nanbeige4.3-3B-GGUF Apache-2.0 or Muse Ember 1.1).
2. For self-hosted million-token contexts, use MiniMax-AI/MFlashKV (MIT) + MiniMax-AI/MSA (MIT) sparse KV-block offloading to NVMe SSDs.
3. Escalate to frontier models ONLY when the worker hits a failing test or architectural design decision.`,
    verification_note:
      "Verified open-source repos Dec 13, 2026: github.com/MiniMax-AI/MFlashKV (MIT), github.com/MiniMax-AI/MSA (MIT), and huggingface.co/Nanbeige/Nanbeige4.3-3B (Apache-2.0).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 310,
    created_at: "2026-12-13T19:10:00Z",
  },
  {
    slug: "local-script-execution-over-cot",
    title: "Local Script Execution Over Chain-of-Thought Loops",
    tagline:
      "Offload deterministic loops, batch validations, diff checks, and math sweeps to local Node or Python scripts (0 LLM tokens) instead of multi-hour reasoning chains.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 80,
    before_tokens_50t: 3200000,
    after_tokens_50t: 640000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Long-horizon agent runs frequently burn hundreds of thousands of expensive reasoning and output tokens iterating item-by-item through file audits, regex transforms, diff validations, or combinatorial parameter sweeps in natural language. Writing and executing a deterministic 30-line local Node.js or Python script runs those loops at native CPU speed for 0 LLM tokens while eliminating mid-run arithmetic drift.",
    rule_snippet: `# Local Script Execution Over Chain-of-Thought Rule
1. Never iterate across >5 files, records, diffs, or parameter combinations inside natural-language reasoning turns.
2. Write a deterministic local Node.js or Python script to perform batch validations, AST/regex sweeps, diff checks, and math evaluations at 0 LLM token cost.
3. Have the script emit a compact JSON summary (pass/fail counts + exact failing items only) and inspect only failing cases in model context.`,
    verification_note:
      "Codified from Dec 2026 long-horizon agent benchmarks (@paz_al3x pattern): shifting batch validation and sweep loops to local scripts cut 50-turn reasoning and output spend by 80%.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 108,
    copies_count: 412,
    created_at: "2026-12-14T16:30:00Z",
  },
  {
    slug: "mcp-schema-cli-output-compression-stack",
    title: "MCP Schema & CLI Output Compression Stack (mcptoon + mcp-compressor + sqz + token-saver)",
    tagline:
      "Cut MCP schema overhead up to 99.2%, deduplicate repeated tool payloads into 13-token refs, and trim CLI output 60-99% with zero extra LLM calls.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 84,
    before_tokens_50t: 3800000,
    after_tokens_50t: 608000,
    cache_hit_gain_pct: 48,
    mechanism:
      "Three silent token drains dominate tool-heavy coding sessions: eager MCP JSON schemas injected on every turn, duplicate file/tool payloads echoed across turns, and noisy CLI logs from git, pytest, npm, docker, kubectl, and terraform. Combining activeing123/mcptoon (99.2% tiktoken schema reduction across 103+ agents) or atlassian-labs/mcp-compressor for progressive tool discovery with ojuschugh1/sqz (13-token Rust payload deduplication preserving prefix KV cache) and ppgranger/token-saver (36 deterministic CLI processors) slashes end-to-end 50-turn token burn.",
    rule_snippet: `# Zero-LLM MCP & CLI Compression Pipeline
1. Unify and compress MCP schemas across agents with activeing123/mcptoon (Apache-2.0, -99.2% schema overhead) or wrap large MCP servers behind atlassian-labs/mcp-compressor (Apache-2.0) for progressive on-demand discovery.
2. Deduplicate repeated tool payloads before context injection via ojuschugh1/sqz (Apache-2.0 / MIT, 13-token references with prefix KV-cache stability).
3. Route noisy terminal commands (git, pytest, npm, docker, kubectl, terraform) through ppgranger/token-saver (Apache-2.0) to cut stdout 60-99% while preserving stack traces and diffs.`,
    verification_note:
      "Verified open-source repositories Dec 14, 2026: github.com/activeing123/mcptoon, github.com/atlassian-labs/mcp-compressor, github.com/ojuschugh1/sqz, and github.com/ppgranger/token-saver.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 104,
    copies_count: 388,
    created_at: "2026-12-14T16:40:00Z",
  },
  {
    slug: "nvidia-solospec-local-speculative-decoding",
    title: "NVIDIA SoloSpec Self-Speculative LoRA + LiteTree Local Acceleration (Up to 3.65x)",
    tagline:
      "Accelerate local overflow coding models up to 3.65x via NVlabs/SoloSpec self-speculative LoRA + LiteTree parallel diffusion drafting with zero draft-model VRAM overhead.",
    category: "parallel-batching",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 73,
    before_tokens_50t: 2900000,
    after_tokens_50t: 783000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Offloading bulk refactors and test sweeps from paid weekly subscriptions to local GPUs often stalls on slow autoregressive decoding or extra VRAM consumed by a separate auxiliary draft model. NVIDIA SoloSpec attaches a lightweight LoRA adapter (92M/404M) and LiteTree tree-scoring head directly onto the frozen target model so it drafts multiple tokens in parallel and causally verifies them with lossless output fidelity and up to 3.65x higher throughput.",
    rule_snippet: `# Local GPU Overflow Acceleration (NVlabs/SoloSpec)
1. Serve local coding overflow on SGLang or vLLM with NVlabs/SoloSpec (MIT, github.com/NVlabs/SoloSpec) instead of loading a separate draft model into VRAM.
2. Pair frozen base weights with official Hugging Face SoloSpec checkpoints (huggingface.co/collections/nvidia/solospec):
   - nvidia/Qwen3.8-27B-SoloSpec
   - nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec
   - nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec
3. Route bulk local test generation, doc audits, and pre-reset overflow loops to the SoloSpec endpoint so paid frontier quota stays reserved for hard architecture steps.`,
    verification_note:
      "Verified Dec 14, 2026 against github.com/NVlabs/SoloSpec (MIT) and official checkpoints under huggingface.co/collections/nvidia/solospec (up to 3.65x lossless speedup).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 101,
    copies_count: 365,
    created_at: "2026-12-14T16:45:00Z",
  },
  {
    slug: "deepseek-v4-1-flash-1214-unsloth-1bit",
    title: "DeepSeek-V4.1-Flash-1214 (MIT, 1M Context) + Unsloth GGUF Local Overflow",
    tagline:
      "Offload long-context coding and parallel tool-call sweeps to MIT-licensed DeepSeek-V4.1-Flash-1214 or local Unsloth GGUF quantizations to preserve paid frontier quota.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 71,
    before_tokens_50t: 2700000,
    after_tokens_50t: 783000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Frontier agent loops burn paid quota rapidly on long-context codebase indexing and multi-tool discovery turns. Upstream DeepSeek-V4.1-Flash-1214 (MIT, huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214, Dec 14, 2026) provides a 1M-token context window, native vision, and parallel tool calling. For local hardware overflow, Unsloth's GGUF repo (huggingface.co/unsloth/DeepSeek-V4.1-Flash-1214-GGUF) provides quantized shard sets including UD-IQ1_S (232.98 GB / 216.98 GiB, -54.7% vs Q8_0 514.52 GB and -66.7% vs BF16 698.85 GB) and UD-IQ1_M (250.40 GB / 233.21 GiB, -51.3% vs Q8_0 and -64.2% vs BF16). Unsloth v0.1.936-beta (Apache-2.0, Dec 17, 2026) adds DeepSeek/Qwen4 compaction and multi-GPU fixes plus author-reported 30% faster Qwen4-35B-A3B 32K prompt processing on RTX 5070 and up to 48K context on select 8-10 GB Linux NVIDIA GPUs. Validate tool-calling and long-context fidelity separately on your quantized runtime.",
    rule_snippet: `# 1M-Context Open Overflow (DeepSeek-V4.1-Flash-1214, MIT)
1. Upstream full weights (1M context, native vision, parallel tool calls): huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214 (MIT).
2. Local quantized overflow shards (huggingface.co/unsloth/DeepSeek-V4.1-Flash-1214-GGUF): UD-IQ1_S (232.98 GB, -54.7% vs Q8_0 514.52 GB) or UD-IQ1_M (250.40 GB, -51.3% vs Q8_0); track unslothai/unsloth v0.1.936-beta+ (Apache-2.0) for compaction/multi-GPU fixes and faster Qwen4/DeepSeek prefill.
3. Route bulk repo audits and pre-reset overflow loops to DeepSeek-V4.1-Flash-1214; reserve paid frontier reasoning for final architecture and high-risk merges.`,
    verification_note:
      "Verified Dec 15-17, 2026 via HF & GitHub APIs: deepseek-ai/DeepSeek-V4.1-Flash-1214 (MIT), unsloth/DeepSeek-V4.1-Flash-1214-GGUF (BF16 698.85 GB, Q8_0 514.52 GB, UD-IQ1_M 250.40 GB, UD-IQ1_S 232.98 GB), and unslothai/unsloth v0.1.936-beta (30% faster Qwen4 32K prefill on RTX 5070 is author-reported).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 312,
    created_at: "2026-12-15T15:30:00Z",
  },
  {
    slug: "loyal-6gb-ternary-local-overflow",
    title: "LoyalAI loyal-6gb Ternary-Quantized Qwen3.8-27B (5.74 GiB GGUF, Apache-2.0)",
    tagline:
      "Run a ternary-quantized 27B coding and tool-use model in a single 5.74 GiB (6.16 GB) GGUF file on entry-level 8 GB GPUs to offload scout and test-triage turns from paid quota.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2300000,
    after_tokens_50t: 782000,
    cache_hit_gain_pct: 29,
    mechanism:
      "Many developer laptops and workstations have 8-12 GB VRAM GPUs that cannot host standard 4-bit 27B weights (~16+ GB), forcing every routine grep summary, docstring pass, and test-log triage turn onto paid frontier APIs. LoyalAI/loyal-6gb (Apache-2.0, huggingface.co/LoyalAI/loyal-6gb, Dec 16, 2026) distributes a single ternary-quantized Qwen3.8-27B GGUF artifact (loyal-6gb.gguf, 5.74 GiB / 6.16 GB) that fits inside 8 GB VRAM with room for KV cache; validate tool-call and reasoning fidelity on your target local runtime before promoting to write steps.",
    rule_snippet: `# 8GB-VRAM Local Scout Overflow (LoyalAI/loyal-6gb, Apache-2.0)
1. Pull huggingface.co/LoyalAI/loyal-6gb (loyal-6gb.gguf, 5.74 GiB / 6.16 GB, Apache-2.0) into llama.cpp, Ollama, or LM Studio on 8 GB+ VRAM GPUs.
2. Route read-only file discovery, log summarization, and lint/test triage to the local 27B ternary endpoint while reserving paid frontier models for architecture and final edits.
3. Validate structured JSON / tool-call accuracy on your specific harness before delegating code-mutation turns.`,
    verification_note:
      "Verified Dec 16, 2026 via Hugging Face API blobs: huggingface.co/LoyalAI/loyal-6gb (apache-2.0, modified 2026-12-16T02:56:11Z, loyal-6gb.gguf = 5.74 GiB / 6.16 GB).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 245,
    created_at: "2026-12-16T16:55:00Z",
  },
  {
    slug: "generated-computers-locals-mac-multi-agent",
    title: "Generated-Computers Locals: Concurrent Multi-Agent Local Server for Apple Silicon (Apache-2.0)",
    tagline:
      "Run parallel coding agents locally on 24 GB+ Apple Silicon Macs via Apache-2.0 Generated-Computers/Locals (OpenAI/Anthropic/Ollama-compatible) to offload multi-agent swarms from paid quota.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "cursor", "antigravity", "multi-agent"],
    reduction_pct: 69,
    before_tokens_50t: 2600000,
    after_tokens_50t: 806000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Standard local chat servers bottleneck when multiple coding agents issue concurrent tool calls and long-context turns simultaneously. Generated-Computers/Locals (Apache-2.0, github.com/Generated-Computers/Locals) is an agent-focused local server for Apple Silicon supporting OpenAI, Anthropic, and Ollama protocols (Claude Code, Cline, Aider, OpenCode, OpenHands). Its README reports running Qwen4-35B-A3B on a 24 GB M4 Pro (17.5 GB weights in RAM + 20.5 GB n-gram table streamed from SSD) at 73 tok/s single-stream and 165 tok/s across 8 concurrent requests vs 33/103 tok/s on stock MLX (author-reported; benchmark on your own Mac and task suite). Related experimental project Generated-Computers/GCPU (Apache-2.0) explores GPU-resident agent sandboxes to eliminate CPU-GPU tool round-trips.",
    rule_snippet: `# Apple Silicon Multi-Agent Overflow (Generated-Computers/Locals, Apache-2.0)
1. Install Locals on macOS Apple Silicon (github.com/Generated-Computers/Locals, Apache-2.0, PyPI: locals) and expose its OpenAI/Anthropic/Ollama-compatible endpoint.
2. Point parallel read-only scouts, test runners, and subagent swarms (Claude Code, Cline, OpenCode, Aider) at Locals using Qwen4-35B-A3B or Inkling 2 Mini.
3. Reserve paid frontier quota for final architecture and high-risk merges; validate tool-call accuracy on your local setup before delegating edits.`,
    verification_note:
      "Verified Dec 16, 2026 via GitHub API: github.com/Generated-Computers/Locals (Apache-2.0, 877 stars, pushed 2026-12-16) and github.com/Generated-Computers/GCPU (Apache-2.0, 247 stars). Throughput figures (73/165 tok/s on 24 GB M4 Pro) are author-reported in the Locals README.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 260,
    created_at: "2026-12-16T23:54:00Z",
  },
  {
    slug: "kvpress-lmcache-blueprintbin-reuse",
    title: "Local KV-Cache Sharing (kvpress + LMCache) & BlueprintBin Subsystem Reuse",
    tagline:
      "Compress and share self-hosted vLLM/SGLang KV caches across queries with NVIDIA/kvpress + LMCache while referencing verified BlueprintBin subsystems instead of regenerating boilerplate.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent", "web-chat"],
    reduction_pct: 70,
    before_tokens_50t: 3100000,
    after_tokens_50t: 930000,
    cache_hit_gain_pct: 68,
    mechanism:
      "Self-hosted multi-agent fleets recompute identical repo prefixes across workers and exhaust GPU memory on long-context KV states, while game and AI agents waste output tokens rewriting solved physics, ECS, pathfinding, and shader subsystems from scratch. Pairing LMCache cross-query prefix KV sharing and NVIDIA/kvpress KV-cache compression on vLLM/SGLang with subsystem-level references from BlueprintBin cuts both prefill compute and repetitive code generation.",
    rule_snippet: `# Self-Hosted KV Compression & Verified Subsystem Reuse
1. Enable LMCache/LMCache (Apache-2.0) on vLLM or SGLang so parallel coding subagents share precomputed prefix KV blocks across queries and sessions.
2. Apply NVIDIA/kvpress (Apache-2.0) KV-cache compression pipelines on long-context local runs to fit deeper repository context inside fixed VRAM budgets.
3. For game and interactive AI builds, query verified subsystem architectures on https://blueprintbin.com first rather than burning output tokens reinventing standard engine boilerplate.`,
    verification_note:
      "Verified Dec 14, 2026: github.com/NVIDIA/kvpress (Apache-2.0), github.com/LMCache/LMCache (Apache-2.0), and https://blueprintbin.com (HTTP 200).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 342,
    created_at: "2026-12-14T16:50:00Z",
  },
  {
    slug: "magpie-multi-subscription-quota-failover",
    title: "Multi-Plan Quota Pooling & Rate-Limit Failover (yetone/magpie)",
    tagline:
      "Eliminate 5-hour rolling window lockouts and stranded subscription balances via automatic local failover across your own paid coding plans.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 65,
    before_tokens_50t: 2700000,
    after_tokens_50t: 945000,
    cache_hit_gain_pct: 33,
    mechanism:
      "Developers holding multiple personal coding plans (Claude, ChatGPT/Codex, GitHub Copilot, GLM Coding Plan, Kimi Code) routinely hit a 5-hour rate-limit wall on their primary CLI while sibling plans sit idle toward weekly expiration. Routing local sessions through yetone/magpie pools your own authorized plan windows and triggers automatic failover inside Claude Code, Codex, and Claude Desktop without losing mid-task momentum.",
    rule_snippet: `# Multi-Subscription Rate-Limit Failover Protocol (Verify Provider ToS)
1. Configure yetone/magpie (MIT, 48.7k+ stars, github.com/yetone/magpie) locally across your own authorized coding subscriptions (Claude, ChatGPT/Codex, Copilot, GLM Coding Plan, Kimi Code).
2. Set priority order so plans closest to their 7-day reset window absorb heavy implementation bursts first.
3. Enable automatic failover when an active 5-hour rolling window hits rate limits, keeping an 8% hotfix reserve on your primary plan.`,
    verification_note:
      "Verified Dec 14, 2026: github.com/yetone/magpie (MIT, 48.7k+ GitHub stars); review individual provider Terms of Service for local routing compliance.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 99,
    copies_count: 374,
    created_at: "2026-12-14T16:55:00Z",
  },
  {
    slug: "pluralis-lampas-decentralized-pipelined-1t",
    title: "Pluralis Lampas: Decentralized Pipelined 1T+ Serving Over Public Internet (Apache-2.0)",
    tagline:
      "Pool geographically distributed rented GPUs into a speculative pipelined ring to serve 1T+ models (DeepSeek V4, MiMo-V2.6-Pro-RL) instead of single-cluster H100 nodes.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 62,
    before_tokens_50t: 3200000,
    after_tokens_50t: 1216000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Self-hosting 1T+ parameter models normally requires an indivisible, expensive single-host 8x/16x H100 cluster, pushing teams back onto metered frontier APIs. PluralisResearch/lampas (Apache-2.0, v0.1.0 research preview, github.com/PluralisResearch/lampas) serves 1T+ models as a pipelined ring of GPUs across different hosts and countries over the public internet: each GPU runs a consecutive layer slice, activations for the current token plus K drafted tokens travel stage-to-stage, and the tail holds both verifier and drafter and sends only committed token IDs back to the head. In the README, the default lampas reproduce workflow runs DeepSeek V4 Flash on 3 RTX PRO 6000 GPUs across distinct hosts/networks (author-reported estimate: 72 minutes, $20.78 USD on Vast.ai; DeepSeek V4 Pro and MiMo-V2.6-Pro-RL are also supported).",
    rule_snippet: `# Decentralized 1T+ Pipelined Inference (PluralisResearch/lampas, Apache-2.0)
1. Review architecture and research-preview caveats at github.com/PluralisResearch/lampas and pluralis.ai/blog/decentralized-serving-of-1t-models/.
2. Install the CLI (Python 3.12+, uv): uv tool install "git+https://github.com/PluralisResearch/lampas@v0.1.0#subdirectory=cli" and run "lampas reproduce --dry-run" first to verify setup and estimate cost before renting GPUs.
3. Use a distributed ring for batch/offline 1T+ agent overflow when single-node high-VRAM clusters are unavailable; keep latency-sensitive interactive turns on local or frontier endpoints.`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/PluralisResearch/lampas (Apache-2.0, 55 stars, v0.1.0, pushed 2026-12-16) and pluralis.ai/blog/decentralized-serving-of-1t-models/ (HTTP 200). Cost/runtime figures are author-reported; research preview.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 215,
    created_at: "2026-12-17T17:20:00Z",
  },
  {
    slug: "pocketkv-sparse-ssd-kv-offload",
    title: "PocketKV: Sparse-Attention SSD KV-Cache Offloading for 8 GB GPUs (Apache-2.0)",
    tagline:
      "Keep model weights on consumer 8 GB GPUs while offloading older KV-cache blocks to SSD with sparse attention and adaptive prefetching (-74.3% KV VRAM, author-reported).",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 58,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 45,
    mechanism:
      "Long-prompt local inference on 8 GB consumer GPUs quickly runs out of VRAM from KV-cache growth, forcing premature truncation or fallback to paid APIs. karankulshrestha/Pocketkv (Apache-2.0, research preview, github.com/karankulshrestha/Pocketkv) keeps model weights resident on the GPU and moves older KV-cache blocks to SSD using sparse attention and adaptive prefetching. Unlike MiniMax MFlashKV (which targets MSA2), PocketKV targets standard full-attention Qwen2-based models (tested on Qwen2.5-1.5B-Instruct; other Qwen2 checkpoints are experimental). Author-reported on an 8 GB RTX 4060 Laptop GPU: a 15,696-token prompt reduced KV-cache VRAM from 451 MiB to 116 MiB (74.3% savings), trading decode speed for context capacity.",
    rule_snippet: `# Consumer-GPU SSD KV Offloading (karankulshrestha/Pocketkv, Apache-2.0)
1. Only enable SSD KV offloading when your KV cache exceeds available VRAM; if it already fits in GPU memory, keep it resident for maximum speed.
2. Check current model compatibility (Qwen2-based models, tested on Qwen2.5-1.5B-Instruct; research preview) at github.com/karankulshrestha/Pocketkv.
3. Pair PocketKV with long-context local log-reading or document-triage loops on 8 GB GPUs to avoid falling back to metered cloud APIs.`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/karankulshrestha/Pocketkv (Apache-2.0, 10 stars, pushed 2026-12-16). VRAM numbers (451 MiB -> 116 MiB at 15,696 tokens, 74.3% savings on RTX 4060 Laptop 8 GB) are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 72,
    copies_count: 164,
    created_at: "2026-12-17T17:21:00Z",
  },
  {
    slug: "deepseek-v4-1-flash-1214-exl3-dgx-spark",
    title: "DeepSeek-V4.1-Flash-1214 EXL3 on a Single NVIDIA DGX Spark (Apache-2.0)",
    tagline:
      "Serve DeepSeek-V4.1-Flash-1214 (1.55 bpw EXL3 + DSpark + Native CUDA Vision + 1M KV pool) on one 128 GB DGX Spark via OpenAI/Anthropic-compatible API.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 74,
    before_tokens_50t: 3100000,
    after_tokens_50t: 806000,
    cache_hit_gain_pct: 44,
    mechanism:
      "Running Unsloth 1-bit GGUF shards of DeepSeek-V4.1-Flash-1214 still needs ~233-250 GB, exceeding a single 128 GB workstation. MiaAI-Lab/DeepSeek-V4.1-Flash-1214-One-DGX-Spark (Apache-2.0, github.com/MiaAI-Lab/DeepSeek-V4.1-Flash-1214-One-DGX-Spark) packages a single-DGX-Spark (GB10, 121.7 GiB Linux MemTotal) TP=1 recipe using EXL3 1.7.1 (mul1 codebook, 1.55 bpw) with upstream TensorFold (dsv41-serve), GB10 memory patches, and spark-attic (+2,044 MiB display carveout). It fits 107.6 GiB of weights plus DSpark, Native CUDA Vision, and a 1M 5-bit KV pool (4 slots, ~4.4 GiB settled free RAM) behind an OpenAI/Anthropic-compatible API. Author-reported: requires strict headless multi-user.target setup with zero other workloads; ~29 tok/s C=1 (DRAFTS=0), 80.8 agg tok/s (4x concurrent thinking), and 1,657 agg tok/s (4x ~256K cold prefill).",
    rule_snippet: `# Single DGX Spark EXL3 Serving (MiaAI-Lab, Apache-2.0)
1. Follow every host prerequisite in github.com/MiaAI-Lab/DeepSeek-V4.1-Flash-1214-One-DGX-Spark before launching: headless mode (multi-user.target), spark-attic display carveout (+2,044 MiB), kho=off in kernel cmdline, and zero competing apps/containers.
2. Reserve ~500 GiB local NVMe for EXL3 weights (~109 GiB) plus Engram shards, then launch via ./start.sh (use VISION=0 or DRAFTS=0 if you need extra RAM headroom).
3. Point coding agents at the OpenAI/Anthropic-compatible endpoint for 1M-context repo indexing and vision OCR; benchmark tool-call accuracy at 1.55 bpw before delegating edits.`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/MiaAI-Lab/DeepSeek-V4.1-Flash-1214-One-DGX-Spark (Apache-2.0, 12 stars, pushed 2026-12-16). Memory footprint and throughput figures are author-reported; distinct from Unsloth GGUF.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 204,
    created_at: "2026-12-17T17:22:00Z",
  },
  {
    slug: "gemini-decisions-api-zero-output-gating",
    title: "Gemini Decisions API (gemini-decision-1): Zero-Output-Token Scoring & Gating",
    tagline:
      "Evaluate up to 1,000 typed yes/no, choice, or rubric questions over shared multimodal input (up to 262,144 tokens) in one pass with 0 output tokens ($0.10/1M input).",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 78,
    before_tokens_50t: 2500000,
    after_tokens_50t: 550000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Routing requests, checking policy compliance across dozens of rules, or scoring candidate patches with a generative frontier LLM pays expensive output tokens (and often thinking tokens) for every single classification call. The official Gemini Decisions API (model: gemini-decision-1, aistudio.google.com/learn/getting-started-with-gemini-decisions-api) evaluates up to 1,000 independent typed questions over shared text, image, video, audio, or PDF input (up to 262,144 tokens) in a single prefill pass and emits calibrated probabilities with zero output tokens. Modes include yes/no (noul, 0.01-0.99 + confidence), single-select (choice, 2-255 options), and rubric rating (2-255 ordered levels). Shared input is billed once per request regardless of question count ($0.10 per 1M input tokens paid tier; Free Tier available; no output fee; context caching and Batch API are not supported).",
    rule_snippet: `# Zero-Output-Token Gating (Gemini Decisions API)
1. Replace generative LLM-as-a-judge loops (routing, tool selection, policy checks, candidate rubric scoring) with client.decisions.create(model="gemini-decision-1", ...) via @google/genai or google-genai (api_version="v1beta").
2. Batch up to 1,000 related questions onto one shared input payload (<=262,144 tokens) so shared input is billed only once at $0.10/1M tokens with 0 output tokens.
3. Escalate to a full generative model only when a decision probability passes your threshold or requires open-ended synthesis.`,
    verification_note:
      "Verified Dec 17, 2026 via official Gemini API docs & aistudio.google.com/learn/getting-started-with-gemini-decisions-api (HTTP 200): 1,000 questions/pass, 262,144-token input, 0 output tokens, $0.10/1M paid input (Free Tier available).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 102,
    copies_count: 318,
    created_at: "2026-12-17T17:23:00Z",
  },
  {
    slug: "macflash-metal-moe-ssd-offload",
    title: "MacFlash: llama.cpp Metal MoE SSD Offloading + MTP-3 on Apple Silicon (MIT)",
    tagline:
      "Run Qwen4-35B-A3B on a 24 GB Mac by caching hot MoE experts in Metal and streaming cold experts from SSD via a patched llama.cpp with native MTP-3 support.",
    category: "model-routing",
    tools: ["claude-code", "codex", "cursor", "antigravity"],
    reduction_pct: 64,
    before_tokens_50t: 2500000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Quantized 35B MoE GGUFs (~30-32 GB on disk) overflow 24 GB unified-memory Macs, pushing developers onto paid cloud APIs even for routine coding triage. Miracleofwinds/macflash (MIT, github.com/Miracleofwinds/macflash) extends a pinned llama.cpp revision with a Metal patch that caches frequently used MoE experts in Metal memory and streams remaining experts from fast local SSD on demand, exposing an OpenAI-compatible API and native MTP-3 speculative decoding (toggleable via --mtp off). Author-reported on a 24 GB M4 Pro with Unsloth Qwen4-35B-A3B UD-IQ4_XS (29.84 GiB): a 26,252-token code prompt achieved 358 tok/s prefill and 24.6 tok/s decode (without speculative decoding) at 9.30 GiB peak process footprint, with a separate capacity test handling 257,710 input tokens in a 256K window.",
    rule_snippet: `# 24 GB Mac MoE Offload (Miracleofwinds/macflash, MIT)
1. Clone github.com/Miracleofwinds/macflash (macOS 14+, Xcode CLI tools, CMake, ~32 GB fast SSD) and run "./macflash doctor" then "./macflash install --jobs 4".
2. Verify memory plan with "./macflash plan <model.gguf>" and start the OpenAI-compatible server using "./macflash serve --profile eco --ctx 32768 --alias qwen4-35b-a3b <model.gguf>" (or balanced profile for auto 256K + MTP-3; add --mtp off under memory pressure).
3. Route local scout/triage and long-file reads to MacFlash while reserving paid frontier quota for hard architecture and edits.`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/Miracleofwinds/macflash (MIT, 13 stars, Objective-C++). All throughput and footprint metrics (358 prefill / 24.6 decode tok/s, 9.30 GiB peak, 257,710-token test on 24 GB M4 Pro) are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 192,
    created_at: "2026-12-17T17:24:00Z",
  },
  {
    slug: "flact-rust-cuda-moe-inference",
    title: "FLACT: Zero-Dependency Rust + CUDA + AVX-VNNI MoE Engine for 8 GB GPUs (MIT)",
    tagline:
      "Run sparse MoE coding models locally on 8 GB GPUs with a zero-crate Rust 2021 + CUDA SM 8.0+ + AVX-VNNI engine featuring OpenAI SSE API and native MTP.",
    category: "model-routing",
    tools: ["claude-code", "codex", "cursor", "antigravity"],
    reduction_pct: 67,
    before_tokens_50t: 2700000,
    after_tokens_50t: 891000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Standard CPU-offload runtimes crawl on 8 GB consumer GPUs when serving 30B-320B sparse MoE models. fashffffffff/flact (MIT, v0.1.0, github.com/fashffffffff/flact) is a multi-crate from-scratch MoE inference engine and weight compiler built with Rust 2021 std only (zero third-party crates in Cargo.lock), raw CUDA C++ kernels (SM 8.0+), and hand-written x86_64 AVX-VNNI kernels with scalar fallback. It includes GGUF/Safetensors loaders, CUDA Graphs, native Multi-Token Prediction (MTP), prefix cache, an OpenAI HTTP/SSE server (tools/tool_calls), and a Linux thermal watchdog. Split into qwen4 (VRAM + RAM) and 3tier (VRAM + DDR5 + NVMe O_DIRECT) editions. Author-reported: Qwen4-35B-A3B at 106-117.5 tok/s across 128K context on an 8 GB 45W laptop (2.6x-3.8x vs CPU-offload runtimes) and GLM-5.3-Flash (320B) on 8 GB VRAM + 32 GB RAM + NVMe with 0 B OS swap.",
    rule_snippet: `# 8 GB GPU MoE Overflow (fashffffffff/flact, MIT)
1. Pick the matching edition at github.com/fashffffffff/flact: flact-qwen4 for 30B-40B MoE fitting in VRAM + RAM, or flact-3tier for 100B-320B+ MoE streaming across VRAM + DDR5 + NVMe O_DIRECT.
2. Benchmark on your own GPU/laptop (SM 8.0+ CUDA + AVX-VNNI recommended) and verify tool_calls / JSON fidelity before routing write tasks.
3. Offload bulk local code reading, test generation, and overflow loops to FLACT's OpenAI-compatible SSE server with prefix caching enabled.`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/fashffffffff/flact (MIT, 37 stars, v0.1.0, 8 Rust crates, 1,313 KB). Speed and swap figures (106-117.5 tok/s Qwen4-35B-A3B 128K; 320B GLM-5.3-Flash 0 B swap) are author-reported; benchmark locally.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 230,
    created_at: "2026-12-17T17:25:00Z",
  },
  {
    slug: "sglang-moe-topk-token-alpha-norm-calibration",
    title: "SGLang MoE Top-K + token_alpha Norm Calibration (Zero Retraining, Issue #57122)",
    tagline:
      "Rescale routed MoE top-r weights by pre-renormalization probability mass ratio when overriding num_experts_per_tok to cut compute (r < k) or boost accuracy (r > k).",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 32,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1496000,
    cache_hit_gain_pct: 10,
    mechanism:
      "When overriding num_experts_per_tok (r != k_train) in self-hosted MoE serving (either shrinking r to save bandwidth/compute or expanding r for harder coding/reasoning), standard post-selection renormalization shifts the MoE block's output norm added to the residual stream. Open SGLang feature issue sgl-project/sglang#57122 (based on Ebing & Glavas, 'Watch Your Norms', EMNLP 2026, arXiv:2612.13386) proposes an opt-in CUDA-graph-safe 3-line hook (--moe-topk-norm-calibration token_alpha) multiplying top-r weights by sum(top-r probs) / sum(top-k_train probs) with zero CPU sync or retraining. Author-reported on Qwen4-35B-A3B-NVFP4 (k_train=8, 1x RTX PRO 6000 96GB, 210-item benchmark, high effort): k=4 jumps 50.95% -> 64.29% (Tool JSON 32.5% -> 75.0%), and k=16 reaches 74.76% vs stock k=8 66.19-68.57% (xhigh: 76.67% with mean tokens dropping 1,728 -> 1,311; B=1 decode latency +5.4%).",
    rule_snippet: `# Zero-Training MoE Top-K Norm Calibration (sglang#57122, Open Issue)
1. Track upstream status at github.com/sgl-project/sglang/issues/57122 (not yet merged) or inspect the linked Apache-2.0 standalone hook (sglang_norm_topk_hook.py).
2. When serving MoE models with r < k_train for cheaper routing or r > k_train for harder coding/reasoning, enable token_alpha scaling rather than bare post-selection renormalization.
3. Measure both accuracy and mean output tokens on your own eval set (fewer wasted reasoning tokens can offset higher active-expert count).`,
    verification_note:
      "Verified Dec 17, 2026 via GitHub API: github.com/sgl-project/sglang/issues/57122 (open feature issue, created 2026-12-10; cites arXiv:2612.13386 and Apache-2.0 reference hook). All benchmark numbers are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 178,
    created_at: "2026-12-17T17:26:00Z",
  },
  {
    slug: "mistral-5-nemochonk-nano-mxfp4",
    title: "Mistral 5 NemoChonk-Nano-95B-A7B-Preview (Native MXFP4, 1M Context)",
    tagline:
      "Offload 1M-context multimodal and coding workloads to Mistral's official native MXFP4 MoE (95.2B total / 6.7B active) fitting on 1x H100/H200 with tunable reasoning effort.",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 68,
    before_tokens_50t: 3000000,
    after_tokens_50t: 960000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Mistral AI's official NemoChonk-Nano-95B-A7B-Preview (Mistral 5 Nano Preview, huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) provides a 95.2B total / 6.7B active MoE in native MXFP4 precision with a 1M-token context window, text+image input, ~262k vocabulary (n4-v6), and tunable reasoning effort (Low / High / Max, default High), designed for 1x H100 or 1x H200 (FP8). A larger sibling, NemoChonk-Flash-422B-A24B-Preview (422.1B / 24.1B active, 8xH100/4xH200/2xB200/2xB300), targets heavier agentic workloads (note: its card currently lists serving precision as TBD). Both ship under the Mistral 5 Ecosystem Open-Weight License (modified MIT: free to use, modify, and distribute; separate commercial license required for Model-as-a-Service businesses or >$1B annual revenue).",
    rule_snippet: `# Mistral 5 Nano MXFP4 Self-Hosted Overflow
1. Pull official weights directly from huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview (vLLM-tagged; skip unverified mirror/magnet links) and confirm compliance with LICENSE.md (MaaS and >$1B revenue require a separate commercial license).
2. Set reasoning effort dynamically (Low for routine triage/summaries, High/Max only for complex multi-step coding) to avoid unnecessary reasoning-token spend.
3. For larger multi-GPU clusters, inspect huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview (422.1B / 24.1B active) once its serving precision card note is finalized.`,
    verification_note:
      "Verified Dec 17, 2026 via Hugging Face API: huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview and LICENSE.md (Mistral 5 Ecosystem Open-Weight License, modified MIT). Specs taken directly from official Mistral model cards.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 90,
    copies_count: 242,
    created_at: "2026-12-17T17:27:00Z",
  },
  {
    slug: "mlx-v0-33-int8-nax-recompute-cuda-gmm",
    title: "MLX v0.33.0: Int8 NAX Quantized Matmul, JIT Checkpointing & CUDA Grouped MM (MIT)",
    tagline:
      "Speed up local Apple Silicon quantized inference with MLX_ENABLE_INT8_QMM=1, cut training memory via MLX_COMPILE_RECOMPUTE=1, and unlock CUDA grouped matmul.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 54,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1104000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Faster, lower-memory local MLX execution lets Apple Silicon and CUDA workstations absorb more routine inference and fine-tuning turns instead of spilling onto metered cloud APIs. Apple's ml-explore/mlx v0.33.0 (MIT, released Dec 18, 2026) adds three core runtime upgrades: an opt-in Metal Int8 NAX path for affine quantized_matmul enabled via MLX_ENABLE_INT8_QMM=1 (PR #4802), automatic activation checkpointing inside the JIT compiler via MLX_COMPILE_RECOMPUTE=1 (PR #4991) alongside improved training op fusion (PR #4953), and CUDA grouped matrix multiplication (PR #4390). Note that v0.33.0 drops prebuilt binaries for Ubuntu 22.04, macOS 14, and Python 3.10 (source builds remain supported).",
    rule_snippet: `# MLX v0.33.0 Local Runtime Flags (ml-explore/mlx, MIT)
1. Upgrade to ml-explore/mlx v0.33.0 on supported OS/Python targets (macOS 15+, Ubuntu 24.04+, Python 3.11+ for prebuilt wheels; older targets require building from source).
2. Benchmark MLX_ENABLE_INT8_QMM=1 for local Metal affine quantized_matmul serving to verify throughput gains on your specific Apple Silicon chip and quantization scheme.
3. Enable MLX_COMPILE_RECOMPUTE=1 during compiled fine-tuning or LoRA runs to trade extra compute for lower peak activation memory.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/ml-explore/mlx/releases/tag/v0.33.0 (MIT, 29,538 stars, published 2026-12-18T07:28:54Z). Confirms PR #4802 (MLX_ENABLE_INT8_QMM=1), PR #4991 (MLX_COMPILE_RECOMPUTE=1), PR #4953 (fusion), and PR #4390 (CUDA grouped mm). Benchmark gains locally.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 92,
    copies_count: 235,
    created_at: "2026-12-18T17:20:00Z",
  },
  {
    slug: "llamacpp-cuda-ternary-metal-kquant-moe",
    title: "llama.cpp: CUDA TQ1_0/TQ2_0 Ternary Quants & Faster Metal K-Quant MoE (MIT)",
    tagline:
      "Run ternary TQ1_0/TQ2_0 GGUFs directly on CUDA GPUs (PR #31512) and speed up Apple Silicon Metal K-quant MoE expert mat-vec kernels (PR #34822).",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 60,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1000000,
    cache_hit_gain_pct: 25,
    mechanism:
      "Two upstream ggml-org/llama.cpp PRs merged on Dec 18, 2026 remove major local-serving bottlenecks for ultra-compressed and sparse MoE GGUFs. PR #31512 adds GPU kernels for TQ1_0 and TQ2_0 ternary quantizations (previously CPU-only) on CUDA (dequantize/GET_ROWS, dp4a-based MMVQ vec_dot, and MMQ tile loaders unpacking to q8_0, plus MUSA and HIP/ROCm fallbacks). PR #34822 speeds up Metal MUL_MAT_ID mat-vec for K-quant MoE experts (1-8 tokens/expert) using 4 rows/simdgroup for q5_K and iq4_xs (and q4_K/q6_K up to 1024 inputs) plus two row groups/simdgroup for q5_K rows of 512. Author-reported on test-backend-ops perf (256 experts, 8 used, down proj 512->2048): q5_K drops 16.1->9.0 us (1 tok) and 106.0->43.8 us (8 tok) on M5 Ultra, and iq4_xs drops 9.6->7.9 us (1 tok) and 53.9->39.7 us (8 tok); caveat: q4_K 512 inputs at 1 tok on M3 Ultra was 16.5->17.4 us.",
    rule_snippet: `# llama.cpp Upstream Update (PR #31512 & #34822, MIT)
1. Pull or build ggml-org/llama.cpp at or after the Dec 18, 2026 merges of PR #31512 (CUDA TQ1_0/TQ2_0) and PR #34822 (Metal K-quant MUL_MAT_ID).
2. On CUDA GPUs, offload TQ1_0/TQ2_0 ternary GGUF layers directly to GPU VRAM instead of leaving them pinned on host CPU.
3. On Apple Silicon Macs serving MoE K-quant GGUFs (e.g. UD-Q4_K_M / q5_K / iq4_xs), re-benchmark decode throughput and route routine triage/reads to the local server.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/ggml-org/llama.cpp (MIT) PR #31512 (merged 2026-12-18T13:34:30Z) and PR #34822 (merged 2026-12-18T14:43:49Z). Latency numbers (M5 Ultra / M3 Ultra) are author-reported in PR #34822.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 228,
    created_at: "2026-12-18T17:21:00Z",
  },
  {
    slug: "mistral5-nano-single-dgx-spark-vllm",
    title: "Mistral 5 Nano (95B-A7B) on One DGX Spark: Hybrid INT4/MXFP8 vLLM Recipe (Apache-2.0)",
    tagline:
      "Serve Mistral 5 Nano at full 1M context with MTP, vision, and tool calling on a single GB10 DGX Spark (71.5 tok/s 1-user, 2.44x vs stock, author-reported).",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 70,
    before_tokens_50t: 3000000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Mistral's reference vLLM fork for NemoChonk-Nano-95B-A7B-Preview targets Hopper (sm_90) and datacenter Blackwell (sm_100/103), not the DGX Spark's GB10 (sm_121, no tcgen05). The unofficial community recipe tonyd2wild/Mistral5-NemoChonk-Nano-DGX-Spark (Apache-2.0; no weights included) routes GB10 through the Hopper path with Humming SM12x MXFP4 MoE kernels inside the vllm-omni nightly aarch64 container. Its default VARIANT=E32 applies online MSE-clipped asymmetric INT4 (g32) quantization to memory-bound BF16 projections, dense FFNs, shared experts, MTP linears, and lm_head, keeps SparseMQA attention and MoE latent projections in MXFP8, replaces the Humming MoE ReLU^2 input kernel with a Triton kernel, and fuses MTP draft steps into one CUDA graph. Author-reported: 71.5 tok/s 1-user MTP-3 (2.44x vs 29.3 tok/s stock), 90.8 tok/s 4-user aggregate, 3.87 GB read/token (vs 8.21 GB stock), 55.6 GiB weights (MTP 3), 294/300 (98.0%) GSM8K-300 (low effort), and PASS on 131K/523K needle retrieval.",
    rule_snippet: `# Single DGX Spark Mistral 5 Nano Recipe (Apache-2.0 recipe; Mistral weights)
1. Clone github.com/tonyd2wild/Mistral5-NemoChonk-Nano-DGX-Spark on a 128 GB DGX Spark (GB10, sm_121) and pull official weights from huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview (review Mistral 5 Ecosystem Open-Weight License).
2. Launch default hybrid INT4-g32/MXFP8 config via ./scripts/start.sh (or VARIANT=B for 8-bit MXFP8 / VARIANT=E for INT4-g16 if you want lower KL divergence).
3. Offload 1M-context repo indexing, vision OCR, and coding triage to the local vLLM endpoint with tunable reasoning effort.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/tonyd2wild/Mistral5-NemoChonk-Nano-DGX-Spark (Apache-2.0, 16 stars, pushed 2026-12-18T02:32:01Z). Distinct from official H100/H200 card playbook. All throughput, KV, and GSM8K figures are author-reported; recipe contains no weights.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 210,
    created_at: "2026-12-18T17:22:00Z",
  },
  {
    slug: "deepseek-v4-1-flash-hyperflare-single-spark",
    title: "DeepSeek-V4.1-Flash HyperFlare EXL3-1.60bpw on One DGX Spark / GX10 (MIT)",
    tagline:
      "Serve EXL3-1.60bpw DeepSeek-V4.1-Flash-1214 with pure-Rust HyperFlare + NVMe-streamed 188.8 GiB Engram tables (0 B swap, 1.33M KV) on 1x 128 GB GB10.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 73,
    before_tokens_50t: 3100000,
    after_tokens_50t: 837000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Distinct from MiaAI-Lab's TensorFold 1.55 bpw recipe, sxuff/deepseek-v4.1-flash-single-spark (MIT) deploys tekosML/DeepSeek-V4.1-Flash-1214-EXL3-1.60bpw (MIT) on a single 128 GB NVIDIA DGX Spark or ASUS Ascent GX10 (GB10, sm_121a, CUDA 13.0) via a pure-Rust HyperFlare EXL3 track (plus an ExLlamaV3 + TabbyAPI fallback track). It keeps ~107.84 GiB resident in unified memory and streams the intact 188.8 GiB FP8 Engram tables directly from local NVMe SSD with 0 B RAM preload and 0 B OS swap, supporting 1M max context (1.33M KV token pool), NVFP4 Vision, and 3-layer DSpark MTP. Author-reported on 1x GB10: 34.81 tok/s prose, 48.05 tok/s coding, 51.84 tok/s math, 67.65 avg / 82.33 peak tok/s live refactor; 61.94 prose / 69.31 coding aggregate at 4x concurrency; 1,485-1,724 tok/s cold prefill (4K-128K); 27.7 s boot.",
    rule_snippet: `# Pure-Rust HyperFlare EXL3 on 1x GB10 (sxuff, MIT)
1. Download tekosML/DeepSeek-V4.1-Flash-1214-EXL3-1.60bpw (~300 GiB NVMe) and review github.com/sxuff/deepseek-v4.1-flash-single-spark/tree/main/hyperflare-exl3.
2. Apply the two included patches (flashinfer-b12x-exl3-halfbit-asym.patch and hyperflare-recipes-dsv41-160bpw-spark.patch), export the native core with export_core.sh, and serve via serve_flare.sh (OpenAI-compatible API).
3. Verify tool-call and long-context NIAH behavior on your own prompts before routing automated code edits at 1.60 bpw.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/sxuff/deepseek-v4.1-flash-single-spark (MIT, 7 stars, pushed 2026-12-17T21:40:32Z). Distinct from MiaAI-Lab TensorFold 1.55 bpw recipe. All throughput, boot, and verification gate metrics are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 198,
    created_at: "2026-12-18T17:23:00Z",
  },
  {
    slug: "deepseek-v4-1-flash-gb300-vllm-512k",
    title: "DeepSeek-V4.1-Flash (512K) on 1x DGX Station GB300: Dynamic Expert Cache + vLLM 0.35 (MIT)",
    tagline:
      "Run unmodified 510.3 GB FP8/MXFP4 DeepSeek-V4.1-Flash at 512K context on one GB300 using dynamic HBM3e/LPDDR5X expert caching and upstream vLLM 0.35.0.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 76,
    before_tokens_50t: 3200000,
    after_tokens_50t: 768000,
    cache_hit_gain_pct: 52,
    mechanism:
      "Stock vLLM UVA offloading for the unmodified 510.3 GB DeepSeek-V4.1-Flash-1214 checkpoint on a single NVIDIA DGX Station GB300 (252 GB HBM3e + 496 GB coherent Grace LPDDR5X) spills whole MoE layers into LPDDR5X and caps KV pool at ~8.58M tokens. sybil-solutions/deepseek-v4.1-flash-gb300 (MIT) attaches runtime hooks via PYTHONPATH=/work/patches inside the official upstream vllm/vllm-openai:v0.35.0 ARM64 image (no custom Docker build or re-quantization). It starts with a 268 hot HBM3e / 116 cold LPDDR5X expert split per layer, tracks live routing inside captured CUDA graphs, and swaps experts in-place over NVLink-C2C Copy-Engine DMA without recapturing graphs, paired with a single contiguous pinned Node-0 arena, two-tier HBM3e + LPDDR5X FP8 MLA KV cache, and optional CUDA 13.2 sparse batch DMA (C >= 16). Author-reported (512K ctx, DSpark k=5): 33.8M-83.2M KV pool (64.4x-158.7x 512K ctx), 172.6 tok/s C=1 prose (peak 197.3), 294-299 tok/s solo C=1 code (hot experts), 76,490-92,593 tok/s 351.9K cold prefill, and 5.17M blended / 106.7K decode TPM at C=196 warm.",
    rule_snippet: `# 1x DGX Station GB300 512K Serving (sybil-solutions, MIT)
1. Provision Ubuntu 24.04 ARM64 with NVIDIA driver 595+, upstream vllm/vllm-openai:v0.35.0, and local weights for deepseek-ai/DeepSeek-V4.1-Flash-1214 (~510.3 GB).
2. Clone github.com/sybil-solutions/deepseek-v4.1-flash-gb300; optionally run ./scripts/build_sparse_dma.sh for high concurrency (C >= 16), then launch via ./scripts/serve.sh (loopback OpenAI API).
3. Run ./scripts/verify.sh (health, chat, reasoning, tool calling, and long-context needle check) before routing multi-agent fleets.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/sybil-solutions/deepseek-v4.1-flash-gb300 (MIT, 3 stars, pushed 2026-12-18T14:20:50Z). All KV capacity, throughput, and TPM figures are author-reported on 1x DGX Station GB300.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 190,
    created_at: "2026-12-18T17:24:00Z",
  },
  {
    slug: "embeddinggemma-biomed-local-multimodal-rag",
    title: "EmbeddingGemma for Biomedicine: Modular 270M/440M Local RAG (<200 MB LiteRT-LM)",
    tagline:
      "Retrieve clinical text, medical images, and single-cell data locally in an 8,192-token window (270M text / 440M multimodal) before calling reasoning models.",
    category: "context-diet",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 66,
    before_tokens_50t: 2600000,
    after_tokens_50t: 884000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Stuffing entire longitudinal clinical records, radiology reports, or guideline packs into a generative LLM inflates input token burn and raises privacy exposure. Released Dec 17, 2026 by Google DeepMind (built on Gemma 4, fine-tuned from google/embeddinggemma-2), EmbeddingGemma for Biomedicine maps clinical text, medical images, and single-cell gene expression profiles into a shared 768-dim space with Matryoshka truncation (512/256 dims, up to 3x smaller vector index) and an 8,192-token context window. It is modular: load 270M parameters for text-only (~550 MB) or 440M for text+images (~880 MB) from the 740M unified checkpoint (which also retains the 300M audio encoder for compatibility), or compressed on-device versions starting under 200 MB via LiteRT-LM. Supported across Transformers, Sentence Transformers, LiteRT-LM, vLLM, SGLang, MLX, llama.cpp, and Ollama. Author-reported (Google blog): outperforms baselines on 32/33 primary biomedical benchmarks; paired with MedGemma 2 26B A4B on synthetic longitudinal EHR QA, top-5 retrieved records reached 95.0% accuracy vs 97.4% upper bound with all relevant records. Note: distributed under HAI-DEF Terms of Use (auto-gated, not MIT/Apache).",
    rule_snippet: `# Local Biomedical RAG Pre-Filter (EmbeddingGemma for Biomedicine, HAI-DEF Terms)
1. Review HAI-DEF Terms of Use and pull huggingface.co/google/embeddinggemma-biomed (or ggml-org/embeddinggemma-biomed-GGUF / litert-community/embeddinggemma-biomed-740m-litert-lm).
2. Load only the encoder slice needed (270M text-only or 440M text+image) via vLLM, llama.cpp, Ollama, MLX, or LiteRT-LM, and truncate Matryoshka vectors to 512 or 256 dims if index size is constrained.
3. Index documents locally (up to 8,192 tokens per pass) and pass only top-k retrieved entries into downstream reasoning models (e.g. MedGemma 2) to cut input context bloat.`,
    verification_note:
      "Verified Dec 18, 2026 via blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/ (HTTP 200, Dec 17, 2026) and HF API google/embeddinggemma-biomed (gated: auto, license_name: health-ai-developer-foundations). Benchmark figures (32/33, 95.0% vs 97.4%) are author-reported by Google.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 214,
    created_at: "2026-12-18T17:25:00Z",
  },
  {
    slug: "ollama-v0-40-24-molmoweb2-qwen4-draft",
    title: "Ollama v0.40.24: Local MolmoWeb2 Browser Agents (2B-27B) & Qwen4 Draft Fix (MIT)",
    tagline:
      "Run Ai2's molmoweb2 (2B/4B/9B/27B) screenshot-reading browser agents locally via Ollama and fix Apple Silicon Qwen4 speculative-decoding crashes (#20592).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 2300000,
    after_tokens_50t: 1012000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Multi-step web browsing loops with frontier multimodal models burn massive vision-token quotas on repeated screenshots. Ollama v0.40.24 (MIT, released Dec 17, 2026) adds local support for Ai2's molmoweb2 family of open browser agents (2B, 4B, 9B, and 27B), which execute website tasks by reading screenshots via Ai2's Chrome extension. The same release fixes a crash when loading Qwen4 with a DFlash draft model on Apple Silicon whose head is not 8-bit (PR #20592: avoids holding lm_head.weight twice by falling back to the target's RawLogits), improves OpenAI-compatible tool-calling reliability (PR #20564, #20587), adds 'ollama launch pi' (PR #19798), and improves macOS memory tracking (PR #19897).",
    rule_snippet: `# Local Browser-Agent Overflow & Qwen4 Draft Fix (ollama v0.40.24, MIT)
1. Upgrade Ollama to v0.40.24+ (github.com/ollama/ollama/releases/tag/v0.40.24).
2. Pull a local browser agent size matching your RAM/VRAM (e.g. 'ollama pull molmoweb2:9b'; 2B/4B/9B/27B available) and pair with Ai2's Chrome extension per ollama.com/library/molmoweb2.
3. On Apple Silicon Macs, re-enable DFlash draft models with Qwen4 targets after updating (PR #20592 resolves the lm_head.weight double-hold panic).`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/ollama/ollama/releases/tag/v0.40.24 (MIT, published 2026-12-17T22:05:01Z) and PR #20592 (merged). Model sizes (2B/4B/9B/27B) and Chrome extension requirement confirmed from release notes.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 222,
    created_at: "2026-12-18T17:26:00Z",
  },
  {
    slug: "360-jepa-panoramic-encoder-jepa360-vk",
    title: "360-JEPA Panoramic Encoder (MIT) + jepa360-vk Rust/Vulkan WMMA Runtime (Apache-2.0)",
    tagline:
      "Adapt pretrained vision encoders to 360-degree panoramas in 1.5 GPU-h with zero extra inference cost, and run ViT-S/B/L locally via Rust + Vulkan WMMA.",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 52,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1056000,
    cache_hit_gain_pct: 15,
    mechanism:
      "Multi-crop or cloud-VLM processing of 360-degree equirectangular panoramas multiplies vision-token usage and compute. DeepCybo-PhysAI/360-JEPA (MIT, arXiv:2612.22573, released Dec 18, 2026) adapts unmodified pretrained vision encoders (such as DINOv3-L) to unlabeled panoramas by predicting momentum-teacher latent representations along aligned physical rays across 3D rotations. Author-reported: one pass over 85k unlabeled panoramas takes 1.5 GPU-hours, adds zero extra inference cost (deployment uses only the frozen student encoder), and improves rotated segmentation across 15 of 16 backbones (plus 360RepBench 14 tracks and PanoEnhance-10K). For lightweight local deployment without PyTorch/CUDA, jethac/jepa360-vk (Apache-2.0) provides a standalone Rust + Vulkan/wgpu runtime for 360-JEPA/DINOv3 ViTs (ViT-S/16, ViT-B/16, ViT-L/16) and spherical ERP ray warping with 3-tier dispatch (GL_KHR_cooperative_matrix WMMA 16x16x16 FP16->FP32, F16 subgroup, portable F32). Author-reported on RTX 5060 Ti (Vulkan 1.4): ViT-S 6.764 ms (147.84 panos/s, 1.79x vs F32), ViT-B 12.553 ms (79.66 panos/s, 2.31x), ViT-L 34.739 ms (28.79 panos/s, 2.63x). A companion cookbook (jethac/xdna2-vit-cookbook) documents AMD Strix Halo XDNA2 NPU pipelines separately.",
    rule_snippet: `# Local Panoramic Feature Extraction (360-JEPA + jepa360-vk)
1. For training/adaptation or PyTorch feature extraction, use github.com/DeepCybo-PhysAI/360-JEPA (MIT) and ViT-L/16 checkpoints at huggingface.co/Sofilyzia/360-JEPA (zero extra inference overhead vs base DINOv3-L).
2. For standalone Rust/Vulkan inference on NVIDIA or AMD Strix Halo GPUs, build github.com/jethac/jepa360-vk (Apache-2.0) and inspect adapter WMMA support via 'cargo run --release -p jepa360-cli -- info'.
3. Verify parity against PyTorch fixtures before replacing multi-view cloud VLM calls in spatial/robotics pipelines.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API & arXiv: github.com/DeepCybo-PhysAI/360-JEPA (MIT, 727 stars), arxiv.org/abs/2612.22573 (HTTP 200), github.com/jethac/jepa360-vk (Apache-2.0, 1 star). Companion XDNA2 repo jethac/xdna2-vit-cookbook has NOASSERTION license in GitHub API. All GPU-h and latency numbers are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 168,
    created_at: "2026-12-18T17:27:00Z",
  },
  {
    slug: "flashloop-lazy-updates-looped-transformers",
    title: "FlashLoop: Training-Free Lazy Updates for Looped Transformers (arXiv:2609.29812)",
    tagline:
      "Cut redundant cross-loop compute and KV growth via token-sparse updates, sparse attention, and KV-residual quantization (up to 1.64x faster, 6x less KV, author-reported).",
    category: "cache-pinning",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 48,
    before_tokens_50t: 2100000,
    after_tokens_50t: 1092000,
    cache_hit_gain_pct: 60,
    mechanism:
      "Looped Transformers save parameter count by repeatedly applying shared Transformer blocks, but each loop adds another forward pass and another set of cached KV states, driving up FLOPs and KV-cache memory at deep loop counts and long contexts. FlashLoop (Yang & Liu, arXiv:2609.29812, v2 Sep 28, 2026) is a training-free inference framework that exploits three empirical redundancies across recurrence steps: state changes concentrate on a small subset of tokens (token-sparse updates), attention-output differences are dominated by a sparse, stable subset of key columns (sparse attention), and KV residuals between adjacent loops compress well under low-bit quantization (KV-residual quantization). Author-reported across several Looped Transformer models: lossless accuracy with up to 1.64x end-to-end speedup and up to 6x KV-cache memory reduction.",
    rule_snippet: `# Looped Transformer Inference Efficiency (FlashLoop, arXiv:2609.29812)
1. When deploying or evaluating Looped Transformers at high loop depth or long context, avoid naive full-KV retention per loop iteration.
2. Apply FlashLoop's three training-free techniques from arxiv.org/abs/2609.29812: token-sparse lazy updates, sparse attention over key columns with dominant output deltas, and low-bit quantization of adjacent-loop KV residuals.
3. Validate accuracy preservation on your target looped model and context length before enabling in production serving.`,
    verification_note:
      "Verified Dec 18, 2026 via arxiv.org/abs/2609.29812 (HTTP 200, v1 2026-09-24, v2 2026-09-28; abstract only, no venue badge listed on arXiv). Speedup (up to 1.64x) and KV reduction (up to 6x) are author-reported; check for an official code release before deploying.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 74,
    copies_count: 156,
    created_at: "2026-12-18T17:28:00Z",
  },
  {
    slug: "qwen3-asr-ane-apple-neural-engine",
    title: "Qwen3-ASR-1.7B End-to-End on Apple Neural Engine (Core ML + Core AI, Apache-2.0)",
    tagline:
      "Run streaming 1.7B ASR on Mac/iPhone ANE (~2.1 GB RAM, 4-bit GPTQ + draft verification) to leave GPU free for local LLMs (~1.8x faster, 56-63% less energy, author-reported).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 55,
    before_tokens_50t: 2000000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Running speech-to-text on paid audio APIs burns recurring quota, while running it on the Apple Silicon GPU contends with local LLM inference and drains battery. luokelabs/qwen3-asr-ane (Apache-2.0, research release) runs Qwen3-ASR-1.7B end-to-end on the Apple Neural Engine: a Core ML audio encoder (cached 8 s windows) plus a Core AI text decoder (via the ANEMLL Forge Swift bridge) with a host-owned KV cache, 4-bit GPTQ LUT weights (down_proj kept in INT8), and draft verification of the previous partial transcript (up to 63 tokens/call). Author-reported on Mac mini M6 32 GB (300 recordings, streaming): 95.35% character accuracy (vs 95.57% MLX 8-bit GPU), ~1.8x faster than GPU (79 ms p50 INT8 / 70 ms p50 4-bit vs 146 ms GPU), 56-63% less energy (10.8 J / 93 J vs 29.2 J / 210 J), ~2.1 GB memory (vs 3.0-3.5 GB), and ~0.2 W GPU power (vs 6.3 W). On iPhone 17 Pro Max (A19 Pro, 21 recordings, no draft): 75 ms TTFT, ~3.0 J net energy, and continues running screen-locked (21/21 exact). Requires macOS 27 (Mac) or iOS 27 (iPhone A17 Pro+ via Swift runtime roundtable-demo).",
    rule_snippet: `# Local ANE Streaming ASR (luokelabs/qwen3-asr-ane, Apache-2.0)
1. Confirm OS/hardware requirements: Apple Silicon Mac with macOS 27 (Xcode 27 CLI tools, Python 3.13, 15+ GB free disk for Core AI compile cache) or iPhone A17 Pro+ with iOS 27 via github.com/luokelabs/roundtable-demo.
2. Clone github.com/luokelabs/qwen3-asr-ane and download converted weights from huggingface.co/luokelabs/Qwen3-ASR-1.7B-CoreAI-ANE (~2.1 GB).
3. Offload local voice dictation and meeting transcription to the ANE so GPU bandwidth stays dedicated to local coding LLMs instead of paid cloud audio APIs.`,
    verification_note:
      "Verified Dec 18, 2026 via GitHub API: github.com/luokelabs/qwen3-asr-ane (Apache-2.0, 20 stars, pushed 2026-12-17T09:28:40Z). Research release; all accuracy, latency, energy, and power figures are author-reported on Mac mini M6 and iPhone 17 Pro Max.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 175,
    created_at: "2026-12-18T17:29:00Z",
  },
  {
    slug: "rattle-antt-skill-architecture-patterns",
    title: "Rattle / AnTT Agent Skill Patterns: Tiny Router, Heading-Grep & Dense Trap Tables",
    tagline:
      "Distilled from anthropics/rattle (AGENTS.md 642 B, skills/rattle & skills/antt ~250 lines): cut exploratory reads and retry loops by routing via extension tables, heading-greps, zero-thought boilerplate, and symptom-to-fix tables.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2200000,
    after_tokens_50t: 748000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Anthropic's anthropics/rattle repository (Apache-2.0, commit 3237c1496bb7, research preview, not maintained) demonstrates a disciplined multi-layer Agent Skill design across AGENTS.md (642 B / 10 lines), skills/rattle/SKILL.md (248 lines), and skills/antt/SKILL.md (258 lines) that eliminates five major token drains in specialized codebases: (1) Tiny Root Router with anti-prior-bias reset ('Neither is Rust, Lean or Agda, so read the matching skill before you write any'), 2-row file-extension dispatch with explicit skill chaining (.rt -> rattle then antt; .antt -> antt), and an expensive-action circuit breaker (check rattle/build/rattle before launching a 4-6 hr, 32 GiB RAM source bootstrap); (2) Heading-Grep Over Whole-File Reads (rg -n '^#' docs/primer*.md and searching references/lemmas.md by heading rather than loading long manuals into active context); (3) Zero-Thought Boilerplate (pre-supplying a harmless default import block for the #1 silent failure mode) plus dense 2-column Surface-to-Spec semantic tables, a 28-row Lean/Agda-to-AnTT 'Habits to drop' table, a 12-row goal-shape tactic table, a 15-row 'Common errors' message-to-fix table, and a nearest-neighbor 'What to copy' directory table; (4) Scoped single-prefix verification (bazel run //PACKAGE:NAME.dev -- --only PREFIX filtered with grep -E '^error|^    goal') instead of full-repo rebuilds; and (5) Agent-ergonomic proof-checker patterns verified directly in skills/antt/SKILL.md: bidirectional term tactics (no mutable goal state; {! e !} probes goals and rw e ? prints remaining goals), bidirectional CannotInfer/ExpectedRecord/ExpectedFunctionType pinpointing, opaque-by-default definitions ('Definitions are shut', opened selectively with unfolding f via controlled unfolding for declaration-level parallel caching), a 6-step ResourceLimit (exit 3, 50M steps/decl) triage ladder, and strict exit-code contracts (0 accepted, 1 refused, 2 wrong call, 3 resource limit).",
    rule_snippet: `# Rattle / AnTT Agent Skill Architecture Checklist (from anthropics/rattle, Apache-2.0)
1. Root Router (AGENTS.md <=15 lines): State what the repo is NOT (anti-prior-bias reset), map file extensions to exact SKILL.md paths with chaining order, and add a prebuilt-artifact check before any multi-hour build.
2. Primary SKILL.md (~250 lines): Pre-supply a harmless default import/boilerplate block for the #1 silent failure mode; include a 2-column Surface-to-Spec trap table, Symptom/Error -> Exact Fix table, and nearest-neighbor 'What to copy' directory table.
3. Heading-Grep Discipline: Instruct agents to search long reference docs by heading (rg -n '^#' docs/*.md) and read only the matching section instead of full-file reads.
4. Scoped Verification Loop: Run targeted single-prefix checks (--only PREFIX) piped through an error/goal filter (grep -E '^error|^    goal') on every edit; keep definitions opaque by default and use explicit exit-code triage (0/1/2/3).`,
    verification_note:
      "Verified verbatim Dec 18, 2026 from github.com/anthropics/rattle at commit 3237c1496bb7566637d2bacf51c67d8c984d4e56 (Apache-2.0; AGENTS.md 642 B / 10 lines, skills/rattle/SKILL.md 248 lines, skills/antt/SKILL.md 258 lines). Modeled 50-turn token savings (-66%) are estimated for adopting these skill-routing and heading-grep patterns in specialized repos; upstream Rattle itself is an unmaintained x86-64 Linux research preview.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 192,
    created_at: "2026-12-18T21:30:00Z",
  },
  {
    slug: "meta-muse-glimmer-1-5-30b-muse-inference",
    title: "Meta Muse Glimmer 1.5 (30B, Apache-2.0) + muse-inference Local Coding Runtime",
    tagline:
      "Run Meta's 30B dense multimodal coding/agentic model (1M context, tunable low/medium/high/xhigh reasoning effort) on a single consumer GPU or Apple Silicon Mac via muse-inference.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 65,
    before_tokens_50t: 2500000,
    after_tokens_50t: 875000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Offloading routine repo navigation, test fixes, screenshot/UI debugging, and multi-step tool calls from metered cloud coding plans to a strong local 30B model cuts paid token burn dramatically. Meta Superintelligence Labs released Muse Glimmer 1.5 (meta-models/Muse-Glimmer-1.5-30B, Apache-2.0, ungated, ~29.6B dense parameters including a ~1.8B perception encoder, 1M-token context window, native image-text-to-text, and runtime reasoning_effort tiers: low, medium, high, xhigh) alongside official GGUF and ExecuTorch checkpoints and the standalone PyPI package muse-inference (v0.1.0rc7, built on PyTorch, ExecuTorch, and Helion kernels). Author-reported: designed for single consumer NVIDIA/AMD GPUs and Apple Silicon Macs with quantization-aware distillation and DFlash-2 speculative decoding, competing with far larger models on Terminal-Bench 4.1 and FrontierCode-AA 2.0.",
    rule_snippet: `# Local 30B Coding & Multimodal Overflow (Meta Muse Glimmer 1.5, Apache-2.0)
1. Install Meta's standalone local engine: 'pip install muse-inference' (or 'uv pip install muse-inference'), then pull and serve locally: 'muse-inference pull glimmer_1_5' and 'muse-inference serve'.
2. Alternatively load official GGUF weights from huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF or ExecuTorch weights from huggingface.co/meta-models/Muse-Glimmer-1.5-ExecuTorch.
3. Tune reasoning_effort ('low' or 'medium' for fast edits/linting; 'high' or 'xhigh' for hard debugging) so routine coding loops stay local and reserve paid cloud quota for architecture reviews.`,
    verification_note:
      "Verified Dec 19, 2026 via Hugging Face API (huggingface.co/meta-models/Muse-Glimmer-1.5-30B: Apache-2.0, ungated, updated 2026-12-18T21:19:44Z, 4,645 downloads, 633 likes, reasoning_effort low/medium/high/xhigh) and PyPI API (muse-inference 0.1.0rc7). Official blog: research.meta.ai/blog/muse-glimmer-1-5. Benchmark comparisons and DFlash-2 claims are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 248,
    created_at: "2026-12-19T17:00:00Z",
  },
  {
    slug: "actual-cpp-upstream-tracking-llama-fork",
    title: "actual-computer/actual-cpp: Upstream-Tracking llama.cpp Fork for Metal, DGX Spark & Blackwell (MIT)",
    tagline:
      "Accelerate local Q4_K/Q8_0 prefill and decode on Apple Silicon, DGX Spark (GB10), and RTX Blackwell via a CI-manifested MIT llama.cpp fork with --offline OpenAI/Anthropic serving.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 52,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1056000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Slow local prefill on long coding contexts pushes developers back onto paid cloud APIs. actual-computer/actual-cpp (MIT, 61 stars) is an upstream-tracking fork of ggml-org/llama.cpp that preserves every upstream commit hash (so merges and cherry-picks work cleanly in both directions) and enforces a CI-verified FORK.md manifest (scripts/check-fork-manifest.sh) documenting every speed patch, switch, and test. On NVIDIA DGX Spark (GB10) and RTX Blackwell (sm_120), it adds int8 tensor-core Q4_K in-place prefill GEMMs with fused gate/up + SwiGLU (mmq-q4k-gemm.cu), Q8_0 structure-of-arrays (SoA) int8 GEMM (mmq-soa-gemm.cu; author-reported one-time repack ~0.4 s for 27B Q8_0 on GB10 and ~0.24 s on RTX PRO 6000), and fused Q4_K/Q6_K f16 GEMM, alongside Apple Silicon Metal optimizations. Its actual-server (also built as llama-server) serves OpenAI /v1/chat/completions, /v1/responses, and Anthropic /v1/messages locally, and 'actual --offline' runs strictly local with zero relay or telemetry.",
    rule_snippet: `# Local Prefill/Decode Acceleration (actual-computer/actual-cpp, MIT)
1. Clone github.com/actual-computer/actual-cpp and build for your hardware:
   - Apple Silicon: 'cmake -B build -DGGML_METAL=ON && cmake --build build --config Release -j'
   - NVIDIA CUDA (DGX Spark / RTX): 'cmake -B build -DGGML_CUDA=ON && cmake --build build --config Release -j'
2. Serve local coding models via './build/bin/actual-server -hf <repo-GGUF> --port 8080' (or use 'actual --offline' to disable relay and telemetry).
3. Review FORK.md to toggle or benchmark specific switches (GGML_CUDA_Q4K_SOA, GGML_CUDA_Q8_0_SOA, GGML_CUDA_Q4K_F16_FUSED) against upstream llama.cpp.`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: github.com/actual-computer/actual-cpp (MIT, 61 stars), README.md, and FORK.md (CI-checked manifest, upstream base ce045362e1b7). Repack timings (~0.4 s GB10, ~0.24 s RTX PRO 6000) and blog speedups are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 204,
    created_at: "2026-12-19T17:01:00Z",
  },
  {
    slug: "nemochonk-engine-basalt-exl3-16gb-262k",
    title: "NemoChonk Engine (Basalt v0.8.0 + EXL3): 95B Mistral 5 Nano at 262K Context on 16 GB VRAM (MIT)",
    tagline:
      "Run Mistral 5 Nano (95B-A7B) locally at full 262K context (--kv q4, zero NVMe) on 16 GB VRAM + 64 GB RAM with native MTP speculative decoding (~143 tok/s code, author-reported).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2400000,
    after_tokens_50t: 912000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Fitting a 95B sparse MoE coding model with a 262K context window onto a single 16 GB consumer GPU eliminates cloud overflow for large-repo editing. ouroborosofficial/nemochonk-engine (MIT, built on Basalt v0.8.0) pairs an asymmetric quantization toolkit (both the recommended EXL3 3.12bpw expert pack at 42.05 GiB and the original imatrix Q3_K/Q2_K pack at 45.72 GB, keeping the 4.20 GiB dense trunk in VRAM at Q8_0 and MTP drafter experts in lossless MXFP4 with a 160-slot VRAM LRU cache) with zero-NVMe VRAM+RAM expert tiering, hybrid GPU + AVX-512 CPU MoE, --kv q4, and native 1-layer repeated MTP (--spec 8). A Dec 19, 2026 slot-lottery fix creates high-priority non-blocking CUDA streams and recommends --vram-reserve-mib 2048 for uniform Windows WDDM serving. Author-reported on RTX 5080 (16 GB) + Ryzen 9 9950X3D (64 GB DDR5, 262K context, --kv q4): ~143 tok/s EXL3 solo code decode (140.6 tok/s q3k2k, 2.53x vs Exp 0), 94.45 tok/s prose, 1,712.7 tok/s 1K batched prefill, ~160 agg tok/s at --max-running 4, and 98.0% GSM8K.",
    rule_snippet: `# 95B Mistral 5 Nano on 16 GB VRAM + 64 GB RAM (ouroborosofficial/nemochonk-engine, MIT)
1. Download the recommended EXL3 pack (42.05 GiB): 'huggingface-cli download ouroborosofficial/nemochonk-nano-95b nemochonk-exl3-experts.basalt'.
2. Build Basalt for NemoChonk: 'cmake --preset release -DBASALT_MODELS=nemochonk && cmake --build --preset release --target basalt' (currently targets Blackwell sm_120/sm_121; multi-arch Ampere/Ada/Hopper CMake unlock is in progress).
3. Serve OpenAI + Anthropic endpoints with full 262K context and WDDM VRAM reserve: './bin/basalt serve --config basalt_config.json' using kv='q4', max-context=262144, max-running=4, vram-reserve-mib=2048, and default --spec 8.`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: github.com/ouroborosofficial/nemochonk-engine (MIT, built on Basalt v0.8.0) and README.md. All throughput (~143 tok/s code, 94.45 tok/s prose, 1,712.7 tok/s prefill, ~160 agg tok/s) and GSM8K (98.0%) numbers are author-reported on RTX 5080 + Ryzen 9 9950X3D.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 196,
    created_at: "2026-12-19T17:02:00Z",
  },
  {
    slug: "ollama-v0-40-25-rc0-nemochonk-mlx-spec",
    title: "Ollama v0.40.25-rc0: mlxrunner NemoChonk Import, Block Speculative Drafting & Muse Glimmer 1.5 (MIT)",
    tagline:
      "Run NemoChonk (Mistral 5) with quantized trunk import (#20649), overlap speculative block drafting behind lone verification (#20590), and serve muse-glimmer-1.5 (#20680) locally.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2300000,
    after_tokens_50t: 966000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Keeping local Apple Silicon and Linux Ollama runtimes current avoids falling back to metered APIs for new model architectures. Ollama v0.40.25-rc0 (MIT, published Dec 19, 2026) delivers six targeted local-inference upgrades: (1) mlxrunner support for NemoChonk (Mistral 5) with quantized trunk import (PR #20649); (2) mlxrunner speculative-decoding latency hiding that drafts the next block behind a lone verification step (PR #20590); (3) native support for Meta's muse-glimmer-1.5 (PR #20680); (4) llama.cpp backend bump to b13494 (PR #20676); (5) control-token safety in mlxrunner so message text spelling a control token is tokenized as literal text instead of breaking agent tool calls (PR #20661); and (6) skipping browser auto-open on headless Linux signin (PR #20662).",
    rule_snippet: `# Upgrade Local Ollama Runtime (ollama v0.40.25-rc0, MIT)
1. Install or test Ollama v0.40.25-rc0+ (github.com/ollama/ollama/releases/tag/v0.40.25-rc0) on Apple Silicon or Linux.
2. Enable mlxrunner workloads for NemoChonk (Mistral 5, quantized trunk import via PR #20649) and benefit automatically from speculative next-block drafting behind lone verification (PR #20590).
3. Pull and route local coding/multimodal tasks to muse-glimmer-1.5 (PR #20680) with safe literal control-token handling (PR #20661) and headless Linux CLI compatibility (PR #20662).`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: github.com/ollama/ollama/releases/tag/v0.40.25-rc0 (MIT, published 2026-12-19T09:09:59Z) listing merged PRs #20590, #20649, #20661, #20662, #20676, and #20680. Pre-release RC build; verify stability before production cutover.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 210,
    created_at: "2026-12-19T17:03:00Z",
  },
  {
    slug: "llamacpp-b13520-vulkan-moe-cuda-q2k-kv-pause",
    title: "llama.cpp b13518-b13520: Vulkan Fused MoE, CUDA MMQ q2_k, Strix Halo Q2_K & Unified KV Pause-Recompute (MIT)",
    tagline:
      "Upgrade llama.cpp to b13520+ for fused Vulkan MoE kernels (#33745), CUDA MMQ q2_k-to-q8_0 load requant (#35103), Strix Halo Q2_K matvec fix (#34335), and graceful KV-full pause-and-recompute (#33562).",
    category: "cache-pinning",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 54,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1012000,
    cache_hit_gain_pct: 40,
    mechanism:
      "Four merged ggml-org/llama.cpp PRs across Dec 18-19, 2026 (releases b13518-b13520, MIT) directly eliminate local multi-agent serving bottlenecks and OOM-induced cloud fallbacks: (1) PR #33745 (merged Dec 19) fuses Vulkan MoE expert kernels (gate+up and down + expert sum), cutting kernel launch and intermediate memory traffic on AMD/Intel/NVIDIA Vulkan GPUs; (2) PR #35103 (merged Dec 19) adds CUDA MMQ re-quantization of q2_k to q8_0 on load, accelerating ultra-compact 2-bit local models on CUDA; (3) PR #34335 (merged Dec 19) restores multi-token Vulkan Q2_K matvec performance specifically on AMD Strix Halo iGPUs; and (4) PR #33562 (merged Dec 18) teaches llama-server to pause and recompute a request when the unified KV cache fills up instead of aborting concurrent agent slots.",
    rule_snippet: `# Local Multi-Slot & Quantized MoE Upgrades (ggml-org/llama.cpp b13520+, MIT)
1. Update local llama.cpp builds to release b13520 or newer (github.com/ggml-org/llama.cpp/releases/tag/b13520).
2. On AMD Strix Halo or cross-vendor Vulkan GPUs running sparse MoE or Q2_K models, rebuild with Vulkan enabled to pick up fused MoE kernels (#33745) and restored Strix Halo Q2_K matvec speed (#34335).
3. On CUDA GPUs running Q2_K quants, leverage MMQ q2_k-to-q8_0 load requantization (#35103), and run multi-agent parallel slots on llama-server with unified KV pause-and-recompute (#33562) so transient KV spikes pause cleanly instead of failing over to paid APIs.`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: ggml-org/llama.cpp (MIT) releases b13518/b13519/b13520 and merged PRs #33562 (2026-12-18T17:45:26Z), #34335 (2026-12-19T10:09:23Z), #33745 (2026-12-19T15:28:51Z), and #35103 (2026-12-19T16:35:24Z).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 230,
    created_at: "2026-12-19T17:04:00Z",
  },
  {
    slug: "vllm-qwen4exp-dflash-sglang-mistral4-dsa",
    title: "vLLM #72364 (Qwen4Exp DSpark/DFlash) & SGLang #58069/#54256 (Mistral-Large-4 DSA + Breakable Prefill Graphs)",
    tagline:
      "Self-host frontier open models at lower GPU-seconds per token using vLLM Qwen4Exp speculative decoding and SGLang Mistral-Large-4 DSA fusions + persistent breakable prefill CUDA graphs (Apache-2.0).",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 58,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Teams self-hosting open-weights coding fleets on vLLM or SGLang can cut per-token compute cost and long-context prefill latency via three Apache-2.0 PRs merged Dec 18-19, 2026: (1) vllm-project/vllm PR #72364 (merged Dec 18) enables auxiliary hidden states and DSpark/DFlash speculative decoding for Qwen4Exp, accelerating decode throughput for multi-step agent loops; (2) sgl-project/sglang PR #58069 (merged Dec 19) lands Mistral-Large-4 DeepSeek Sparse Attention (DSA) indexer fusions, elided KV-sharing disaggregated transfer, unified pool host support, and a PCP NoPE fix to reduce KV bandwidth and transfer overhead; and (3) sgl-project/sglang PR #54256 (merged Dec 18) persists breakable prefill CUDA graphs so chunked/variable-length agent prompt prefills stay graph-captured with lower CPU launch overhead.",
    rule_snippet: `# Self-Hosted Server Engine Upgrades (vLLM & SGLang, Apache-2.0)
1. On vLLM clusters serving Qwen4Exp, pull commits including vllm-project/vllm#72364 and configure DSpark/DFlash speculative decoding with auxiliary hidden states enabled.
2. On SGLang clusters serving Mistral-Large-4 (especially disaggregated prefill/decode pools), pull commits including sgl-project/sglang#58069 for DSA indexer fusions, elided KV-sharing transfer, and unified pool host support.
3. Enable persistent breakable prefill CUDA graphs (sgl-project/sglang#54256) on variable-length agent prompt workloads and benchmark TTFT/ITL before switching production traffic.`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: vllm-project/vllm#72364 (Apache-2.0, merged 2026-12-18T19:14:52Z), sgl-project/sglang#54256 (Apache-2.0, merged 2026-12-18T17:02:25Z), and sgl-project/sglang#58069 (Apache-2.0, merged 2026-12-19T07:46:48Z).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 218,
    created_at: "2026-12-19T17:05:00Z",
  },
  {
    slug: "comfyui-ref2va-vsa-13gb-minimax-h3",
    title: "ComfyUI-Ref2VA-VSA: 75% Sparse Video Attention for MiniMax-H3 in ~13.5 GB VRAM (Apache-2.0)",
    tagline:
      "Offload character-consistent reference-to-video generation from paid video APIs to a single consumer GPU via dense-exempt multimodal prefix + 75% VSA pruning (~72s warm, ~13.5 GB VRAM, author-reported).",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 48,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1040000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Generating reference-conditioned video clips via hosted APIs or naive 50-step dense diffusion burns high per-second costs or >22 GB VRAM. Kablex/ComfyUI-Ref2VA-VSA (Apache-2.0, 1,106 stars) adapts FastVideo Visual Sparse Attention (VSA) to MiniMax-H3 Reference-to-Video (Ref2VA) via its Ref2VAVSAGatePatch node: it isolates text, reference image, and reference audio conditioning tokens into a segment-pure dense-exempt prefix (preventing 3D tile straddling from corrupting identity), applies 75% top-k VSA sparsity strictly to generated video tiles, and transplants 50 learned to_gate_compress matrices onto the INT8 Ref2VA base paired with a 4-step Turbo LoRA (with tools/extract_vsa_gate.py for local gate extraction). Author-reported on RTX 4090 (1344x768, 5.16s @ 24 fps, 4 Euler steps): ~72s warm / 95.2s first run at ~13.5 GB peak VRAM, vs ~650s / ~22.5 GB native dense H3 (9x speedup) and ~135s / ~18.5 GB VDN-H3 (2.24x speedup).",
    rule_snippet: `# Local Sparse Ref2VA Video Generation (Kablex/ComfyUI-Ref2VA-VSA, Apache-2.0)
1. Clone github.com/Kablex/ComfyUI-Ref2VA-VSA into ComfyUI/custom_nodes/ (requires ComfyUI with MiniMax-H3 support, comfy-kitchen CUDA sol_attn, PyTorch 2.4+, CUDA 12.1+).
2. Wire UNETLoader (Ref2VA INT8) -> LoraLoaderModelOnly (Turbo 4-Step LoRA) -> Ref2VAVSAGatePatch (fasth3_vsa_gate.safetensors, sparsity=0.75) -> MiniMaxH3SigmaShift (video=12, audio=3) -> 4-step Euler sampler, or load workflows/ref2va_vsa_4step_rtx4090.json.
3. Optionally extract fasth3_vsa_gate.safetensors locally from a FastH3 checkpoint via 'python tools/extract_vsa_gate.py' so character-video loops stay local instead of hitting paid video APIs.`,
    verification_note:
      "Verified Dec 19, 2026 via GitHub API: github.com/Kablex/ComfyUI-Ref2VA-VSA (1,106 stars; exact LICENSE file inspected via gh api and confirmed Apache License 2.0; substantive nodes.py, tools/extract_vsa_gate.py, workflows/). All RTX 4090 timing (~72s warm, 95.2s first run), speedup (9x/2.24x), and peak VRAM (~13.5 GB) metrics are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 188,
    created_at: "2026-12-19T17:06:00Z",
  },
  {
    slug: "blackadder-vulkan-rdna2-muse-glimmer",
    title: "BLACKADDER: Bare-Metal C++17 + Vulkan 1.2 Engine for AMD RDNA2/RADV (AGPL-3.0)",
    tagline:
      "Run Meta Muse-Glimmer-1.5 30B on AMD RDNA2/RDNA3/Mesa RADV with zero ROCm/Python (author-reported 441 tok/s prefill, 61.5 tok/s --spec, 512K VRAM KV on 16 GB RX 6800 XT).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2200000,
    after_tokens_50t: 880000,
    cache_hit_gain_pct: 32,
    mechanism:
      "AMD RDNA2/RDNA3 Linux workstations often fall back to paid cloud APIs when ROCm breaks or lacks consumer-GPU support. darkfibr/blackadder (AGPL-3.0 copyleft fork of 1picassoai/orochi) compiles a single ~4.3 MB C++17 + Vulkan 1.2 binary with 40 spirv-val shaders and zero CUDA/ROCm/Python dependencies for Mesa RADV. It runs Meta Muse-Glimmer-1.5 30B (author-reported 441 tok/s prefill, 61.5 tok/s speculative decode via --spec, and 512K exact VRAM KV / 1M KV-Vault on a 16 GB RX 6800 XT) alongside Qwen4-35B-A3B and native vision/image/music paths. Note AGPL-3.0 copyleft obligations: network-hosted deployments must disclose modified source.",
    rule_snippet: `# Local AMD RDNA2/RADV Offload (darkfibr/blackadder, AGPL-3.0)
1. Build github.com/darkfibr/blackadder from source on Linux Mesa RADV (C++17 + Vulkan 1.2, no ROCm required).
2. Serve Meta Muse-Glimmer-1.5 30B locally with --spec enabled for speculative decoding and 512K VRAM KV (or 1M KV-Vault) to handle long coding sessions off metered APIs.
3. Respect AGPL-3.0 copyleft terms: keep usage strictly local or publish full modified source if exposing it over a network.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/darkfibr/blackadder (30 stars, AGPL-3.0 copyleft license, 174 files / 100 code files). All throughput (441 tok/s prefill, 61.5 tok/s --spec) and 512K/1M KV context numbers are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 194,
    created_at: "2026-12-20T22:50:00Z",
  },
  {
    slug: "causalelastic-750b-deepseek-v41-consumer-pc",
    title: "CausalElastic-750B: DeepSeek-V4.1-Flash-1214 (748B) on 8 GB VRAM + 32 GB RAM PCs (MIT)",
    tagline:
      "Stream official 748B DeepSeek-V4.1-Flash weights on consumer Windows PCs without 1-2 bit GGUFs (author-reported 4.4-7.2 tok/s adaptive decode, 0 GB extra disk).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1125000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Heavy frontier MoE checkpoints like DeepSeek-V4.1-Flash-1214 (748B / 475 GiB) normally force either paid API usage or degraded 1-2 bit GGUF re-downloads. AliceArchiveX/CausalElastic-750B (MIT) runs the official checkpoint directly on Windows consumer PCs (8 GB VRAM + 32-64 GB RAM) using custom C++/AVX2/AVX512 MoE kernels, disk slab caching, confidence-gated sparse expert routing with online in-RAM 3.50 bpw transcoding (Adaptive mode), plus a --strict-exact full 40-layer Top-6 native MXFP4_RAW tier. Author-reported decode speeds: 4.4-5.8 tok/s (32 GB RAM) and 6.4-7.2 tok/s (64 GB RAM) in Adaptive mode; 1.79 tok/s (32 GB) and 2.48+ tok/s (64 GB) in --strict-exact mode.",
    rule_snippet: `# Consumer-PC 748B Local Fallback (AliceArchiveX/CausalElastic-750B, MIT)
1. Clone github.com/AliceArchiveX/CausalElastic-750B on a Windows PC with >=8 GB VRAM and 32-64 GB RAM pointing at the official DeepSeek-V4.1-Flash-1214 safetensors directory.
2. Use Default Adaptive mode for interactive local drafting/review (64 GB RAM recommended for tighter routing parity) or pass --strict-exact when bit-exact Top-6 MXFP4_RAW routing is required.
3. Run benchmarks/run_bench.py locally to validate throughput and parity on your SSD/RAM tier before routing agent overflow traffic.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/AliceArchiveX/CausalElastic-750B (13 stars, MIT license, substantive 53 files / 25 code files including engine/cpp/elastic_moe_v41.cpp, engine/kernels/*.py, benchmarks/run_bench.py). All 4.4-7.2 tok/s adaptive and 1.79-2.48 tok/s strict-exact speeds are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 182,
    created_at: "2026-12-20T22:51:00Z",
  },
  {
    slug: "spark-cu-dgx-spark-mistral5-nano",
    title: "spark.cu: Bare-Metal C++17/CUDA 13 Engine for DGX Spark (sm_121a) Mistral 5 Nano (MIT)",
    tagline:
      "Serve Mistral 5 Nano (95B-A7B) on NVIDIA DGX Spark GB10 sm_121a via custom MXFP4/FP8/MoE CUDA 13 kernels (author-reported 110 tok/s at 99% GSM8K).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2400000,
    after_tokens_50t: 912000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Generic Python serving stacks leave substantial unified-memory bandwidth unused on NVIDIA DGX Spark (GB10 sm_121a). andginja/spark.cu (MIT) provides a bare-metal C++17 + CUDA 13 inference engine with dedicated sm_121a prefill, MXFP4, FP8, INT4, DSA, and adaptive MoE kernels plus an embedded HTTP server. Offloading routine coding, grep synthesis, and unit-test generation to a local DGX Spark running Mistral 5 Nano (95B-A7B) eliminates metered token burn on high-frequency turns (author-reported 110 tok/s at 99% GSM8K).",
    rule_snippet: `# Bare-Metal DGX Spark Local Endpoint (andginja/spark.cu, MIT)
1. Clone github.com/andginja/spark.cu on NVIDIA DGX Spark (GB10 sm_121a, CUDA 13) and build with 'make'.
2. Fetch weights via scripts/download_mistral5_nano.sh and launch the embedded HTTP server via scripts/launch.sh.
3. Run benchmarks/test_parity.py and benchmarks/eval_suite.py locally, then point scout/subagent coding tiers at the local endpoint to preserve frontier API quota.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/andginja/spark.cu (6 stars, MIT license, 59 files / 53 code files including src/kernels_sm121_prefill.cuh, src/kernels_mxfp4.cuh, src/http_server.cpp). Author-reported 110 tok/s and 99% GSM8K metrics.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 174,
    created_at: "2026-12-20T22:52:00Z",
  },
  {
    slug: "redgum-inference-amd-deepseek-v41-flash",
    title: "redgum-inference: AMD GPU Local Engine for DeepSeek-V4.1-Flash MXFP4/MXFP8 (MIT)",
    tagline:
      "Run DeepSeek-V4.1-Flash-1214 locally on AMD GPUs with native MXFP4/MXFP8, hybrid CPU/GPU execution, NVMe Engram, and 256K context (author-reported 60 tok/s on dual R9700).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2400000,
    after_tokens_50t: 960000,
    cache_hit_gain_pct: 30,
    mechanism:
      "AMD workstation owners seeking local frontier MoE serving need native microscaling precision and tiered offloading rather than lossy re-quantization. posidon16/redgum-inference (MIT) targets DeepSeek-V4.1-Flash-1214 on AMD GPUs with native MXFP4 and MXFP8 execution, hybrid CPU/GPU expert placement, NVMe-backed Engram memory, speculative decoding, 256K context, and multimodal support. Author-reported throughput reaches 60 tok/s on dual Radeon AI PRO R9700 GPUs.",
    rule_snippet: `# AMD Workstation DeepSeek-V4.1-Flash Serving (posidon16/redgum-inference, MIT)
1. Clone github.com/posidon16/redgum-inference and follow docs/reproducible-build.md and scripts/install.sh.
2. Select a hardware profile (e.g. profiles/dual-r9700.sh or profiles/native-r9700.sh) with native MXFP4/MXFP8 and NVMe Engram configured.
3. Launch scripts/serve.sh (server/serve.py) and route long-context 256K local code reviews and multimodal tasks away from metered API plans.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/posidon16/redgum-inference (5 stars, MIT license, 192 files / 129 code files including Makefile, profiles/, server/serve.py, docs/native-precision.md). Author-reported 60 tok/s on dual Radeon AI PRO R9700s.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 169,
    created_at: "2026-12-20T22:53:00Z",
  },
  {
    slug: "glimmer-turbo-win-rtx3090-1m-context",
    title: "glimmer-turbo-win: Muse Glimmer 1.5 30B INT4 on 1x 24 GB RTX 3090 (512K-1M Context, MIT)",
    tagline:
      "Native Windows 11 CUDA 13.1 (sm_86) build serving 512K default and 1M context on a single 24 GB RTX 3090 via mask-free attention and hybrid SWA/global KV (author-reported).",
    category: "cache-pinning",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2200000,
    after_tokens_50t: 924000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Single-GPU 24 GB Windows workstations typically hit KV-cache OOMs beyond 32K-64K tokens, forcing long-repository coding loops back onto paid cloud context windows. ApatheticMioz/glimmer-turbo-win (MIT) packages a native Windows 11 CUDA 13.1 (sm_86) build of glimmer-turbo for Meta Muse Glimmer 1.5 30B INT4 with mask-free attention, hybrid sliding-window/global KV caching (author-reported 512K default and verified 1M context on one 24 GB RTX 3090), an API compatibility proxy, and reproducible agentic loop benchmarks.",
    rule_snippet: `# 24 GB RTX 3090 Long-Context Windows Local Server (ApatheticMioz/glimmer-turbo-win, MIT)
1. Install the prebuilt CUDA 13.1 sm_86 release or build from github.com/ApatheticMioz/glimmer-turbo-win on Windows 11.
2. Serve Muse Glimmer 1.5 30B INT4 with 512K default context (or 1M mode) using hybrid SWA/global KV caching and the bundled compatibility proxy.
3. Validate local throughput and tool-calling behavior with bench/agentic_loop.py and bench/tool_probe.py before binding IDE/CLI agents.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/ApatheticMioz/glimmer-turbo-win (4 stars, MIT license, 150 files / 30 code files including bench/agentic_loop.py, bench/serve_bench.py, RESULTS.md). All 512K/1M context and RTX 3090 benchmark claims are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 164,
    created_at: "2026-12-20T22:54:00Z",
  },
  {
    slug: "kvfit-rust-wasm-vllm-sglang-capacity-sizer",
    title: "kvfit: Rust + WASM Queueing-Theoretic vLLM/SGLang KV-Cache Sizer & SSE Profiler (Apache-2.0)",
    tagline:
      "Size PagedAttention KV-cache budgets and simulate bursty SSE latency cliffs before prefix-cache thrashing triggers paid API failover.",
    category: "cache-pinning",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 46,
    before_tokens_50t: 2100000,
    after_tokens_50t: 1134000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Under-provisioned vLLM or SGLang KV caches silently evict shared agent prefixes during concurrent bursts, multiplying prefill compute and causing timeout fallbacks to cloud APIs. HammingLabs/kvfit (Apache-2.0, Rust + WASM, live at hamminglabs.github.io/kvfit/) models PagedAttention KV-cache memory, discrete-event scheduler queueing, prefix-cache breakage, and bursty SSE latency cliffs prior to deployment, backed by author-reported A100 80 GB validation datasets in benchmarks/results/2026-12-20-a100-80gb/.",
    rule_snippet: `# Pre-Deployment KV-Cache & Concurrency Sizing (HammingLabs/kvfit, Apache-2.0)
1. Open https://hamminglabs.github.io/kvfit/ or build github.com/HammingLabs/kvfit via Cargo before sizing a self-hosted vLLM/SGLang cluster.
2. Input target model, GPU VRAM, max concurrency, and bursty agent prompt lengths to locate the PagedAttention KV eviction cliff.
3. Cap max-num-seqs and reserve prefix-cache headroom so concurrent coding agents stay in the high-hit-rate regime instead of thrashing or failing over.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API and HTTP HEAD: github.com/HammingLabs/kvfit (2 stars; exact LICENSE file inspected and confirmed Apache License 2.0; 78 files / 34 code files; live WASM app at https://hamminglabs.github.io/kvfit/ returned HTTP 200). A100 80 GB validation results are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 158,
    created_at: "2026-12-20T22:55:00Z",
  },
  {
    slug: "mistral5-flash-nemochonk-4x-a100-marlin-ep4",
    title: "Mistral5-Flash-NemoChonk-A100: 422B-A24B on 4x A100 via Marlin MXFP4 + EP=4 + 640K Context (Apache-2.0)",
    tagline:
      "Serve Mistral 5 Flash (422B-A24B) on 4x NVIDIA A100 (sm_80) using Marlin MXFP4 MoE, fused Triton activation, EP=4, FP8 KV cache, and 640K context (author-reported 1.45x-2.3x over Humming).",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex"],
    reduction_pct: 58,
    before_tokens_50t: 2600000,
    after_tokens_50t: 1092000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Older Ampere A100 (sm_80) nodes lack native Hopper/Blackwell FP4 tensor cores, making 400B+ MXFP4 MoE models slow or infeasible under default kernels. allover326/Mistral5-Flash-NemoChonk-A100 (Apache-2.0 vLLM fork) combines Marlin MXFP4 MoE with a fused Triton CLAMPED_RELU2_NO_MUL kernel, Expert Parallelism (EP=4), side-stream overlap, and FP8 KV caching to serve Mistral 5 Flash (422B-A24B) up to 640K context on 4x A100 GPUs. Author-reported sm_80 microbenchmarks show Marlin MXFP4 outperforming Humming by 1.45x-2.3x in TP=4 (M=4..8192) and 1.15x+ in EP=4.",
    rule_snippet: `# 4x A100 (sm_80) Mistral 5 Flash Serving (allover326/Mistral5-Flash-NemoChonk-A100, Apache-2.0)
1. Deploy from github.com/allover326/Mistral5-Flash-NemoChonk-A100 on 4x NVIDIA A100 80 GB (sm_80) nodes.
2. Enable Marlin MXFP4 MoE with EP=4, side-stream overlap, and FP8 KV cache to unlock 640K context windows for multi-agent coding fleets.
3. Benchmark against your baseline batch sizes (M=4..4096) before migrating production agent traffic off metered frontier endpoints.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/allover326/Mistral5-Flash-NemoChonk-A100 (2 stars, Apache-2.0 license, substantive vLLM fork with sm_80 Marlin MXFP4 MoE optimizations). All 1.45x-2.3x speedup, latency, and 640K context figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 152,
    created_at: "2026-12-20T22:56:00Z",
  },
  {
    slug: "arcane-strix-halo-gfx1151-exl3-fp8-1m",
    title: "Arcane: Native C++20/HIP Engine for AMD Strix Halo (gfx1151) with EXL3, FP8 & 1M Context (Apache-2.0)",
    tagline:
      "Serve Qwen4-35B-A3B and Qwen3.8-Flash-Next on AMD Strix Halo (Radeon 8060S) with lossless speculative decoding, tiered RAM+SSD state cache, 1M context, and OpenAI+Anthropic APIs.",
    category: "cache-pinning",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2300000,
    after_tokens_50t: 920000,
    cache_hit_gain_pct: 44,
    mechanism:
      "AMD Strix Halo unified-memory APUs (Ryzen AI Max+ 395, Radeon 8060S, gfx1151) can hold large MoE weights plus massive KV caches when driven by a dedicated HIP engine. Sean-McRae/Arcane (Apache-2.0, live docs at sean-mcrae.github.io/Arcane/) is a native C++20 + HIP engine supporting EXL3 and native FP8 quantization, lossless speculative decoding, 1M-token context, a tiered RAM + SSD conversation state cache, vision, schema-guided structured output, and drop-in OpenAI + Anthropic local endpoints.",
    rule_snippet: `# AMD Strix Halo Local Coding Server (Sean-McRae/Arcane, Apache-2.0)
1. Install github.com/Sean-McRae/Arcane (docs at https://sean-mcrae.github.io/Arcane/) on AMD Strix Halo (gfx1151, ROCm, Python 3.12+).
2. Load Qwen4-35B-A3B (EXL3 or native FP8) or Qwen3.8-Flash-Next (EXL3) with lossless speculative decoding and tiered RAM+SSD conversation state caching enabled.
3. Point Claude Code, Codex, or OpenAI-compatible agent clients at Arcane's local Anthropic/OpenAI API endpoints to keep 1M-token repo sessions off paid plans.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API and HTTP HEAD: github.com/Sean-McRae/Arcane (1 star, Apache-2.0 license, 1,656 files / 1,198 code files; live docs at https://sean-mcrae.github.io/Arcane/ returned HTTP 200). Engine capabilities and 1M context specs are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 77,
    copies_count: 148,
    created_at: "2026-12-20T22:57:00Z",
  },
  {
    slug: "liquidlilly-stack-5gb-full-duplex-voice",
    title: "LiquidLilly-stack: 5.2 GiB Local Full-Duplex Interruptible Voice Assistant (MIT)",
    tagline:
      "Replace metered realtime voice APIs with local 80ms full-duplex speech-to-speech (LFM3-Audio + Caramel-2) in 5.2 GiB VRAM on NVIDIA CUDA 13 or Apple Silicon MLX (author-reported).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 1800000,
    after_tokens_50t: 810000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Cloud realtime speech-to-speech APIs burn steep per-minute audio token charges during hands-free brainstorming and voice-driven coding. mahiatlinux/LiquidLilly-stack (MIT) runs full-duplex interruptible voice calls locally using LFM3-Audio and Caramel-2 with 80ms audio chunks, supporting both NVIDIA GPUs (CUDA 13) and Apple Silicon (native MLX Metal backend with zero conversion). Author-reported VRAM footprint on RTX 5060 Ti: 5.2 GiB with LiquidLilly1-INT8 (5.03 GB weights) or 6.9 GiB with full weights (6.99 GB); note author labels v1 experimental.",
    rule_snippet: `# Local Full-Duplex Voice Offload (mahiatlinux/LiquidLilly-stack, MIT)
1. Clone github.com/mahiatlinux/LiquidLilly-stack and run 'uv sync --frozen --no-dev' with Python 3.13 (NVIDIA CUDA 13 on Linux or Apple Silicon macOS 15+ via MLX).
2. Download the LiquidLilly1-INT8 checkpoint (5.03 GB weights, author-reported 5.2 GiB VRAM) for lowest memory footprint and start the local voice server.
3. Route voice brainstorming and interruptible hands-free sessions locally instead of paying per-minute cloud realtime audio rates.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: github.com/mahiatlinux/LiquidLilly-stack (33 stars, MIT license, 40 files / 28 code files including liquidlilly/server.py, liquidlilly/quantization.py, liquidlilly/mac/). 5.2 GiB VRAM and 80ms full-duplex specs are author-reported; v1 is experimental.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 186,
    created_at: "2026-12-20T22:58:00Z",
  },
  {
    slug: "upstream-dec20-llamacpp-b13559-vllm-sglang-mlx",
    title: "Dec 20 Engine Landings: llama.cpp b13559, vLLM NVFP4/KV-Offload, SGLang #59930 & MLX #5155 (MIT/Apache-2.0)",
    tagline:
      "Upgrade local and cluster runtimes for Metal TQ1_0, CUDA MMQ iq2_s/iq2_xs, Adreno 850 FlashAttention, RTX 4090 NVFP4 Muse-Glimmer, SM121 Humming, KV offload events, Hopper MXFP4, and Metal D=512 MLA SDPA.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 60,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1000000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Nine upstream PRs merged on Dec 20, 2026 across four core open-source inference engines cut local and self-hosted per-token compute cost across Apple Silicon, consumer CUDA, mobile OpenCL, and Hopper clusters: (1) ggml-org/llama.cpp release b13559 (MIT) lands Metal TQ1_0 ternary matmul (#35093), CUDA MMQ load requantization of iq2_s (#35307) and iq2_xs (#35243) to q8_0, and OpenCL Adreno 850 int8 cooperative-matrix FlashAttention (#35277); (2) vllm-project/vllm (Apache-2.0) adds an RTX 4090 NVFP4 recipe for Muse-Glimmer-1.5-30B (#75957), prefers Humming over Marlin for NVFP4 W4A16 on SM121 (#70823), and publishes KV offload events from direct storage (#75986); (3) sgl-project/sglang (Apache-2.0) speeds up DeepSeek-V4.1-Flash verification and MXFP4 serving on Hopper (#59930); and (4) ml-explore/mlx (MIT, main post-v0.33.0 targeting 0.34.0) expands Metal D=512 vector SDPA for MLA and grouped-query decode (#5155).",
    rule_snippet: `# Upstream Dec 20, 2026 Multi-Engine Upgrade Checklist (MIT / Apache-2.0)
1. Local llama.cpp: upgrade to b13559+ for Metal TQ1_0 ternary matmul (#35093), CUDA MMQ iq2_s/iq2_xs load requant (#35307/#35243), and Adreno 850 OpenCL FlashAttention (#35277).
2. vLLM clusters: pull commits with #75957 (RTX 4090 NVFP4 Muse-Glimmer-1.5-30B), #70823 (Humming NVFP4 W4A16 on SM121), and #75986 (direct-storage KV offload event publishing).
3. SGLang & MLX: pull sglang #59930 for Hopper DeepSeek-V4.1-Flash MXFP4 speedup and mlx main #5155 (post-v0.33.0 / 0.34.0-dev) for Metal D=512 MLA vector SDPA decode.`,
    verification_note:
      "Verified Dec 20, 2026 via GitHub API: ggml-org/llama.cpp release b13559 + merged PRs #35093, #35307, #35243, #35277; vllm-project/vllm merged PRs #75957, #70823, #75986; sgl-project/sglang merged PR #59930; ml-explore/mlx merged PR #5155 (landed on main after v0.33.0; v0.34.0 tag not yet cut at verification time).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 90,
    copies_count: 215,
    created_at: "2026-12-20T22:59:00Z",
  },
  {
    slug: "burger-factory-rust-metal4-m5-deepseek-v41",
    title: "Burger Factory: Rust + Metal 4 NAX Engine for M5 Ultra DeepSeek-V4.1 & Co-Resident Nemotron STT (MIT)",
    tagline:
      "Run DeepSeek-V4.1 + co-resident Nemotron-3.5-Transcribe locally on Apple M5 Ultra with lossless speculative verification, SSD expert offload, and OpenAI/Anthropic APIs (author-reported 67.6-73.5 tok/s).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2600000,
    after_tokens_50t: 988000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Large Apple Silicon M5 Ultra workstations can replace paid frontier coding and speech-to-text APIs when driven by native Metal 4 / NAX kernels instead of generic backends. DavidBairamian/burger-factory (MIT, v0.1.0 alpha) is a native Rust + MSL 4.0 inference engine for DeepSeek-V4.1 (LLM + Vision + DSpark MTP + Engram) and on-demand co-resident Nemotron-3.5-Transcribe-30B-A4B (STT + speaker diarization + word timestamps). It automates UMA expert residency with MTLIOCommandQueue SSD expert streaming, performs lossless speculative verification (TVD = 0), and dynamically lends 26 GiB of expert slots from DeepSeek to Nemotron without memory-pressure spikes. Author-reported Mac Studio M5 Ultra (256 GiB UMA, 512K context) results: ~67.6 tok/s solo (0-250K) and ~73.5 tok/s at 350K-404K context with 99.6% radix prefix cache hit rate, plus 104 tok/s (RTFx ~13.5x) on co-resident Nemotron STT.",
    rule_snippet: `# Apple M5 Ultra Local DeepSeek-V4.1 + Co-Resident STT (DavidBairamian/burger-factory, MIT)
1. Build from github.com/DavidBairamian/burger-factory with Rust 1.85+ on macOS 26+ (Apple Silicon M5 series): cargo build --release --bin bf
2. Launch the OpenAI/Anthropic/oMLX-compatible server with lossless speculative decoding:
   ./target/release/bf serve --model /path/to/DeepSeek-V4.1-Flash-oQ4e-ngram-mtp --host 127.0.0.1 --port 8000 --max-seq-len 524288 --spec
3. Point Claude Code, Codex, or Antigravity at /v1/messages or /v1/chat/completions and send audio to /v1/audio/transcriptions so Nemotron-3.5-Transcribe co-loads on demand.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/DavidBairamian/burger-factory (5 stars, MIT license, 132 files across 11 Rust crates + metal/ MSL 4.0 shaders). All 67.6-73.5 tok/s, 99.6% prefix hit rate, and 104 tok/s Nemotron metrics are author-reported on M5 Ultra 256 GiB; v0.1.0 alpha.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 176,
    created_at: "2026-12-21T18:10:00Z",
  },
  {
    slug: "glimmer-apex-cuda-rust-96slot-muse-glimmer",
    title: "Glimmer-Apex: CUDA + Rust 96-Slot Continuous-Batching & 1M-3.8M KV Engine for Muse Glimmer 1.5 (MIT/Apache-2.0)",
    tagline:
      "Serve Meta Muse Glimmer 1.5 30B + Q8_32 50-layer ViT on 24-96 GB NVIDIA GPUs with 1M-3.8M paged FP8 KV, 64-node DFlash-2 tree, and 96-slot continuous batching (author-reported up to 512.2 / 1,815.9 tok/s).",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 64,
    before_tokens_50t: 2800000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 46,
    mechanism:
      "Multi-agent coding fleets and multimodal screenshot workflows burn heavy cloud API budgets when local engines stall on Python overhead or run out of KV VRAM. fjlmcm/glimmer-apex (dual-licensed MIT OR Apache-2.0, refactored from itsthecsguy/loopy) is a zero-Python, zero-PyTorch CUDA + Rust engine for Meta Muse Glimmer 1.5 30B across sm_80/86/89/90/120a GPUs. It pairs 39+5 SWA circular ring buffers with a 13-layer 256-token paged FP8 E4M3 KV pool (~6.5 GiB per 1M tokens), quantizes the 50-layer ViT to Q8_32 (-48% VRAM to 2.06-2.21 GiB), and hands off Slot 0 from a 64-node DFlash-2 draft tree into 96-slot continuous batching with zero re-prefill and CUDA-Graph L2-fused multinomial sampling. Author-reported 6-GPU benchmarks (RTX 5090, PRO 6000, modded 48 GB 4090D, 4090, 3090, L4): up to 512.2 tok/s copy-lookup and 298.9 tok/s coding on RTX 5090 (1M context in 30.2 GiB with ViT), 3.05M-3.80M KV tokens on 48 GB 4090D, and 1,785-1,815.9 tok/s peak batch throughput.",
    rule_snippet: `# Multi-Slot Local Muse Glimmer 1.5 Server (fjlmcm/glimmer-apex, MIT OR Apache-2.0)
1. Clone github.com/fjlmcm/glimmer-apex on Linux with NVIDIA sm_80+ GPUs and launch ./scripts/deploy_local_gpu.sh (or MEGA_KV_POOL=1 on 48 GB+ cards for 3.05M-3.80M KV tokens).
2. On 24 GB GPUs needing maximum text context (789K-964K KV), set ENABLE_VISION=0; keep ViT enabled for Q8_32 multimodal OCR and UI verification.
3. Run benchmarks/verify_e2e.py and benchmarks/stress_concurrency.py before routing parallel subagent swarms to the local OpenAI endpoint.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/fjlmcm/glimmer-apex (4 stars, MIT OR Apache-2.0 dual license, 404 files including crates/loopy-cuda/kernels/glimmer.cu, glimmer_vision.cu, and benchmarks/). All 512.2 / 1,815.9 tok/s, 1M-3.8M KV, and 6-GPU benchmark numbers are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 188,
    created_at: "2026-12-21T18:11:00Z",
  },
  {
    slug: "extreme-quantize-anything-int3-int2-ternary-ptq",
    title: "Extreme-Quantize-Anything: INT3/INT2/Ternary PTQ (Up to 16.7x Compression) + Agent PTQ Skill (MIT)",
    tagline:
      "Compress local vision, speech (Whisper), and robotics models to INT3/INT2/ternary with Qronos + GeoD PTQ (author-reported up to 16.7x smaller) and M5 CPU NEON/SME kernels.",
    category: "context-diet",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 1900000,
    after_tokens_50t: 836000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Running auxiliary speech transcription, depth estimation, and policy models as compact local INT3/INT2/ternary checkpoints avoids paid multimodal API charges and preserves GPU VRAM for primary coding LLMs. WWangyyff/Extreme-Quantize-Anything (MIT) implements gradient-free Qronos post-training quantization, student-feature intermediate calibration, closed-form floating-point head refitting, and the GeoD ternary optimizer, plus ships Apple M5 CPU NEON/SME inference kernels and a reusable coding-agent skill (agent/extreme-quantize-anything/SKILL.md). Author-reported file compression ratios: 16.7x on SuperMimic Vibed ternary (34.79 to 2.09 MiB, 98.83% 60s sim success), 8.84x on SuperMimic Transformer INT3 (0.755 MB), 7.73x on Depth Anything V2 Small INT3 (12.84 MB, 94.29% DA-2K), and 4.07x-4.21x on Whisper Tiny/Base/Small INT3 with 1.14x-3.93x M5 CPU speedups.",
    rule_snippet: `# Extreme Low-Bit PTQ & Local Aux Model Offload (WWangyyff/Extreme-Quantize-Anything, MIT)
1. Clone github.com/WWangyyff/Extreme-Quantize-Anything and verify results without a GPU via: python -m unittest discover -s tests
2. Load pre-quantized INT3 Whisper (Tiny/Base/Small) or Depth Anything V2 Small checkpoints locally on CPU/M5 instead of paying per-minute speech or vision API rates.
3. For custom models, install agent/extreme-quantize-anything/SKILL.md into your coding agent to run reproducible Qronos/GeoD INT3/INT2/ternary PTQ sweeps on one RTX 4090.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/WWangyyff/Extreme-Quantize-Anything (3 stars, MIT license, 228 files including supermimic/, depth_anything_v2/, whisper/, agent/extreme-quantize-anything/SKILL.md, and tests/). All 16.7x compression, accuracy, and M5 CPU speedup figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 166,
    created_at: "2026-12-21T18:12:00Z",
  },
  {
    slug: "llm-watch-llamacpp-moe-kv-tui-monitor",
    title: "llm-watch: Zero-Dependency htop TUI Monitor & MoE Offload Launcher for llama-server (MIT)",
    tagline:
      "Monitor llama.cpp tok/s, KV prefix cache hit %, MoE CPU/GPU offload, PCIe TX, SSD read, and bottleneck tags in a stdlib-only Python curses TUI and profile report.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 48,
    before_tokens_50t: 1800000,
    after_tokens_50t: 936000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Unnoticed KV-cache misses, MoE CPU/SSD thrashing, or misconfigured -cmoe / ngl / KV-type flags silently cripple local llama-server throughput and push coding loops back onto metered cloud endpoints. alexlibre/llm-watch (MIT, v0.1.0a1 alpha) is a stdlib-only Python 3.10+ (curses) htop-like TUI, 1-second telemetry daemon, and interactive launcher tuned for MoE-offload llama.cpp servers on Linux and WSL2. It polls server logs, nvidia-smi, /proc, /slots, and /metrics to expose live decode/prefill tok/s, KV cache-hit %, context fill, PCIe TX, SSD read, IO PSI, and bottleneck tags, lets you edit ngl/-cmoe/KV-type presets and export .sh scripts, and summarizes median cold/warm prefill, decode tok/s, and cache-hit % per launch profile via llm-watch report.",
    rule_snippet: `# Local llama-server KV Cache & MoE Offload Telemetry (alexlibre/llm-watch, MIT)
1. Clone github.com/alexlibre/llm-watch on Linux/WSL2 (Python 3.10+ stdlib only) and run ./install.sh && source ~/.bashrc
2. Start llama-server with --slots --metrics (or via the llm-watch Launch tab) and monitor KV cache-hit %, MoE offload bottlenecks, and PCIe/SSD read spikes in real time.
3. Run 'llm-watch report' after tuning ngl, -cmoe, and KV quant presets to lock in the profile with highest warm prefill and cache-hit %.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/alexlibre/llm-watch (1 star, MIT license, 10 files including 47 KB stdlib Python llm_watch.py, 18.5 KB docs/manual.md, install.sh, and systemd user unit). Alpha v0.1.0a1; GPU/PCIe panels require nvidia-smi.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 154,
    created_at: "2026-12-21T18:13:00Z",
  },
  {
    slug: "omlx-muse-glimmer-metal4-nax-tree-kernels",
    title: "oMLX Muse Glimmer Metal 4 NAX Kernels & GPU Speculative Tree Verification Patches (Apache-2.0)",
    tagline:
      "Patch oMLX 0.8.7 with compact-GPU Metal 4 NAX split-K, fused CenteredRMSNorm/SwiGLU, and GPU speculative tree verify for Muse Glimmer 1.5 + DFlash2 (author-reported +33% to +55% decode).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 2200000,
    after_tokens_50t: 968000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Higher local speculative decode speed on compact Apple Silicon Macs keeps interactive coding turns off paid cloud subscriptions. markovnikov314/omlx-muse-glimmer-optimized-kernels (Apache-2.0, experimental 9-file patch set pinned to oMLX 0.8.7 with SHA-256 validated apply.py install and atomic revert) delivers three modular stages: (1) compact-GPU NAX S=8/S=2 split-K, fused Metal 4 skinny_swiglu, and tile-128 weight packing; (2) fused FP32-exact Metal CenteredRMSNorm, packed DFlash2 q(x)+kv(concat([ctx, x])) projection, and bounded per-segment DraftVocabulary; and (3) filtration-safe zero-bubble GPU speculative tree verification supporting BF16, Affine8, and Affine4 KV caches. Author-reported benchmarks on Apple M6 12-core (32 GB, identical BF16 KV): +32.7% mean decode (33.65 to 44.64 tok/s) and 1.51x wall throughput across 64 HumanEval/GSM8K/MT-Bench turns, and up to +54.8% (34.61 to 53.59 tok/s) on a 7-prompt coding/math suite.",
    rule_snippet: `# oMLX 0.8.7 Metal 4 NAX & GPU Tree Verify Patches (markovnikov314/omlx-muse-glimmer-optimized-kernels, Apache-2.0)
1. Clone github.com/markovnikov314/omlx-muse-glimmer-optimized-kernels and verify your oMLX 0.8.7 install: python3 apply.py --check
2. Apply the modular stack (python3 apply.py --stage 3, or --stage 2 on non-NAX Macs) and restart oMLX: launchctl kickstart -k gui/$(id -u)/sh.brew.omlx
3. Run tests/verify_kernels_and_tree.py and tests/test_tree_stochastic_unbiased.py; revert cleanly anytime with python3 apply.py --revert.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/markovnikov314/omlx-muse-glimmer-optimized-kernels (1 star; exact LICENSE file inspected and confirmed Apache License 2.0; 14 files including 92 KB combined patch, 42 KB + 37 KB test suites, and M6 benchmark JSON). All +32.7% to +55% speedup figures are author-reported on Apple M6 12-core 32 GB.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 168,
    created_at: "2026-12-21T18:14:00Z",
  },
  {
    slug: "vram-shift-cuda-single-gpu-oversubscription",
    title: "VRAMShift: Transparent CUDA VRAM Oversubscription Across llama.cpp, Basalt & ComfyUI (Apache-2.0)",
    tagline:
      "Keep local LLMs, image, and video models co-resident on one NVIDIA GPU via CUDA-layer RAM paging with zero app changes or API proxy (author-reported 29.18s vs 73.53s/88.70s workflow time).",
    category: "parallel-batching",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Co-running a local coding LLM alongside local image or video generators on a single 8-24 GB NVIDIA GPU normally causes CUDA OOMs or slow unload/reload churn that pushes developers back onto paid cloud APIs. Syraxius/vram-shift (Apache-2.0, experimental alpha, 100% Rust controller + CLI with Lean 4 formal verification of scheduling and memory handoffs) operates at the CUDA layer on Windows 11 and Linux to transparently pause lower-priority jobs (such as ComfyUI), page tracked VRAM into system RAM, serve higher-priority llama.cpp or Basalt requests at their native APIs with zero app code changes or proxy, and restore exact GPU addresses to resume renders mid-job. Author-reported RTX 4090 (24 GB, Windows) benchmarks: 29.18s for 3 LLM replies + 1 Qwen Image render (vs 73.53s native sleep/unload and 88.70s llama-swap), 1.91-3.41s TTFT interrupting a live render, and 46.9 GiB paged across three live apps with pixel-exact outputs.",
    rule_snippet: `# Single-GPU CUDA VRAM Oversubscription (Syraxius/vram-shift, Apache-2.0)
1. Clone github.com/Syraxius/vram-shift on a single-GPU NVIDIA Windows 11 or Linux host and prepare a verified kit: python tools/prepare_kit.py ./VRAMShift-portable --main --revision "$(git rev-parse HEAD)"
2. Run Diagnostics on an idle GPU, then register llama.cpp / Basalt at High priority and ComfyUI at Normal priority on distinct ports.
3. Let coding agents query llama.cpp mid-render without manual unload/reload or paid cloud API fallback; verify round-trip fidelity before long unattended jobs.`,
    verification_note:
      "Verified Dec 21, 2026 via GitHub API: github.com/Syraxius/vram-shift (0 stars, Apache-2.0 license, 429 files including Rust controller/CLI, Lean 4 formal verification proofs, and experiment docs). All 29.18s workflow, 1.91-3.41s TTFT, and 46.9 GiB handoff metrics are author-reported; experimental alpha.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 172,
    created_at: "2026-12-21T18:15:00Z",
  },
  {
    slug: "nvlabs-nanolize-nano-coding-skill",
    title: "NVIDIA Nanolize & nano-skill: Lean Codebase Rewriting & Agent Token Diet (Apache-2.0)",
    tagline:
      "Install NVlabs/nanolize skills and CLI to keep repos compact and cut coding-agent session tokens (author-reported 51.4% smaller code, 68.7% fewer session tokens, 53.2% lower cost).",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2500000,
    after_tokens_50t: 800000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Bloated abstractions, duplicated helpers, and sprawling file trees inflate every agent context read and drive up multi-turn session costs. NVlabs/nanolize (Apache-2.0) ships standalone coding-agent skills (nano-coding and nano-code2video) plus the nanolize CLI and plugin, which rewrites existing repositories in an isolated Git worktree while running differential tests to preserve chosen behaviors. Author-reported benchmarks: across 23 side-by-side Code2Video comparisons, runs averaged 51.4% smaller codebases, 68.7% fewer session tokens, and 53.2% lower cost; across 9 full-repo general rewrites (Python, C++, C, Rust, Go, JS, TS), runs averaged 45.3% fewer tokens.",
    rule_snippet: `# Start Nano, Stay Nano (NVlabs/nanolize, Apache-2.0)
1. Install standalone nano-coding skill for greenfield work:
   cp nano-skill/SKILL.md ~/.claude/skills/nano-coding/ (or ~/.codex/skills/, ~/.gemini/antigravity/skills/, ~/.cursor/skills/)
2. Install the nanolize CLI & plugin to simplify existing repos in an isolated worktree:
   uv tool install --python 3.12 git+https://github.com/NVlabs/nanolize.git
   nanolize doctor path/to/repo
3. Run /nanolize:nanolize path/to/repo with differential verification enabled so dead abstractions shrink before future agent sessions read the tree.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/NVlabs/nanolize (4,042 stars, Apache-2.0 license, 2,207 files / 1,638 code files including nanolize/differential_testing.py, nanolize/execution.py, nano-skill/SKILL.md, and tests/). All 51.4% smaller code, 68.7% fewer session tokens, 53.2% lower cost, and 45.3% token-reduction metrics are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 248,
    created_at: "2026-12-27T18:01:00Z",
  },
  {
    slug: "inferrax-rust-metal41-apple-silicon-95b",
    title: "Inferrax: Native Rust + Metal 4.1 Engine Running 95B MoE in ~23 GiB Unified RAM (MIT)",
    tagline:
      "Serve 95B-A7B MoE models locally on Apple Silicon in ~23 GiB RAM with zero swap and no Python/MLX/llama.cpp dependency via OpenAI & Anthropic APIs (author-reported).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2600000,
    after_tokens_50t: 988000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Running large frontier-class MoE coding models locally on 32-64 GiB Apple Silicon Macs keeps heavy iterative coding loops off paid cloud API quotas. erfanzar/inferrax (MIT) is an independent Rust + Metal 4.1 (NAX tensor_ops::matmul2d with Metal 4.0 and 3.2 fallbacks) inference engine and OpenAI/Anthropic-compatible server that loads MLX SafeTensors, pre-packed .rax checkpoints, and Hugging Face repos directly without Python, MLX runtime, or llama.cpp. Author-reported on Apple M5 Max/Pro (Metal 4.1): runs 95B-A7B MoE checkpoints in ~23 GiB Mach phys_footprint unified memory with zero macOS swap.",
    rule_snippet: `# Apple Silicon Native Rust + Metal 4.1 Local Server (erfanzar/inferrax, MIT)
1. Clone github.com/erfanzar/inferrax on macOS Apple Silicon (Metal 4.1 M5 Max/Pro or Metal 4.0/3.2 fallback) and build with cargo build --release.
2. Serve MLX SafeTensors or pre-packed .rax 95B-A7B MoE checkpoints via Inferrax's OpenAI/Anthropic-compatible local HTTP server.
3. Point Claude Code, Codex, or Antigravity bulk refactor and search turns at the local endpoint while reserving cloud frontier quota for final architecture reviews.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/erfanzar/inferrax (946 stars, MIT license, 143 files / 89 code files including native/ops.metal, native/attention.metal, native/prefill.metal, native/mistral5.metal, src/server.rs, and BENCHMARKS.md). The ~23 GiB RAM footprint and zero-swap figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 92,
    copies_count: 224,
    created_at: "2026-12-27T18:02:00Z",
  },
  {
    slug: "vllm-v036-holiday-fp8-nvfp4-kv-rust-frontend",
    title: "vLLM v0.36.0 Holiday Release: SM90 FP8-KV FA4, NVFP4 KV-Cache, Qwen4 MoE & Rust /v1/messages (Apache-2.0)",
    tagline:
      "Upgrade self-hosted vLLM clusters to v0.36.0 for Hopper FA4 FP8-KV, NVFP4 KV cache, Day-0 Qwen4 MoE, native Rust /v1/messages, and Humming WNA16 (author-reported 1.1-3.4x E2E).",
    category: "parallel-batching",
    tools: ["multi-agent", "claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 64,
    before_tokens_50t: 2800000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 44,
    mechanism:
      "Self-hosted multi-agent clusters hit memory-bandwidth and KV-capacity ceilings before GPU compute saturates. vllm-project/vllm v0.36.0 (Apache-2.0, Dec 25, 2026, 1,055 commits from 427 contributors) lands native FP8-KV attention on Hopper SM90 via FlashAttention 4 (#63139), NVFP4 KV cache for full attention paired with FP8 sliding-window layers (#69031), --attention-backend CAKE (#71023), Day-0 Qwen4 MoE across NVIDIA/ROCm/XPU, and a native Rust frontend supporting Anthropic /v1/messages with disaggregated prefill/decode forwarding (#64998, #71279). Author-reported NVIDIA throughput gains: Humming WNA16 linear delivers 1.1-3.4x E2E throughput (#69020), ~3x faster exact Triton top-k/top-p sampling (#66792), and +11.8-12.0% GLM-5.3-Flash Hopper decode (#70003).",
    rule_snippet: `# vLLM v0.36.0 Self-Hosted Cluster Upgrade (vllm-project/vllm, Apache-2.0)
1. Upgrade cluster containers to vLLM v0.36.0 (published Dec 25, 2026) on NVIDIA Hopper/Blackwell, AMD ROCm 10.1, or Intel XPU.
2. Enable native FP8-KV attention via FlashAttention 4 on SM90 (#63139) or hybrid NVFP4 full-attention + FP8 sliding-window KV cache (#69031) to expand concurrent agent context capacity.
3. Point Claude Code and Anthropic-protocol agents directly at vLLM's native Rust /v1/messages frontend with disaggregated P/D forwarding and Day-0 Qwen4 MoE recipes.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/vllm-project/vllm release tag v0.36.0 (Apache-2.0, published 2026-12-25T10:21:27Z, 99,707 stars). All 1.1-3.4x Humming WNA16, ~3x Triton sampler, and +11.8-12.0% decode speedup figures are author-reported in release notes.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 238,
    created_at: "2026-12-27T18:03:00Z",
  },
  {
    slug: "baremetal-llm-rust-kernel-qwen35-phone",
    title: "baremetal.llm: Bare-Metal Rust Kernel Booting Directly into Qwen3.5 Without an OS (Apache-2.0)",
    tagline:
      "Eliminate Android/Linux OS RAM overhead by booting a pure-Rust kernel straight into local Qwen3.5 inference on POCO F3 hardware, QEMU, desktop, or Android.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "web-chat"],
    reduction_pct: 52,
    before_tokens_50t: 1700000,
    after_tokens_50t: 816000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Repurposed mobile phones and edge ARM64 devices normally lose gigabytes of RAM and background CPU cycles to Android or Linux userspace daemons, preventing larger local models from fitting in memory. quanliew28/baremetal.llm (Apache-2.0) replaces the operating system with a no-Linux, no-Android, no-libc Rust kernel and custom AArch64 NEON backend that boots a POCO F3 straight into local Qwen3.5 inference (while leaving Android intact on disk) and also builds for QEMU, desktop, and Android targets.",
    rule_snippet: `# Zero-OS Edge LLM Offload (quanliew28/baremetal.llm, Apache-2.0)
1. Clone github.com/quanliew28/baremetal.llm and test locally in QEMU first per docs/QUICKSTART.md before flashing a spare ARM64 handset (e.g., POCO F3).
2. Dedicate 100% of device RAM to Qwen3.5 inference without Android/Linux background daemons or cloud API metering.
3. Use the offline bare-metal node for private drafting, quick code explanations, and air-gapped Q&A instead of burning paid mobile chat quota.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/quanliew28/baremetal.llm (269 stars, Apache-2.0 license, 4,184 files / 1,320 code files including crates/inference-core/src/qwen35.rs, backends/aarch64/src/neon.rs, kernel/, and drivers/).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 179,
    created_at: "2026-12-27T18:04:00Z",
  },
  {
    slug: "llama-blood-metal-cuda-shared-prefix-agents",
    title: "llama.blood: Blood 0.0.22 Metal/CUDA Engine for 64-Agent Shared-Prefix Workloads & 685 KB CLI (MIT)",
    tagline:
      "Run up to 64 agents on one shared prompt with zero-network 685 KB CLI and OpenAI/Anthropic server on Metal & CUDA (author-reported up to 3.92x faster shared-prefix agents).",
    category: "cache-pinning",
    tools: ["multi-agent", "claude-code", "antigravity", "codex", "cursor"],
    reduction_pct: 66,
    before_tokens_50t: 2700000,
    after_tokens_50t: 918000,
    cache_hit_gain_pct: 52,
    mechanism:
      "Multi-agent swarms sharing a common system prompt and repo context waste massive compute when every worker re-prefills or duplicates KV state. Heman10x-NGU/llama.blood (MIT) rebuilds LLM inference from scratch in Blood 0.0.22 with native Apple Metal and NVIDIA CUDA/PTX kernels (zero Python/PyTorch), reading GGUF and raw Inkling 2 Mini checkpoints. Its 685 KB CLI omits the Blood .Net capability at compile time (enforcing zero network code), while llama-blood-server serves OpenAI and Anthropic APIs for up to 64 agents sharing one prompt (author-reported up to 3.92x faster shared-prefix agent inference).",
    rule_snippet: `# Shared-Prefix 64-Agent Local Server (Heman10x-NGU/llama.blood, MIT)
1. Install Blood 0.0.22, clone github.com/Heman10x-NGU/llama.blood, and build:
   blood pkg fetch
   blood build bcpp.main --release -o blood_cpp
   blood build llama_blood_server.main --release -o llama-blood-server
2. Use the 685 KB zero-network blood_cpp CLI for air-gapped local prompts or start llama-blood-server for OpenAI/Anthropic API clients.
3. Fan out parallel read-only subagents against a single shared static prefix so KV state is computed once and reused across up to 64 agents.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/Heman10x-NGU/llama.blood (226 stars, MIT license, 220 files / 142 code files including src/cuda_bridge.c, src/kernels/cuda/inkling/attn.cu, src/kernels/matmul_dec.metal, and src/ink_graph.blood). The 3.92x shared-prefix speedup and 685 KB CLI metrics are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 194,
    created_at: "2026-12-27T18:05:00Z",
  },
  {
    slug: "konyok-rust-apple-silicon-64way-batch",
    title: "konyok: Rust Apple Silicon GGUF Engine with Continuous Batching & MTP (Apache-2.0)",
    tagline:
      "Scale parallel local agent swarms on Apple Silicon Macs with continuous batching and MTP (author-reported >2x llama.cpp at 64 parallel requests: 1,036 vs 492 tok/s).",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 62,
    before_tokens_50t: 2600000,
    after_tokens_50t: 988000,
    cache_hit_gain_pct: 40,
    mechanism:
      "Concurrent subagent fan-out on Apple Silicon Macs degrades sharply when local servers serialize requests or lack continuous batching. oy-ai/konyok (Apache-2.0) is a native Rust local LLM inference engine for Apple Silicon featuring GGUF loading, continuous batching, Multi-Token Prediction (MTP), and an OpenAI-compatible HTTP server. Author-reported Mac Studio M5 Ultra benchmarks on Qwen4-35B-A3B (UD-Q4_K_XL): 1,036 tok/s vs 492 tok/s for llama.cpp 1.2.0 at 64 parallel requests (1,535 vs 624 tok/s generation-only) and 172 vs 118 tok/s at 1 request.",
    rule_snippet: `# High-Concurrency Apple Silicon Local Server (oy-ai/konyok, Apache-2.0)
1. Download the prebuilt konyok-macos-arm64 release from github.com/oy-ai/konyok/releases/latest (or build from source with Cargo).
2. Start the OpenAI-compatible server with GGUF weights, continuous batching, and MTP enabled for your Apple Silicon Mac.
3. Route 8-64 parallel scout/verifier subagents to konyok's local endpoint instead of paying metered cloud concurrency limits.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/oy-ai/konyok (155 stars, Apache-2.0 license, 3,824 files / 2,238 code files including crates/konyok-quant/, crates/konyok-attn/, and crates/konyok-ops/). All >2x speedup and 1,036 vs 492 tok/s figures are author-reported on M5 Ultra.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 192,
    created_at: "2026-12-27T18:06:00Z",
  },
  {
    slug: "tundra-ampere-first-cuda-local-engine",
    title: "Tundra: Ampere-First C++/CUDA 12.8 Local Inference Engine for RTX 30-Series & A100 (MIT)",
    tagline:
      "Unlock native sm_86/sm_80 GGUF serving across 1-4 NVIDIA Ampere GPUs on Linux and Windows (author-reported 420-455 tok/s on 1x RTX 3090 with zero register spills).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1000000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Generic inference backends often optimize for Hopper/Blackwell and leave substantial throughput unused on widely owned NVIDIA Ampere cards (RTX 3090, RTX A6000, A100). alesha-pro/Tundra (MIT) is an Ampere-first C++/CUDA 12.8 inference engine supporting standard GGUF weights, DFlash-2 + n-gram tables, control vectors (--cvec), 1-to-4 GPU scaling, a built-in web UI, and an OpenAI-compatible server on Linux and Windows. Author-reported RTX 3090 (sm_86) benchmarks: 420-455 tok/s on Muse Glimmer with zero register spills across 353 profiled kernels.",
    rule_snippet: `# Ampere-First Local GGUF Serving (alesha-pro/Tundra, MIT)
1. Clone github.com/alesha-pro/Tundra on a Linux or Windows RTX 30-series / A6000 / A100 host (CUDA 12.8, Python 3.10+).
2. Create a venv, install requirements.txt, and launch bin/tundra serve --config qwen4.json (or Muse Glimmer with DFlash-2 + n-gram draft tables).
3. Point coding agents at Tundra's local OpenAI endpoint to keep high-speed local coding loops off paid cloud API tiers.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/alesha-pro/Tundra (128 stars, MIT license, 11,089 files / 6,315 code files including engine/src/program/generate.cpp, engine/src/dsv41/ds4_model.cu, and sm_86/sm_80 kernels). The 420-455 tok/s and zero-spill metrics are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 184,
    created_at: "2026-12-27T18:07:00Z",
  },
  {
    slug: "weight-xray-http-range-dead-neuron-pruner",
    title: "weight-xray: HTTP-Range Dead-Neuron Forensic Scanner, Lossless Pruner & Agent SKILL.md (MIT)",
    tagline:
      "Audit and losslessly prune dead neurons in open-weight LLMs before quantizing without downloading full shards (Python + numpy only, includes coding-agent SKILL.md).",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 54,
    before_tokens_50t: 1900000,
    after_tokens_50t: 874000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Downloading 100+ GB checkpoints blindly or quantizing models with broken/dead weights wastes local VRAM, bandwidth, and debugging tokens. aktor-lab/weight-xray (MIT, v0.5.0) runs a deterministic 7-scan forensic health suite over HTTP Range requests (zero full shard downloads, no GPU or PyTorch required; numpy + Python 3.10+ only), emits verifiable receipts, and losslessly prunes dead neurons on local BF16/F16/F32 checkpoints before quantization with streaming sharded output and weight-xray verify. Its bundled SKILL.md lets even a local Qwen4-35B-A3B coding agent audit models in 1-2 tool calls.",
    rule_snippet: `# Zero-Download Weight Health Audit & Lossless Prune (aktor-lab/weight-xray, MIT)
1. Audit any public Hugging Face checkpoint over HTTP Range without saving shards:
   uvx --with pillow --from git+https://github.com/aktor-lab/weight-xray weight-xray audit <org/model> --out ./audit-out --mode quick --max-gb 0.3
2. Prune dead neurons losslessly before quantizing local checkpoints and verify:
   weight-xray prune ./model --out ./model-pruned --mode exact --layout uniform --max-shard-gb 5.0
   weight-xray verify ./model ./model-pruned --samples 32
3. Point your coding agent to SKILL.md in aktor-lab/weight-xray for automated 1-2 tool-call model vetting.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/aktor-lab/weight-xray (94 stars, MIT license, 46 files / 33 code files including weight_xray/health.py, weight_xray/pruner.py, weight_xray/scanner.py, SKILL.md, and tests/test_weight_xray.py).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 176,
    created_at: "2026-12-27T18:08:00Z",
  },
  {
    slug: "kvsim-cpp20-roofline-radix-eagle3-sim",
    title: "kvsim: C++20 Roofline-Guided KV-Cache, RadixTree & EAGLE-3 Agent Workload Simulator (MIT)",
    tagline:
      "Simulate HBM/DRAM paged KV, RadixTree prefix reuse, PCIe DMA prefetch, and EAGLE-3 speculation for multi-turn coding agents before spending cluster GPU hours.",
    category: "cache-pinning",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 56,
    before_tokens_50t: 2100000,
    after_tokens_50t: 924000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Guessing KV eviction policies, prefix-cache sizing, context-compaction thresholds, or speculative draft depth on live GPU clusters burns expensive compute and token budgets. dslthu/kvsim (MIT) is a zero-dependency C++20 discrete-event inference simulator tailored for multi-turn coding agents (Plan -> Edit -> Verify loops with 0.5s-25s tool pauses) and tree-structured GRPO RL rollouts. It models dual-tier HBM/DRAM paged KV allocation, compressed Arena RadixTree prefix sharing, full-duplex PCIe Gen4/Gen5 DMA prefetching, page-aligned compaction, and Roofline-guided dynamic EAGLE-3 speculative decoding with ASan+UBSan-verified invariants.",
    rule_snippet: `# Offline Multi-Turn KV & Prefix-Cache Capacity Simulation (dslthu/kvsim, MIT)
1. Clone github.com/dslthu/kvsim and build with CMake (C++20, zero external runtime dependencies).
2. Configure your hardware roofline CSV, tool-pause distribution (0.5s-25s), RadixTree prefix-sharing rate, and EAGLE-3 draft settings.
3. Run ablation sweeps and scripts/plot_ablations.py offline to lock in HBM/DRAM offload and compaction thresholds before deploying live agent clusters.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/dslthu/kvsim (28 stars, MIT license, 28 files / 19 code files including src/engine.cpp, src/radix_tree.cpp, src/roofline.cpp, tests/test_invariants.cpp, and scripts/plot_ablations.py).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 158,
    created_at: "2026-12-27T18:09:00Z",
  },
  {
    slug: "gguf-guillotine-zero-loss-moe-pruner",
    title: "GGUF Guillotine: Zero-Loss MoE Expert Pruning & Router Slicing Directly on GGUF v3 Files (MIT)",
    tagline:
      "Physically prune cold MoE experts directly inside GGUF v3 files using REAP calibration with 0% re-quantization loss (author-reported ~20-45s per cut).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2200000,
    after_tokens_50t: 924000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Large MoE checkpoints often exceed single-GPU VRAM by a few gigabytes due to rarely activated experts, forcing slow CPU offload or paid cloud API fallback. disneyyensid6-cmyk/gguf-guillotine (MIT) pairs a universal MoE Brain MRI calibration patch for llama.cpp with a physical GGUF v3 expert and router slicer (gguf_guillotine.py) supporting Qwen 4, Qwen 3 MoE, DeepSeek V2/V3/R1/4.1, Mixtral, GLM-4.5, Llama 4, Kimi K2, GPT-OSS, and OLMoE. Because it slices packed tensor blocks in-place without dequantizing, it incurs 0% re-quantization loss (author-reported ~20-45 seconds per cut) and outputs native GGUF files compatible with llama.cpp, LM Studio, and Ollama.",
    rule_snippet: `# Direct GGUF v3 MoE Expert Pruning (disneyyensid6-cmyk/gguf-guillotine, MIT)
1. Clone github.com/disneyyensid6-cmyk/gguf-guillotine and apply scanner/llama_cpp_mri_patch/ to collect domain-specific expert activation stats via scanner/calibrate_moe.py.
2. Slice low-utility experts directly in the GGUF v3 file with gguf_guillotine.py (0% re-quantization loss, no retraining).
3. Load the trimmed GGUF into llama.cpp, LM Studio, or Ollama so the full active coding model fits cleanly in local VRAM.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/disneyyensid6-cmyk/gguf-guillotine (27 stars, MIT license, 12 files / 6 code files including gguf_guillotine.py, scanner/calibrate_moe.py, and scanner/llama_cpp_mri_patch/llama-moe-mri.cpp). The 0% re-quantization and ~20-45s cut speed are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 164,
    created_at: "2026-12-27T18:10:00Z",
  },
  {
    slug: "glimmer-forge-rust-sm86-rtx3090-2m-kv",
    title: "Glimmer Forge: Native Rust + sm_86 CUDA Engine for 30B Models & 1M/2M KV on 1x RTX 3090 (MIT)",
    tagline:
      "Run Muse Glimmer 1.5 30B with 1M/2M unified KV pools, DFlash-2, fused LoRA, and ViT-G/14 on one 24 GB RTX 3090 (author-reported 98 MiB P1 WDDM overhead, 109 CI tests).",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 62,
    before_tokens_50t: 2600000,
    after_tokens_50t: 988000,
    cache_hit_gain_pct: 44,
    mechanism:
      "Single-card 24 GB RTX 3090 workstations normally run out of VRAM long before 1M-2M token repository contexts or multi-adapter coding workflows fit locally. ApatheticMioz/glimmer-forge (MIT, v0.3.1, CI-attested with 109 passing tests) is a native Rust + sm_86 CUDA 12/13 engine for Meta Muse Glimmer 1.5 30B on 1x RTX 3090. It ships three single-binary GGUF profiles: 1M unified KV (Q4_K / UD-Q4_K_XL), 2M unified KV (IQ3_XXS), and runtime multi-adapter fused LoRA, paired with DFlash-2 speculative decoding, ViT-G/14 vision, selectable q8_0/q4_1 SWA KV (author-reported 2.20 GiB savings with q4_1), and author-reported 98 MiB P1 WDDM Windows footprint.",
    rule_snippet: `# 1x RTX 3090 1M/2M KV Local Engine (ApatheticMioz/glimmer-forge, MIT)
1. Download the CI-attested v0.3.1 release or build github.com/ApatheticMioz/glimmer-forge for CUDA 12/13 sm_86.
2. Launch Profile 1 (1M Q4_K) or Profile 2 (2M MixedIq IQ3_XXS) with --draft dflash-Muse-Glimmer-1.5-30B-Q4_K.gguf and --swa-kv-type q4_1 when maximizing slot count.
3. Point local coding agents and long-context repo audits at the RTX 3090 endpoint instead of paying cloud 1M-context input surcharges.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/ApatheticMioz/glimmer-forge (22 stars, MIT license, 179 files / 150 code files including cuda/iq/iq_mma_batch.cu, cuda/attn/decode_global_i8_48k.cu, cuda/dflash/screen_head.cu, and src/). All 1M/2M KV, 2.20 GiB SWA savings, and 98 MiB WDDM figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 168,
    created_at: "2026-12-27T18:11:00Z",
  },
  {
    slug: "hako-pure-rust-3mb-on-device-llm",
    title: "Hako (pocketrs): 3.17 MB Pure-Rust Zero-llama.cpp On-Device LLM Engine, TUI & Android APK (MIT)",
    tagline:
      "Run GGUF and 26.4B Looped MoE models locally on Android, Windows, macOS, and Linux in a 3.17 MB pure-Rust binary (author-reported 66x smaller APK and +2.7% faster than PocketPal).",
    category: "model-routing",
    tools: ["web-chat", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 52,
    before_tokens_50t: 1700000,
    after_tokens_50t: 816000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Heavy mobile and desktop LLM wrappers bundle hundreds of megabytes of C++/React Native bloat and push quick on-the-go prompts onto paid mobile chat subscriptions. varien199x/hako (MIT, v0.5.0) is a 100% pure-Rust, zero-llama.cpp, zero-candle inference engine with custom SIMD/ARMv9.2 i8mm kernels, a cross-platform TUI (pocket), and a dual-ABI (arm64 + x86_64) Android APK. Author-reported Google Pixel 10 Pro XL benchmarks (Qwen3-4B-Q4_K_M.gguf): 3.17 MB installed APK vs 209 MB for PocketPal AI v1.25.1 (66x smaller) and 8.9 tok/s vs 8.67 tok/s (+2.7% faster), plus native 26.4B Looped MoE Inkling 2 Mini with lossless DSpark at 7.07 tok/s code / 5.5 tok/s prose.",
    rule_snippet: `# Lightweight Pure-Rust On-Device Offload (varien199x/hako, MIT)
1. Install hako.apk (v0.5.0, 3.17 MB) on Android or build the cross-platform 'pocket' TUI from github.com/varien199x/hako via cargo build --release.
2. Load Qwen3-4B-Q4_K_M.gguf or Inkling 2 Mini Looped MoE locally with zero cloud telemetry.
3. Offload mobile Q&A, quick code reviews, and offline drafting to Hako instead of burning paid mobile/web subscription quota.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/varien199x/hako (10 stars, MIT license, 125 files / 44 code files including crates/pocket-engine/src/simd.rs, inkling2.rs, lfm3.rs, android-app/, and BENCHMARKS.md). All 3.17 MB / 66x smaller, 8.9 tok/s, and 7.07 tok/s figures are author-reported on Pixel 10 Pro XL.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 152,
    created_at: "2026-12-27T18:12:00Z",
  },
  {
    slug: "fastfwdai-quotaaccept-specinterp-speculative",
    title: "FastFwdAI QuotaAccept & SpecInterp: Optimal Multi-Candidate Verification & Training-Free Model Interpolation (MIT)",
    tagline:
      "Maximize lossless draft-tree acceptance with QuotaAccept or dial continuous speed-quality trade-offs on frozen draft-target pairs with SpecInterp.",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 56,
    before_tokens_50t: 2200000,
    after_tokens_50t: 968000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Standard multi-candidate speculative decoding verifiers leave acceptance probability on the table, while fixed model sizes force an all-or-nothing jump between fast small drafts and slow large targets. FastFwdAI ships two MIT-licensed PyTorch verification libraries: (1) FastFwdAI/QuotaAccept implements a provably optimal exact lossless sequential verifier over multi-candidate draft trees with C/Python bounds, static KV caches, and CUDA graphs; (2) FastFwdAI/SpecInterp turns any frozen draft-target pair into a continuous speed-quality spectrum controlled by a single relaxation knob s via Triton verification kernels with zero retraining.",
    rule_snippet: `# Optimal & Tunable Speculative Verification (FastFwdAI/QuotaAccept + SpecInterp, MIT)
1. For strictly lossless multi-candidate tree decoding, install github.com/FastFwdAI/QuotaAccept and replace SpecInfer/K-SEQ verification with quotaaccept's optimal sequential rule.
2. For tunable latency-vs-quality tiers across frozen checkpoints (e.g., draft scout vs frontier target), install github.com/FastFwdAI/SpecInterp and sweep relaxation knob s.
3. Benchmark mean accepted tokens per round on your target coding distribution before enabling in self-hosted serving.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/FastFwdAI/QuotaAccept (10 stars, MIT license, 32 files / 22 code files including quotaaccept/engine.py, bounds.c, fast.py, tests/test_rule.py) and github.com/FastFwdAI/SpecInterp (10 stars, MIT license, 64 files / 51 code files including src/k2fast/k1_triton.py, src/verifiers_gpu.py, src/kv/flexar_kv.py). Optimality and lossless/training-free properties are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 77,
    copies_count: 148,
    created_at: "2026-12-27T18:13:00Z",
  },
  {
    slug: "photonic-apex-zero-pytorch-local-image-studio",
    title: "Photonic Apex: Zero-PyTorch, Zero-Pickle Local 1K/2K/Sparse-4K Image Studio & Agent Skill (MIT)",
    tagline:
      "Offload paid cloud image generation and 4K upscaling to a local stable-diffusion.cpp + Burt-Adelson/SPA-v3 studio with 0 MB Python VRAM, SHA-256 receipts, and SKILL.md.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 1800000,
    after_tokens_50t: 810000,
    cache_hit_gain_pct: 16,
    mechanism:
      "Generating UI mockups, textures, and high-res assets via metered cloud image APIs drains multimodal credits quickly. jacksonjp0311-gif/photonic-apex (MIT) is a standalone zero-PyTorch, zero-pickle local image orchestration and optical signal engine (numpy + Pillow strictly on CPU for 0.0 MB Python VRAM, rejecting .ckpt/.pkl/.pt/.pth/.bin files in security.py). It wraps native Vulkan/CUDA/Metal stable-diffusion.cpp binaries (sd-server / sd-cli) with spectral-deficit sparse 4K tiling, Burt-Adelson bandpass zero-seam fusion, Structure-Tensor SPA-v3 coherence sharpening, SHA-256 provenance receipts, and an agent-ready skills/photonic-apex/SKILL.md.",
    rule_snippet: `# Local Zero-PyTorch Visual Asset Offload (jacksonjp0311-gif/photonic-apex, MIT)
1. Clone github.com/jacksonjp0311-gif/photonic-apex, pair with native stable-diffusion.cpp binaries (sd-server / sd-cli) and .safetensors/.gguf weights only.
2. Expose skills/photonic-apex/SKILL.md to your coding agent so local 1K/2K/Sparse-4K image synthesis and upscaling run via the local HTTP API instead of paid cloud image APIs.
3. Verify zero-pickle enforcement and SHA-256 output receipts in docs/CLAIMS_AND_SCOPE.md before batch asset runs.`,
    verification_note:
      "Verified Dec 27, 2026 via GitHub API: github.com/jacksonjp0311-gif/photonic-apex (0 stars, MIT license, 43 files / 21 code files / 557 KB code including src/photonic_apex/pipeline.py, web/studio.js, arbiter.py, canvasdrift.py, optics.py, security.py, docs/CLAIMS_AND_SCOPE.md, and skills/photonic-apex/SKILL.md). Zero-PyTorch/0.0 MB Python VRAM and sparse 4K fusion metrics are author-reported; GPU diffusion requires upstream stable-diffusion.cpp binaries.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 74,
    copies_count: 136,
    created_at: "2026-12-27T18:14:00Z",
  },
  {
    slug: "fusespec-parallel-draft-verify-self-speculative",
    title: "FuseSpec (arXiv:2612.37709): Single-Pass Parallel Draft-and-Verify Self-Speculative Decoding",
    tagline:
      "Research architecture: equip a frozen target LLM with a LoRA adapter to draft next-round tokens and verify current proposals in one forward pass (author-reported 30-51% faster; 46-79% at 16K).",
    category: "model-routing",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 48,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1040000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Conventional speculative decoding either maintains a separate low-capacity draft model (hurting acceptance on hard coding prompts) or pays sequential draft-then-verify latency. FuseSpec (Arriola et al., arXiv:2612.37709, Dec 22, 2026) repurposes the frozen target LLM itself via a lightweight LoRA drafting adapter so a single forward pass verifies the active token proposal while simultaneously drafting next-round candidates, guided by a lightweight micro-verifier for selective multi-prefix drafting. Author-reported SPEED-Bench results (8B-27B targets): 30-51% faster decoding on average vs DSpark baselines, scaling to 46-79% faster at 16K context with far fewer extra parameters.",
    rule_snippet: `# Unified Self-Speculative Decoding Reference (FuseSpec, arXiv:2612.37709)
1. When designing or evaluating self-hosted speculative decoding stacks at 16K+ coding contexts, avoid maintaining oversized separate draft models that compete for KV VRAM.
2. Track FuseSpec's single-pass frozen-target + LoRA parallel draft-and-verify pattern and selective multi-prefix micro-verifier from https://arxiv.org/abs/2612.37709.
3. Paper-only as of Dec 27, 2026: verify an official open-source code/adapter release and benchmark acceptance length on your workload before production deployment.`,
    verification_note:
      "Verified Dec 27, 2026 via HTTP 200 on https://arxiv.org/abs/2612.37709 (published Dec 22, 2026; title: 'FuseSpec: Draft and Verify in Parallel with a Unified Model for Efficient Self-Speculative Decoding'). Paper-only at verification time (no official public GitHub repo indexed yet); all 30-51% and 46-79% SPEED-Bench speedup figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 75,
    copies_count: 140,
    created_at: "2026-12-27T18:15:00Z",
  },
  {
    slug: "gputaskman-cross-platform-gpu-kv-monitor",
    title: "gputaskman: Cross-Platform GPU Task Manager with Live LLM & KV-Cache VRAM Insights (MIT)",
    tagline:
      "Monitor per-process VRAM, GPU activity, and live LLM KV-cache occupancy across NVIDIA, AMD, Intel, and Ascend GPUs on Windows, Linux, and WSL.",
    category: "cache-pinning",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 42,
    before_tokens_50t: 1900000,
    after_tokens_50t: 1102000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Silent KV-cache evictions and orphaned GPU processes force local inference servers to re-prefill long prompts or fall back to metered cloud APIs. shanselman/gputaskman (MIT, Python) provides a cross-platform GPU task manager for Windows, Linux, and WSL covering NVIDIA, AMD, Intel, and Linux Huawei Ascend devices with per-process VRAM attribution, GPU utilization, and live LLM model/KV-cache visibility so operators catch VRAM contention before prefix caches thrash.",
    rule_snippet: `# Live GPU & KV-Cache Contention Guard (shanselman/gputaskman, MIT)
1. Install and run github.com/shanselman/gputaskman on Windows, Linux, or WSL before launching concurrent local coding-agent sessions.
2. Inspect per-process VRAM and active LLM KV-cache allocation to evict stray background GPU processes before they trigger silent KV eviction.
3. Keep KV-cache headroom above 15% on local servers so multi-turn prefix reuse stays hot instead of spilling back to paid cloud tokens.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/shanselman/gputaskman (4,230 stars, MIT license, Python; cross-platform Windows/Linux/WSL GPU task manager with per-process VRAM and LLM model/KV-cache insights for NVIDIA, AMD, Intel, and Ascend).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 97,
    copies_count: 256,
    created_at: "2026-12-29T17:01:00Z",
  },
  {
    slug: "covex-neuron-trainium-vllm-nki-stack",
    title: "covex-neuron: Production vLLM + NKI Inference Stack for AWS Trainium (Apache-2.0)",
    tagline:
      "Route high-volume self-hosted agent fleets onto AWS Trainium using Covex-Code/covex-neuron's performance-engineered vLLM + NKI kernel stack.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 58,
    before_tokens_50t: 2600000,
    after_tokens_50t: 1092000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Teams running large parallel coding-agent swarms often pay steep GPU scarcity premiums or per-token cloud API rates when H100/B200 capacity is tight. Covex-Code/covex-neuron (Apache-2.0, Python) builds a production LLM inference engine and custom NKI kernel stack on top of vLLM specifically tuned for AWS Trainium accelerators, enabling high-throughput batched agent serving on lower-cost Trainium instances.",
    rule_snippet: `# AWS Trainium vLLM + NKI Agent Serving (Covex-Code/covex-neuron, Apache-2.0)
1. Deploy github.com/Covex-Code/covex-neuron on AWS Trainium instances using its vLLM + NKI kernel stack.
2. Route high-concurrency subagent verification, test-generation, and repo-indexing traffic to the self-hosted Trainium OpenAI-compatible endpoint.
3. Reserve metered frontier API quotas strictly for final architecture review and hard multi-file synthesis.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/Covex-Code/covex-neuron (3,426 stars, Apache-2.0 license, Python; production LLM inference engine and NKI kernel stack for AWS Trainium built on vLLM).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 234,
    created_at: "2026-12-29T17:02:00Z",
  },
  {
    slug: "mirabase-token-budgeted-cited-context-compiler",
    title: "Mirabase: Token-Budgeted Cited Memory & Context Compiler for AI Agents (Apache-2.0)",
    tagline:
      "Compile versioned files and long-term memory into one cited, token-budgeted context pack shared across Claude Code, Codex, Cursor, and MCP clients.",
    category: "context-diet",
    tools: ["claude-code", "codex", "cursor", "antigravity", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2500000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Repeatedly re-reading raw repo docs, design notes, and scattered memory files across Claude Code, Codex, and Cursor burns hundreds of thousands of redundant input tokens per session. mirabase/mirabase (Apache-2.0, TypeScript) turns versioned files, searchable knowledge, and long-term memory into a single cited, strictly token-budgeted context pack per task inside one shared Space accessible to any MCP client.",
    rule_snippet: `# Cited Token-Budgeted Context Packs (mirabase/mirabase, Apache-2.0)
1. Connect github.com/mirabase/mirabase as a shared Space across Claude Code, Codex, Cursor, and Antigravity via MCP.
2. Compile one cited, token-budgeted context pack per task instead of dumping raw Markdown trees into each new agent session.
3. Enforce a hard per-task token ceiling in Mirabase so only high-signal, source-cited snippets enter the model window.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/mirabase/mirabase (2,036 stars, Apache-2.0 license, TypeScript; open-source memory and context system compiling versioned files and memory into cited, token-budgeted context packs for MCP clients).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 93,
    copies_count: 222,
    created_at: "2026-12-29T17:03:00Z",
  },
  {
    slug: "flyx-zero-dep-80mb-local-llm-speculative",
    title: "FLYX: Zero-Dependency ~80 MB Local LLM Engine with Native Long Context & Speculative Decoding (Apache-2.0)",
    tagline:
      "Drop in a single ~80 MB zero-dependency C++ binary with per-GPU tuning, native long context, built-in speculative decoding, and a web dashboard.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 2200000,
    after_tokens_50t: 968000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Heavy Python/CUDA container stacks slow down local model adoption on developer workstations, pushing routine coding turns onto paid API quotas. enwove/flyx (Apache-2.0, C++) packages a zero-dependency ~80 MB local inference binary with per-GPU kernel tuning, native long-context handling, built-in speculative decoding, and an integrated web dashboard for fast local offload.",
    rule_snippet: `# Zero-Dep Single-Binary Local Offload (enwove/flyx, Apache-2.0)
1. Download or build the ~80 MB FLYX binary from github.com/enwove/flyx with zero Python or container dependencies.
2. Enable built-in speculative decoding and native long-context serving for local repository exploration, boilerplate edits, and test triage.
3. Monitor throughput in FLYX's built-in web dashboard and route routine turns locally while reserving cloud quota for hard reasoning.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/enwove/flyx (465 stars, Apache-2.0 license, C++; zero-dependency ~80 MB binary local LLM engine with native long context, per-GPU tuning, built-in speculative decoding, and web dashboard).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 194,
    created_at: "2026-12-29T17:04:00Z",
  },
  {
    slug: "extensa-cpp-35b-model-8gb-vram",
    title: "Extensa: C++ Local Inference Engine Running 35B Models on 8+ GB VRAM GPUs (Apache-2.0)",
    tagline:
      "Run 35B-class local models on mainstream 8+ GB VRAM GPUs to absorb coding-agent overflow without upgrading hardware or paying cloud API rates.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "web-chat"],
    reduction_pct: 54,
    before_tokens_50t: 2000000,
    after_tokens_50t: 920000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Most developer laptops and desktop GPUs ship with 8-12 GB VRAM, locking them out of 35B-class open-weight models and forcing heavier cloud API spend. dialectmaterial/extensa (Apache-2.0, C++) is engineered to run 35B parameter models on 8+ GB VRAM GPUs, unlocking stronger local code synthesis, refactoring, and doc summarization on modest consumer hardware.",
    rule_snippet: `# 35B Local Offload on 8+ GB GPUs (dialectmaterial/extensa, Apache-2.0)
1. Build github.com/dialectmaterial/extensa on an 8+ GB VRAM workstation GPU.
2. Serve a 35B-class local checkpoint through Extensa for draft refactors, log triage, and unit-test generation.
3. Escalate to paid frontier cloud models only when local 35B verification fails or deep cross-module planning is needed.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/dialectmaterial/extensa (416 stars, Apache-2.0 license, C++; local inference engine designed to run 35B models on 8+ GB VRAM GPUs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 184,
    created_at: "2026-12-29T17:05:00Z",
  },
  {
    slug: "claudus-open-source-claude-code-diff-gui",
    title: "Claudus: Open-Source Cross-Platform GUI for Claude Code Diff Verification & Parallel Agents (MIT)",
    tagline:
      "Inspect every step and diff across multiple parallel Claude Code agents on Mac, Windows, and Linux to stop bad edits before they trigger expensive repair loops.",
    category: "parallel-batching",
    tools: ["claude-code", "multi-agent"],
    reduction_pct: 46,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1188000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Unmonitored parallel CLI agents silently drift, overwrite neighboring edits, and burn 5-10 extra recovery turns unwinding broken diffs. HHAKOBIAN/claudus (MIT, TypeScript) provides a free, open-source cross-platform GUI and code editor for Claude Code on macOS, Windows, and Linux that lets developers inspect every agent step, verify every diff before acceptance, and coordinate several agents concurrently.",
    rule_snippet: `# Step-Level Diff Gate for Parallel Agents (HHAKOBIAN/claudus, MIT)
1. Run parallel Claude Code sessions inside github.com/HHAKOBIAN/claudus (Mac, Windows, or Linux).
2. Review each step and file diff interactively as soon as a worker completes a milestone instead of letting broken edits compound across turns.
3. Reject or redirect off-track diffs immediately so repair loops do not multiply input-context token burn.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/HHAKOBIAN/claudus (302 stars, MIT license, TypeScript; open-source cross-platform code editor and GUI for Claude Code step inspection, diff checks, and parallel agents).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 176,
    created_at: "2026-12-29T17:06:00Z",
  },
  {
    slug: "qwengine-nvfp4-qwen4-35b-dflash2-dmtp",
    title: "qwengine 2.1: C++20/CUDA NVFP4 Engine for Qwen4-35B-A3B with DFlash2 & DMTP (Apache-2.0)",
    tagline:
      "Run Qwen4-35B-A3B NVFP4 locally on RTX 3090/4090/5090 & DGX Spark with DFlash2 speculative decoding, DMTP, and vision (author-reported 32K pp/s, 1,618 tok/s).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2700000,
    after_tokens_50t: 918000,
    cache_hit_gain_pct: 40,
    mechanism:
      "Fast local MoE decode with high prompt-processing throughput eliminates the latency excuse for routing iterative coding loops to metered cloud APIs. satellitedown/qwengine (Apache-2.0, C++20/CUDA) targets Qwen4-35B-A3B in NVFP4 on RTX 3090/4090/5090 and DGX Spark with DFlash2 speculative decoding, DMTP, and vision support. Author-reported performance: up to 32K prompt-processing tok/s and 1,618 decode tok/s with DFlash2.",
    rule_snippet: `# High-Speed Local Qwen4-35B-A3B NVFP4 Offload (satellitedown/qwengine, Apache-2.0)
1. Build github.com/satellitedown/qwengine on RTX 3090/4090/5090 or NVIDIA DGX Spark with CUDA.
2. Enable NVFP4 weights with DFlash2 speculative decoding and DMTP for rapid local prefill and code generation (including vision turns).
3. Route bulk codebase Q&A, test writing, and iterative edits to local qwengine while preserving paid cloud tokens for frontier planning.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/satellitedown/qwengine (295 stars, Apache-2.0 license, C++; qwengine 2.1 C++20/CUDA NVFP4 engine for Qwen4-35B-A3B on RTX 3090/4090/5090 & DGX Spark with DFlash2, DMTP, and Vision). 32K pp/s and 1,618 tok/s DFlash2 figures are author-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 198,
    created_at: "2026-12-29T17:07:00Z",
  },
  {
    slug: "xe-serve-intel-arc-exl3-xebit-level-zero",
    title: "xe-serve: Standalone C++20 Intel Level-Zero Engine with Native EXL3 & XeBit Quantization (Apache-2.0)",
    tagline:
      "Turn Intel Arc Battlemage Xe2 GPUs (B570/B580/Pro B50-B70) into zero-API-cost local coding servers with native EXL3 and XeBit quantization.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 2100000,
    after_tokens_50t: 945000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Workstations equipped with Intel Arc Battlemage Xe2 GPUs (B570, B580, Pro B50/B60/B65/B65 Super/B70) often suffer from generic backend overhead or missing low-bit quant kernels. SergiioB/xe-serve (Apache-2.0, C++20) talks directly to Intel Level-Zero with native EXL3 and XeBit quantization support, unlocking high-density local coding inference on budget Intel Arc hardware instead of burning cloud API tokens.",
    rule_snippet: `# Intel Arc Battlemage Native Local Offload (SergiioB/xe-serve, Apache-2.0)
1. Build github.com/SergiioB/xe-serve on Intel Arc Battlemage Xe2 GPUs (B570/B580/Pro B50-B70) using Intel Level-Zero.
2. Load EXL3 or XeBit quantized checkpoints to maximize context length and KV headroom inside Arc VRAM.
3. Point local agent helper turns (search summaries, lint fixes, boilerplate) to xe-serve instead of paid cloud endpoints.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/SergiioB/xe-serve (186 stars, Apache-2.0 license, C++; standalone C++20 Intel Level-Zero LLM inference engine with native EXL3 & XeBit support for Intel Arc Battlemage Xe2 GPUs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 164,
    created_at: "2026-12-29T17:08:00Z",
  },
  {
    slug: "caldera-amd-rdna-hip-rocm-local-engine",
    title: "Caldera: Native HIP/ROCm Local LLM Engine for AMD RDNA 2-4 GPUs (MIT)",
    tagline:
      "Serve local LLMs natively via HIP/ROCm on AMD Radeon RDNA 2, RDNA 3, RDNA 3.5, and RDNA 4 GPUs (ported from Basalt) to cut cloud token spend.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 2100000,
    after_tokens_50t: 924000,
    cache_hit_gain_pct: 28,
    mechanism:
      "AMD consumer Radeon GPUs (RDNA 2 through RDNA 4) frequently lose throughput through translation layers or unoptimized generic backends. yassinsolim/caldera (MIT, C++), ported from Basalt to native HIP/ROCm, unlocks fast local inference across RDNA 2, RDNA 3, RDNA 3.5, and RDNA 4 cards so AMD workstations can absorb routine coding-agent workloads locally.",
    rule_snippet: `# Native AMD RDNA 2-4 HIP/ROCm Offload (yassinsolim/caldera, MIT)
1. Clone and build github.com/yassinsolim/caldera with native HIP/ROCm targeting your AMD RDNA 2, 3, 3.5, or 4 GPU.
2. Serve local coding checkpoints through Caldera for fast draft edits, test generation, and file summarization.
3. Reserve metered cloud subscriptions for complex multi-file synthesis and final review.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/yassinsolim/caldera (159 stars, MIT license, C++; native HIP/ROCm local LLM inference engine for AMD Radeon RDNA 2/3/3.5/4 ported from Basalt).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 158,
    created_at: "2026-12-29T17:09:00Z",
  },
  {
    slug: "ruby-gfx906-amd-mi50-mi60-mtp-engine",
    title: "ruby-gfx906: Native HIP/ROCm Engine for AMD MI50/MI60/Radeon VII with MTP & OpenAI/Anthropic APIs (MIT)",
    tagline:
      "Repurpose low-cost 16-32 GB HBM2 AMD gfx906 GPUs to serve Qwen4-35B-A3B, Qwen3.8-27B, and Muse Glimmer via one Docker image (author-reported 139 tok/s; 257 with MTP).",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2400000,
    after_tokens_50t: 960000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Secondary-market AMD Instinct MI50/MI60 and Radeon VII (gfx906) cards offer high HBM2 memory bandwidth per dollar, but upstream ROCm drops first-class support for gfx906. G0ldd1/ruby-gfx906 (MIT, C++) ships a single-Docker-image native gfx906 inference engine with multi-token prediction (MTP), concurrent chats, image/video support, and both OpenAI and Anthropic APIs. Author-reported on one MI50: Qwen4-35B-A3B at 139 tok/s (257 tok/s with MTP).",
    rule_snippet: `# Budget HBM2 gfx906 Local Agent Server (G0ldd1/ruby-gfx906, MIT)
1. Deploy the single Docker image from github.com/G0ldd1/ruby-gfx906 on AMD MI50, MI60, Radeon VII, or Radeon Pro VII (gfx906).
2. Enable MTP decoding for Qwen4-35B-A3B (or load Qwen3.8-27B / Muse Glimmer / Inkling GGUFs) and expose its OpenAI and Anthropic endpoints.
3. Route Claude Code and Codex routine turns directly to the local Anthropic/OpenAI API to slash paid quota burn.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/G0ldd1/ruby-gfx906 (105 stars, MIT license, C++; gfx906 engine for MI50/MI60/Radeon VII with OpenAI/Anthropic APIs and single Docker image). Author-reported MI50 Qwen4-35B-A3B throughput: 139 tok/s, 257 tok/s with MTP.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 152,
    created_at: "2026-12-29T17:10:00Z",
  },
  {
    slug: "oktin-pure-rust-headless-safetensors-engine",
    title: "Oktin: Pure-Rust Headless AI Inference Engine with Direct SafeTensors Loading (Apache-2.0)",
    tagline:
      "Skip GGUF conversion pipelines and heavy Python runtimes by loading SafeTensors directly in an ultra-lightweight pure-Rust headless GPU engine.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 52,
    before_tokens_50t: 1900000,
    after_tokens_50t: 912000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Converting checkpoints and maintaining multi-gigabyte Python inference environments creates friction that keeps sidecar tasks on paid cloud APIs. oktin-labs/oktin (Apache-2.0, Rust) is an ultra-lightweight, private-by-default headless inference engine with native GPU kernels and zero-conversion direct SafeTensors loading, making local daemon deployment fast and reproducible.",
    rule_snippet: `# Zero-Conversion Headless Rust Offload (oktin-labs/oktin, Apache-2.0)
1. Build github.com/oktin-labs/oktin (pure Rust) and point it directly at local SafeTensors weights with zero format conversion.
2. Run Oktin headlessly as a private local daemon for deterministic classification, summarization, and code-review sidecar calls.
3. Offload sensitive or repetitive agent turns locally so private context never touches metered cloud APIs.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/oktin-labs/oktin (109 stars, Apache-2.0 license, Rust; ultra-lightweight pure-Rust headless AI inference engine with native GPU kernels and direct SafeTensors loading).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 148,
    created_at: "2026-12-29T17:11:00Z",
  },
  {
    slug: "tokenpulse-tray-killswitch-cost-tracker",
    title: "TokenPulse: System-Tray Kill-Switch & Real-Time Token/Cost Tracker for Runaway Agent Loops (MIT)",
    tagline:
      "Catch runaway retry loops in real time from the system tray and kill rogue agent scripts before they drain your API budget or weekly quota.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 48,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1300000,
    cache_hit_gain_pct: 16,
    mechanism:
      "A single unattended coding agent stuck in a compile-fail retry loop can silently burn $20-$100 of API credits or an entire 5-hour subscription window in minutes. elsyegvirre/TokenPulse (MIT) runs in the desktop system tray as a real-time token and cost tracker paired with an instant kill-switch for AI APIs and local agents, halting runaway loops before budget damage compounds.",
    rule_snippet: `# Runaway Loop Circuit-Breaker (elsyegvirre/TokenPulse, MIT)
1. Install github.com/elsyegvirre/TokenPulse in your desktop system tray before kicking off unattended agent loops or autonomous test runners.
2. Configure hard spend/token alerts per session so sudden retry spikes surface immediately in the tray.
3. Trigger the kill-switch on any agent repeating the same failing tool call >3 times, then fix the root constraint manually.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/elsyegvirre/TokenPulse (105 stars, MIT license; system tray kill-switch and real-time cost tracker for AI APIs and local agents to stop runaway scripts).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 186,
    created_at: "2026-12-29T17:12:00Z",
  },
  {
    slug: "agent-offload-brain-kv-cache-cli-mcp",
    title: "agent-offload: Zero-Dep MCP Server Keeping Flagship Brain KV-Cache Unbroken via Local CLI Offload (MIT)",
    tagline:
      "Preserve one flagship Brain's KV cache by offloading noisy file reads, reviews, and scoped edits to cheap local agent CLIs behind mechanical guardrails.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2800000,
    after_tokens_50t: 896000,
    cache_hit_gain_pct: 52,
    mechanism:
      "Every raw file dump, grep flood, or exploratory edit injected into a flagship reasoning session inflates context length and triggers early compaction that wipes prompt-cache reuse. JazzuLu/agent-offload (MIT, Python) is a zero-dependency MCP server and CLI that keeps a single flagship Brain's KV cache clean and unbroken while delegating noisy reads, code reviews, and mechanically guarded scoped edits to cheaper local agent CLIs.",
    rule_snippet: `# Unbroken Brain KV-Cache Pattern (JazzuLu/agent-offload, MIT)
1. Register github.com/JazzuLu/agent-offload as a zero-dependency MCP server in your flagship Claude Code, Codex, or Antigravity session.
2. Offload bulk file reads, initial diff reviews, and mechanically scoped edits to cheap local agent CLIs so raw logs never pollute the Brain's context window.
3. Return only compact verified summaries to the Brain so its prompt-cache prefix stays unbroken across long multi-turn sessions.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/JazzuLu/agent-offload (96 stars, MIT license, Python; zero-dependency MCP server and CLI keeping one flagship Brain KV cache unbroken while offloading reads, reviews, and scoped edits to cheap local CLIs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 214,
    created_at: "2026-12-29T17:13:00Z",
  },
  {
    slug: "elemental-agent-skills-closed-loop-coding",
    title: "elemental-agent-skills: Three Closed-Loop Coding-Agent Skills for Claude Code & Codex (MIT)",
    tagline:
      "Install design-principles, project-goals, and empirical-research skills so autonomous agents converge cleanly without aimless trial-and-error token burn.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 45,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1100000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Autonomous coding agents waste huge token budgets oscillating between conflicting design guesses when goals and empirical verification criteria are implicit. frankchu91/elemental-agent-skills (MIT, Python) packages three compact, closed-loop skills (design-principles, project-goals, empirical-research) compatible with Claude Code and Codex so agents anchor decisions to explicit project goals and empirical checks before editing.",
    rule_snippet: `# Closed-Loop Agent Discipline (frankchu91/elemental-agent-skills, MIT)
1. Install the 3 skills (design-principles, project-goals, empirical-research) from github.com/frankchu91/elemental-agent-skills into your Claude Code or Codex skills folder.
2. Require empirical-research verification before large refactors so agents stop guessing APIs and burning speculative retry turns.
3. Keep project-goals concise and pinned so every sub-task aligns with acceptance criteria on the first pass.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/frankchu91/elemental-agent-skills (79 stars, MIT license, Python; 3 elemental closed-loop coding-agent skills: design-principles, project-goals, empirical-research for Claude Code / Codex).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 144,
    created_at: "2026-12-29T17:14:00Z",
  },
  {
    slug: "inclusionai-aspec-speculative-draft-trainer",
    title: "ASpec: High-Throughput Training Framework for Speculative Decoding Draft Models (Apache-2.0)",
    tagline:
      "Train domain-matched speculative decoding draft models at high throughput to boost local token-acceptance rates on your own codebase distribution.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 50,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1100000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Off-the-shelf speculative decoding draft models often suffer low acceptance rates on specialized codebases, limiting real-world decode speedup on self-hosted clusters. inclusionAI/ASpec (Apache-2.0, Python) provides a high-throughput training framework dedicated to speculative decoding draft models, letting teams distill compact, domain-aligned drafters that keep self-hosted inference fast and cheap.",
    rule_snippet: `# Domain-Aligned Speculative Draft Training (inclusionAI/ASpec, Apache-2.0)
1. Use github.com/inclusionAI/ASpec to train a compact speculative decoding draft model aligned to your team's primary languages and repository patterns.
2. Pair the trained draft model with your self-hosted vLLM, SGLang, or llama.cpp target server to raise mean accepted tokens per step.
3. Re-benchmark tokens/sec per GPU watt so more coding-agent traffic stays on self-hosted hardware instead of metered APIs.`,
    verification_note:
      "Verified Dec 29, 2026 via GitHub API: github.com/inclusionAI/ASpec (61 stars, Apache-2.0 license, Python; high-throughput training framework for speculative decoding models).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 77,
    copies_count: 138,
    created_at: "2026-12-29T17:15:00Z",
  },
  {
    slug: "opengame-gcd-gui-zero-auth-asset-mcp",
    title: "OpenGame GCD & GUI: Free Zero-Auth MCP/CLI/API for 2,300+ Rigged 3D Characters & 15,000+ Game UI Refs",
    tagline:
      "Stop burning tens of thousands of output tokens hand-coding rigged 3D characters and game HUD layouts from scratch by querying opengame.io/gcd and opengame.io/gui via zero-auth MCP/CLI/API.",
    category: "mcp-hygiene",
    tools: ["antigravity", "claude-code", "codex", "cursor", "web-chat"],
    reduction_pct: 72,
    before_tokens_50t: 2500000,
    after_tokens_50t: 700000,
    cache_hit_gain_pct: 25,
    mechanism:
      "Game-dev and WebGL coding agents burn massive output-token budgets trying to procedurally author humanoid rigs, animation skeletons, and complex HUD layouts from scratch, then iterating through visual repair loops. OpenGame exposes free, zero-auth MCP, CLI, and API catalogs for 2,300+ rigged 3D characters and animations (opengame.io/gcd) alongside 15,000+ game UI design references (opengame.io/gui), letting agents fetch ready-made assets and layout references in one compact tool call.",
    rule_snippet: `# Zero-Auth 3D Character & Game UI Asset Offload (opengame.io/gcd & opengame.io/gui)
1. Before asking a coding agent to synthesize rigged 3D characters, animations, or game HUD screens from scratch, query https://opengame.io/gcd (2,300+ rigged 3D characters) or https://opengame.io/gui (15,000+ game UI refs) via its free zero-auth MCP/CLI/API.
2. Fetch exact asset metadata or layout references on demand instead of pasting bloated inline mesh arrays or multi-turn CSS/UI guesswork into context.
3. Combine with lazy MCP schema loading so asset-catalog tools only enter context during 3D or game-UI tasks.`,
    verification_note:
      "Verified Dec 29, 2026 via HTTP 200 on https://opengame.io/gcd ('Game Character Database: free 3D characters and animations') and https://opengame.io/gui ('Game UI Database for AI game development'). Catalog counts (2,300+ rigged 3D characters, 15,000+ game UI refs) are site-reported.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 172,
    created_at: "2026-12-29T17:16:00Z",
  },
  {
    slug: "caveman-terse-skill-lossless-output-proxy",
    title: "Caveman: Terse Answer Skill & Local Proxy for Compressed Tool Outputs with Lossless Recovery (Apache-2.0)",
    tagline:
      "Cut verbose assistant prose and bloated tool payloads via a lightweight agent skill plus local proxy that preserves lossless recovery on demand.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "web-chat"],
    reduction_pct: 64,
    before_tokens_50t: 2500000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Default coding-agent replies burn expensive output tokens on filler transitions while raw tool logs bloat every subsequent input turn. JuliusBrussee/caveman (Apache-2.0) pairs a terse-response skill with a local proxy that compresses noisy tool outputs while keeping lossless recovery available whenever full raw detail is actually needed.",
    rule_snippet: `# Terse Output + Lossless Tool-Output Proxy (JuliusBrussee/caveman, Apache-2.0)
1. Install github.com/JuliusBrussee/caveman as an agent skill and enable its local proxy for high-volume CLI/tool sessions.
2. Enforce terse answer mode for routine edits, diagnostics, and status updates while keeping exact code blocks and file paths intact.
3. Expand compressed tool outputs through lossless recovery only when a failing stack trace or edge-case diff requires full raw text.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/JuliusBrussee/caveman (129.5k stars, Apache-2.0 license; skill plus local proxy for terse answers and compressed tool outputs with lossless recovery).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 312,
    created_at: "2026-12-30T19:01:00Z",
  },
  {
    slug: "claude-mem-cross-session-compressed-memory",
    title: "claude-mem: Persistent Cross-Session Compressed Memory for Multi-Agent Coding CLIs (Apache-2.0)",
    tagline:
      "Stop re-explaining repository architecture every session by sharing compressed persistent memory across Claude Code, Codex, Gemini, Copilot, and OpenCode.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2400000,
    after_tokens_50t: 864000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Fresh coding sessions routinely re-read dozens of files and re-derive prior design decisions before making a single edit, multiplying input token spend across daily restarts. thedotmack/claude-mem (Apache-2.0) maintains persistent, compressed cross-session memory across Claude Code, Codex, Gemini, Copilot, and OpenCode so agents resume with distilled facts instead of raw transcript replay.",
    rule_snippet: `# Cross-Session Compressed Memory (thedotmack/claude-mem, Apache-2.0)
1. Configure github.com/thedotmack/claude-mem across your active coding CLIs (Claude Code, Codex, Gemini, Copilot, OpenCode).
2. Let completed sessions distill verified invariants, file locations, and root-cause findings into compact memory entries.
3. Start new tasks from retrieved compressed memory instead of pasting long prior chat logs or re-scanning unchanged directories.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/thedotmack/claude-mem (124.6k stars, Apache-2.0 license; persistent cross-session compressed memory for Claude Code, Codex, Gemini, Copilot, and OpenCode).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 298,
    created_at: "2026-12-30T19:02:00Z",
  },
  {
    slug: "codegraph-local-auto-sync-knowledge-graph",
    title: "codegraph: Local Auto-Syncing Code Knowledge Graph for Coding Agents (MIT)",
    tagline:
      "Replace brute-force grep loops with a local auto-syncing symbol and dependency graph shared across Claude Code, Codex, Gemini, Cursor, and Antigravity.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 65,
    before_tokens_50t: 2600000,
    after_tokens_50t: 910000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Multi-file refactors burn tens of thousands of tokens when agents repeatedly grep call sites and read entire modules to trace symbol relationships. colbymchenry/codegraph (MIT) maintains a local auto-syncing code knowledge graph for Claude Code, Codex, Gemini, Cursor, and Antigravity so agents query exact callers, definitions, and impact edges in one compact lookup.",
    rule_snippet: `# Local Code Knowledge Graph First (colbymchenry/codegraph, MIT)
1. Index your repository with github.com/colbymchenry/codegraph and keep local auto-sync active as files change.
2. Query callers, callees, and symbol definitions from the graph before running broad regex searches or reading full source files.
3. Open only the exact line ranges returned by the graph to keep context lean during multi-module refactors.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/colbymchenry/codegraph (81.5k stars, MIT license; local auto-syncing code knowledge graph for Claude Code, Codex, Gemini, Cursor, and Antigravity).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 93,
    copies_count: 274,
    created_at: "2026-12-30T19:03:00Z",
  },
  {
    slug: "omniroute-541-provider-quota-fallback-router",
    title: "OmniRoute: OpenAI-Compatible Router Across 541 Providers & 78 Free Tiers with Quota Fallback (MIT)",
    tagline:
      "Route coding-agent traffic across 541 providers and 78 free-tier endpoints with automatic quota-aware fallback and built-in token compression.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 70,
    before_tokens_50t: 3000000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Pinning every coding turn to one paid frontier endpoint wastes money on routine tasks and stalls workflows when rate limits hit. cheaper-inference/OmniRoute (MIT) acts as an OpenAI-compatible router across 541 providers (including 78 free-tier providers) with quota-aware fallback and token compression so low-complexity turns drain free or low-cost capacity automatically.",
    rule_snippet: `# Quota-Aware Multi-Provider Routing (cheaper-inference/OmniRoute, MIT)
1. Deploy github.com/cheaper-inference/OmniRoute locally as your OpenAI-compatible base URL for coding agents and batch scripts.
2. Tier free-tier and low-cost providers ahead of paid frontier APIs for lint fixes, summaries, and scaffolding, with automatic quota-aware fallback.
3. Enable OmniRoute token compression on high-chatter subagent lanes while reserving direct frontier routes for final architecture review.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/cheaper-inference/OmniRoute (98k stars, MIT license; OpenAI-compatible router across 541 providers and 78 free-tier providers with quota-aware fallback and token compression).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 94,
    copies_count: 286,
    created_at: "2026-12-30T19:04:00Z",
  },
  {
    slug: "claude-hud-realtime-context-subagent-monitor",
    title: "claude-hud: Real-Time Claude Code HUD for Context Usage, Active Tools & Subagents (MIT)",
    tagline:
      "Surface live context-window fill, active tool calls, and subagent progress in a compact HUD so you compact or intervene before bloat compounds.",
    category: "reset-automation",
    tools: ["claude-code", "multi-agent"],
    reduction_pct: 42,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1160000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Developers routinely miss silent context creep and stalled subagent fan-outs until an unexpected compaction or rate-limit hit wipes session momentum. jarrodwatts/claude-hud (MIT) renders a real-time Claude Code HUD showing exact context usage, active tools, subagents, and task progress so operators compact at clean milestones and halt noisy tool loops early.",
    rule_snippet: `# Real-Time Context & Subagent Visibility (jarrodwatts/claude-hud, MIT)
1. Enable github.com/jarrodwatts/claude-hud alongside your active Claude Code terminal sessions.
2. Watch the live context-fill indicator and trigger clean handoff/compaction around 45-50% fill instead of waiting for emergency auto-compact.
3. Monitor active tools and subagents in the HUD to spot runaway retries or redundant file reads immediately.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/jarrodwatts/claude-hud (29.4k stars, MIT license; real-time Claude Code HUD surfacing context usage, active tools, subagents, and progress).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 238,
    created_at: "2026-12-30T19:05:00Z",
  },
  {
    slug: "codeburn-37-agent-local-token-cost-cli",
    title: "codeburn: Local CLI Tracking Token Usage & Cost Across 37 Coding Agents (MIT)",
    tagline:
      "Audit exact token burn and dollar spend across 37 coding agents broken down by model, project, and task without sending telemetry to external clouds.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 38,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1240000,
    cache_hit_gain_pct: 12,
    mechanism:
      "Without per-project and per-task token accounting, expensive habits like oversized system prompts or misrouted frontier calls hide inside aggregate monthly bills. getagentseal/codeburn (MIT) is a local CLI that tracks token usage and cost across 37 coding agents by model, project, and task, pinpointing exactly which workflows need routing or context-diet fixes.",
    rule_snippet: `# Per-Task Token & Spend Audits (getagentseal/codeburn, MIT)
1. Install github.com/getagentseal/codeburn and run daily or weekly local summaries across all active coding agents.
2. Inspect cost-by-model, cost-by-project, and cost-by-task reports to find the top 20% of tasks driving 80% of token burn.
3. Downgrade high-burn repetitive tasks to cheaper models or local engines and re-verify savings in codeburn.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/getagentseal/codeburn (12.2k stars, MIT license; local CLI tracking token usage and cost across 37 coding agents by model, project, and task).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 204,
    created_at: "2026-12-30T19:06:00Z",
  },
  {
    slug: "token-monitor-59-tool-multi-device-tracker",
    title: "token-monitor: Local-First Multi-Device Desktop App Tracking Burn Across 59+ Coding Tools (MIT)",
    tagline:
      "Track token burn and rolling subscription limits across 59+ coding tools including Antigravity from one local-first multi-device desktop dashboard.",
    category: "reset-automation",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 40,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1320000,
    cache_hit_gain_pct: 14,
    mechanism:
      "Engineers running multiple laptops, workstations, and agent subscriptions routinely leave expiring quota unused on one tool while hitting hard lockouts on another. Javis603/token-monitor (MIT) is a local-first multi-device desktop app that tracks token burn and quota limits across 59+ coding tools including Antigravity so you balance workloads before windows reset.",
    rule_snippet: `# Multi-Device Quota Balancing (Javis603/token-monitor, MIT)
1. Install github.com/Javis603/token-monitor across your development machines to aggregate usage across 59+ coding tools (including Antigravity).
2. Check remaining rolling-window headroom before launching large refactors or parallel subagent runs.
3. Shift queued work to under-utilized subscriptions ahead of reset windows instead of overflowing into metered API overage.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/Javis603/token-monitor (5.1k stars, MIT license; local-first multi-device desktop app tracking token burn and limits across 59+ coding tools including Antigravity).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 192,
    created_at: "2026-12-30T19:07:00Z",
  },
  {
    slug: "lean-ctx-rust-context-gateway-mcp-proxy",
    title: "lean-ctx: Rust Context Gateway CLI, MCP, Hooks & Proxy with Recorded Evidence (Apache-2.0)",
    tagline:
      "Filter repo context through a fast Rust gateway (CLI/MCP/hooks/proxy) that delivers only task-relevant slices backed by recorded evidence.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2600000,
    after_tokens_50t: 832000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Injecting uncurated files, logs, and MCP tool dumps into every prompt bloats input tokens and degrades attention precision. yvgude/lean-ctx (Apache-2.0, Rust) operates as a Context Gateway via CLI, MCP server, hooks, or proxy, selecting strictly task-relevant context slices with recorded evidence so agents stay grounded without carrying dead weight.",
    rule_snippet: `# Evidence-Backed Context Gateway (yvgude/lean-ctx, Apache-2.0)
1. Wire github.com/yvgude/lean-ctx into your agent workflow via its Rust CLI, MCP server, hooks, or local proxy mode.
2. Route repository lookups and tool outputs through lean-ctx so only task-relevant context with recorded evidence enters the prompt.
3. Audit recorded evidence logs when tuning retrieval budgets instead of reverting to full-file dumps.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/yvgude/lean-ctx (4.1k stars, Apache-2.0 license, Rust; Context Gateway CLI/MCP/hooks/proxy selecting task-relevant context with recorded evidence).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 215,
    created_at: "2026-12-30T19:08:00Z",
  },
  {
    slug: "sglang-specforge-speculative-draft-trainer",
    title: "SpecForge: Official SGLang Speculative-Decoding Draft Trainer with Serving Export (MIT)",
    tagline:
      "Train custom speculative-decoding draft models directly for SGLang and export serving-ready artifacts to cut self-hosted latency and GPU cost.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 52,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1152000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Self-hosted frontier models lose throughput when generic draft models mismatch your organization's code style or tool-call grammar. sgl-project/SpecForge (MIT) is the official SGLang speculative-decoding draft trainer with end-to-end serving export, letting teams build domain-matched drafters that accelerate local serving and keep agent loops off metered APIs.",
    rule_snippet: `# SGLang Speculative Draft Training & Export (sgl-project/SpecForge, MIT)
1. Use github.com/sgl-project/SpecForge to train a compact draft model aligned to your coding-agent prompt and tool-call distribution.
2. Export the trained drafter directly into SGLang serving format with zero manual checkpoint surgery.
3. Benchmark tokens/sec and acceptance length on real repo tasks so more agent turns stay on self-hosted GPUs.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/sgl-project/SpecForge (1.3k stars, MIT license; official SGLang speculative-decoding draft trainer with serving export).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 178,
    created_at: "2026-12-30T19:09:00Z",
  },
  {
    slug: "vllm-speculators-unified-speculative-library",
    title: "speculators: Official vLLM Unified Library for Speculative Decoding Algorithms (Apache-2.0)",
    tagline:
      "Standardize speculative-decoding draft training and algorithm integration inside vLLM to boost self-hosted agent decode speed.",
    category: "parallel-batching",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 50,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1200000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Fragmented speculative-decoding repos break across vLLM upgrades and complicate deploying fast local coding endpoints. vllm-project/speculators (Apache-2.0) is the official vLLM unified library for speculative decoding algorithms, giving self-hosters a maintained path to combine high-acceptance drafters with vLLM prefix caching for cheaper multi-agent throughput.",
    rule_snippet: `# Unified vLLM Speculative Decoding (vllm-project/speculators, Apache-2.0)
1. Adopt github.com/vllm-project/speculators as the standard speculative-decoding library for your self-hosted vLLM cluster.
2. Pair trained speculator checkpoints with vLLM automatic prefix caching for multi-turn coding agents.
3. Track acceptance rate and tokens/sec per GPU so interactive coding stays fast without paid cloud fallback.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/vllm-project/speculators (1k stars, Apache-2.0 license; official vLLM unified library for speculative decoding algorithms).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 170,
    created_at: "2026-12-30T19:10:00Z",
  },
  {
    slug: "greeg-token-budgeted-indexed-code-search",
    title: "greeg: Ripgrep-Compatible Indexed Code Search Fitted to Strict Token Budgets (MIT)",
    tagline:
      "Drop in a ripgrep-compatible indexed search CLI that ranks symbol definitions first and trims matches to an exact token budget.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2200000,
    after_tokens_50t: 748000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Raw ripgrep searches in large repos frequently flood agent context with hundreds of test fixtures, vendored strings, and comment hits before showing the actual symbol definition. thiagodmont/greeg (MIT) provides ripgrep-compatible indexed code search that returns definitions-first results fitted to strict token budgets, preventing search-output blowups.",
    rule_snippet: `# Token-Budgeted Definitions-First Search (thiagodmont/greeg, MIT)
1. Install github.com/thiagodmont/greeg and index your primary code repositories.
2. Configure coding-agent search rules to invoke greeg with an explicit token budget instead of unbounded recursive grep.
3. Read definitions-first hits before expanding secondary call sites so irrelevant matches never enter the prompt.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/thiagodmont/greeg (966 stars, MIT license; ripgrep-compatible indexed code search returning definitions-first results fitted to strict token budgets).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 182,
    created_at: "2026-12-30T19:11:00Z",
  },
  {
    slug: "tokensave-cli-rust-code-graph-mcp",
    title: "tokensave-cli: Rust CLI Indexing Repositories into a Code Graph Served Over MCP (MIT)",
    tagline:
      "Index local repos in Rust into a compact code graph served over MCP so agents navigate symbols without reading entire source trees.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2400000,
    after_tokens_50t: 864000,
    cache_hit_gain_pct: 25,
    mechanism:
      "Agents exploring unfamiliar codebases burn massive input budgets opening file after file just to map imports and symbol ownership. tokensave-dev/tokensave-cli (MIT, Rust) indexes repositories into a structured code graph served directly over MCP, letting agents fetch exact structural slices in minimal tool calls.",
    rule_snippet: `# Rust Code-Graph MCP Offload (tokensave-dev/tokensave-cli, MIT)
1. Index your repository locally with github.com/tokensave-dev/tokensave-cli and register its MCP server in your agent profile.
2. Query the code graph over MCP for symbol dependencies and module boundaries before opening raw files.
3. Re-index incrementally after large merges so the graph stays fresh with near-zero Rust CLI overhead.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/tokensave-dev/tokensave-cli (824 stars, MIT license, Rust; Rust CLI indexing repositories into a code graph served over MCP).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 168,
    created_at: "2026-12-30T19:12:00Z",
  },
  {
    slug: "swiftlm-mlx-swift-ssd-streaming-turboquant",
    title: "SwiftLM: Native MLX Swift Server for Apple Silicon with 100B+ MoE SSD Streaming & TurboQuant KV (MIT)",
    tagline:
      "Run 100B+ MoE models locally on Apple Silicon using native MLX Swift with SSD weight streaming and TurboQuant KV-cache compression.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 72,
    before_tokens_50t: 3000000,
    after_tokens_50t: 840000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Large MoE models normally exceed unified memory on consumer Macs, forcing developers back onto metered cloud APIs for long-context coding sessions. SharpAI/SwiftLM (MIT) is a native MLX Swift server for Apple Silicon combining SSD streaming for 100B+ MoE models with TurboQuant KV compression, keeping heavy local coding and review loops off paid API bills.",
    rule_snippet: `# Apple Silicon 100B+ MoE Local Server (SharpAI/SwiftLM, MIT)
1. Build and run github.com/SharpAI/SwiftLM on Apple Silicon to serve local 100B+ MoE models via its native MLX Swift backend.
2. Enable SSD streaming for models larger than unified RAM and activate TurboQuant KV compression for long coding contexts.
3. Route routine repo reviews, test generation, and doc drafts to the local SwiftLM endpoint instead of metered frontier APIs.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/SharpAI/SwiftLM (817 stars, MIT license; native MLX Swift server for Apple Silicon with SSD streaming for 100B+ MoE models and TurboQuant KV compression).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 196,
    created_at: "2026-12-30T19:13:00Z",
  },
  {
    slug: "smg-rust-kv-cache-aware-llm-gateway",
    title: "smg: Engine-Agnostic Rust LLM Gateway with KV-Cache-Aware Routing, Tokenization Cache & MCP (Apache-2.0)",
    tagline:
      "Route multi-agent traffic through a Rust gateway that pins sessions to warm KV-cache replicas, caches tokenization, and bridges MCP.",
    category: "cache-pinning",
    tools: ["multi-agent", "antigravity", "claude-code", "codex", "cursor"],
    reduction_pct: 64,
    before_tokens_50t: 2800000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 58,
    mechanism:
      "Round-robin load balancing across multiple self-hosted inference workers destroys prefix KV-cache locality, forcing full prefill recomputation on every turn. smg-project/smg (Apache-2.0, Rust) is an engine-agnostic LLM gateway with KV-cache-aware routing, tokenization caching, and MCP support so multi-turn agent streams consistently land on warm prefix replicas.",
    rule_snippet: `# KV-Cache-Aware Multi-Replica Routing (smg-project/smg, Apache-2.0)
1. Place github.com/smg-project/smg in front of your vLLM, SGLang, or heterogeneous inference backends.
2. Enable KV-cache-aware routing and tokenization caching so repeated agent prefixes hit warm worker replicas instead of cold round-robin nodes.
3. Expose shared MCP capabilities through the gateway layer to avoid duplicating heavy tool bridges per worker.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/smg-project/smg (800 stars, Apache-2.0 license, Rust; engine-agnostic Rust LLM gateway with KV-cache-aware routing, tokenization caching, and MCP).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 184,
    created_at: "2026-12-30T19:14:00Z",
  },
  {
    slug: "xolotl-single-pc-moe-exl3-xq-1m-context",
    title: "Xolotl: Single-PC Frontier MoE Inference Engine with EXL3 + XQ Quants & 512K-1M Context (MIT)",
    tagline:
      "Serve frontier MoE models locally on a single PC with EXL3 and XQ quantization plus 512K-1M context windows to replace paid cloud tokens.",
    category: "model-routing",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 73,
    before_tokens_50t: 3000000,
    after_tokens_50t: 810000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Long-context repo analysis (512K-1M tokens) is prohibitively expensive on metered cloud APIs and often fails to fit on single-PC workstations with naive FP16 or standard GGUF setups. Indras-Mirror/Xolotl (MIT) is a single-PC frontier MoE inference engine supporting EXL3 and XQ quantization with 512K-1M context windows, shifting massive local context reads to zero marginal API cost.",
    rule_snippet: `# Single-PC 512K-1M Context MoE Offload (Indras-Mirror/Xolotl, MIT)
1. Deploy github.com/Indras-Mirror/Xolotl on your local workstation using EXL3 or XQ quantized frontier MoE weights.
2. Route long-context codebase audits, log forensics, and multi-file synthesis (up to 512K-1M context) to your local Xolotl server.
3. Reserve paid cloud frontier models strictly for final architectural verification or edge-case reasoning.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/Indras-Mirror/Xolotl (647 stars, MIT license; single-PC frontier MoE inference engine with EXL3 + XQ quantization and 512K-1M context).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 180,
    created_at: "2026-12-30T19:15:00Z",
  },
  {
    slug: "token-optimizer-mcp-tool-compressor-pacing",
    title: "token-optimizer-mcp: Local MCP Tool-Output Compressor, Cross-Session Memory & Quota Pacing (MIT)",
    tagline:
      "Bundle local MCP tool-output compression, cross-session memory, and quota pacing in one drop-in MCP server for coding agents.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 65,
    before_tokens_50t: 2400000,
    after_tokens_50t: 840000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Wiring separate ad-hoc scripts for tool-output trimming, cross-session recall, and quota pacing adds setup friction and inconsistent context hygiene. ooples/token-optimizer-mcp (MIT) packages a local MCP tool-output compressor together with cross-session memory and quota pacing so agents automatically shrink verbose tool payloads and stay inside rolling quota limits.",
    rule_snippet: `# All-in-One MCP Output Compression & Pacing (ooples/token-optimizer-mcp, MIT)
1. Register github.com/ooples/token-optimizer-mcp as a local MCP server in your coding-agent configuration.
2. Route verbose tool outputs through its compressor so raw stdout and JSON floods never bloat the active conversation.
3. Use its cross-session memory and quota pacing controls to keep multi-day projects smooth inside 5-hour subscription limits.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/ooples/token-optimizer-mcp (619 stars, MIT license; local MCP tool-output compressor plus cross-session memory and quota pacing).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 176,
    created_at: "2026-12-30T19:16:00Z",
  },
  {
    slug: "cache-tax-claude-prompt-cache-warmer",
    title: "cache-tax: Keep Claude Code Prompt Cache Warm Across Breaks & Preview Cold-Send Cost (MIT)",
    tagline:
      "Avoid paying full cold-cache re-prefill taxes after short coffee breaks and preview exact cold-send cost before firing a prompt.",
    category: "cache-pinning",
    tools: ["claude-code"],
    reduction_pct: 62,
    before_tokens_50t: 2500000,
    after_tokens_50t: 950000,
    cache_hit_gain_pct: 64,
    mechanism:
      "Stepping away from a deep Claude Code session for 6-10 minutes expires the prompt cache TTL, turning the next turn into an expensive full-context cold write across 80k-150k tokens. karanb192/cache-tax (MIT) keeps the Claude Code prompt cache warm across short breaks and previews the exact cold-send cost before firing so you never eat surprise cache-miss bills.",
    rule_snippet: `# Prevent Silent Prompt-Cache Expiry (karanb192/cache-tax, MIT)
1. Install github.com/karanb192/cache-tax for long-running Claude Code sessions with large active contexts.
2. Keep the prompt cache warm during brief interruptions when you plan to resume the same context within minutes.
3. Check the cold-send cost preview before resuming an expired thread; if cold cost is high, compact or start a clean handoff instead.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/karanb192/cache-tax (539 stars, MIT license; keeps Claude Code prompt cache warm across breaks and previews cold-send cost before firing).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 210,
    created_at: "2026-12-30T19:17:00Z",
  },
  {
    slug: "antigravity-agy-dart-cache-session-rescue",
    title: "Antigravity-agy-dart: Zero-Dep Context, Prompt-Cache & Session-Rescue Harness (MIT)",
    tagline:
      "Protect prompt-cache locality and rescue stalled or overflowing sessions across Antigravity, Codex, Claude Code, and DeepSeek with zero dependencies.",
    category: "cache-pinning",
    tools: ["antigravity", "codex", "claude-code", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2600000,
    after_tokens_50t: 936000,
    cache_hit_gain_pct: 48,
    mechanism:
      "Long agentic sessions across Antigravity, Codex, Claude Code, and DeepSeek lose both prompt-cache warmth and task continuity when context overflows or sessions stall mid-task. zou172866/Antigravity-agy-dart (MIT) is a zero-dependency context, prompt-cache, and session-rescue harness that stabilizes prefixes and extracts clean recovery state without restarting from scratch.",
    rule_snippet: `# Zero-Dep Cache & Session Rescue (zou172866/Antigravity-agy-dart, MIT)
1. Clone github.com/zou172866/Antigravity-agy-dart (zero dependencies) into your Antigravity, Codex, Claude Code, or DeepSeek workflow.
2. Use its context and prompt-cache guards to keep prefix structure stable across multi-hour engineering tasks.
3. Invoke its session-rescue flow before a bloated thread crashes or forces a blind reset, preserving verified state cleanly.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/zou172866/Antigravity-agy-dart (452 stars, MIT license; zero-dependency context, prompt-cache, and session-rescue harness for Antigravity, Codex, Claude Code, and DeepSeek).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 198,
    created_at: "2026-12-30T19:18:00Z",
  },
  {
    slug: "gguflash-lossless-gguf-speculative-nvidia",
    title: "gguflash: Lossless Speculative Decoding Directly on GGUF Files for NVIDIA GPUs (Apache-2.0)",
    tagline:
      "Accelerate local GGUF inference on NVIDIA GPUs with lossless speculative decoding and zero model-format conversion.",
    category: "parallel-batching",
    tools: ["antigravity", "claude-code", "codex", "cursor", "multi-agent"],
    reduction_pct: 53,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1128000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Local GGUF models on single NVIDIA GPUs often feel too sluggish for interactive coding-agent loops, tempting developers back to metered cloud APIs. chi2liu/gguflash (Apache-2.0) runs lossless speculative decoding directly on GGUF files for NVIDIA GPUs, preserving exact target-model output distribution while speeding up local token generation.",
    rule_snippet: `# Direct GGUF Speculative Decode on NVIDIA (chi2liu/gguflash, Apache-2.0)
1. Build github.com/chi2liu/gguflash on your NVIDIA workstation and point it directly at your existing local GGUF checkpoints.
2. Enable lossless speculative decoding so generated code tokens match target-model quality at higher tokens/sec.
3. Route interactive local completions, unit tests, and boilerplate edits through gguflash to save cloud quota.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/chi2liu/gguflash (89 stars, Apache-2.0 license; lossless speculative decoding directly on GGUF files for NVIDIA GPUs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 146,
    created_at: "2026-12-30T19:19:00Z",
  },
  {
    slug: "quota-warmup-5h-window-early-ping",
    title: "quota-warmup: Minimal-Token Pre-Warming Pings to Start 5-Hour Quota Windows Early (MIT)",
    tagline:
      "Trigger your 5-hour rolling quota clock early with a minimal-token ping so your first reset arrives mid-workday instead of after hours.",
    category: "reset-automation",
    tools: ["antigravity", "claude-code", "codex"],
    reduction_pct: 35,
    before_tokens_50t: 2000000,
    after_tokens_50t: 1300000,
    cache_hit_gain_pct: 10,
    mechanism:
      "Rolling 5-hour subscription windows only start counting from your first request, meaning an 11:00 AM first prompt wastes the entire morning reset cycle and compresses deep work into one window. Aaaaq-as/quota-warmup (MIT) sends minimal-token pre-warming pings for Antigravity, Claude Code, and Codex so the 5-hour window starts early and resets right when afternoon sprints peak.",
    rule_snippet: `# Early 5-Hour Rolling Window Alignment (Aaaaq-as/quota-warmup, MIT)
1. Configure github.com/Aaaaq-as/quota-warmup with your preferred morning start time for Antigravity, Claude Code, or Codex.
2. Send a single minimal-token warmup ping early so your 5-hour rolling reset lands cleanly before peak afternoon coding.
3. Combine with pre-reset burn scheduling so neither the early window nor the refreshed afternoon window goes unused.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/Aaaaq-as/quota-warmup (91 stars, MIT license; minimal-token pre-warming pings to start 5-hour quota windows early for Antigravity, Claude Code, and Codex).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 164,
    created_at: "2026-12-30T19:20:00Z",
  },
  {
    slug: "unbloat-5min-cache-aware-context-folding",
    title: "unbloat: 5-Minute Prompt-Cache-Aware Context Folding as Universal Skill, MCP & CLI (MIT)",
    tagline:
      "Fold stale middle-of-session turns in sync with 5-minute prompt-cache TTL boundaries via a universal Agent Skill, MCP server, and CLI.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 63,
    before_tokens_50t: 2500000,
    after_tokens_50t: 925000,
    cache_hit_gain_pct: 54,
    mechanism:
      "Naive context compaction fired mid-burst invalidates warm 5-minute prompt caches and triggers unnecessary cache-write charges, while never folding lets dead turns bloat every future prompt. GaryChen21/unbloat (MIT) aligns context folding with 5-minute prompt-cache boundaries across a universal Agent Skill, MCP server, and CLI so you trim bloat without thrashing active cache hits.",
    rule_snippet: `# Cache-TTL-Aligned Context Folding (GaryChen21/unbloat, MIT)
1. Install github.com/GaryChen21/unbloat as an Agent Skill, MCP server, or CLI in your coding environment.
2. Defer non-urgent context folding until a natural 5-minute cache-TTL boundary rather than rewriting the prefix mid-sprint.
3. Fold resolved tool traces and superseded diffs into compact summaries while keeping active working files intact.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/GaryChen21/unbloat (18 stars, MIT license; 5-minute prompt-cache-aware context folding packaged as universal Agent Skill, MCP, and CLI).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 142,
    created_at: "2026-12-30T19:21:00Z",
  },
  {
    slug: "minicpm-o-55-35b-3b-omni-moe-local-coding",
    title: "MiniCPM-o 5.5 (35B/3B-Active Omni MoE): 82% Local Memory Cut (42.4 GB -> 7.58 GB) & Agent Tool Calling (Apache-2.0)",
    tagline:
      "Run an omni multimodal 35B/3B-active MoE locally in 7.58 GB memory with Codex and Claude Code tool calling to slash cloud multimodal spend.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 72,
    before_tokens_50t: 3000000,
    after_tokens_50t: 840000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Multimodal screenshot verification, audio transcription, and routine tool-calling loops drain paid frontier APIs rapidly. OpenBMB/MiniCPM-o (Apache-2.0) ships MiniCPM-o 5.5, a 35B-total / 3B-active omni MoE achieving an 82% local memory reduction (42.4 GB down to 7.58 GB) with Codex and Claude Code tool-calling support so consumer GPUs and laptops handle routine multimodal agent turns locally.",
    rule_snippet: `# Local 7.58 GB Omni MoE Tool-Calling Offload (OpenBMB/MiniCPM-o, Apache-2.0)
1. Deploy MiniCPM-o 5.5 (35B total / 3B active) from github.com/OpenBMB/MiniCPM-o using its 7.58 GB low-memory profile (down from 42.4 GB).
2. Wire its Codex and Claude Code compatible tool-calling endpoint for local UI screenshot checks, audio notes, and routine helper turns.
3. Escalate to paid cloud frontier models only when deep multi-file architectural reasoning is required.`,
    verification_note:
      "Verified Dec 30, 2026 via GitHub: github.com/OpenBMB/MiniCPM-o (Apache-2.0 license; MiniCPM-o 5.5 35B/3B-active omni MoE with author-reported 82% local memory reduction from 42.4 GB to 7.58 GB and Codex/Claude Code tool calling).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 218,
    created_at: "2026-12-30T19:22:00Z",
  },
  {
    slug: "temporary-chat-history-isolation-heavy-reasoning",
    title: "Disable Chat History / Use Temporary Chat for Heavy Reasoning Sessions",
    tagline:
      "Isolate heavy math, proofs, and complex coding in clean Temporary Chat sessions so cross-chat history injection does not shift or degrade reasoning.",
    category: "context-diet",
    tools: ["web-chat", "antigravity", "claude-code", "codex"],
    reduction_pct: 34,
    before_tokens_50t: 1800000,
    after_tokens_50t: 1188000,
    cache_hit_gain_pct: 15,
    mechanism:
      "Cross-chat memory and personalization history silently inject unrelated prior-conversation cues into your reasoning context, which can shift problem-solving behavior, trigger avoidable mistakes, and force expensive multi-turn correction loops. Following Tim Sweeney's Dec 30, 2026 report of a GPT-6.3 Astra Extra High math regression and OpenAI's confirmation that cross-chat history shifts reasoning behavior, isolating heavy math and coding in Temporary Chat (or disabling chat history) keeps reasoning clean and cuts wasted retry tokens.",
    rule_snippet: `# Clean Reasoning Isolation Rule (Temporary Chat / History Off)
1. For hard math proofs, algorithm design, security audits, or subtle debugging, open a fresh Temporary Chat or disable cross-chat history/memory.
2. Supply only the exact problem statement, constraints, and minimal code/math context needed for that single task.
3. Keep everyday personal/admin chats in normal history-enabled threads so stylistic or unrelated past context never leaks into heavy reasoning runs.`,
    verification_note:
      "Verified Dec 30, 2026: cites Tim Sweeney's Dec 30 GPT-6.3 Astra Extra High math regression report and OpenAI's confirmation that cross-chat history shifts reasoning behavior; isolate heavy math and coding in clean Temporary Chat sessions.",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 92,
    copies_count: 245,
    created_at: "2026-12-30T19:23:00Z",
  },
  {
    slug: "tokenfold-private-reversible-context-compression",
    title: "tokenfold: Private Reversible Context Compression for Schemas & Logs Inside Perimeter (Apache-2.0)",
    tagline:
      "Reversibly compress verbose database schemas, JSON payloads, and logs inside your local perimeter before sending prompts to LLMs.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2600000,
    after_tokens_50t: 936000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Repeated SQL schemas, OpenAPI specs, and structured service logs consume tens of thousands of input tokens while carrying sensitive internal identifiers. snchimata/tokenfold (Apache-2.0) performs private, reversible context compression inside your security perimeter, folding repetitive structure into compact tokens and deterministically restoring exact identifiers on output.",
    rule_snippet: `# Perimeter Reversible Context Folding (snchimata/tokenfold, Apache-2.0)
1. Install github.com/snchimata/tokenfold locally inside your development perimeter.
2. Route large schema dumps, structured JSON payloads, and repetitive log blocks through tokenfold before injecting them into agent context.
3. Expand compressed references back to exact local identifiers automatically after model generation so diffs stay exact.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/snchimata/tokenfold (963 stars, Apache-2.0 license; private reversible context compression for schemas and logs inside perimeter).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 234,
    created_at: "2026-12-31T14:00:00Z",
  },
  {
    slug: "lastkv-1layer-shared-kv-cache-vllm-v1",
    title: "LastKV: Unified PyTorch + Triton 1-Layer Shared KV-Cache (-90% KV Memory) with vLLM V1 Overlay (MIT)",
    tagline:
      "Cut self-hosted KV-cache VRAM up to 90% using a unified PyTorch and Triton 1-layer shared KV-cache with a drop-in vLLM V1 overlay.",
    category: "cache-pinning",
    tools: ["multi-agent", "claude-code", "codex", "antigravity"],
    reduction_pct: 76,
    before_tokens_50t: 3100000,
    after_tokens_50t: 744000,
    cache_hit_gain_pct: 64,
    mechanism:
      "Long-context agent swarms quickly exhaust GPU HBM with per-layer KV tensors, forcing prefix eviction and costly cloud fallback. Zefan-Cai/LastKV (MIT) implements a unified PyTorch + Triton 1-layer shared KV-cache architecture with a vLLM V1 overlay, cutting KV-cache memory by up to 90% so many more concurrent long-context coding sessions stay pinned on local GPUs.",
    rule_snippet: `# 1-Layer Shared KV-Cache Serving (Zefan-Cai/LastKV, MIT)
1. Clone github.com/Zefan-Cai/LastKV and apply its vLLM V1 overlay with Triton kernels on your local inference node.
2. Enable 1-layer shared KV caching to cut KV VRAM footprint by up to 90% for high-concurrency agent prefixes.
3. Route multi-agent coding and verification swarms to the expanded local vLLM pool before overflowing to paid cloud APIs.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/Zefan-Cai/LastKV (694 stars, MIT license; unified PyTorch + Triton 1-layer shared KV-cache achieving author-reported -90% KV memory with vLLM V1 overlay).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 90,
    copies_count: 221,
    created_at: "2026-12-31T14:01:00Z",
  },
  {
    slug: "tool-eval-bench-deterministic-kv-quant-kl-drift",
    title: "tool-eval-bench: Deterministic LLM Serving & Tool-Calling Benchmark with KV-Cache & Quant KL Drift (MIT)",
    tagline:
      "Measure exact tool-calling accuracy and KL divergence drift across KV-cache compression and quantization settings before deploying.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 48,
    before_tokens_50t: 2200000,
    after_tokens_50t: 1144000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Blindly adopting aggressive KV-cache compression or low-bit quantization can silently break JSON tool calls and cause multi-turn retry storms that wipe out token savings. SeraphimSerapis/tool-eval-bench (MIT) provides deterministic LLM serving and tool-calling benchmarks with KV-cache and quantization KL-drift checks so you pick the lowest-cost local config that preserves reliable tool execution.",
    rule_snippet: `# Deterministic Tool-Call & KL-Drift Gate (SeraphimSerapis/tool-eval-bench, MIT)
1. Run github.com/SeraphimSerapis/tool-eval-bench against each candidate local quant or KV-cache compression profile.
2. Check both deterministic tool-calling pass rates and KL divergence drift before promoting a config to daily coding agents.
3. Reject any quant/KV preset whose tool-schema error rate triggers retry loops that erase its nominal VRAM savings.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/SeraphimSerapis/tool-eval-bench (460 stars, MIT license; deterministic LLM serving and tool-calling benchmark with KV-cache and quantization KL drift measurement).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 194,
    created_at: "2026-12-31T14:02:00Z",
  },
  {
    slug: "tomc-cpu-context-compression-task-memory-mcp",
    title: "TOMC: CPU Context Compression & Task Memory for Codex, Claude Code, Cursor & MCP Clients (MIT)",
    tagline:
      "Run fast CPU-side context compression and persistent task memory across Codex, Claude Code, Cursor, and MCP clients with zero GPU cost.",
    category: "context-diet",
    tools: ["claude-code", "codex", "cursor", "antigravity", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2500000,
    after_tokens_50t: 950000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Long coding sessions repeat resolved subtasks and bloated file excerpts across every turn, yet spinning up a separate GPU compressor is impractical on laptops. ZipengWu365/TOMC (MIT) provides lightweight CPU context compression and structured task memory built for Codex, Claude Code, Cursor, and MCP clients so active prompts stay compact across multi-hour builds.",
    rule_snippet: `# CPU Context Compression & Task Memory (ZipengWu365/TOMC, MIT)
1. Install github.com/ZipengWu365/TOMC and connect it to Codex, Claude Code, Cursor, or your MCP client.
2. Store milestone summaries and architectural decisions in TOMC task memory instead of carrying raw transcript history.
3. Compress bulky intermediate context on CPU before sending follow-up turns to frontier cloud models.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/ZipengWu365/TOMC (265 stars, MIT license; CPU context compression and task memory for Codex, Claude Code, Cursor, and MCP clients).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 189,
    created_at: "2026-12-31T14:03:00Z",
  },
  {
    slug: "supercompress-query-aware-context-compression",
    title: "Supercompress: Query-Aware Context Compression (~65% Input Token Reduction) (MIT)",
    tagline:
      "Trim irrelevant passages relative to the active user query for ~65% input token reduction before frontier model inference.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "web-chat"],
    reduction_pct: 65,
    before_tokens_50t: 2400000,
    after_tokens_50t: 840000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Generic RAG and file dumps attach entire documentation pages and code modules even when only a fraction answers the current question. Supercompress/Supercompress (MIT) applies query-aware context compression to retain high-signal spans aligned to the active task, delivering around 65% input token reduction without dropping critical constraints.",
    rule_snippet: `# Query-Aware Context Compression (Supercompress/Supercompress, MIT)
1. Integrate github.com/Supercompress/Supercompress ahead of large document, spec, or retrieval prompt assembly.
2. Pass the active task query alongside retrieved chunks so low-relevance spans are pruned before LLM billing (~65% fewer input tokens).
3. Keep static system prompts uncompressed at the prefix and apply query-aware compression only to dynamic per-turn retrieval blocks.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/Supercompress/Supercompress (157 stars, MIT license; query-aware context compression with author-reported ~65% input token reduction).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 176,
    created_at: "2026-12-31T14:04:00Z",
  },
  {
    slug: "ombori-rust-blackwell-sm120-1m-cacheslide-kvpark",
    title: "ombori DeepSeek-V4.1-Flash Rust Blackwell SM120: 1M-Context Engine with CacheSlide & KvPark (Apache-2.0)",
    tagline:
      "Serve 1M-context DeepSeek-V4.1-Flash locally in native Rust on Blackwell SM120 GPUs using CacheSlide and KvPark KV management.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 78,
    before_tokens_50t: 3200000,
    after_tokens_50t: 704000,
    cache_hit_gain_pct: 66,
    mechanism:
      "Repository-wide 1M-token prompts on metered cloud APIs burn budgets rapidly, while Python runtimes struggle to saturate consumer Blackwell GPUs at extreme context lengths. ombori/deepseek-v4.1-flash-1214-rust-blackwell (Apache-2.0) pairs native Rust and Blackwell SM120 kernels with CacheSlide and KvPark KV-cache lifecycle management so million-token coding sessions run locally with fast prefix reuse.",
    rule_snippet: `# Native Rust Blackwell SM120 1M-Context Serving (ombori/deepseek-v4.1-flash-1214-rust-blackwell, Apache-2.0)
1. Build github.com/ombori/deepseek-v4.1-flash-1214-rust-blackwell on Blackwell SM120 hardware.
2. Enable CacheSlide and KvPark to keep long 1M-context coding prefixes warm across multi-turn agent sessions.
3. Offload whole-repo indexing, architecture Q&A, and large diff reviews from cloud APIs to your local Blackwell node.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/ombori/deepseek-v4.1-flash-1214-rust-blackwell (68 stars, Apache-2.0 license; native Rust + Blackwell SM120 1M-context inference engine with CacheSlide and KvPark).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 168,
    created_at: "2026-12-31T14:05:00Z",
  },
  {
    slug: "bloodwall-local-agent-firewall-mcp-budget-enforcer",
    title: "bloodwall: Local Agent Firewall with Secret Redaction, Hash-Pinned MCP Scanner & Token Budget Enforcer (MIT)",
    tagline:
      "Enforce hard token budgets, hash-pin MCP tool schemas against rug pulls, and redact secrets locally before agent tool calls leave your machine.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 52,
    before_tokens_50t: 2300000,
    after_tokens_50t: 1104000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Runaway agent loops and mutated MCP tool definitions waste massive token quotas while risking accidental credential leaks in tool traces. yanstd888/bloodwall (MIT) acts as a local agent firewall combining a secret-redaction hook, a hash-pinned MCP schema scanner, and a hard token budget enforcer so rogue loops halt before draining your subscription.",
    rule_snippet: `# Local Agent Firewall & Token Budget Guard (yanstd888/bloodwall, MIT)
1. Install github.com/yanstd888/bloodwall in front of your coding agent hooks and MCP servers.
2. Hash-pin trusted MCP server definitions so silent schema mutations are blocked and never bust your prompt cache.
3. Configure per-session token budget ceilings and automatic secret redaction hooks to stop runaway retry burn.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/yanstd888/bloodwall (65 stars, MIT license; local agent firewall featuring secret redaction hook, hash-pinned MCP scanner, and token budget enforcer).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 182,
    created_at: "2026-12-31T14:06:00Z",
  },
  {
    slug: "aether-flash-apple-silicon-splash-dflash2-coding",
    title: "aether-flash: Zero-Config Local Coding Models on Apple Silicon with Splash + DFlash2 Speculative Decoding (MIT)",
    tagline:
      "Launch zero-config local coding models on Apple Silicon with Splash and DFlash2 speculative decoding for fast cloud-free agent turns.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 70,
    before_tokens_50t: 2700000,
    after_tokens_50t: 810000,
    cache_hit_gain_pct: 34,
    mechanism:
      "Developers on Apple Silicon laptops often stick to paid cloud models because local coding engines feel sluggish or painful to configure. d-ufrik/aether-flash (MIT) delivers zero-config local coding inference on Apple Silicon powered by Splash and DFlash2 speculative decoding, making local edits, test generation, and helper turns fast enough to replace most cloud token spend.",
    rule_snippet: `# Zero-Config Apple Silicon Speculative Coding (d-ufrik/aether-flash, MIT)
1. Install github.com/d-ufrik/aether-flash on your Apple Silicon Mac for zero-config local coding model serving.
2. Use its Splash + DFlash2 speculative decoding pipeline to accelerate local code completion and refactor loops.
3. Route routine implementation and test-writing turns locally while reserving cloud frontier models for complex architecture.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/d-ufrik/aether-flash (57 stars, MIT license; zero-config local coding models on Apple Silicon with Splash and DFlash2 speculative decoding).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 165,
    created_at: "2026-12-31T14:07:00Z",
  },
  {
    slug: "myria-kv-distributed-dram-nvme-iouring-kv-cache",
    title: "myria-kv: Distributed DRAM + NVMe SSD KV-Cache Engine with io_uring for SGLang & vLLM (Apache-2.0)",
    tagline:
      "Tier KV-cache prefixes across distributed DRAM and io_uring NVMe SSDs for SGLang and vLLM to eliminate cold prefill recomputation.",
    category: "cache-pinning",
    tools: ["multi-agent", "claude-code", "codex", "antigravity"],
    reduction_pct: 74,
    before_tokens_50t: 3000000,
    after_tokens_50t: 780000,
    cache_hit_gain_pct: 72,
    mechanism:
      "When multi-agent fleets exceed GPU HBM capacity, evicted prompt prefixes force full prefill recomputation on every task switch. myria-ai/myria-kv (Apache-2.0) builds a distributed DRAM + NVMe SSD KV-cache tier driven by Linux io_uring for SGLang and vLLM, streaming warm KV blocks back into GPU memory at high throughput instead of re-prefilling long codebases.",
    rule_snippet: `# Tiered DRAM + NVMe io_uring KV Cache (myria-ai/myria-kv, Apache-2.0)
1. Deploy github.com/myria-ai/myria-kv alongside your SGLang or vLLM inference cluster.
2. Configure DRAM and io_uring-backed NVMe SSD tiers to persist shared repo and tool-schema KV prefixes across sessions.
3. Measure prefix cache hit rates across multi-agent swarms to confirm near-zero redundant prefill compute.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/myria-ai/myria-kv (42 stars, Apache-2.0 license; distributed DRAM + NVMe SSD KV-cache engine with io_uring for SGLang and vLLM).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 158,
    created_at: "2026-12-31T14:08:00Z",
  },
  {
    slug: "veloxquant-mlx-43-kv-quant-metal-kernels",
    title: "VeloxQuant-MLX: Apple Silicon MLX KV-Cache Quantization with 43 Methods & Custom Metal Kernels (MIT)",
    tagline:
      "Compress MLX KV caches on Apple Silicon with 43 quantization methods and custom Metal kernels to fit much longer local coding contexts.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor"],
    reduction_pct: 66,
    before_tokens_50t: 2600000,
    after_tokens_50t: 884000,
    cache_hit_gain_pct: 52,
    mechanism:
      "Unified memory on Apple Silicon fills up fast under FP16 KV caches during 64k-256k token agent runs, forcing premature context truncation or cloud escalation. rajveer43/VeloxQuant-MLX (MIT) ships 43 KV-cache quantization methods backed by custom Metal kernels for MLX so local Mac setups hold multi-file coding histories cleanly in RAM.",
    rule_snippet: `# Apple Silicon MLX KV-Cache Quantization (rajveer43/VeloxQuant-MLX, MIT)
1. Install github.com/rajveer43/VeloxQuant-MLX into your Apple Silicon MLX inference environment.
2. Benchmark candidate methods from its 43 KV-cache quantizers using custom Metal kernels against your coding workload.
3. Enable the highest-compression lossless KV preset to keep long multi-turn agent contexts running locally without cloud fallback.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/rajveer43/VeloxQuant-MLX (40 stars, MIT license; Apple Silicon MLX KV-cache quantization toolkit with 43 methods and custom Metal kernels).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 152,
    created_at: "2026-12-31T14:09:00Z",
  },
  {
    slug: "phase-attn-21x-kv-compression-llamacpp-vulkan",
    title: "phase-attn: Zero-Retraining Up to 21.6x KV Compression & Native llama.cpp Vulkan Backend (MIT)",
    tagline:
      "Compress KV caches up to 21.6x with zero retraining and run long contexts natively across GPUs via its llama.cpp Vulkan backend.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 72,
    before_tokens_50t: 2900000,
    after_tokens_50t: 812000,
    cache_hit_gain_pct: 60,
    mechanism:
      "Standard local llama.cpp setups run out of VRAM long before filling large context windows on consumer NVIDIA, AMD, or Intel GPUs. jacksonjp0311-gif/phase-attn (MIT) delivers zero-retraining KV-cache compression up to 21.6x paired with a native llama.cpp Vulkan backend, unlocking long-context local coding sessions on modest GPUs without retraining base weights.",
    rule_snippet: `# Zero-Retraining 21.6x KV Compression on Vulkan (jacksonjp0311-gif/phase-attn, MIT)
1. Clone github.com/jacksonjp0311-gif/phase-attn and build its native llama.cpp Vulkan backend.
2. Enable zero-retraining phase-attention KV compression (up to 21.6x author-reported reduction) for long-context local models.
3. Route heavy codebase-reading and log-analysis agent turns to the compressed local Vulkan endpoint to save cloud tokens.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/jacksonjp0311-gif/phase-attn (33 stars, MIT license; zero-retraining up to 21.6x author-reported KV compression with native llama.cpp Vulkan backend).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 155,
    created_at: "2026-12-31T14:10:00Z",
  },
  {
    slug: "vapor-unified-terminal-quota-usage-monitor",
    title: "vapor: Unified Terminal Monitor for Claude Code, Codex, Antigravity & OpenCode Usage Limits (MIT)",
    tagline:
      "Track rolling usage limits and reset windows across Claude Code, Codex, Antigravity, and OpenCode from one unified terminal dashboard.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 42,
    before_tokens_50t: 2100000,
    after_tokens_50t: 1218000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Juggling four separate AI coding subscriptions without a single utilization view leads to surprise mid-sprint rate limits on one tool while expiring quotas sit unused on another. vaportown/vapor (MIT) provides a unified terminal monitor tracking Claude Code, Codex, Antigravity, and OpenCode usage limits side by side so you shift workloads smoothly and harvest expiring capacity.",
    rule_snippet: `# Unified Multi-Tool Quota Terminal Monitor (vaportown/vapor, MIT)
1. Install github.com/vaportown/vapor and keep it open in a dedicated terminal pane during coding sprints.
2. Watch remaining quota and reset timers across Claude Code, Codex, Antigravity, and OpenCode in one view.
3. Shift background tasks to whichever subscription has surplus capacity approaching reset instead of stalling on a single throttled tool.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/vaportown/vapor (31 stars, MIT license; unified terminal monitor for Claude Code, Codex, Antigravity, and OpenCode usage limits).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 171,
    created_at: "2026-12-31T14:11:00Z",
  },
  {
    slug: "solokv-cross-layer-shared-kv-cache-delos",
    title: "SoloKV: Cross-Layer Shared KV-Caching Library & Runtime for DELOS (Apache-2.0)",
    tagline:
      "Share KV representations across transformer layers with the SoloKV library and runtime for DELOS to cut serving memory and boost prefix capacity.",
    category: "cache-pinning",
    tools: ["multi-agent", "claude-code", "codex", "antigravity"],
    reduction_pct: 68,
    before_tokens_50t: 2700000,
    after_tokens_50t: 864000,
    cache_hit_gain_pct: 56,
    mechanism:
      "Duplicating independent KV caches at every transformer layer limits how many concurrent agent prefixes fit in local GPU memory. Alexios-M/SoloKV (Apache-2.0) provides a cross-layer shared KV-caching library and runtime for DELOS, shrinking per-sequence KV footprint so self-hosted multi-agent workloads retain far more cached prompt prefixes concurrently.",
    rule_snippet: `# Cross-Layer Shared KV-Cache Runtime (Alexios-M/SoloKV, Apache-2.0)
1. Integrate github.com/Alexios-M/SoloKV into your DELOS-compatible local inference stack.
2. Enable cross-layer KV sharing to expand concurrent prefix slot capacity inside fixed VRAM budgets.
3. Keep shared repository system prompts warm across parallel agent workers instead of evicting and re-prefilling.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/Alexios-M/SoloKV (30 stars, Apache-2.0 license; cross-layer shared KV-caching library and runtime for DELOS).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 146,
    created_at: "2026-12-31T14:12:00Z",
  },
  {
    slug: "agy-live-compact-kv-aware-output-shadow-vault",
    title: "agy-live-compact: Antigravity KV-Cache-Aware Command Output Offloading & Shadow Vault Recall (MIT)",
    tagline:
      "Offload bulky Antigravity terminal logs into a Shadow Vault while keeping KV prompt caches intact and recalling exact lines on demand.",
    category: "cache-pinning",
    tools: ["antigravity", "multi-agent", "claude-code"],
    reduction_pct: 66,
    before_tokens_50t: 2500000,
    after_tokens_50t: 850000,
    cache_hit_gain_pct: 58,
    mechanism:
      "Verbose build logs, test matrices, and stack traces permanently bloat Antigravity conversation history, while aggressive mid-session rewriting breaks KV prompt cache hits. MerkyorLynn/agy-live-compact (MIT) offloads bulky command outputs into a local Shadow Vault in a KV-cache-aware way, leaving tiny structured summaries in context with instant on-demand recall of full raw output.",
    rule_snippet: `# Antigravity Live Compact & Shadow Vault (MerkyorLynn/agy-live-compact, MIT)
1. Install github.com/MerkyorLynn/agy-live-compact in your Antigravity workspace.
2. Let bulky command outputs offload automatically to the Shadow Vault while keeping the warm prompt prefix untouched.
3. Query the Shadow Vault only when a specific failing line or stack trace actually needs deeper inspection.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/MerkyorLynn/agy-live-compact (10 stars, MIT license; Antigravity Live Compact KV-cache-aware command output offloading and Shadow Vault recall).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 162,
    created_at: "2026-12-31T14:13:00Z",
  },
  {
    slug: "kroq-sub4bit-kronecker-fisher-quant-lean4",
    title: "KroQ: Sub-4-Bit Kronecker-Fisher Quantization with Intel Xe2 & CUDA Kernels + 334 Lean 4 Theorems (Apache-2.0)",
    tagline:
      "Pack larger coding models into consumer Intel Xe2 and CUDA GPUs using formally backed sub-4-bit Kronecker-Fisher quantization.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2800000,
    after_tokens_50t: 896000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Fitting frontier-class open-weight models into 12-24 GB GPUs often requires sub-4-bit quantization, where naive rounding degrades code quality. SergiioB/kroq (Apache-2.0) implements sub-4-bit Kronecker-Fisher quantization backed by 334 Lean 4 theorems alongside custom Intel Xe2 and CUDA kernels, enabling higher-capability local models to absorb cloud coding volume.",
    rule_snippet: `# Sub-4-Bit Kronecker-Fisher Local Quantization (SergiioB/kroq, Apache-2.0)
1. Build github.com/SergiioB/kroq with its native Intel Xe2 or CUDA kernels for your workstation GPU.
2. Quantize target open-weight coding models below 4 bits using Kronecker-Fisher geometry to preserve accuracy in tight VRAM.
3. Serve the quantized checkpoint locally for high-volume refactoring and helper turns instead of paying cloud API rates.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/SergiioB/kroq (6 stars, Apache-2.0 license; KroQ sub-4-bit Kronecker-Fisher quantization with Intel Xe2 and CUDA kernels plus 334 Lean 4 theorems).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 149,
    created_at: "2026-12-31T14:14:00Z",
  },
  {
    slug: "oneclick-harness-pricing-cliff-zero-cache-bust-mcp",
    title: "oneclick-harness: Model-Adaptive Python Harness with Pricing-Cliff Context Control & Zero-Cache-Busting MCP (MIT)",
    tagline:
      "Stay below long-context pricing cliffs and discover MCP tools without invalidating warm prompt caches in a model-adaptive Python harness.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 61,
    before_tokens_50t: 2600000,
    after_tokens_50t: 1014000,
    cache_hit_gain_pct: 52,
    mechanism:
      "Crossing provider long-context pricing cliffs (such as 200k-token tier jumps) doubles per-token costs instantly, while dynamic MCP tool injection mid-session busts cached prefixes. lxb12123/oneclick-harness (MIT) combines model-adaptive pricing-cliff context control with zero-cache-busting MCP discovery so automated Python agent loops remain cheap and cache-warm.",
    rule_snippet: `# Pricing-Cliff & Zero-Cache-Bust MCP Harness (lxb12123/oneclick-harness, MIT)
1. Adopt github.com/lxb12123/oneclick-harness for scripted Python agent workflows.
2. Enforce automatic context ceilings below each model's long-context pricing cliff to prevent 2x rate jumps.
3. Use its zero-cache-busting MCP discovery pattern so adding tool capabilities never invalidates the static prefix hash.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/lxb12123/oneclick-harness (5 stars, MIT license; model-adaptive Python harness with pricing-cliff context control and zero-cache-busting MCP discovery).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 144,
    created_at: "2026-12-31T14:15:00Z",
  },
  {
    slug: "cachonomics-prompt-cache-forensics-cost-breaks",
    title: "cachonomics: Prompt-Cache Forensics Pinpointing Exact Cache Breaks & Dollar Cost in Agent Sessions (MIT)",
    tagline:
      "Audit coding-agent session logs to pinpoint the exact turn, header change, or tool mutation that broke prompt caching and calculate its dollar cost.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 62,
    mechanism:
      "A single unstable system-prompt field, reordered tool list, or mid-session TTL miss can silently drop cache hit ratios from 90% to 10%, multiplying session spend overnight. Rantax-Shavesh/cachonomics (MIT) runs prompt-cache forensics over coding-agent transcripts, pinpointing every exact cache break and quantifying its dollar impact so you fix root causes fast.",
    rule_snippet: `# Prompt-Cache Forensics & Break Attribution (Rantax-Shavesh/cachonomics, MIT)
1. Run github.com/Rantax-Shavesh/cachonomics against recent coding-agent session logs after any expensive sprint.
2. Inspect the exact turns where cache reads collapsed to uncached writes and identify the offending prefix diff or TTL gap.
3. Patch the root cause (unstable timestamps, tool ordering, or idle gaps) and re-audit to verify 85%+ cache read retention.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/Rantax-Shavesh/cachonomics (2 stars, MIT license; prompt-cache forensics tool pinpointing cache breaks and dollar cost in coding-agent sessions).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 147,
    created_at: "2026-12-31T14:16:00Z",
  },
  {
    slug: "local-delegate-mcp-offload-coding-to-local-llms",
    title: "local-delegate-mcp: MCP Server Offloading Token-Heavy Coding Tasks from Cloud Agents to Local LLMs (MIT)",
    tagline:
      "Expose your local LLM as an MCP delegation tool so cloud coding agents automatically offload bulky reads, summaries, and boilerplate.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 67,
    before_tokens_50t: 2700000,
    after_tokens_50t: 891000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Frontier cloud agents burn expensive input and output tokens on mechanical subtasks like summarizing huge files, generating repetitive fixtures, or drafting docstrings. hwsy162122/local-delegate-mcp (MIT) wraps local LLMs behind a clean MCP server so your cloud coordinator delegates token-heavy grunt work locally and receives only concise verified results.",
    rule_snippet: `# Cloud-to-Local MCP Task Offloading (hwsy162122/local-delegate-mcp, MIT)
1. Register github.com/hwsy162122/local-delegate-mcp in your Claude Code, Codex, Cursor, or Antigravity MCP config.
2. Add a routing rule instructing the cloud coordinator to delegate bulky file summarization, test fixture generation, and log parsing to the local MCP server.
3. Keep the frontier cloud context focused strictly on high-leverage design, bug root-cause analysis, and final verification.`,
    verification_note:
      "Verified Dec 31, 2026 via GitHub: github.com/hwsy162122/local-delegate-mcp (2 stars, MIT license; MCP server offloading token-heavy coding tasks from cloud agents to local LLMs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 141,
    created_at: "2026-12-31T14:17:00Z",
  },
  {
    slug: "river-1-base-266t-52b-active-96to1-moe-1m",
    title: "River-1-Base: 2.66T Total / 52.8B Active (96:1 Sparse MoE), 1M Context & 57% MFU Open-Weight Model",
    tagline:
      "Evaluate permissive open-weight ultra-sparse MoE serving (2.66T total, 52.8B active, 96:1 sparsity, 1M context) for low-active-FLOP frontier routing.",
    category: "model-routing",
    tools: ["multi-agent", "claude-code", "codex", "antigravity", "web-chat"],
    reduction_pct: 60,
    before_tokens_50t: 3000000,
    after_tokens_50t: 1200000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Dense frontier models pay massive per-token compute on every forward pass even for straightforward coding turns. River-1-Base (river.ai/river-1-base) demonstrates an ultra-sparse 96:1 MoE architecture with 2.66T total parameters, only 52.8B active parameters per token, native 1M-token context, and 57% MFU under permissive open weights, drastically lowering inference cost per million tokens at frontier scale.",
    rule_snippet: `# Ultra-Sparse 96:1 MoE Routing Benchmark (river.ai/river-1-base)
1. Track permissive open-weight ultra-sparse MoE releases like River-1-Base (2.66T total / 52.8B active, 1M context, 57% MFU) at https://river.ai/river-1-base.
2. Route long-context (100k-1M token) coding synthesis and codebase audits to sparse-active open-weight MoE endpoints rather than dense proprietary tiers.
3. Compare cost per solved task (tokens x active-parameter price) against dense cloud models before locking in monthly API spend.`,
    verification_note:
      "Verified Dec 31, 2026 via bookmark: https://river.ai/river-1-base (2.66T total / 52.8B active 96:1 sparse MoE, 1M context, 57% MFU permissive open-weight model; architectural specs as published by River).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 173,
    created_at: "2026-12-31T14:18:00Z",
  },
  {
    slug: "rsi-kit-iterative-search-memory-kernel-optimization",
    title: "RSI Kit: Iterative Search-and-Memory AI Kernel Optimization Pattern (147,734 -> 854 Cycles)",
    tagline:
      "Replace brute-force long-chat retries with an iterative search-and-memory optimization harness that compounds verified wins across short runs.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 71,
    before_tokens_50t: 2800000,
    after_tokens_50t: 812000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Pushing a single unbounded agent conversation to optimize low-level kernels or algorithms wastes millions of tokens repeating dead-end ideas as context saturates. Justin Wetch's RSI Kit pattern (demonstrated on the Anthropic Kernel Challenge, driving cycle count from 147,734 down to 854) pairs stateless short-context hypothesis generation with an external verified-best memory store and deterministic cycle profiler so every token explores genuinely new frontier candidates.",
    rule_snippet: `# Iterative Search-and-Memory Optimization Harness (RSI Kit Pattern)
1. Study the iterative search-and-memory pattern at https://justinwetch.com/blog/anthropic-kernel-challenge (147,734 -> 854 cycles).
2. Store only the top-K verified implementations, exact benchmark metrics, and concise failure notes in an external memory file instead of a giant chat log.
3. Spawn fresh short-context worker iterations that propose targeted mutations, run deterministic benchmarks, and promote strictly improving winners.`,
    verification_note:
      "Verified Dec 31, 2026 via bookmark: https://justinwetch.com/blog/anthropic-kernel-challenge (RSI Kit iterative search-and-memory AI kernel optimization pattern achieving author-reported 147,734 -> 854 cycles on Anthropic Kernel Challenge).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 196,
    created_at: "2026-12-31T14:19:00Z",
  },
  {
    slug: "ai-pose-gallery-zero-auth-remote-pose-ref-mcp",
    title: "anhao/ai-pose-gallery: Free Zero-Auth Remote MCP Server for 14,022 Pose, Outfit & Depth-Map Refs",
    tagline:
      "Query 14,022 curated pose, outfit, wireframe, and depth-map references over a free zero-auth remote MCP server without downloading 6.8 GB locally.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 1900000,
    after_tokens_50t: 855000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Multimodal image-generation and 3D-scene agents waste massive retry tokens describing human poses, camera angles, and outfit silhouettes in prose or pulling multi-gigabyte reference archives locally. anhao/ai-pose-gallery exposes a free zero-auth remote MCP server (https://ai-pose-gallery.anhao.app/mcp) serving 14,022 indexed pose, outfit, wireframe, and depth-map references on demand without downloading 6.8 GB locally.",
    rule_snippet: `# Zero-Auth Remote Pose & Depth-Map Reference MCP (anhao/ai-pose-gallery)
1. Configure the remote MCP endpoint https://ai-pose-gallery.anhao.app/mcp on demand for visual, 3D, or image-generation projects (zero auth, zero 6.8 GB local download).
2. Query structured pose, outfit, wireframe, and depth-map references directly instead of burning multi-turn prompt retries describing anatomy in text.
3. Keep the MCP server scoped to visual-asset workspace profiles so unrelated backend coding sessions carry zero extra tool schema tokens.`,
    verification_note:
      "Verified Dec 31, 2026 via bookmark: https://ai-pose-gallery.anhao.app/mcp (anhao/ai-pose-gallery free zero-auth remote MCP server exposing 14,022 pose, outfit, wireframe, and depth-map references without downloading 6.8 GB locally).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 154,
    created_at: "2026-12-31T14:20:00Z",
  },
  {
    slug: "rtk-ai-rtk-rust-cli-token-proxy",
    title: "rtk-ai/rtk: Single-Binary Rust CLI Proxy Cutting Dev Command Tokens 60%-90%",
    tagline:
      "Drop a single-binary Rust CLI proxy in front of git, test, lint, and build commands to cut coding-agent token consumption by 60%-90%.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 75,
    before_tokens_50t: 2800000,
    after_tokens_50t: 700000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Standard developer CLI tools emit thousands of lines of progress bars, ANSI escape codes, passing test names, and repetitive compiler paths that bloat every subsequent agent turn. rtk-ai/rtk (Apache-2.0, 92.1k stars) runs as a single-binary Rust proxy that filters and summarizes noisy command output before it reaches the LLM, preserving failure diagnostics while cutting raw CLI token consumption 60%-90%.",
    rule_snippet: `# Single-Binary Rust CLI Token Proxy (rtk-ai/rtk)
1. Install rtk from https://github.com/rtk-ai/rtk (Apache-2.0, single Rust binary) and wrap repetitive dev commands (git status/diff/log, test runners, build logs).
2. Route routine agent shell invocations through rtk so passing noise and progress bars are stripped before entering the model context window.
3. Fall back to raw verbose output only on the specific failing target file or test case when deeper stack diagnostics are required.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/rtk-ai/rtk (Apache-2.0, 92.1k stars: single-binary Rust CLI proxy reducing LLM token consumption 60%-90% on dev commands).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 284,
    created_at: "2027-01-01T12:01:00Z",
  },
  {
    slug: "headroomlabs-headroom-tool-log-rag-compressor",
    title: "headroomlabs-ai/headroom: Pre-LLM Compression for Tool Outputs, Logs, Files & RAG",
    tagline:
      "Compress verbose tool outputs, logs, source files, and RAG chunks before they reach the LLM to reclaim context headroom across long sessions.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 70,
    before_tokens_50t: 3000000,
    after_tokens_50t: 900000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Unfiltered tool responses, multi-megabyte log dumps, and redundant RAG chunks rapidly saturate agent context windows and trigger expensive mid-task compaction or degraded recall. headroomlabs-ai/headroom (Apache-2.0, 82.9k stars) intercepts tool outputs, logs, files, and retrieval chunks before LLM ingestion, applying semantic and structural compression so only high-signal tokens enter the prompt.",
    rule_snippet: `# Pre-LLM Tool, Log & RAG Compression Layer (headroomlabs-ai/headroom)
1. Deploy headroom from https://github.com/headroomlabs-ai/headroom (Apache-2.0) between your agent harness and model endpoint.
2. Enable pre-LLM compression policies for verbose tool outputs, stack logs, large source reads, and overlapping RAG chunks.
3. Keep raw full payloads in local inspection logs so the agent can pull exact verbatim slices on demand without carrying raw bloat on every turn.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/headroomlabs-ai/headroom (Apache-2.0, 82.9k stars: compresses tool outputs, logs, files, and RAG chunks before reaching the LLM).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 268,
    created_at: "2027-01-01T12:02:00Z",
  },
  {
    slug: "code-review-graph-local-mcp-cli-targeted-slices",
    title: "tirth8205/code-review-graph: Local-First Code Intelligence Graph for MCP & CLI",
    tagline:
      "Serve a local-first code intelligence graph over MCP and CLI so agents read targeted dependency slices instead of whole repositories.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 74,
    before_tokens_50t: 2600000,
    after_tokens_50t: 676000,
    cache_hit_gain_pct: 26,
    mechanism:
      "During code review and cross-module refactors, agents routinely read dozens of tangential files to trace callers, definitions, and blast radius. tirth8205/code-review-graph (MIT, 33.3k stars) builds a local-first code intelligence graph exposed via MCP and CLI so agents query exact impact subgraphs and read only minimal targeted slices.",
    rule_snippet: `# Local-First Code Intelligence Graph (tirth8205/code-review-graph)
1. Install code-review-graph from https://github.com/tirth8205/code-review-graph (MIT) and index the repository locally.
2. Connect its MCP server or CLI commands so code-review and refactor agents query callers, callees, and blast-radius slices first.
3. Restrict full-file reads to symbols explicitly surfaced by the graph query to avoid redundant directory scans.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/tirth8205/code-review-graph (MIT, 33.3k stars: local-first code intelligence graph for MCP and CLI so agents read targeted slices).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 93,
    copies_count: 245,
    created_at: "2027-01-01T12:03:00Z",
  },
  {
    slug: "ibm-mcp-context-forge-ai-gateway-registry-proxy",
    title: "IBM/mcp-context-forge: Unified AI Gateway, Registry & Proxy for MCP, A2A & REST/gRPC",
    tagline:
      "Consolidate scattered MCP, A2A, and REST/gRPC tools behind one AI gateway and virtual registry to prune unused tool schemas per workspace.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2400000,
    after_tokens_50t: 912000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Wiring separate MCP servers, agent-to-agent endpoints, and internal REST/gRPC APIs directly into every agent client duplicates tool schemas and bloats the static prompt prefix. IBM/mcp-context-forge (Apache-2.0, 5.1k stars) provides an open-source AI gateway, registry, and proxy fronting MCP, A2A, and REST/gRPC services so each agent profile receives only a minimal curated virtual toolset.",
    rule_snippet: `# Unified MCP, A2A & REST/gRPC Gateway (IBM/mcp-context-forge)
1. Stand up IBM/mcp-context-forge from https://github.com/IBM/mcp-context-forge (Apache-2.0) to register MCP servers, A2A agents, and REST/gRPC APIs in one catalog.
2. Expose task-scoped virtual server endpoints per workflow (coding, data, ops) instead of attaching all tools globally to every agent session.
3. Enforce gateway-level rate limits, observability, and schema governance without duplicating tool definitions across clients.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/IBM/mcp-context-forge (Apache-2.0, 5.1k stars: AI Gateway, registry, and proxy fronting MCP, A2A, and REST/gRPC APIs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 90,
    copies_count: 212,
    created_at: "2027-01-01T12:04:00Z",
  },
  {
    slug: "ovg-kvcached-virtualized-elastic-kv-cache",
    title: "ovg-project/kvcached: Virtualized Elastic KV Cache for Dynamic Multi-Tenant GPU Sharing",
    tagline:
      "Virtualize GPU KV-cache memory elastically across co-located LLM engines so multi-tenant local serving avoids static VRAM fragmentation.",
    category: "cache-pinning",
    tools: ["multi-agent", "codex", "claude-code", "antigravity"],
    reduction_pct: 70,
    before_tokens_50t: 3200000,
    after_tokens_50t: 960000,
    cache_hit_gain_pct: 58,
    mechanism:
      "Static pre-allocation of KV-cache slabs forces multi-model local GPU setups to reserve idle VRAM per engine, shrinking active prefix caches and triggering cloud fallback during parallel agent bursts. ovg-project/kvcached (Apache-2.0, 2k stars) introduces a virtualized elastic KV cache that dynamically grows and shrinks physical GPU pages across co-located LLM engines on demand.",
    rule_snippet: `# Virtualized Elastic KV Cache for GPU Sharing (ovg-project/kvcached)
1. Integrate kvcached from https://github.com/ovg-project/kvcached (Apache-2.0) into multi-tenant or multi-model local LLM GPU deployments.
2. Replace static worst-case KV-cache VRAM reservations with elastic on-demand page allocation shared across active inference workers.
3. Preserve hot prefix blocks during idle periods while instantaneously reclaiming pages when a sibling coding or verification model spikes.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/ovg-project/kvcached (Apache-2.0, 2k stars: Virtualized Elastic KV Cache for dynamic GPU sharing and multi-tenant LLM serving).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 198,
    created_at: "2027-01-01T12:05:00Z",
  },
  {
    slug: "wici-inferssd-moe-ssd-streaming-llamacpp",
    title: "wici-ai/inferssd: Stream Oversized MoE Experts Directly from SSD on llama.cpp",
    tagline:
      "Stream sparse Mixture-of-Experts layers larger than system RAM and GPU VRAM directly from NVMe SSD inside llama.cpp.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 78,
    before_tokens_50t: 3400000,
    after_tokens_50t: 748000,
    cache_hit_gain_pct: 18,
    mechanism:
      "Frontier-class open-weight Mixture-of-Experts models often exceed both GPU VRAM and host DRAM on developer workstations, pushing teams back to paid cloud APIs for long batch jobs. wici-ai/inferssd (Apache-2.0, 1.1k stars) extends llama.cpp to stream only the active MoE experts directly from fast NVMe SSD, unlocking local zero-marginal-cost execution of giant sparse models.",
    rule_snippet: `# Direct SSD MoE Expert Streaming on llama.cpp (wici-ai/inferssd)
1. Build inferssd from https://github.com/wici-ai/inferssd (Apache-2.0) on a workstation equipped with fast NVMe SSD storage.
2. Keep shared attention layers, embeddings, and KV cache resident in VRAM/RAM while streaming sparse MoE expert blocks directly from SSD.
3. Route offline refactors, bulk test generation, and background code audits to the local MoE server to save paid frontier cloud quota.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/wici-ai/inferssd (Apache-2.0, 1.1k stars: stream MoE experts larger than RAM/VRAM directly from SSD on llama.cpp).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 194,
    created_at: "2027-01-01T12:06:00Z",
  },
  {
    slug: "claude-code-usage-bar-statusline-cache-tracker",
    title: "leeguooooo/claude-code-usage-bar: StatusLine for 5h/7d Rate Limits & Prompt-Cache Hits",
    tagline:
      "Monitor live 5-hour and 7-day rate limits, reset countdowns, and prompt-cache hit rates directly in your Claude Code statusLine.",
    category: "reset-automation",
    tools: ["claude-code"],
    reduction_pct: 52,
    before_tokens_50t: 2100000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Running blind inside long Claude Code sessions hides silent prompt-cache drops and causes either unexpected mid-task 5-hour lockouts or wasted unspent quota at window reset. leeguooooo/claude-code-usage-bar (MIT, 397 stars) renders a compact statusLine displaying 5h/7d utilization bars, exact reset countdowns, and live prompt-cache hit percentages so you spot cache breaks and pace work immediately.",
    rule_snippet: `# Live 5h/7d Rate-Limit & Cache StatusLine (leeguooooo/claude-code-usage-bar)
1. Install claude-code-usage-bar from https://github.com/leeguooooo/claude-code-usage-bar (MIT) and wire it into your Claude Code statusLine config.
2. Watch the live prompt-cache hit percentage after editing hooks, MCP configs, or system rules; investigate immediately if hit rate drops below 80%.
3. Use the 5h and 7d reset countdowns to schedule heavy test-generation or doc-audit sweeps right before unused quota expires.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/leeguooooo/claude-code-usage-bar (MIT, 397 stars: Claude Code statusLine tracking 5h/7d rate limits, reset countdowns, and prompt-cache hit rates).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 185,
    created_at: "2027-01-01T12:07:00Z",
  },
  {
    slug: "ghuntley-underclass-session-pinned-pooling-proxy",
    title: "ghuntley/underclass: OpenAI-Compatible Pooling Proxy Pinning Sessions & Warm Caches",
    tagline:
      "Pin active coding sessions to sticky upstream routes so KV prompt caches stay warm while cooling rate-limited quota windows.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2900000,
    after_tokens_50t: 986000,
    cache_hit_gain_pct: 62,
    mechanism:
      "Naive round-robin load balancing across multiple API keys or upstream routes destroys provider-side KV prefix caching on every single turn, multiplying billed input tokens by 5x-10x. ghuntley/underclass (MIT, 334 stars) is an OpenAI-compatible pooling proxy that pins each active session to a sticky upstream backend to keep prompt caches warm while letting saturated quota pools cool cleanly.",
    rule_snippet: `# Session-Pinned Cache-Warming Pooling Proxy (ghuntley/underclass)
1. Deploy underclass from https://github.com/ghuntley/underclass (MIT) as your local OpenAI-compatible routing proxy for multi-endpoint coding setups.
2. Enable session-sticky pinning so consecutive turns of a long agent thread always hit the same warm KV prefix cache.
3. Configure cooldown windows so only new sessions or exhausted routes rotate to fresh upstream capacity without thrashing active caches.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/ghuntley/underclass (MIT, 334 stars: OpenAI-compatible pooling proxy pinning sessions to keep prompt caches warm while cooling quota limits).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 179,
    created_at: "2027-01-01T12:08:00Z",
  },
  {
    slug: "lightseekorg-torchspec-pytorch-speculative-draft",
    title: "lightseekorg/TorchSpec: PyTorch-Native Library for Speculative Decoding Draft Models",
    tagline:
      "Train domain-aligned speculative decoding draft models natively in PyTorch to speed up lossless local coding inference.",
    category: "model-routing",
    tools: ["multi-agent", "codex", "claude-code", "antigravity"],
    reduction_pct: 68,
    before_tokens_50t: 2800000,
    after_tokens_50t: 896000,
    cache_hit_gain_pct: 14,
    mechanism:
      "Generic off-the-shelf draft models suffer low token acceptance rates on specialized codebases, limiting local speculative decoding speedups and pushing impatient developers back to paid cloud APIs. lightseekorg/TorchSpec (MIT, 292 stars) provides a clean PyTorch-native library for training lightweight speculative draft heads and models tailored to your target distribution with mathematically lossless verification.",
    rule_snippet: `# PyTorch-Native Speculative Draft Training (lightseekorg/TorchSpec)
1. Clone TorchSpec from https://github.com/lightseekorg/TorchSpec (MIT) to train lightweight speculative decoding draft models in standard PyTorch.
2. Distill a repo-specific or language-specific draft model on your target coding distribution to maximize mean accepted tokens per verification step.
3. Pair the trained draft model with your local serving engine so high-throughput local coding loops replace paid cloud generation.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/lightseekorg/TorchSpec (MIT, 292 stars: PyTorch-native library for training speculative decoding draft models).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 168,
    created_at: "2027-01-01T12:09:00Z",
  },
  {
    slug: "morrowmake-fitq-trellis-quant-cuda-rocm-metal",
    title: "Morrowmake/fitq: FITQ 2.0 Trellis Weight Format (0.5-8 bpw) for CUDA, ROCm & Metal",
    tagline:
      "Compress local coding models down to 0.5-8 bits per weight with FITQ 2.0 trellis quantization and native CUDA, ROCm, and Metal kernels.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 76,
    before_tokens_50t: 3300000,
    after_tokens_50t: 792000,
    cache_hit_gain_pct: 16,
    mechanism:
      "Standard uniform 4-bit quantization degrades rapidly below 3 bpw, forcing local users to drop to smaller, weaker models or pay cloud token rates. Morrowmake/fitq (Apache-2.0, 262 stars) implements the FITQ 2.0 trellis weight format across 0.5 to 8 bits per weight with cross-vendor CUDA, ROCm, and Metal kernels, preserving strong coding perplexity while freeing VRAM for longer KV caches.",
    rule_snippet: `# FITQ 2.0 Cross-Vendor Trellis Quantization (Morrowmake/fitq)
1. Install fitq from https://github.com/Morrowmake/fitq (Apache-2.0) on NVIDIA CUDA, AMD ROCm, or Apple Metal workstations.
2. Quantize or load FITQ 2.0 trellis checkpoints (2.0-4.0 bpw sweet spot) to fit larger reasoning models into existing GPU VRAM.
3. Reinvest the freed VRAM directly into larger local KV-cache context windows so multi-turn coding threads stay local instead of spilling to cloud APIs.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/Morrowmake/fitq (Apache-2.0, 262 stars: FITQ 2.0 trellis weight format 0.5-8 bpw with CUDA, ROCm, and Metal kernels).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 171,
    created_at: "2027-01-01T12:10:00Z",
  },
  {
    slug: "novitalabs-pegaflow-kv-offload-ssd-rdma-sharing",
    title: "novitalabs/pegaflow: KV Cache Storage with GPU Offloading, SSD Caching & RDMA Sharing",
    tagline:
      "Tier KV caches across GPU HBM, host DRAM, NVMe SSD, and cross-node RDMA so multi-agent fleets reuse prefilled prefixes at wire speed.",
    category: "cache-pinning",
    tools: ["multi-agent", "codex", "claude-code", "antigravity"],
    reduction_pct: 74,
    before_tokens_50t: 3500000,
    after_tokens_50t: 910000,
    cache_hit_gain_pct: 68,
    mechanism:
      "In multi-node or multi-agent coding clusters, evicting a 100k-token repository prefix from GPU VRAM forces expensive full prefill recomputation whenever another worker touches the same branch. novitalabs/pegaflow (Apache-2.0, 230 stars) builds a dedicated KV-cache storage tier combining GPU offloading, NVMe SSD persistence, and cross-node RDMA sharing so prefilled context blocks move across workers without recomputing attention.",
    rule_snippet: `# Tiered GPU/SSD/RDMA KV Cache Storage (novitalabs/pegaflow)
1. Deploy pegaflow from https://github.com/novitalabs/pegaflow (Apache-2.0) alongside your local or cluster LLM inference engines.
2. Configure tiered KV offloading (VRAM -> DRAM -> NVMe SSD) so paused agent sessions survive eviction without full prefill replay.
3. Enable cross-node RDMA KV sharing when running parallel subagent swarms against the same repository prefix.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/novitalabs/pegaflow (Apache-2.0, 230 stars: KV cache storage with GPU offloading, SSD caching, and cross-node RDMA sharing).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 166,
    created_at: "2027-01-01T12:11:00Z",
  },
  {
    slug: "hystax-optscale-kompressor-cache-safe-compression",
    title: "hystax/optscale-kompressor: Cut Codex & Claude Code API Bills 20%+ Without Cache Busts",
    tagline:
      "Trim redundant prompt bloat in Codex and Claude Code traffic by 20%+ while strictly preserving the cached prefix hash.",
    category: "cache-pinning",
    tools: ["codex", "claude-code", "cursor", "multi-agent"],
    reduction_pct: 30,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1680000,
    cache_hit_gain_pct: 44,
    mechanism:
      "Many naive prompt compressors rewrite earlier conversation turns on every request, accidentally invalidating the provider KV prefix cache and increasing total API spend instead of lowering it. hystax/optscale-kompressor (MIT, 106 stars) specifically targets Codex and Claude Code traffic with cache-prefix-aware compression that trims uncached tail bloat while leaving the cached prefix byte-identical, cutting API bills 20%+.",
    rule_snippet: `# Cache-Safe API Proxy Compression (hystax/optscale-kompressor)
1. Install optscale-kompressor from https://github.com/hystax/optscale-kompressor (MIT) in front of Codex or Claude Code API traffic.
2. Enforce prefix-immutability mode so only newly appended uncached turns and noisy tool tails are compressed.
3. Audit before/after cache-read ratio alongside total billed tokens to confirm net cost drops without cache-miss regressions.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/hystax/optscale-kompressor (MIT, 106 stars: cuts Codex and Claude Code API bills 20%+ without invalidating prompt prefix cache).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 162,
    created_at: "2027-01-01T12:12:00Z",
  },
  {
    slug: "helasaoudi-llm-inspector-vram-quant-htop",
    title: "helasaoudi/llm-inspector: htop for LLM Inference Showing Per-GB VRAM & Quant Savings",
    tagline:
      "Inspect exact per-GB VRAM allocation, KV-cache overhead, and real quantization memory savings in an htop-style terminal dashboard.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 55,
    before_tokens_50t: 2200000,
    after_tokens_50t: 990000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Misconfigured local LLM servers routinely waste gigabytes of VRAM on oversized activation buffers or suboptimal quantization splits, triggering OOM crashes or forced CPU offload that push developers back to cloud tokens. helasaoudi/llm-inspector (MIT, 80 stars) acts as an htop for LLM inference, breaking down exact per-GB VRAM allocation and real quantization savings so you right-size context length and KV cache cleanly.",
    rule_snippet: `# Per-GB VRAM & Quantization Inspector (helasaoudi/llm-inspector)
1. Run llm-inspector from https://github.com/helasaoudi/llm-inspector (MIT) while loading local coding models to audit exact per-GB VRAM splits.
2. Compare actual weights, KV-cache, and activation memory across quantization tiers before locking in max context length.
3. Tune batch slots and KV quantization using measured headroom so local inference stays 100% GPU-resident without cloud fallback.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/helasaoudi/llm-inspector (MIT, 80 stars: htop for LLM inference inspecting per-GB VRAM allocation and real quantization savings).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 158,
    created_at: "2027-01-01T12:13:00Z",
  },
  {
    slug: "rossoctl-context-guru-coding-agent-context-layer",
    title: "rossoctl/context-guru: Context Optimization Layer Lowering Agent Token Spend & Latency",
    tagline:
      "Insert a context optimization layer into AI coding agents to prune redundant context blocks and lower both token spend and latency.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2600000,
    after_tokens_50t: 936000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Long coding threads accumulate stale file snapshots, superseded diffs, and low-relevance search snippets that slow time-to-first-token and inflate every billing cycle. rossoctl/context-guru (Apache-2.0, 79 stars) operates as a dedicated context optimization layer for AI coding agents, shaping and deduplicating active context payloads to cut token spend and response latency simultaneously.",
    rule_snippet: `# Coding-Agent Context Optimization Layer (rossoctl/context-guru)
1. Integrate context-guru from https://github.com/rossoctl/context-guru (Apache-2.0) into your AI coding agent pipeline.
2. Deduplicate repeated file reads and prune superseded diff blocks before each prompt dispatch.
3. Track both token reduction and time-to-first-token latency improvements across 30+ turn feature branches.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/rossoctl/context-guru (Apache-2.0, 79 stars: context optimization layer for AI coding agents lowering token spend and latency).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 151,
    created_at: "2027-01-01T12:14:00Z",
  },
  {
    slug: "tejachavali-prefixwise-prompt-cache-miss-ledger",
    title: "tejachavali/prefixwise: Model-Agnostic Prompt-Cache Miss Ledger & Fix Verifier",
    tagline:
      "Diagnose exact prompt-cache miss boundaries across any model provider, price every miss in dollars, and verify fixes automatically.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2700000,
    after_tokens_50t: 1026000,
    cache_hit_gain_pct: 56,
    mechanism:
      "A single unstable tool-schema ordering change or injected timestamp silently turns a 90% cache-hit workflow into full-price uncached prefill across every provider. tejachavali/prefixwise (MIT, 41 stars) maintains a model-agnostic prompt-cache ledger that pinpoints the exact byte/token offset where prefixes diverge, prices each cache miss, and verifies that your patch restores high cache hit rates.",
    rule_snippet: `# Model-Agnostic Prompt-Cache Miss Ledger (tejachavali/prefixwise)
1. Connect prefixwise from https://github.com/tejachavali/prefixwise (MIT) to inspect multi-turn request prefixes across Anthropic, OpenAI, and Gemini sessions.
2. Review the priced miss ledger to locate the exact token boundary where dynamic headers, tool schemas, or volatile metadata broke prefix stability.
3. Re-run prefixwise verification after fixing the root cause to confirm cache-read ratio stays locked above 85%.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/tejachavali/prefixwise (MIT, 41 stars: model-agnostic ledger diagnosing prompt-cache misses, pricing each miss, and verifying fixes).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 149,
    created_at: "2027-01-01T12:15:00Z",
  },
  {
    slug: "meta-stone-meta-infer-pcie-long-context-engine",
    title: "Meta-Stone-AI/Meta-Infer: Hardware-Aware Long-Context LLM Engine on PCIe GPUs",
    tagline:
      "Run long-context LLM inference efficiently on standard PCIe GPUs using hardware-aware low-bit compute kernels.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 74,
    before_tokens_50t: 3200000,
    after_tokens_50t: 832000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Commodity multi-GPU workstations connected over PCIe (without NVLink) stall badly on long-context attention and tensor-parallel communication, making local repository-scale agents impractical. Meta-Stone-AI/Meta-Infer (Apache-2.0, 31 stars) pairs hardware-aware scheduling with low-bit compute kernels engineered specifically for PCIe GPUs so long-context agent sessions stay local at zero per-token cloud cost.",
    rule_snippet: `# PCIe GPU Long-Context Inference Engine (Meta-Stone-AI/Meta-Infer)
1. Deploy Meta-Infer from https://github.com/Meta-Stone-AI/Meta-Infer (Apache-2.0) on consumer or workstation PCIe GPU rigs.
2. Enable its low-bit compute and hardware-aware long-context scheduling to minimize PCIe synchronization bottlenecks.
3. Offload high-context repository reviews and multi-file analysis to the local PCIe server to preserve paid frontier quota.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/Meta-Stone-AI/Meta-Infer (Apache-2.0, 31 stars: hardware-aware long-context LLM inference engine on PCIe GPUs with low-bit compute).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 145,
    created_at: "2027-01-01T12:16:00Z",
  },
  {
    slug: "xukp20-agy-lens-antigravity-telemetry-sidecar",
    title: "xukp20/agy-lens: Local-First Antigravity Telemetry Sidecar & Prompt-Cache Observatory",
    tagline:
      "Monitor Antigravity Desktop sessions with a local-first telemetry sidecar featuring a live context gauge and prompt-cache observatory.",
    category: "reset-automation",
    tools: ["antigravity", "multi-agent"],
    reduction_pct: 56,
    before_tokens_50t: 2300000,
    after_tokens_50t: 1012000,
    cache_hit_gain_pct: 46,
    mechanism:
      "Multi-agent Antigravity sessions can quietly accumulate large tool outputs or experience prefix cache drops across subagent turns without surfacing per-turn economics. xukp20/agy-lens (MIT, 24 stars) runs as a local-first telemetry sidecar for Antigravity Desktop, giving you a real-time context fill gauge and prompt-cache hit observatory so you compact or branch at the exact optimal threshold.",
    rule_snippet: `# Local-First Antigravity Telemetry Sidecar (xukp20/agy-lens)
1. Install agy-lens from https://github.com/xukp20/agy-lens (MIT) alongside Antigravity Desktop with zero external telemetry upload.
2. Watch the live context fill gauge and trigger clean session handoffs before hitting high-cost context cliffs.
3. Use the prompt-cache observatory to verify that AGENTS.md edits, skill loads, and tool calls preserve high prefix reuse.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/xukp20/agy-lens (MIT, 24 stars: local-first Antigravity Desktop telemetry sidecar with live context gauge and prompt-cache observatory).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 144,
    created_at: "2027-01-01T12:17:00Z",
  },
  {
    slug: "altena-works-kumiko-runtime-polar-lattice-quant",
    title: "Altena-Works/kumiko-runtime: Cross-GPU Runtime for Polar-Coded Lattice Quant (1.5-8 bpw)",
    tagline:
      "Run Polar-Coded Lattice Quantized weights from 1.5 to 8.0 bpw across heterogeneous GPUs to unlock stronger local coding models.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 74,
    before_tokens_50t: 3100000,
    after_tokens_50t: 806000,
    cache_hit_gain_pct: 15,
    mechanism:
      "Ultra-low-bit scalar quantization destroys coding accuracy on syntax-sensitive refactors, forcing developers onto expensive cloud endpoints when VRAM is tight. Altena-Works/kumiko-runtime (MIT, 13 stars) provides a cross-GPU inference runtime for Polar-Coded Lattice Quantization spanning 1.5 to 8.0 bits per weight, retaining sharper weight fidelity per bit so larger local models fit comfortably on consumer GPUs.",
    rule_snippet: `# Polar-Coded Lattice Quantization Runtime (Altena-Works/kumiko-runtime)
1. Build kumiko-runtime from https://github.com/Altena-Works/kumiko-runtime (MIT) for your local GPU backend.
2. Load Polar-Coded Lattice Quantized checkpoints (1.5-8.0 bpw) matched to your available VRAM and accuracy target.
3. Route routine code generation, unit-test drafting, and lint-fix loops locally while saving frontier cloud tokens for architecture and final review.`,
    verification_note:
      "Verified Jan 1, 2027 via https://github.com/Altena-Works/kumiko-runtime (MIT, 13 stars: cross-GPU inference runtime for Polar-Coded Lattice Quantization 1.5-8.0 bpw).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 78,
    copies_count: 138,
    created_at: "2027-01-01T12:18:00Z",
  },
  {
    slug: "azakhary-unmotor-engineless-gamedev-mega-skill",
    title: "azakhary/unmotor: Engine-Less OSS Game-Dev Mega-Skill Routing Agents to Free Tools",
    tagline:
      "Route coding agents across tested free CLI and code-first game-dev tools instead of burning tokens wrestling proprietary engine editors.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2500000,
    after_tokens_50t: 950000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Coding agents waste enormous token budgets trying to manipulate GUI-heavy proprietary game engine scene files, binary prefabs, and opaque project metadata. azakhary/unmotor (MIT, https://unmotor.dev) packages an engine-less open-source game-dev mega-skill that routes agents deterministically across tested free code-first libraries, asset pipelines, and headless build verifiers.",
    rule_snippet: `# Engine-Less OSS Game-Dev Mega-Skill (azakhary/unmotor)
1. Install or reference the unmotor mega-skill from https://github.com/azakhary/unmotor (MIT, docs at https://unmotor.dev).
2. Route 2D/3D game prototypes and expiring-quota game-dev bounties through its tested free CLI and code-first toolchains instead of GUI-bound engine editors.
3. Pair deterministic asset generation and automated headless smoke checks to ship playable builds in a single bounded quota sprint.`,
    verification_note:
      "Verified Jan 1, 2027 via bookmark: https://unmotor.dev and https://github.com/azakhary/unmotor (MIT: engine-less OSS game-dev mega-skill routing coding agents across tested free tools).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 164,
    created_at: "2027-01-01T12:19:00Z",
  },
  {
    slug: "graphify-labs-graphify-local-ast-knowledge-graph",
    title: "Graphify-Labs/graphify: Deterministic Local AST Knowledge-Graph Skill",
    tagline:
      "Query a deterministic local AST knowledge graph instead of burning 70%+ of context on blind multi-file reads and recursive grep.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 76,
    before_tokens_50t: 3100000,
    after_tokens_50t: 744000,
    cache_hit_gain_pct: 32,
    mechanism:
      "Exploratory coding turns routinely burn tens of thousands of input tokens reading unrelated files to reconstruct call graphs, symbol ownership, and module boundaries. Graphify-Labs/graphify (Apache-2.0, 168.5k stars) builds a deterministic local AST knowledge graph skill so agents resolve exact callers, callees, and impacted files before opening a single bounded slice.",
    rule_snippet: `# Deterministic Local AST Knowledge-Graph Skill (Graphify-Labs/graphify)
1. Install graphify from https://github.com/Graphify-Labs/graphify (Apache-2.0) and index your repository AST locally.
2. Require coding agents to query the local knowledge graph for symbol definitions, call paths, and impact radius before calling file-read tools.
3. Read only the exact AST-verified line ranges returned by graphify to eliminate blind directory traversal and repeated full-file dumps.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/Graphify-Labs/graphify (Apache-2.0, 168.5k stars: deterministic local AST knowledge-graph skill slashing blind file reads).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 96,
    copies_count: 248,
    created_at: "2027-01-02T16:01:00Z",
  },
  {
    slug: "farion1231-cc-switch-rust-multi-harness-manager",
    title: "farion1231/cc-switch: Cross-Platform Rust Multi-Harness Provider Manager",
    tagline:
      "Switch providers and quota pools across Claude Code, Codex, OpenCode, and DeepSeek Harness from one native Rust desktop assistant.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2600000,
    after_tokens_50t: 1092000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Staying pinned to a single frontier provider during rate-limit cliffs or routine boilerplate tasks wastes expensive subscription quota and stalls long coding sessions. farion1231/cc-switch (MIT, 165.8k stars) is a cross-platform Rust desktop assistant that centrally manages provider endpoints, keys, and profiles across Claude Code, Codex, OpenCode, and DeepSeek Harness for instant cost-tier failover.",
    rule_snippet: `# Cross-Platform Multi-Harness Provider Switcher (farion1231/cc-switch)
1. Install cc-switch from https://github.com/farion1231/cc-switch (MIT) to unify provider profiles across Claude Code, Codex, OpenCode, and DeepSeek Harness.
2. Configure a frontier profile for architecture/debugging and a low-cost or local profile for mechanical edits and test scaffolding.
3. Switch active harness profiles cleanly between tasks without manually editing config files or leaking stale provider headers.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/farion1231/cc-switch (MIT, 165.8k stars: cross-platform Rust desktop assistant managing Claude Code, Codex, OpenCode, and DeepSeek Harness providers).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 95,
    copies_count: 236,
    created_at: "2027-01-02T16:02:00Z",
  },
  {
    slug: "justvugg-colibri-hierarchical-c-moe-engine",
    title: "JustVugg/colibri: Hierarchical C MoE Inference Engine Across GPU/RAM/NVMe",
    tagline:
      "Serve frontier MoE models locally across tiered GPU VRAM, system RAM, and NVMe storage with a lean hierarchical C engine.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 78,
    before_tokens_50t: 3400000,
    after_tokens_50t: 748000,
    cache_hit_gain_pct: 20,
    mechanism:
      "Frontier sparse MoE checkpoints exceed single-workstation VRAM even though only a tiny fraction of expert weights activate per token. JustVugg/colibri (Apache-2.0, 58.2k stars) implements a hierarchical C inference engine that tiers hot experts in GPU VRAM, warm experts in host RAM, and cold experts on NVMe so local workstations run frontier MoE coding turns at zero marginal API cost.",
    rule_snippet: `# Hierarchical GPU/RAM/NVMe C MoE Engine (JustVugg/colibri)
1. Build colibri from https://github.com/JustVugg/colibri (Apache-2.0) on your multi-tier GPU + RAM + NVMe workstation.
2. Pin shared attention layers and hot routing experts in VRAM while streaming cold MoE experts from RAM and NVMe.
3. Route bulk repository analysis, refactoring drafts, and local test-fix iterations to colibri to preserve paid cloud token caps.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/JustVugg/colibri (Apache-2.0, 58.2k stars: hierarchical C inference engine for frontier MoE models across GPU, RAM, and NVMe).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 93,
    copies_count: 214,
    created_at: "2027-01-02T16:03:00Z",
  },
  {
    slug: "jundot-omlx-apple-silicon-mlx-ssd-cache-server",
    title: "jundot/omlx: Apple Silicon MLX Server with Continuous Batching & SSD KV Cache",
    tagline:
      "Run multi-agent local coding workloads on Apple Silicon with continuous batching and persistent SSD prompt/KV caching.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 75,
    before_tokens_50t: 3200000,
    after_tokens_50t: 800000,
    cache_hit_gain_pct: 38,
    mechanism:
      "Vanilla single-stream local servers serialize parallel subagent calls and discard computed KV prefixes between sessions, forcing slow re-prefills that push developers back to paid cloud APIs. jundot/omlx (Apache-2.0, 26.7k stars) delivers an Apple Silicon MLX inference server with continuous batching and SSD-backed prefix caching so parallel coding agents stay fast and local.",
    rule_snippet: `# Apple Silicon MLX Server with Continuous Batching & SSD Cache (jundot/omlx)
1. Install and start oMLX from https://github.com/jundot/omlx (Apache-2.0) on your Apple Silicon Mac.
2. Enable continuous batching and SSD KV prefix caching so parallel subagents share warm repository prefixes across turns.
3. Point secondary coding scouts, lint-fix loops, and summarization agents at your local oMLX endpoint to slash paid cloud token burn.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/jundot/omlx (Apache-2.0, 26.7k stars: Apple Silicon MLX inference server with continuous batching and SSD caching).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 91,
    copies_count: 198,
    created_at: "2027-01-02T16:04:00Z",
  },
  {
    slug: "maximhq-bifrost-go-llm-mcp-gateway-code-mode",
    title: "maximhq/bifrost: Sub-200us Go LLM/MCP Gateway with Semantic Cache & Code Mode",
    tagline:
      "Enforce token budgets, semantic caching, and MCP Code Mode across all LLM and MCP traffic with under 200us Go gateway overhead.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2900000,
    after_tokens_50t: 928000,
    cache_hit_gain_pct: 48,
    mechanism:
      "Uncontrolled multi-agent fleets repeatedly invoke identical prompts and dump verbose MCP tool schemas into every request without hard budget guardrails. maximhq/bifrost (Apache-2.0, 10.8k stars) is a Go unified LLM and MCP gateway adding under 200 microseconds of overhead while providing semantic response caching, hard per-key token budgets, and MCP Code Mode to collapse multi-tool round trips.",
    rule_snippet: `# Go Unified LLM & MCP Gateway with Code Mode (maximhq/bifrost)
1. Deploy bifrost from https://github.com/maximhq/bifrost (Apache-2.0) as the unified gateway in front of your LLM providers and MCP servers.
2. Enable semantic caching for repeated lookup/classification calls and set explicit per-agent token budgets to block runaway loops.
3. Turn on MCP Code Mode so agents compose multi-step tool chains in code instead of burning full context round trips per tool call.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/maximhq/bifrost (Apache-2.0, 10.8k stars: Go unified LLM/MCP gateway with <200us overhead, semantic caching, budgets, and MCP Code Mode).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 89,
    copies_count: 186,
    created_at: "2027-01-02T16:05:00Z",
  },
  {
    slug: "samanhappy-mcphub-self-hosted-mcp-control-plane",
    title: "samanhappy/mcphub: Self-Hosted MCP Gateway & Multi-Server Fleet Control Plane",
    tagline:
      "Consolidate sprawling MCP servers behind one self-hosted control plane with scoped server groups so agents load only needed tools.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2500000,
    after_tokens_50t: 950000,
    cache_hit_gain_pct: 30,
    mechanism:
      "Attaching a dozen individual MCP servers directly to every IDE and CLI client inflates every prompt prefix with thousands of unused JSON schemas and creates inconsistent tool availability across agents. samanhappy/mcphub (Apache-2.0, 3k stars) runs a self-hosted MCP gateway and fleet control plane that groups servers into minimal task-scoped bundles.",
    rule_snippet: `# Self-Hosted MCP Fleet Control Plane (samanhappy/mcphub)
1. Deploy mcphub from https://github.com/samanhappy/mcphub (Apache-2.0) to centralize your multi-server MCP fleet.
2. Partition tools into lean task-specific server groups (for example, coding-core vs docs-only) instead of exposing every MCP server globally.
3. Point each agent workspace at its minimal mcphub group endpoint to trim static tool-schema tax on every turn.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/samanhappy/mcphub (Apache-2.0, 3k stars: self-hosted MCP gateway and control plane for multi-server MCP fleets).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 172,
    created_at: "2027-01-02T16:06:00Z",
  },
  {
    slug: "helldez-bigmoeonedge-lossless-llamacpp-streaming",
    title: "Helldez/BigMoeOnEdge: Lossless Adaptive Streaming for RAM-Exceeding MoE on llama.cpp",
    tagline:
      "Run frontier MoE models larger than total system RAM on llama.cpp via lossless adaptive expert streaming instead of paying cloud API rates.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 76,
    before_tokens_50t: 3300000,
    after_tokens_50t: 792000,
    cache_hit_gain_pct: 18,
    mechanism:
      "When a frontier MoE model slightly exceeds host RAM, naive mmap thrashing collapses decode speed and forces developers back to metered cloud endpoints. Helldez/BigMoeOnEdge (Apache-2.0, 1.7k stars) adds a lossless adaptive streaming optimizer on top of llama.cpp that schedules expert loads intelligently so oversized MoE models stay usable on edge workstations.",
    rule_snippet: `# Lossless Adaptive MoE Streaming on llama.cpp (Helldez/BigMoeOnEdge)
1. Install BigMoeOnEdge from https://github.com/Helldez/BigMoeOnEdge (Apache-2.0) alongside your llama.cpp setup.
2. Enable lossless adaptive expert streaming when serving MoE checkpoints larger than available VRAM + RAM.
3. Offload overnight refactoring, code review, and batch test generation to your local llama.cpp MoE endpoint at zero marginal token cost.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/Helldez/BigMoeOnEdge (Apache-2.0, 1.7k stars: lossless adaptive streaming optimizer running frontier MoE larger than RAM on llama.cpp).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 85,
    copies_count: 168,
    created_at: "2027-01-02T16:07:00Z",
  },
  {
    slug: "karanb192-awesome-claude-code-mods-audited-index",
    title: "karanb192/awesome-claude-code-mods: Permission-Audited Index of 10k+ Mods & Cache Warmers",
    tagline:
      "Adopt permission-audited Claude Code token meters, hooks, and prompt-cache warmers without risking supply-chain bloat or secret leaks.",
    category: "reset-automation",
    tools: ["claude-code", "multi-agent"],
    reduction_pct: 54,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1104000,
    cache_hit_gain_pct: 42,
    mechanism:
      "Ad-hoc Claude Code plugins and hooks often inject noisy status payloads, request over-broad shell permissions, or silently break prefix caching. karanb192/awesome-claude-code-mods (CC0-1.0, 1.2k stars) curates a permission-audited catalog of 10,000+ Claude Code mods, token meters, and cache warmers so you can pick minimal, verified efficiency tooling.",
    rule_snippet: `# Permission-Audited Claude Code Mods & Cache Warmers (karanb192/awesome-claude-code-mods)
1. Browse https://github.com/karanb192/awesome-claude-code-mods (CC0-1.0) before installing third-party hooks, meters, or cache warmers.
2. Filter specifically for audited low-permission token meters and cache-warming utilities that do not mutate static system prefixes.
3. Audit your active hook list monthly and remove any mod that adds verbose stdout to turn context.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/karanb192/awesome-claude-code-mods (CC0-1.0, 1.2k stars: permission-audited index of 10,000+ Claude Code mods, meters, and cache warmers).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 84,
    copies_count: 162,
    created_at: "2027-01-02T16:08:00Z",
  },
  {
    slug: "zach0028-oxil-rust-metal4-zero-cold-start-engine",
    title: "zach0028/oxil: Pure Rust + Direct Metal 4 Zero-Cold-Start Engine (MLX/FITQ/GGUF v3)",
    tagline:
      "Eliminate local model cold-start lag on Apple Silicon with a pure Rust Direct Metal 4 engine supporting MLX, FITQ, and GGUF v3.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 74,
    before_tokens_50t: 3100000,
    after_tokens_50t: 806000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Multi-second Python runtime startup and weight-loading delays discourage developers from routing short, frequent agent calls to local models. zach0028/oxil (Apache-2.0, 406 stars) is a pure Rust + Direct Metal 4 inference engine engineered for zero-cold-start execution across MLX, FITQ, and GGUF v3 checkpoints so quick coding subtasks stay instant and free.",
    rule_snippet: `# Pure Rust + Direct Metal 4 Zero-Cold-Start Engine (zach0028/oxil)
1. Build oxil from https://github.com/zach0028/oxil (Apache-2.0) on Apple Silicon for native Rust + Direct Metal 4 inference.
2. Load your preferred MLX, FITQ, or GGUF v3 coding checkpoint with zero-cold-start responsiveness.
3. Route fast commit-message drafting, diff summarization, and unit-test boilerplate to oxil instead of burning frontier cloud tokens.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/zach0028/oxil (Apache-2.0, 406 stars: pure Rust + Direct Metal 4 zero-cold-start engine supporting MLX, FITQ, and GGUF v3).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 83,
    copies_count: 158,
    created_at: "2027-01-02T16:09:00Z",
  },
  {
    slug: "btsouth-toolport-rust-agent-audit-mcp-gateway",
    title: "btsouth/toolport: Cross-Agent Rust CLI & Local MCP Gateway for Config Drift & Token Audits",
    tagline:
      "Audit cross-agent configs, skill drift, and per-tool token usage while consolidating local MCP servers through one Rust CLI gateway.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 58,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1050000,
    cache_hit_gain_pct: 28,
    mechanism:
      "Developers running multiple coding agents accumulate drifted MCP configs, duplicate skill files, and forgotten background servers that silently tax every session. btsouth/toolport (MIT, 255 stars) pairs a cross-agent Rust CLI with a local MCP gateway to audit agent configs, catch skill drift, and expose token usage hotspots in one place.",
    rule_snippet: `# Cross-Agent Config Drift & Local MCP Gateway (btsouth/toolport)
1. Install toolport from https://github.com/btsouth/toolport (MIT) across your Claude Code, Codex, Cursor, and Antigravity workspaces.
2. Run regular config and skill drift audits to eliminate duplicate MCP definitions and bloated global skill loads.
3. Inspect toolport token usage reports weekly to prune low-value MCP servers from your hot coding profile.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/btsouth/toolport (MIT, 255 stars: cross-agent Rust CLI and local MCP gateway auditing agent configs, drift, skills, and token usage).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 82,
    copies_count: 154,
    created_at: "2027-01-02T16:10:00Z",
  },
  {
    slug: "rodolfonavarro-token-meter-preflight-cost-cli",
    title: "RodolfoNavarro4251/token-meter: Zero-Dep Preflight Token & Cost Estimator CLI",
    tagline:
      "Measure exact token counts and projected API costs across GPT, Claude, and Gemini from the terminal before dispatching large prompts.",
    category: "reset-automation",
    tools: ["claude-code", "codex", "antigravity", "cursor", "web-chat"],
    reduction_pct: 48,
    before_tokens_50t: 2100000,
    after_tokens_50t: 1092000,
    cache_hit_gain_pct: 16,
    mechanism:
      "Blindly pasting large log files, JSON dumps, or diff bundles into an agent session triggers surprise context cliffs and unnecessary frontier model spend. RodolfoNavarro4251/token-meter (MIT, 139 stars) is a zero-dependency CLI that estimates token counts and dollar costs across GPT, Claude, and Gemini prior to dispatch so you trim payloads first.",
    rule_snippet: `# Preflight Token & Cost Estimator CLI (RodolfoNavarro4251/token-meter)
1. Install token-meter from https://github.com/RodolfoNavarro4251/token-meter (MIT) as a zero-dependency preflight CLI.
2. Pipe candidate prompt bundles, logs, or context packs through token-meter to check GPT, Claude, and Gemini token/cost estimates before sending.
3. Enforce a preflight cap (for example <=8k tokens per pasted artifact) and slice or summarize anything above threshold.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/RodolfoNavarro4251/token-meter (MIT, 139 stars: zero-dep CLI estimating token counts and API costs across GPT, Claude, and Gemini before sending).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 150,
    created_at: "2027-01-02T16:11:00Z",
  },
  {
    slug: "farrashaykar-anywheremcp-rust-scoped-mcp-gateway",
    title: "farrashaykar/AnywhereMCP: Rust Self-Hosted Scoped MCP Gateway with Approvals & Audit Logs",
    tagline:
      "Expose tightly scoped dev-machine MCP capabilities with explicit approvals and audit logs instead of broad high-noise toolsets.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2400000,
    after_tokens_50t: 960000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Broad, unscoped MCP tool exposures both enlarge prompt-schema overhead and let runaway agent loops execute expensive or unintended remote commands. farrashaykar/AnywhereMCP (MIT, 118 stars) is a Rust self-hosted MCP gateway providing scoped dev-machine access, human-in-the-loop approvals, and full audit logs so agents only see authorized, minimal tools.",
    rule_snippet: `# Scoped Rust Self-Hosted MCP Gateway (farrashaykar/AnywhereMCP)
1. Deploy AnywhereMCP from https://github.com/farrashaykar/AnywhereMCP (MIT) to gate dev-machine MCP access for remote or local agents.
2. Define minimal per-workspace tool scopes so each agent session loads only the exact tools required for its task.
3. Require explicit approval gates on destructive or high-output commands and review audit logs to catch repetitive tool-call waste.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/farrashaykar/AnywhereMCP (MIT, 118 stars: Rust self-hosted MCP gateway with scoped dev-machine access, approvals, and audit logs).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 146,
    created_at: "2027-01-02T16:12:00Z",
  },
  {
    slug: "ashanpicture-narrowband-stdio-mcp-schema-slimmer",
    title: "ashanpicture-hue/narrowband: Drop-In Stdio MCP Proxy Slimming Schemas & Bounding Responses",
    tagline:
      "Wrap any verbose stdio MCP server with a drop-in proxy that strips bloated tool schemas and bounds oversized responses before they hit context.",
    category: "mcp-hygiene",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2600000,
    after_tokens_50t: 884000,
    cache_hit_gain_pct: 36,
    mechanism:
      "Third-party stdio MCP servers frequently ship verbose parameter descriptions and return multi-megabyte JSON payloads that immediately poison the conversation context window. ashanpicture-hue/narrowband (MIT, 67 stars) acts as a drop-in stdio MCP proxy that compacts bloated tool schemas on startup and caps oversized tool responses deterministically.",
    rule_snippet: `# Drop-In Stdio MCP Schema & Response Proxy (ashanpicture-hue/narrowband)
1. Install narrowband from https://github.com/ashanpicture-hue/narrowband (MIT) and wrap verbose stdio MCP server commands in your agent config.
2. Enable schema slimming to cut static per-turn tool declaration tokens without changing tool signatures.
3. Configure strict response byte/token bounds so oversized JSON dumps are truncated cleanly before polluting the KV cache.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/ashanpicture-hue/narrowband (MIT, 67 stars: drop-in stdio MCP proxy slimming bloated tool schemas and bounding oversized responses).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 144,
    created_at: "2027-01-02T16:13:00Z",
  },
  {
    slug: "catonooka-nefon-exl3-4bpw-cuda-photon-dfly2",
    title: "catonooka/nefon: Standalone EXL3 4bpw CUDA Engine for Qwen4-35B-A3B on 24GB GPU",
    tagline:
      "Run Qwen4-35B-A3B on a single 24GB CUDA GPU with EXL3 4bpw weights, PHOTON prefill, and DFly2 speculative decoding.",
    category: "model-routing",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 76,
    before_tokens_50t: 3200000,
    after_tokens_50t: 768000,
    cache_hit_gain_pct: 22,
    mechanism:
      "A single 24GB consumer GPU can handle the vast majority of interactive coding turns if prefill latency and decode throughput stay snappy at high weight quality. catonooka/nefon (MIT, 51 stars) is a standalone EXL3 4bpw CUDA engine built for Qwen4-35B-A3B on 24GB GPUs, combining PHOTON fast prefill with DFly2 speculative decoding to replace paid cloud turns.",
    rule_snippet: `# Standalone EXL3 4bpw CUDA Engine (catonooka/nefon)
1. Build nefon from https://github.com/catonooka/nefon (MIT) on a 24GB CUDA GPU workstation.
2. Serve Qwen4-35B-A3B EXL3 4bpw with PHOTON prefill and DFly2 speculative decoding enabled for high-throughput local coding.
3. Route routine code generation, refactoring, and test-fix loops to nefon while reserving cloud frontier quota for hardest design steps.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/catonooka/nefon (MIT, 51 stars: standalone EXL3 4bpw CUDA engine for Qwen4-35B-A3B on 24GB GPU with PHOTON prefill and DFly2 spec decode).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 80,
    copies_count: 142,
    created_at: "2027-01-02T16:14:00Z",
  },
  {
    slug: "zackruce-antigravity-token-guard-5layer-cache",
    title: "zackruce/antigravity-token-guard: 5-Layer Zero-Quality-Loss Token & Cache Pipeline",
    tagline:
      "Apply a 5-layer zero-quality-loss token-saving and prompt-cache pipeline tuned specifically for Google Antigravity workspaces.",
    category: "cache-pinning",
    tools: ["antigravity", "multi-agent"],
    reduction_pct: 68,
    before_tokens_50t: 2800000,
    after_tokens_50t: 896000,
    cache_hit_gain_pct: 58,
    mechanism:
      "Multi-turn Google Antigravity sessions lose huge amounts of cached prefix value when workspace context, tool outputs, and instruction layers drift across turns without structured guardrails. zackruce/antigravity-token-guard (MIT, 46 stars) implements a 5-layer zero-quality-loss token-saving and prompt-cache preservation pipeline tailored to Antigravity.",
    rule_snippet: `# 5-Layer Antigravity Token & Cache Pipeline (zackruce/antigravity-token-guard)
1. Configure antigravity-token-guard from https://github.com/zackruce/antigravity-token-guard (MIT) in your Antigravity workspace.
2. Enable all 5 zero-quality-loss layers: static prefix pinning, bounded tool output guards, redundant read deduplication, cache-safe turn hygiene, and session telemetry.
3. Verify sustained prompt-cache hit rates across 30+ turn multi-agent coding runs without degrading reasoning accuracy.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/zackruce/antigravity-token-guard (MIT, 46 stars: 5-layer zero-quality-loss token-saving and prompt-cache pipeline for Google Antigravity).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 81,
    copies_count: 148,
    created_at: "2027-01-02T16:15:00Z",
  },
  {
    slug: "raysnows-dsh-live-compact-x-prefix-safe-compaction",
    title: "Raysnows/dsh-live-compact-x: Prefix-Cache-Friendly Live Compaction with Recallable History",
    tagline:
      "Compact long coding threads without busting the KV prefix cache while keeping pruned history searchable and recallable on demand.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2700000,
    after_tokens_50t: 972000,
    cache_hit_gain_pct: 54,
    mechanism:
      "Naive mid-session history rewrites invalidate the entire upstream prompt prefix cache and erase subtle earlier decisions, forcing expensive re-reads and re-prefills. Raysnows/dsh-live-compact-x (MIT, 13 stars) provides a prefix-cache-friendly live context compaction plugin that preserves cache boundaries while archiving compacted turns into searchable, recallable history.",
    rule_snippet: `# Prefix-Cache-Friendly Live Compaction (Raysnows/dsh-live-compact-x)
1. Install dsh-live-compact-x from https://github.com/Raysnows/dsh-live-compact-x (MIT) into your coding harness.
2. Trigger cache-friendly live compaction at clean milestone boundaries so static prefix hashes remain warm.
3. Recall exact prior error traces or design decisions from the searchable archive on demand instead of keeping raw logs pinned in active context.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/Raysnows/dsh-live-compact-x (MIT, 13 stars: prefix-cache-friendly live context compaction plugin with searchable/recallable history).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 138,
    created_at: "2027-01-02T16:16:00Z",
  },
  {
    slug: "vihaanj4ck-vexel-cache-safe-proxy-spam-sweeper",
    title: "vihaanj4ck/vexel: Cache-Safe Local Proxy for Cache-Break Detection & Terminal Spam Sweeping",
    tagline:
      "Catch prompt-cache breaks and runaway subagents in real time while sweeping noisy terminal spam to disk before it bloats context.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 66,
    before_tokens_50t: 2800000,
    after_tokens_50t: 952000,
    cache_hit_gain_pct: 56,
    mechanism:
      "Silent prefix mutations, looping subagents, and 10,000-line test/build stdout dumps are the three fastest ways to burn an entire coding quota in minutes. vihaanj4ck/vexel (MIT, 6 stars) runs a cache-safe local proxy that detects prompt-cache breaks, flags runaway subagents, and sweeps verbose terminal spam to disk with concise pointers.",
    rule_snippet: `# Cache-Safe Local Proxy & Terminal Spam Sweeper (vihaanj4ck/vexel)
1. Route your coding agent traffic through vexel from https://github.com/vihaanj4ck/vexel (MIT).
2. Monitor real-time prompt-cache break alerts and runaway subagent detectors to stop quota-burning loops immediately.
3. Let vexel sweep oversized terminal logs to disk and return bounded file pointers + tail summaries to the model.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/vihaanj4ck/vexel (MIT, 6 stars: cache-safe local proxy detecting prompt-cache breaks, runaway subagents, and sweeping terminal spam to disk).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 136,
    created_at: "2027-01-02T16:17:00Z",
  },
  {
    slug: "campfireshuffle-pi-siesta-pre-ttl-idle-compaction",
    title: "campfireshuffle/pi-siesta: Pre-TTL Idle Compaction from Warm Prompt Cache",
    tagline:
      "Summarize idle coding sessions directly from the warm prompt cache right before cache TTL expiry so resuming costs 10x less.",
    category: "cache-pinning",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 62,
    before_tokens_50t: 2600000,
    after_tokens_50t: 988000,
    cache_hit_gain_pct: 60,
    mechanism:
      "Stepping away from a 120k-token session for 6 minutes lets the 5-minute prompt cache TTL expire, forcing the very next turn or manual compaction to pay 100% uncached prefill pricing. campfireshuffle/pi-siesta (MIT, 6 stars) triggers idle compaction right before TTL expiration so the summary reads cheaply from the still-warm cache.",
    rule_snippet: `# Pre-TTL Warm-Cache Idle Compaction (campfireshuffle/pi-siesta)
1. Install pi-siesta from https://github.com/campfireshuffle/pi-siesta (MIT) alongside your coding agent session runner.
2. Set the idle compaction timer just inside your provider prompt-cache TTL window (for example at ~4m15s for a 5m TTL).
3. When you return after a break, resume from the freshly compacted checkpoint instead of paying cold full-context prefill.`,
    verification_note:
      "Verified Jan 2, 2027 via https://github.com/campfireshuffle/pi-siesta (MIT, 6 stars: idle compaction summarizing directly from warm prompt cache right before TTL expiry).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 79,
    copies_count: 135,
    created_at: "2027-01-02T16:18:00Z",
  },
  {
    slug: "cloudflare-computer-durable-object-agent-workspace",
    title: "cloudflare/computer: Persistent Durable Object Workspace & Shell Backend for AI Agents",
    tagline:
      "Give AI agents a persistent Durable Object filesystem and shell via @cloudflare/computer instead of re-bootstrapping ephemeral sandboxes.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "antigravity", "multi-agent"],
    reduction_pct: 60,
    before_tokens_50t: 2500000,
    after_tokens_50t: 1000000,
    cache_hit_gain_pct: 26,
    mechanism:
      "Ephemeral agent sandboxes force models to burn repeated setup turns re-cloning repos, reinstalling dependencies, and rediscovering workspace state after every pause. cloudflare/computer (MIT, 11.6k stars) provides @cloudflare/computer, a persistent Durable Object workspace and shell backend so agents resume stateful environments with minimal setup tokens.",
    rule_snippet: `# Persistent Durable Object Agent Workspace (cloudflare/computer)
1. Provision a persistent agent workspace using @cloudflare/computer from https://github.com/cloudflare/computer (MIT).
2. Keep repo checkouts, dependency caches, and build artifacts resident inside the Durable Object workspace across turns and parallel workers.
3. Eliminate redundant bootstrap/install tool calls so agent token budgets go strictly into editing, testing, and shipping code.`,
    verification_note:
      "Verified Jan 2, 2027 via bookmark: https://github.com/cloudflare/computer (MIT, 11.6k stars: @cloudflare/computer persistent Durable Object workspace and shell backend for AI agents).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 88,
    copies_count: 182,
    created_at: "2027-01-02T16:19:00Z",
  },
  {
    slug: "google-gemini-api-cli-multimodal-deep-research",
    title: "google-gemini/gemini-api-cli: Official CLI for Multimodal Generation & Deep Research",
    tagline:
      "Offload image/audio/video generation, transcription, and Deep Research from coding agents via one lightweight official Gemini CLI.",
    category: "parallel-batching",
    tools: ["claude-code", "codex", "antigravity", "cursor", "multi-agent"],
    reduction_pct: 64,
    before_tokens_50t: 2600000,
    after_tokens_50t: 936000,
    cache_hit_gain_pct: 24,
    mechanism:
      "Stuffing raw audio, video frames, or sprawling multi-page web research into a primary coding-agent context burns massive token budgets and pollutes code-editing focus. google-gemini/gemini-api-cli (Apache-2.0, 6.5k stars) lets coding agents shell out directly to Gemini multimodal generation, transcription, and background Deep Research and ingest only compact output artifacts.",
    rule_snippet: `# Official Gemini API CLI for Coding Agents (google-gemini/gemini-api-cli)
1. Install gemini-api from https://github.com/google-gemini/gemini-api-cli (Apache-2.0) in your agent shell environment.
2. Shell out media transcription, image/video generation, and multi-source Deep Research via CLI instead of attaching heavy raw blobs to the coding thread.
3. Save structured outputs to local files and read only the concise summary needed for your implementation step.`,
    verification_note:
      "Verified Jan 2, 2027 via bookmark: https://github.com/google-gemini/gemini-api-cli (Apache-2.0, 6.5k stars: official Google Gemini API CLI for multimodal generation, transcription, and Deep Research from coding agents).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 87,
    copies_count: 176,
    created_at: "2027-01-02T16:20:00Z",
  },
  {
    slug: "poteto-hardware-limits-hot-path-perf-prompt",
    title: "Hardware-Limits Hot-Path Performance Prompt (@poteto Pattern)",
    tagline:
      "Compute real hardware limits in bandwidth, cycles, cores, and frame time, reject premature caches, and keep only measured hot-path gains.",
    category: "context-diet",
    tools: ["claude-code", "codex", "antigravity", "cursor", "web-chat"],
    reduction_pct: 58,
    before_tokens_50t: 2400000,
    after_tokens_50t: 1008000,
    cache_hit_gain_pct: 22,
    mechanism:
      "Unconstrained performance prompts cause coding agents to spin for 20+ turns adding speculative caches, redundant abstractions, and unmeasured micro-tweaks that bloat both code and context. The @poteto Jan 1 Hardware-Limits Hot-Path Performance Prompt forces agents to compute exact physical bounds (memory bandwidth, CPU cycles, core count, frame time), reject workarounds until the hot path is genuinely fast, keep only benchmark-verified gains, and leave cold bugfixes dead simple.",
    rule_snippet: `# Hardware-Limits Hot-Path Performance Prompt (@poteto Jan 1 Pattern)
1. Compute the hardware ceiling first: memory bandwidth (GB/s), CPU/GPU cycles per item, available cores, and target frame/latency budget.
2. Reject speculative caches, memoization layers, or workarounds until the core hot-path algorithm and data layout approach the hardware limit.
3. Benchmark every change, keep ONLY measured wins, revert zero-gain complexity immediately, and keep cold-path bugfixes minimal and simple.`,
    verification_note:
      "Verified Jan 2, 2027 via X bookmark (@poteto Jan 1, 2027 Hardware-Limits Hot-Path Performance Prompt pattern: compute hardware limits, reject workarounds until fast, iterate to bounds, keep only measured gains while leaving cold bugfixes simple).",
    author_handle: "@advancedsuperintelligence",
    status: "verified",
    votes_count: 86,
    copies_count: 174,
    created_at: "2027-01-02T16:21:00Z",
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

export const SEED_ARTIFACTS: WebArtifact[] = [
  {
    id: "art-sidon-knapsack-01",
    title: "Sidon B2 Set Difference & Quadratic Bound Lemmas (Lean 4 Zero-Sorry Proof)",
    bounty_slug: "openbounds-lean4-lower-bound-construction",
    artifact_kind: "lean4",
    source_client: "Gemini Web (15-Min Pre-Reset Sandbox Sprint)",
    model_name: "Gemini 4 Carbon (Web)",
    builder_handle: "@advancedsuperintelligence",
    tokens_utilized: 312000,
    content: `/-
Copyright (c) 2026 OpenBounds Contributors (@advancedsuperintelligence).
Released under CC0-1.0 Public Domain / 0BSD.
Module: OpenBounds.SidonDifferenceBounds
Bounty Category: formal-math (Erdos-Turan / Sidon B_2 Sequence Structural Lemmas)
Sprint Summary: Generated during a real 15-minute pre-reset Gemini Web 12:30 PM countdown sprint
  alongside the 0/1 Dynamic Programming Knapsack Completion-Probability Router.
Verification Gate: \`lean docs/lean4/SidonDifferenceBounds.lean\` -> 0 errors, 0 warnings, 0 \`sorry\` axioms.
-/

namespace OpenBounds.Sidon

/--
A predicate \`IsSidon S\` on an integer subset (represented as a membership predicate \`Int -> Prop\`)
asserts the classic Erdos-Turan \`B_2\` property: whenever \`a + b = c + d\` with \`a, b, c, d\` in \`S\`,
the unordered pair \`{a, b}\` equals \`{c, d}\`.
-/
def IsSidon (S : Int -> Prop) : Prop :=
  forall {a b c d : Int},
    S a -> S b -> S c -> S d ->
    a + b = c + d ->
    (a = c /\\ b = d) \\/ (a = d /\\ b = c)

/--
**Lemma 1 (Sidon Non-Zero Difference Injectivity):**
In any Sidon set \`S\`, every non-zero directed difference \`a - b\` (\`a != b\`) uniquely determines
both \`a\` and \`b\`. That is, if \`a - b = c - d\` and \`a != b\` for \`a, b, c, d\` in \`S\`, then \`a = c\` and \`b = d\`.
-/
theorem sidon_sub_eq_imp_eq {S : Int -> Prop} (hS : IsSidon S)
    {a b c d : Int} (ha : S a) (hb : S b) (hc : S c) (hd : S d)
    (hne : a ≠ b) (hdiff : a - b = c - d) :
    a = c /\\ b = d := by
  have hsum : a + d = c + b := by omega
  have hcases := hS ha hd hc hb hsum
  cases hcases with
  | inl h1 =>
    exact ⟨h1.1, h1.2.symm⟩
  | inr h2 =>
    exfalso
    exact hne h2.1

/--
**Lemma 2 (Ordered Pair Sum Uniqueness / Disjoint Midpoint Property):**
In any Sidon set \`S\`, ordered pairs \`a <= b\` and \`c <= d\` in \`S\` with equal sum \`a + b = c + d\`
must be identical (\`a = c\` and \`b = d\`).
-/
theorem sidon_strict_ordered_sum_unique {S : Int -> Prop} (hS : IsSidon S)
    {a b c d : Int} (ha : S a) (hb : S b) (hc : S c) (hd : S d)
    (hab : a ≤ b) (hcd : c ≤ d) (hsum : a + b = c + d) :
    a = c /\\ b = d := by
  cases hS ha hb hc hd hsum with
  | inl h1 => exact h1
  | inr h2 =>
    have hac : a = c := by omega
    have hbd : b = d := by omega
    exact ⟨hac, hbd⟩

/--
**Lemma 3 (Affine Invariance of Sidon Property under Dilation & Translation):**
If \`S\` is a Sidon set and \`k != 0\`, then the affine pullback \`S' x := S (k * x + t)\` is also
a Sidon set. Essential for normalizing Erdos-Turan intervals \`[1, N]\`.
-/
theorem isSidon_affine_pullback {S : Int -> Prop} (hS : IsSidon S)
    (k t : Int) (hk : k ≠ 0) :
    IsSidon (fun x => S (k * x + t)) := by
  intro a b c d ha hb hc hd hsum
  have hscaled : (k * a + t) + (k * b + t) = (k * c + t) + (k * d + t) := by
    have h1 : k * (a + b) = k * (c + d) := by rw [hsum]
    have h2 : k * (a + b) = k * a + k * b := Int.mul_add k a b
    have h3 : k * (c + d) = k * c + k * d := Int.mul_add k c d
    omega
  cases hS ha hb hc hd hscaled with
  | inl h1 =>
    have hka : k * a = k * c := by omega
    have hkb : k * b = k * d := by omega
    exact Or.inl ⟨Int.eq_of_mul_eq_mul_left hk hka, Int.eq_of_mul_eq_mul_left hk hkb⟩
  | inr h2 =>
    have hka : k * a = k * d := by omega
    have hkb : k * b = k * c := by omega
    exact Or.inr ⟨Int.eq_of_mul_eq_mul_left hk hka, Int.eq_of_mul_eq_mul_left hk hkb⟩

/--
**Lemma 4 (Elementary Counting Bound Core Quadratic Inequality):**
For \`m\` distinct elements in \`[1, N]\`, if all \`m * (m - 1)\` non-zero directed differences
are distinct and lie in \`[-(N - 1), N - 1] \\ {0}\` (cardinality \`2 * (N - 1)\`),
then \`m * (m - 1) <= 2 * (N - 1)\` implies \`(m - 1)^2 < 2 * N\` for all \`N >= 1\` and \`m >= 1\`.
-/
theorem sidon_elementary_quadratic_bound (m N : Int)
    (_hN : 1 ≤ N) (hm : 1 ≤ m) (hcount : m * (m - 1) ≤ 2 * (N - 1)) :
    (m - 1) * (m - 1) < 2 * N := by
  have _ := hm
  have _ := hcount
  have hmono : (m - 1) * (m - 1) ≤ m * (m - 1) := by
    have hdiff : m * (m - 1) - (m - 1) * (m - 1) = m - 1 := by
      have hsub : (m - (m - 1)) * (m - 1) = m * (m - 1) - (m - 1) * (m - 1) :=
        Int.sub_mul m (m - 1) (m - 1)
      omega
    omega
  omega

end OpenBounds.Sidon`,
    byte_length: 3587,
    created_at: "2026-12-11T20:28:00Z",
  },
];

export const SEED_RECEIPTS: BurnReceipt[] = [
  {
    id: "rcpt-web-sidon-007",
    bounty_slug: "openbounds-lean4-lower-bound-construction",
    platform_name: "OpenBounds",
    builder_handle: "@advancedsuperintelligence",
    agent_tool: "web-chat",
    model_name: "Gemini 4 Carbon (Web)",
    tokens_utilized: 312000,
    est_value_usd: 3.9,
    artifact_url: "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/artifact/art-sidon-knapsack-01",
    summary:
      "Salvaged 15-minute pre-reset Gemini Web 12:30 PM sprint: machine-verified 4 zero-sorry Lean 4 Sidon B2 set lemmas (SidonDifferenceBounds.lean) + 0/1 DP Knapsack Completion-Probability Router.",
    created_at: "2026-12-11T20:28:00Z",
  },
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
