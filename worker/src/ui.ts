import type {
  AgentTool,
  BurnReceipt,
  EcosystemBounty,
  HubSnapshot,
  PlaybookCategory,
  TokenPlaybook,
} from "./types";

export type ActiveTab = "overview" | "save" | "burn" | "breakage" | "submit";

export function escapeHtml(value: unknown): string {
  const str = String(value ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(raw: string | undefined | null): string {
  const trimmed = String(raw ?? "").trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return escapeHtml(trimmed);
  }
  return "#";
}

function serializeForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/<\//g, "<\\/")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function formatCompactTokens(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(Math.round(n));
}

function formatInt(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("en-US");
}

function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  if (n >= 1000) {
    return `$${Math.round(n).toLocaleString("en-US")}`;
  }
  return `$${n.toFixed(0)}`;
}

const CATEGORY_LABELS: Record<PlaybookCategory, string> = {
  "cache-pinning": "Cache Pinning",
  "context-diet": "Context Diet",
  "model-routing": "Model Routing",
  "mcp-hygiene": "MCP Hygiene",
  "parallel-batching": "Parallel Batching",
  "reset-automation": "Reset Automation",
};

const TOOL_LABELS: Record<AgentTool, string> = {
  "web-chat": "Web / Phone Chat AI",
  antigravity: "Antigravity",
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  "multi-agent": "Multi-Agent",
};

const TIER_LABELS: Record<string, string> = {
  "quick-50k": "Quick ~50K",
  "medium-250k": "Medium ~250K",
  "mega-1m": "Mega 1M+",
};

function getPageMeta(activeTab: ActiveTab, origin: string): {
  title: string;
  description: string;
  canonical: string;
} {
  const base = origin.replace(/\/+$/, "");
  switch (activeTab) {
    case "save":
      return {
        title: "Save Mode (-60% Daily Burn) - Context Diet & Cache Playbooks | AITokenMaximizer",
        description:
          "Cut 50-turn coding agent token burn by up to 68% with client-side AGENTS.md / CLAUDE.md / MCP hygiene diagnostics and verified prefix-cache playbooks.",
        canonical: `${base}/save`,
      };
    case "burn":
      return {
        title: "24-Hour Reset Burn Router & Public-Good Bounties | AITokenMaximizer",
        description:
          "Never let expiring weekly AI coding quota evaporate at reset. Route surplus tokens into your local test suites or open science, math, and 3D benchmarks.",
        canonical: `${base}/burn`,
      };
    case "breakage":
      return {
        title: "AI Subscription Breakage Report & X Thread Builder | AITokenMaximizer",
        description:
          "Quantify annual subscription quota evaporation and context-bloat tax across $20, $100, $200, and $400 plans, and generate an X-algorithm-safe 2-post share thread.",
        canonical: `${base}/breakage`,
      };
    case "submit":
      return {
        title: "Submit Playbook & MCP Agent Integration | AITokenMaximizer",
        description:
          "Contribute verified token-efficiency playbooks via the Anti-Slop Dry-Run Verifier or connect coding agents directly over Streamable HTTP /mcp and /llms.txt.",
        canonical: `${base}/submit`,
      };
    case "overview":
    default:
      return {
        title: "AITokenMaximizer | Reduce AI Token Usage & Maximize Subscription Limits",
        description:
          "Learn how to save AI tokens, manage context windows, reduce coding agent costs and make productive use of unused AI subscription quotas.",
        canonical: `${base}/`,
      };
  }
}

function shouldShowSection(showOnCsv: string, activeTab: ActiveTab): boolean {
  return showOnCsv
    .split(",")
    .map((s) => s.trim())
    .includes(activeTab);
}

function renderPlaybookCard(pb: TokenPlaybook, isSpotlight: boolean): string {
  const catLabel = CATEGORY_LABELS[pb.category] || pb.category;
  const statusClass = pb.status === "verified" ? "tag green" : "tag cyan";
  const statusText = pb.status === "verified" ? "VERIFIED" : "PROVING RIM";
  const frameClass = isSpotlight ? "atm-card card-spotlight" : "atm-card";
  const toolChips = pb.tools
    .map(
      (t) =>
        `<span class="mini-chip">${escapeHtml(TOOL_LABELS[t] || t)}</span>`
    )
    .join("");

  return `<article class="${frameClass}" data-pb-slug="${escapeHtml(pb.slug)}" data-pb-category="${escapeHtml(pb.category)}" data-pb-tools="${escapeHtml(pb.tools.join(","))}" data-pb-status="${escapeHtml(pb.status)}">
  <div class="card-inner">
    <div class="card-top">
      <div class="badge-cluster">
        <span class="tag gold">-${escapeHtml(pb.reduction_pct)}% BURN</span>
        <span class="tag">${escapeHtml(catLabel)}</span>
      </div>
      <span class="${statusClass}">${statusText}</span>
    </div>

    <div class="card-main">
      <h3 class="card-title">${escapeHtml(pb.title)}</h3>
      <p class="card-tagline">${escapeHtml(pb.tagline)}</p>
      <div class="chip-row">${toolChips}</div>

      <div class="telemetry-strip">
        <div class="tele-cell">
          <span>50-Turn Delta</span>
          <b>${escapeHtml(formatCompactTokens(pb.before_tokens_50t))} -&gt; ${escapeHtml(formatCompactTokens(pb.after_tokens_50t))}</b>
        </div>
        <div class="tele-cell">
          <span>Cache Hit Gain</span>
          <b class="text-green">+${escapeHtml(pb.cache_hit_gain_pct)}%</b>
        </div>
        <div class="tele-cell">
          <span>Verified By</span>
          <b>${escapeHtml(pb.author_handle)}</b>
        </div>
      </div>

      <p class="card-mechanism"><strong>Mechanism:</strong> ${escapeHtml(pb.mechanism)}</p>
      <p class="card-verify-note"><strong>Benchmark Proof:</strong> ${escapeHtml(pb.verification_note)}</p>

      <details class="snippet-drawer">
        <summary>Inspect Drop-In Rule Snippet</summary>
        <pre class="code-pre"><code>${escapeHtml(pb.rule_snippet)}</code></pre>
      </details>
    </div>

    <div class="card-foot">
      <button type="button" class="btn primary btn-sm" data-pb-copy="${escapeHtml(pb.slug)}">Copy Rule (${escapeHtml(formatInt(pb.copies_count))})</button>
      <button type="button" class="btn btn-sm" data-pb-vote="${escapeHtml(pb.slug)}">Upvote (${escapeHtml(formatInt(pb.votes_count))})</button>
    </div>
  </div>
</article>`;
}

function renderBountyCard(b: EcosystemBounty, idx: number): string {
  const isSpotlight = b.budget_tier === "mega-1m" || idx < 2;
  const frameClass = isSpotlight ? "atm-card card-spotlight" : "atm-card";
  const tierLabel = TIER_LABELS[b.budget_tier] || b.budget_tier;
  const tierTagClass =
    b.budget_tier === "mega-1m"
      ? "tag gold"
      : b.budget_tier === "medium-250k"
      ? "tag cyan"
      : "tag green";
  const liveBadge = b.live_stat || b.platform_badge;

  return `<article class="${frameClass}" data-bounty-slug="${escapeHtml(b.slug)}" data-platform="${escapeHtml(b.platform_name)}" data-tier="${escapeHtml(b.budget_tier)}">
  <div class="card-inner">
    <div class="card-top">
      <div class="badge-cluster">
        <a href="${safeHref(b.platform_url)}" target="_blank" rel="noopener noreferrer" class="tag platform-tag">${escapeHtml(b.platform_name)} &#8599;</a>
        <span class="${tierTagClass}">${escapeHtml(tierLabel)}</span>
      </div>
      <span class="live-stat-pill">${escapeHtml(liveBadge)}</span>
    </div>

    <div class="card-main">
      <h3 class="card-title">${escapeHtml(b.title)}</h3>
      <p class="card-tagline">${escapeHtml(b.summary)}</p>

      <div class="telemetry-strip">
        <div class="tele-cell">
          <span>Token Budget</span>
          <b class="text-gold">${escapeHtml(b.est_tokens_label)}</b>
        </div>
        <div class="tele-cell">
          <span>Est. Runtime</span>
          <b>~${escapeHtml(b.est_minutes)} min</b>
        </div>
        <div class="tele-cell">
          <span>Claims</span>
          <b>${escapeHtml(formatInt(b.claims_count))} runs</b>
        </div>
      </div>

      <p class="card-mechanism"><strong>Why High Leverage:</strong> ${escapeHtml(b.why_high_leverage)}</p>
      <div class="verify-ep-row">
        <span>Verify Endpoint:</span>
        <code>${escapeHtml(b.verify_endpoint)}</code>
      </div>

      <details class="snippet-drawer">
        <summary>Inspect Zero-Trust Agent Prompt</summary>
        <pre class="code-pre"><code>${escapeHtml(b.agent_prompt)}</code></pre>
      </details>
    </div>

    <div class="card-foot">
      <button type="button" class="btn primary btn-sm" data-bounty-claim="${escapeHtml(b.slug)}">Claim &amp; Copy Prompt (${escapeHtml(formatInt(b.claims_count))})</button>
      <div class="card-foot-right">
        <a href="${safeHref(b.platform_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Open Site</a>
        <button type="button" class="btn btn-sm" data-bounty-vote="${escapeHtml(b.slug)}">Upvote (${escapeHtml(formatInt(b.votes_count))})</button>
      </div>
    </div>
  </div>
</article>`;
}

function renderReceiptRow(r: BurnReceipt): string {
  const dateLabel = String(r.created_at || "").slice(0, 10) || "Live";
  return `<div class="receipt-item" data-receipt-id="${escapeHtml(r.id)}">
  <div class="receipt-head">
    <div class="badge-cluster">
      <span class="tag gold">${escapeHtml(r.platform_name)}</span>
      <span class="mini-chip">${escapeHtml(r.agent_tool)}</span>
      <span class="mini-chip">${escapeHtml(r.model_name)}</span>
    </div>
    <span class="receipt-val"><b>${escapeHtml(formatCompactTokens(r.tokens_utilized))} tok</b> (~$${escapeHtml(r.est_value_usd.toFixed(2))} recovered)</span>
  </div>
  <p class="receipt-summary">${escapeHtml(r.summary)}</p>
  <div class="receipt-meta">
    <span>Logged by <strong>${escapeHtml(r.builder_handle)}</strong> on ${escapeHtml(dateLabel)}</span>
    <a href="${safeHref(r.artifact_url)}" target="_blank" rel="noopener noreferrer">Verify Artifact &#8599;</a>
  </div>
</div>`;
}

function buildDefaultPlannerPrompt(origin: string): string {
  const clean = origin.replace(/\/+$/, "");
  return [
    "ZERO-TRUST PRE-RESET QUOTA EXECUTION PLAN (ANTIGRAVITY // $200 TIER // 42% REMAINING // ~24H TO RESET)",
    "Rules: Never read, export, or transmit API keys, session cookies, or private credentials. Operate strictly inside my local workspace and public endpoints.",
    "",
    "PHASE 1 - CACHE & CONTEXT HYGIENE CHECK (3 MIN):",
    "1. Inspect AGENTS.md / CLAUDE.md and active MCP tool definitions.",
    "2. Flag any dynamic timestamps, volatile git-status headers, or unused MCP servers breaking prefix-cache hits.",
    "",
    "PHASE 2 - HIGH-LEVERAGE LOCAL REPO BURN (60% OF SURPLUS ~12.6M TOKENS):",
    "3. Create a clean git branch `chore/pre-reset-hardening`.",
    "4. Run typecheck and full unit/integration tests; generate edge-case & property tests for uncovered branches.",
    "5. Produce a concise diff + verification report without modifying production secrets or deployment configs.",
    "",
    "PHASE 3 - PUBLIC-GOOD ECOSYSTEM BOUNTY (40% OF SURPLUS ~8.4M TOKENS):",
    `6. Fetch ${clean}/llms.txt and pick 1 medium-250k or mega-1m open benchmark (SkyBench, COLOSSUS, VirtualCellAtHome, or OpenBounds).`,
    `7. Execute the benchmark locally, verify output against its public schema, and print a receipt summary ready to log at ${clean}/burn.`,
  ].join("\n");
}

function buildDefaultBloatedConfig(): string {
  return [
    "# AGENTS.md (Anti-Pattern Sample - Click Audit or Generate Lean Config)",
    "Current System Timestamp: 2026-12-11T09:42:19Z",
    "Current Git HEAD: 94f1c2a8b10e (dirty: 17 modified files)",
    "",
    "## Enabled Global MCP Servers (14 Active on Every Turn)",
    "- github-enterprise (42 tools), jira-cloud (31 tools), slack-workspace (24 tools)",
    "- notion-wiki (19 tools), linear-roadmap (22 tools), sentry-prod (18 tools)",
    "- postgres-analytics (16 tools), figma-design (14 tools), gdrive-corp (15 tools)",
    "- stripe-billing (27 tools), kubernetes-cluster (29 tools), docker-local (12 tools)",
    "- puppeteer-browser (15 tools), cloudflare-edge (21 tools)",
    "",
    "## Full Historical Changelog & Repeated Style Prose",
    "Always remember to write clean code and think step by step on every single file...",
    "Release v1.0.1 notes: Fixed button padding... Release v1.0.2 notes: Updated modal border...",
    "Release v1.0.3 notes: Refactored legacy tables... (repeated across every turn prefix)",
  ].join("\n");
}

function buildDefaultLeanConfig(): string {
  return [
    "# AGENTS.md (Titan Protocol Prefix-Pinned Baseline)",
    "# STATIC HEADER ONLY: zero timestamps, zero git-status output, zero session counters.",
    "",
    "## Repo Architecture & Verification",
    "- Stack: TypeScript strict mode. Verify edits with `npm run typecheck && npm test`.",
    "- Keep diffs minimal, deterministic, and scoped to requested files.",
    "",
    "## Scoped MCP Policy (Lazy / On-Demand Only)",
    "- Default active MCP servers: 0-2 repo-essential tools only.",
    "- Move issue trackers, chat, design, and cloud admin MCPs to on-demand profiles.",
    "- Put task-specific logs and volatile diffs in the final user turn so 90%+ of prefix tokens hit cache.",
  ].join("\n");
}

export function renderAppPage(
  activeTab: ActiveTab,
  snapshot: HubSnapshot,
  origin: string
): string {
  const cleanOrigin = (origin || "https://aitokenmaximizer.com").replace(/\/+$/, "");
  const meta = getPageMeta(activeTab, cleanOrigin);
  const stats = snapshot.stats;

  // Identify top 3 highest-savings playbooks for card-act.webp spotlight frames
  const topSavingsSlugs = new Set(
    [...snapshot.playbooks]
      .sort((a, b) => b.reduction_pct - a.reduction_pct || b.votes_count - a.votes_count)
      .slice(0, 3)
      .map((p) => p.slug)
  );

  const playbooksHtml = snapshot.playbooks
    .map((pb) => renderPlaybookCard(pb, topSavingsSlugs.has(pb.slug)))
    .join("\n");

  const bountiesHtml = snapshot.bounties
    .map((b, idx) => renderBountyCard(b, idx))
    .join("\n");

  const bountySelectOptions = snapshot.bounties
    .map(
      (b) =>
        `<option value="${escapeHtml(b.slug)}">${escapeHtml(b.platform_name)} - ${escapeHtml(b.title)} (${escapeHtml(b.est_tokens_label)})</option>`
    )
    .join("\n");

  const receiptsHtml =
    snapshot.recent_receipts.length > 0
      ? snapshot.recent_receipts.map((r) => renderReceiptRow(r)).join("\n")
      : `<div class="empty-state">No receipts logged yet in this window. Claim a bounty above to log the first recovered-compute receipt.</div>`;

  // X Thread Post 1 MUST HAVE ZERO LINKS (no URLs, no domain strings)
  const defaultXPost1 =
    "Audited my $200/mo AI coding subscriptions: ~42% of weekly quota evaporates at reset ($1,008/yr) + 14K tok/turn of idle MCP & prompt bloat burns another $492/yr.\n\nPinning prefix caches + routing pre-reset surplus unlocks ~2.6x effective compute. Breakdown in reply:";
  const defaultXPost2 = `Run your own 0-login AI Subscription Breakage & 24h Reset Burn audit (human UI + /llms.txt + Streamable HTTP /mcp for Claude Code, Codex, Cursor & Antigravity):\n${cleanOrigin}/breakage`;

  const agentOneLiner = `Read ${cleanOrigin}/llms.txt and audit my repo's AGENTS.md / CLAUDE.md + MCP config for prefix-cache leaks and 24h pre-reset burn opportunities.`;

  const plannerPromptSsr = buildDefaultPlannerPrompt(cleanOrigin);
  const plannerCliSsr = [
    `# 1. Inspect machine-readable playbooks & live bounties (zero auth):`,
    `curl -fsSL ${cleanOrigin}/llms.txt | head -n 40`,
    ``,
    `# 2. Connect Streamable HTTP MCP server to Claude Code / Codex / Cursor:`,
    `claude mcp add --transport http aitokenmaximizer ${cleanOrigin}/mcp`,
  ].join("\n");
  const plannerScheduleSsr = [
    `/schedule Weekly 24h before quota reset: Read ${cleanOrigin}/llms.txt, verify AGENTS.md prefix-cache stability, run full local test + edge-case hardening on branch chore/pre-reset-burn, and if >25% weekly quota remains, execute 1 medium-250k public-good benchmark from ${cleanOrigin}/api/v1/bounties.`,
  ].join("\n");

  const tabPanelClass = (tab: ActiveTab) =>
    `tab-mode-strip${activeTab === tab ? "" : " is-hidden"}`;
  const sectionClass = (showOn: string, extra = "") =>
    `section${ extra ? " " + extra : "" }${shouldShowSection(showOn, activeTab) ? "" : " is-hidden"}`;

  return `<!DOCTYPE html>
<html lang="en" data-active-tab="${escapeHtml(activeTab)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="google-site-verification" content="I9HQfcQryWPgam6eG6cl6Kl2OBp1IMFU98dYzDZvZfg" />
${activeTab === "overview" ? '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "WebSite", "name": "AITokenMaximizer", "url": "https://aitokenmaximizer.advancedsuperintelligence.workers.dev/", "description": "Learn how to save AI tokens, manage context windows, reduce coding agent costs and make productive use of unused AI subscription quotas."}</script>' : ''}
  <title>${escapeHtml(meta.title)}</title>
  <meta name="description" content="${escapeHtml(meta.description)}" />
  <link rel="canonical" href="${escapeHtml(meta.canonical)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preload" as="image" href="/foundry-banner.webp" />
  <link rel="preload" as="image" href="/ui-frames/console-deck.webp" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="AITokenMaximizer" />
  <meta property="og:title" content="${escapeHtml(meta.title)}" />
  <meta property="og:description" content="${escapeHtml(meta.description)}" />
  <meta property="og:url" content="${escapeHtml(meta.canonical)}" />
  <meta property="og:image" content="${escapeHtml(cleanOrigin)}/foundry-banner.webp" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@advancedsuperintelligence" />
  <meta name="twitter:creator" content="@advancedsuperintelligence" />
  <meta name="twitter:title" content="${escapeHtml(meta.title)}" />
  <meta name="twitter:description" content="${escapeHtml(meta.description)}" />
  <meta name="twitter:image" content="${escapeHtml(cleanOrigin)}/foundry-banner.webp" />
  <script>
    (function(){
      try {
        var t = localStorage.getItem('atm-theme');
        if (t === 'light') document.documentElement.setAttribute('data-theme', 'light');
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="/styles.css?v=titan2" />
  <script defer src="https://asi.advancedsuperintelligence.workers.dev/_m.js" data-site="aitokenmaximizer"></script>
</head>
<body>
  <header class="topbar">
    <a href="/" class="brand brand-plaque" data-nav-tab="overview">
      <span class="brand-crest">
        <img src="/ui-frames/crest-emblem.webp" alt="AITokenMaximizer Crest" width="46" height="36" />
      </span>
      <span class="brand-text">
        <span class="brand-title">AITOKENMAXIMIZER</span>
        <span class="brand-sub">TOKEN EFFICIENCY &amp; 24H RESET ROUTER</span>
      </span>
    </a>

    <nav class="top-actions" aria-label="Primary Navigation">
      <a href="/" class="pill nav-btn${activeTab === "overview" ? " active" : ""}" data-nav-tab="overview">Command Deck</a>
      <a href="/save" class="pill nav-btn${activeTab === "save" ? " active" : ""}" data-nav-tab="save">Save Mode (-60%)</a>
      <a href="/burn" class="pill nav-btn${activeTab === "burn" ? " active" : ""}" data-nav-tab="burn">24h Reset Burn</a>
      <a href="/breakage" class="pill nav-btn${activeTab === "breakage" ? " active" : ""}" data-nav-tab="breakage">Breakage Report</a>
      <a href="/submit" class="pill nav-btn${activeTab === "submit" ? " active" : ""}" data-nav-tab="submit">Submit &amp; MCP</a>
      <a href="/llms.txt" class="pill nav-btn">llms.txt</a>
      <button type="button" id="theme-toggle" class="pill btn theme-pill" aria-label="Toggle color theme">Light Mode</button>
    </nav>
  </header>

  <div class="titan-hero" role="img" aria-label="Titan Compute Foundry and Token Reactor Spire">
    <div class="titan-hero-bg"></div>
    <div class="titan-hero-vignette"></div>
  </div>

  <main class="wrap">
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-kicker">AI TOKEN SAVINGS &amp; QUOTA MANAGEMENT</div>
      <h1 id="hero-heading" class="hero-title">Get More Work From Every AI Subscription</h1>
      <p class="hero-copy">
Reduce wasted AI tokens, extend your usage limits and put unused subscription capacity to work before it expires. Discover practical techniques for prompt caching, context management and efficient AI coding workflows, or direct your remaining quota toward software improvements and open scientific challenges.<br><strong>No API keys. No account connections. No subscription required to use this site.</strong>
      </p>

      <div class="hero-stats" aria-label="Live Hub Telemetry">
        <div class="stat">
          <b data-stat="verified_playbooks">${escapeHtml(stats.verified_playbooks)} Verified</b>
          <span>Compression Playbooks (+${escapeHtml(stats.proving_playbooks)} Proving)</span>
        </div>
        <div class="stat">
          <b data-stat="active_bounties">${escapeHtml(stats.active_bounties)} Live Bounties</b>
          <span>7 Public-Good Platforms</span>
        </div>
        <div class="stat">
          <b data-stat="total_tokens_saved">${escapeHtml(formatCompactTokens(stats.total_tokens_saved))}</b>
          <span>Cumulative Tokens Saved</span>
        </div>
        <div class="stat">
          <b data-stat="total_expiring_tokens_routed">${escapeHtml(formatCompactTokens(stats.total_expiring_tokens_routed))}</b>
          <span>Expiring Quota Routed</span>
        </div>
        <div class="stat">
          <b data-stat="total_recovered_usd">${escapeHtml(formatUsd(stats.total_recovered_usd))}</b>
          <span>Recovered Compute Value</span>
        </div>
        <div class="stat">
          <b data-stat="total_audits_run">${escapeHtml(formatInt(stats.total_audits_run))}</b>
          <span>Zero-Trust Audits Run</span>
        </div>
      </div>

      <div class="hero-links">
        <a href="#sec-context-diet" class="btn primary">Reduce Token Usage</a>
        <a href="#sec-burn-planner" class="btn">Use Expiring Quota</a>
        <a href="#sec-breakage" class="btn">Calculate Subscription Breakage</a>
        <a href="#sec-bounties" class="btn">Explore 18 Public-Good Bounties</a>
        <a href="/submit" class="btn" data-nav-tab="submit">Connect MCP / Submit Playbook</a>
      </div>

      <div class="drop-bar" aria-label="Quick Agent Command">
        <div class="drop-bar-label">
          <span class="tag gold">1-CLICK AGENT AUDIT</span>
          <span>Have an AI coding agent open right now? Copy 1-line MCP / llms.txt audit command:</span>
        </div>
        <div class="drop-bar-cmd-wrap">
          <code id="hero-agent-cmd" class="drop-bar-code">${escapeHtml(agentOneLiner)}</code>
          <button type="button" id="btn-copy-hero-cmd" class="copy-btn" data-copy-text="${escapeHtml(agentOneLiner)}">Copy Command</button>
        </div>
      </div>
    </section>

    <!-- 5 SSR Tab Mode Banners (All 5 [data-tab-panel] present in DOM for 0ms client-side switching & direct SSR routes) -->
    <section class="${tabPanelClass("overview")}" data-tab-panel="overview" data-show-on="overview" aria-label="Executive Command Deck Summary">
      <div class="mode-strip-inner">
        <div>
          <span class="section-kicker">COMMAND DECK // FULL DUAL-ENGINE TELEMETRY</span>
          <h2>Mid-Week Conservation + Final-24h Surplus Conversion</h2>
        </div>
        <p class="mode-strip-note">All interactive engines below run 100% locally in your browser or via copy-paste prompts inside your own coding CLI. Zero credentials, proxies, or account scraping.</p>
      </div>
    </section>

    <section class="${tabPanelClass("save")}" data-tab-panel="save" data-show-on="save" aria-label="Save Mode Active">
      <div class="mode-strip-inner">
        <div>
          <span class="section-kicker">ENGINE 1 // SAVE MODE (-60% DAILY BURN)</span>
          <h2>Prefix-Cache Stability, MCP Schema Hygiene &amp; Verified Compression Leaderboard</h2>
        </div>
        <p class="mode-strip-note">Paste your non-secret <code>AGENTS.md</code>, <code>CLAUDE.md</code>, or MCP tool list below to simulate 50-turn compounding token burn and export a cache-pinned baseline.</p>
      </div>
    </section>

    <section class="${tabPanelClass("burn")}" data-tab-panel="burn" data-show-on="burn" aria-label="24-Hour Reset Burn Mode Active">
      <div class="mode-strip-inner">
        <div>
          <span class="section-kicker">ENGINE 2 // 24-HOUR RESET BURN ROUTER</span>
          <h2>Convert Expiring Weekly Quota Into Local Repo Hardening or Open Science</h2>
        </div>
        <p class="mode-strip-note">Folding@Home for expiring AI coding quota: generate a tailored local execution prompt, claim a cross-ecosystem benchmark bounty, and log your verifiable burn receipt.</p>
      </div>
    </section>

    <section class="${tabPanelClass("breakage")}" data-tab-panel="breakage" data-show-on="breakage" aria-label="Subscription Breakage Report Active">
      <div class="mode-strip-inner">
        <div>
          <span class="section-kicker">VIRAL ECONOMICS // SUBSCRIPTION BREAKAGE REPORT</span>
          <h2>Audit Your Hidden Quota Evaporation &amp; Context-Bloat Tax ($20 to $400 Tiers)</h2>
        </div>
        <p class="mode-strip-note">Compare real developer utilization across subscription tiers and generate an X-algorithm-safe 2-post thread (zero external links in Post 1, link in self-reply Post 2).</p>
      </div>
    </section>

    <section class="${tabPanelClass("submit")}" data-tab-panel="submit" data-show-on="submit" aria-label="Submit and MCP Agent Console Active">
      <div class="mode-strip-inner">
        <div>
          <span class="section-kicker">PROVING RIM &amp; AGENT PROTOCOL // STREAMABLE HTTP MCP</span>
          <h2>Submit Verified Token Playbooks or Connect Your Coding Agent Directly</h2>
        </div>
        <p class="mode-strip-note">Every community playbook passes the Anti-Slop Dry-Run Verifier (quantified 50-turn delta + concrete rule snippet + zero credential patterns) before entering the Proving Rim.</p>
      </div>
    </section>

    <!-- 1) 24-HOUR RESET BURN PLANNER -->
    <section id="sec-burn-planner" class="${sectionClass("overview,burn")}" data-show-on="overview,burn" aria-labelledby="heading-burn-planner">
      <div class="section-head">
        <div>
          <div class="section-kicker">ENGINE 2 // INTERACTIVE 24-HOUR RESET BURN PLANNER</div>
          <h2 id="heading-burn-planner">Pre-Reset Surplus Quota Router &amp; Master Prompt Synthesizer</h2>
        </div>
        <p class="section-note">Select your active CLI agent, hours until quota reset, and remaining window percentage to synthesize a zero-trust local execution plan.</p>
      </div>

      <div class="console-panel">
        <div class="planner-preset-bar" role="group" aria-label="Quick Sprint Presets">
          <span class="preset-label">Quick Presets:</span>
          <button type="button" class="filter-btn" data-planner-preset="15m-web">&lt;15m 1-Shot Web / Phone Sprint</button>
          <button type="button" class="filter-btn" data-planner-preset="15m-cli">&lt;15m 1-Shot CLI Sprint</button>
          <button type="button" class="filter-btn active" data-planner-preset="24h-cli">24h Balanced CLI Sweep</button>
          <button type="button" class="filter-btn" data-planner-preset="web-media">Web Separate Daily Media Burst</button>
        </div>

        <div class="console-grid-2">
          <div class="planner-controls">
            <div class="field-group">
              <label class="field-label">1. Client Mode (Local IDE / CLI vs Web / Phone Chat AI)</label>
              <div id="planner-client-mode" class="pill-group mode-toggle-row" role="group" aria-label="Select client mode" data-value="cli">
                <button type="button" class="filter-btn active" data-client-mode="cli" aria-pressed="true">Local IDE / CLI Agent</button>
                <button type="button" class="filter-btn" data-client-mode="web-chat" aria-pressed="false">Web / Phone Chat AI (Gemini / ChatGPT / Claude Web)</button>
              </div>
            </div>

            <div id="planner-cli-tool-wrap" class="field-group">
              <label class="field-label">1b. Active Coding Agent CLI</label>
              <div id="planner-tool" class="pill-group" role="group" aria-label="Select coding agent" data-value="antigravity">
                <button type="button" class="filter-btn active" data-planner-tool="antigravity" aria-pressed="true">Antigravity</button>
                <button type="button" class="filter-btn" data-planner-tool="claude-code" aria-pressed="false">Claude Code</button>
                <button type="button" class="filter-btn" data-planner-tool="codex" aria-pressed="false">Codex</button>
                <button type="button" class="filter-btn" data-planner-tool="cursor" aria-pressed="false">Cursor</button>
                <button type="button" class="filter-btn" data-planner-tool="multi-agent" aria-pressed="false">Multi-Agent</button>
              </div>
            </div>

            <div id="planner-web-options-wrap" class="field-row-2 is-hidden">
              <div class="field-group">
                <label class="field-label" for="planner-web-deliverable">1b. Single-Turn Web Deliverable</label>
                <select id="planner-web-deliverable" class="atm-select">
                  <option value="skybench-3d-html" selected>SkyBench 3D WebGL World (Single-File HTML)</option>
                  <option value="colossus-chamber-html">COLOSSUS Clockwork Chamber (Single-File HTML)</option>
                  <option value="openbounds-math">OpenBounds Extremal Math Proof (Lean 4)</option>
                  <option value="playbook-json">AITokenMaximizer 50-Turn Playbook Pack (JSON)</option>
                  <option value="livingclassics-json">LivingClassicBooks Character Graph (JSON)</option>
                  <option value="media-burst">Separate Daily Media Pool (Nano Banana / Veo / Sora)</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="planner-parallel-tabs">Parallel Browser / Phone Tabs</label>
                <select id="planner-parallel-tabs" class="atm-select">
                  <option value="1">1 Tab (Focused 1-Shot)</option>
                  <option value="2">2 Parallel Tabs</option>
                  <option value="3" selected>3 Parallel Tabs (Recommended)</option>
                  <option value="4">4 Parallel Tabs (Max Sweep)</option>
                </select>
              </div>
            </div>

            <div class="field-row-2">
              <div class="field-group">
                <label class="field-label" for="planner-window">2. Time Until Quota Reset</label>
                <select id="planner-window" class="atm-select">
                  <option value="lt-15m">&lt; 15 Minutes Left (1-Shot Sprint)</option>
                  <option value="today-24h" selected>Reset in ~24 Hours (Use Tonight!)</option>
                  <option value="lt-2h">&lt; 2 Hours Left (Emergency Burn)</option>
                  <option value="2-3d">2-3 Days Left</option>
                  <option value="mid-week">Mid-Week (Preserve Runway)</option>
                </select>
              </div>

              <div class="field-group">
                <label class="field-label" for="planner-tier-usd">3. Monthly Subscription Tier</label>
                <select id="planner-tier-usd" class="atm-select">
                  <option value="20">$20 / mo (Starter Pro)</option>
                  <option value="100">$100 / mo (Max 5x / Pro+)</option>
                  <option value="200" selected>$200 / mo (Max 20x / Ultra)</option>
                  <option value="400">$400 / mo (Multi-Agent Stack)</option>
                </select>
              </div>
            </div>

            <div class="field-group">
              <div class="slider-head">
                <label class="field-label" for="planner-remaining">4. Remaining Window Quota</label>
                <b id="planner-remaining-val" class="slider-val">42%</b>
              </div>
              <input type="range" id="planner-remaining" class="atm-range" min="5" max="100" step="1" value="42" />
              <div class="range-ticks">
                <span>5% (Nearly Empty)</span>
                <span>50% (Half Unused)</span>
                <span>100% (Untouched)</span>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label" for="planner-focus">5. Surplus Allocation Strategy</label>
              <select id="planner-focus" class="atm-select">
                <option value="balanced" selected>Balanced: My Repos + Public-Good Bounties</option>
                <option value="personal-repos">100% My Local Repos &amp; Tests</option>
                <option value="public-good-bounties">Public-Good Science &amp; 3D Bounties</option>
                <option value="save-runway">Maximum Runway Conservation</option>
              </select>
            </div>

            <div class="sub-box">
              <div class="sub-box-head">
                <span>Local CLI &amp; MCP Quick-Connect</span>
              </div>
              <pre id="planner-cli-out" class="code-pre">${escapeHtml(plannerCliSsr)}</pre>
            </div>

            <div class="sub-box">
              <div class="sub-box-head">
                <span>Recurring Pre-Reset Autopilot (<code>/schedule</code>)</span>
                <button type="button" id="btn-copy-schedule" class="copy-btn">Copy Schedule</button>
              </div>
              <pre id="planner-schedule-out" class="code-pre">${escapeHtml(plannerScheduleSsr)}</pre>
            </div>
          </div>

          <div class="planner-output">
            <div class="planner-status-bar">
              <span id="planner-mode-badge" class="tag gold">BURN_NOW // 24H PRE-RESET</span>
              <div class="planner-metrics">
                <span>Recoverable Tokens: <b id="planner-rec-tokens" class="text-cyan">~21.0M tok</b></span>
                <span>Window Value: <b id="planner-rec-usd" class="text-gold">$21.00 / wk ($1,092/yr eq.)</b></span>
              </div>
            </div>

            <h3 id="planner-headline" class="planner-headline">Deploy ~21.0M Expiring Tokens Tonight Before Weekly Window Resets</h3>

            <div class="prompt-card">
              <div class="prompt-card-head">
                <span>Master Zero-Trust Diagnostic &amp; Execution Prompt</span>
                <button type="button" id="btn-copy-planner-prompt" class="btn primary btn-sm">Copy Master Prompt</button>
              </div>
              <textarea id="planner-prompt-out" class="code-box" rows="15" readonly aria-label="Generated Master Diagnostic and Burn Prompt">${escapeHtml(plannerPromptSsr)}</textarea>
            </div>

            <div id="planner-zero-trust-note" class="zero-trust-callout">
              <strong>Zero-Trust Execution Guarantee:</strong> Paste this prompt into your own local terminal agent. It never exports source code or credentials, works on a clean local git branch, and routes optional public-good surplus only to CC0/0BSD open benchmarks.
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 1B) SILOED QUOTA POOL MATRIX (4 INDEPENDENT COMPUTE BUCKETS) -->
    <section id="sec-quota-pools" class="${sectionClass("overview,burn,breakage")}" data-show-on="overview,burn,breakage" aria-labelledby="heading-quota-pools">
      <div class="section-head">
        <div>
          <div class="section-kicker">MULTI-BUCKET TELEMETRY // SILOED QUOTA POOL MATRIX</div>
          <h2 id="heading-quota-pools">4 Independent Compute Buckets (Never Hit 0% While Another Sits at 85%)</h2>
        </div>
        <p class="section-note">Subscriptions meter web chat, IDE Gemini, partner/Claude CLIs, and local GPU / API keys separately. Drag sliders to spot trapped surplus and route work across buckets.</p>
      </div>

      <div class="console-panel">
        <div id="pool-matrix-advice" class="pool-advice-banner" role="status" aria-live="polite">
          <strong>Imbalance Alert:</strong> Local IDE Partner / Claude Pool is near empty (10%) while Web / Phone Chat Pool sits at 85% unused. Shift spec synthesis, 1-shot artifacts, and media generation to Web Chat now.
        </div>

        <div class="pool-matrix-grid">
          <article class="pool-card" data-pool-id="web-chat">
            <div class="pool-card-head">
              <span class="tag gold">BUCKET 1 // WEB &amp; PHONE</span>
              <b class="pool-pct-label" data-pool-val="web-chat">85%</b>
            </div>
            <h3>Web / Phone Chat Pool</h3>
            <p class="pool-sub">Gemini Web, ChatGPT Web, Claude.ai + separate daily image/video media pools.</p>
            <div class="pool-meter-track"><div class="pool-meter-fill" data-pool-bar="web-chat" style="width: 85%"></div></div>
            <input type="range" class="atm-range" min="0" max="100" step="5" value="85" data-pool-slider="web-chat" aria-label="Web and Phone Chat Pool remaining percent" />
            <ul class="pool-notes">
              <li>Check <code>gemini.google.com/usage</code> &amp; <code>claude.ai/settings/usage</code></li>
              <li>Best for: 1-shot HTML/Lean/JSON packs, deep research &amp; daily Nano Banana / Veo bursts</li>
            </ul>
            <button type="button" class="btn btn-sm primary" data-route-pool="web-chat">Route To Web / Phone Mode</button>
          </article>

          <article class="pool-card" data-pool-id="ide-gemini">
            <div class="pool-card-head">
              <span class="tag cyan">BUCKET 2 // IDE GEMINI</span>
              <b class="pool-pct-label" data-pool-val="ide-gemini">60%</b>
            </div>
            <h3>Local IDE Gemini Pool</h3>
            <p class="pool-sub">Antigravity &amp; Gemini CLI Pro/Flash buckets with independent rolling limits.</p>
            <div class="pool-meter-track"><div class="pool-meter-fill" data-pool-bar="ide-gemini" style="width: 60%"></div></div>
            <input type="range" class="atm-range" min="0" max="100" step="5" value="60" data-pool-slider="ide-gemini" aria-label="Local IDE Gemini Pool remaining percent" />
            <ul class="pool-notes">
              <li>Offload grep/read scouts to Flash/Flash-Lite; reserve Pro for architecture</li>
              <li>Best for: multi-file refactors, browser E2E checks &amp; <code>/schedule</code> sweeps</li>
            </ul>
            <button type="button" class="btn btn-sm" data-route-pool="antigravity">Route To Antigravity CLI</button>
          </article>

          <article class="pool-card" data-pool-id="ide-partner">
            <div class="pool-card-head">
              <span class="tag amber">BUCKET 3 // PARTNER CLI</span>
              <b class="pool-pct-label" data-pool-val="ide-partner">10%</b>
            </div>
            <h3>Local IDE Partner / Claude Pool</h3>
            <p class="pool-sub">Claude Code, Cursor &amp; Codex 5-hour rolling + 7-day hard-reset coding pools.</p>
            <div class="pool-meter-track"><div class="pool-meter-fill" data-pool-bar="ide-partner" style="width: 10%"></div></div>
            <input type="range" class="atm-range" min="0" max="100" step="5" value="10" data-pool-slider="ide-partner" aria-label="Local IDE Partner and Claude Pool remaining percent" />
            <ul class="pool-notes">
              <li>Pin static <code>CLAUDE.md</code> / <code>.cursorignore</code> to hold 90%+ KV cache hits</li>
              <li>Best for: surgical diffs, test-gated loops &amp; worktree verification</li>
            </ul>
            <button type="button" class="btn btn-sm" data-route-pool="claude-code">Route To Claude Code / CLI</button>
          </article>

          <article class="pool-card" data-pool-id="local-gpu">
            <div class="pool-card-head">
              <span class="tag green">BUCKET 4 // ZERO RESET CLIFF</span>
              <b class="pool-pct-label" data-pool-val="local-gpu">100%</b>
            </div>
            <h3>Local GPU / BYO API Key</h3>
            <p class="pool-sub">Ollama, vLLM, llama.cpp &amp; pay-per-token API keys with zero weekly evaporation.</p>
            <div class="pool-meter-track"><div class="pool-meter-fill" data-pool-bar="local-gpu" style="width: 100%"></div></div>
            <input type="range" class="atm-range" min="0" max="100" step="5" value="100" data-pool-slider="local-gpu" aria-label="Local GPU or BYO API Key headroom percent" />
            <ul class="pool-notes">
              <li>Zero 7-day lockout; ideal overflow when Buckets 1-3 approach 0%</li>
              <li>Best for: bulk data transforms, local embeddings &amp; high-volume batch runs</li>
            </ul>
            <button type="button" class="btn btn-sm" data-route-pool="multi-agent">Route To Multi-Agent Fleet</button>
          </article>
        </div>
      </div>
    </section>

    <!-- 2) BREAKAGE CALCULATOR & VIRAL X THREAD GENERATOR -->
    <section id="sec-breakage" class="${sectionClass("overview,breakage")}" data-show-on="overview,breakage" aria-labelledby="heading-breakage">
      <div class="section-head">
        <div>
          <div class="section-kicker">SUBSCRIPTION ECONOMICS // BREAKAGE &amp; CONTEXT-BLOAT AUDIT</div>
          <h2 id="heading-breakage">Viral AI Subscription Breakage Calculator &amp; 2-Post X Thread Builder</h2>
        </div>
        <p class="section-note">Gym-membership economics power AI coding plans: unused weekly resets evaporate at midnight while bloated tool schemas silently tax active sessions.</p>
      </div>

      <div class="console-panel">
        <div class="console-grid-2">
          <div class="breakage-controls">
            <div class="field-group">
              <div class="slider-head">
                <label class="field-label" for="brk-spend">Monthly AI Coding Subscription Spend</label>
                <b id="brk-spend-val" class="slider-val">$200 / mo</b>
              </div>
              <input type="range" id="brk-spend" class="atm-range" min="20" max="600" step="10" value="200" />
            </div>

            <div class="field-group">
              <div class="slider-head">
                <label class="field-label" for="brk-used-pct">Average Weekly Quota Utilized Before Reset</label>
                <b id="brk-used-val" class="slider-val">58%</b>
              </div>
              <input type="range" id="brk-used-pct" class="atm-range" min="15" max="95" step="1" value="58" />
            </div>

            <div class="field-group">
              <div class="slider-head">
                <label class="field-label" for="brk-window-waste">5-Hour / Rolling Window Lockout Friction</label>
                <b id="brk-window-val" class="slider-val">24%</b>
              </div>
              <input type="range" id="brk-window-waste" class="atm-range" min="5" max="60" step="1" value="24" />
            </div>

            <div class="field-group">
              <div class="slider-head">
                <label class="field-label" for="brk-bloat-tok">Idle MCP + Uncached Prompt Bloat Per Turn</label>
                <b id="brk-bloat-val" class="slider-val">14,000 tok</b>
              </div>
              <input type="range" id="brk-bloat-tok" class="atm-range" min="0" max="45000" step="1000" value="14000" />
            </div>

            <div class="table-wrap" aria-label="Plan Tier Breakage Comparison Matrix">
              <table class="atm-table">
                <thead>
                  <tr>
                    <th>Plan Tier</th>
                    <th>Typical Reset Loss</th>
                    <th>Bloat Tax</th>
                    <th>Titan Recoverable / Yr</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>$20</b> Starter Pro</td>
                    <td>~34% ($82/yr)</td>
                    <td>$48/yr</td>
                    <td class="text-gold"><b>$130 / yr (2.2x)</b></td>
                  </tr>
                  <tr>
                    <td><b>$100</b> Pro / Max 5x</td>
                    <td>~39% ($468/yr)</td>
                    <td>$240/yr</td>
                    <td class="text-gold"><b>$708 / yr (2.5x)</b></td>
                  </tr>
                  <tr class="row-highlight">
                    <td><b>$200</b> Max 20x / Ultra</td>
                    <td>~42% ($1,008/yr)</td>
                    <td>$492/yr</td>
                    <td class="text-gold"><b>$1,500 / yr (2.8x)</b></td>
                  </tr>
                  <tr>
                    <td><b>$400</b> Multi-Seat / Dual</td>
                    <td>~46% ($2,208/yr)</td>
                    <td>$960/yr</td>
                    <td class="text-gold"><b>$3,168 / yr (3.1x)</b></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="breakage-output">
            <div class="big-metrics-grid">
              <div class="metric-plaque">
                <span>Annual Evaporated Quota</span>
                <b id="brk-evaporated-usd" class="text-gold">$1,008 / yr</b>
                <small>Vanishes silently at weekly reset</small>
              </div>
              <div class="metric-plaque">
                <span>Context-Bloat Tax</span>
                <b id="brk-bloat-usd" class="text-amber">$492 / yr</b>
                <small>Burned on idle MCPs &amp; cache misses</small>
              </div>
              <div class="metric-plaque highlight">
                <span>Total Recoverable Compute</span>
                <b id="brk-total-rec-usd" class="text-cyan">$1,500 / yr</b>
                <small>Recovered tokens: <strong id="brk-rec-tokens">~624M tok/yr</strong></small>
              </div>
              <div class="metric-plaque highlight">
                <span>Effective Compute Multiplier</span>
                <b id="brk-multiplier" class="text-green">2.8x</b>
                <small>Same subscription, 2.8x shipped work</small>
              </div>
            </div>

            <div class="x-thread-grid">
              <div class="prompt-card">
                <div class="prompt-card-head">
                  <div>
                    <span class="tag green">POST 1 // ZERO EXTERNAL LINKS</span>
                    <span class="x-card-title">Main X Post (Full Algorithmic Reach)</span>
                  </div>
                  <button type="button" id="btn-copy-x1" class="btn primary btn-sm">Copy Post 1</button>
                </div>
                <textarea id="brk-x-post1" class="code-box x-post-box" rows="5" readonly aria-label="X Post 1 with zero links">${escapeHtml(defaultXPost1)}</textarea>
                <div class="char-counter" id="brk-x-post1-len">${escapeHtml(defaultXPost1.length)} / 280 chars (0 links - X reach safe)</div>
              </div>

              <div class="prompt-card">
                <div class="prompt-card-head">
                  <div>
                    <span class="tag cyan">POST 2 // SELF-REPLY LINK</span>
                    <span class="x-card-title">Instant Self-Reply (Drop Link Here)</span>
                  </div>
                  <button type="button" id="btn-copy-x2" class="btn btn-sm">Copy Post 2</button>
                </div>
                <textarea id="brk-x-post2" class="code-box x-post-box" rows="4" readonly aria-label="X Post 2 self-reply with link">${escapeHtml(defaultXPost2)}</textarea>
                <div class="char-counter" id="brk-x-post2-len">${escapeHtml(defaultXPost2.length)} / 280 chars</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3) CONTEXT & PROMPT TOKEN-DIET SIMULATOR -->
    <section id="sec-context-diet" class="${sectionClass("overview,save")}" data-show-on="overview,save" aria-labelledby="heading-context-diet">
      <div class="section-head">
        <div>
          <div class="section-kicker">ENGINE 1 // 100% CLIENT-SIDE TOKEN-DIET SIMULATOR</div>
          <h2 id="heading-context-diet">AGENTS.md / CLAUDE.md &amp; MCP Schema Bloat Auditor</h2>
        </div>
        <p class="section-note">Runs 100% in browser memory. Load a preset or paste your own instruction file to detect prefix-cache killers and generate a lean baseline.</p>
      </div>

      <div class="console-panel">
        <div class="preset-bar">
          <span class="preset-label">Sample Presets:</span>
          <button type="button" class="filter-btn active" data-diet-preset="bloated">Bloated 14-MCP + Clock Config</button>
          <button type="button" class="filter-btn" data-diet-preset="monorepo">Typical Monorepo CLAUDE.md</button>
          <button type="button" class="filter-btn" data-diet-preset="lean">Lean Titan Protocol Baseline</button>
        </div>

        <div class="console-grid-2">
          <div class="diet-left">
            <label class="field-label" for="diet-input">Paste Non-Secret AGENTS.md / CLAUDE.md / MCP Server Summary</label>
            <textarea id="diet-input" class="code-box editable-box" rows="13" spellcheck="false">${escapeHtml(buildDefaultBloatedConfig())}</textarea>
            <div class="action-row">
              <button type="button" id="btn-run-diet" class="btn primary">Audit 50-Turn Token Burn</button>
              <button type="button" id="btn-optimize-diet" class="btn">Synthesize Cache-Pinned Config</button>
            </div>
          </div>

          <div class="diet-right">
            <div class="diet-stats-row">
              <div class="tele-cell">
                <span>Est. Prefix Load</span>
                <b id="diet-est-tokens">16,840 tok/turn</b>
              </div>
              <div class="tele-cell">
                <span>50-Turn Before</span>
                <b id="diet-50t-before">842.0K tok</b>
              </div>
              <div class="tele-cell">
                <span>50-Turn Lean</span>
                <b id="diet-50t-after" class="text-cyan">269.4K tok</b>
              </div>
              <div class="tele-cell">
                <span>Net Reduction</span>
                <b id="diet-savings-pct" class="text-green">-68%</b>
              </div>
            </div>

            <div class="gauge-box" aria-label="50-Turn Token Burn Comparison Gauge">
              <div class="gauge-row">
                <span class="gauge-label">Current 50-Turn Burn (100%)</span>
                <div class="gauge-track">
                  <div class="gauge-fill gauge-before" style="width: 100%"></div>
                </div>
              </div>
              <div class="gauge-row">
                <span class="gauge-label">Titan Cache-Pinned After</span>
                <div class="gauge-track">
                  <div id="diet-bar-after" class="gauge-fill gauge-after" style="width: 32%"></div>
                </div>
              </div>
            </div>

            <div class="findings-wrap">
              <div class="sub-box-head">
                <span>Detected Prefix-Cache &amp; Context Anti-Patterns</span>
              </div>
              <div id="diet-findings-list" class="findings-list">
                <div class="finding-item severity-high">
                  <b>Dynamic Timestamp / Volatile Git Header in System Prefix</b>
                  <p>Mutating clock or git-dirty strings at the top of AGENTS.md invalidates 100% of KV prefix cache on every turn (+90% avoidable input cost).</p>
                </div>
                <div class="finding-item severity-high">
                  <b>14 Always-On Global MCP Tool Schemas (~13,800 tok/turn)</b>
                  <p>Serializing 300+ unused JSON tool definitions before user input bloats latency and burns weekly quota. Scope to 0-2 active repo MCPs.</p>
                </div>
                <div class="finding-item severity-med">
                  <b>Inline Historical Changelog Prose in Root Instruction File</b>
                  <p>Move release notes to docs/CHANGELOG.md so agents read them on demand instead of re-ingesting them across all 50 turns.</p>
                </div>
              </div>
            </div>

            <div class="prompt-card">
              <div class="prompt-card-head">
                <span>Optimized Prefix-Pinned Config Output</span>
                <button type="button" id="btn-copy-diet-opt" class="copy-btn">Copy Optimized Config</button>
              </div>
              <textarea id="diet-optimized-out" class="code-box" rows="7" readonly aria-label="Optimized configuration output">${escapeHtml(buildDefaultLeanConfig())}</textarea>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4) VERIFIED PLAYBOOK LEADERBOARD -->
    <section id="sec-playbooks" class="${sectionClass("overview,save")}" data-show-on="overview,save" aria-labelledby="heading-playbooks">
      <div class="section-head">
        <div>
          <div class="section-kicker">BENCHMARKED COMPRESSION RULES // <span id="playbook-count">Showing ${escapeHtml(snapshot.playbooks.length)} playbooks</span></div>
          <h2 id="heading-playbooks">Token-Efficiency Playbook Leaderboard</h2>
        </div>
        <div class="controls-inline">
          <div class="search-wrap">
            <input type="search" id="playbook-search" placeholder="Search playbooks, tools, mechanisms..." aria-label="Search playbooks" />
          </div>
          <select id="playbook-tool-filter" class="atm-select select-compact" aria-label="Filter by coding agent tool">
            <option value="all">All Agent Tools</option>
            <option value="web-chat">Web / Phone Chat AI</option>
            <option value="antigravity">Antigravity</option>
            <option value="claude-code">Claude Code</option>
            <option value="codex">Codex</option>
            <option value="cursor">Cursor</option>
            <option value="multi-agent">Multi-Agent</option>
          </select>
          <select id="playbook-sort" class="atm-select select-compact" aria-label="Sort playbooks">
            <option value="savings">Sort: Highest Savings %</option>
            <option value="votes">Sort: Most Upvoted</option>
            <option value="copies">Sort: Most Copied</option>
            <option value="proving">Sort: Proving Rim First</option>
          </select>
        </div>
      </div>

      <div class="filter-bar" role="group" aria-label="Playbook Categories">
        <button type="button" class="filter-btn active" data-pb-cat="all">All</button>
        <button type="button" class="filter-btn" data-pb-cat="cache-pinning">Cache Pinning</button>
        <button type="button" class="filter-btn" data-pb-cat="context-diet">Context Diet</button>
        <button type="button" class="filter-btn" data-pb-cat="model-routing">Model Routing</button>
        <button type="button" class="filter-btn" data-pb-cat="mcp-hygiene">MCP Hygiene</button>
        <button type="button" class="filter-btn" data-pb-cat="parallel-batching">Parallel Batching</button>
        <button type="button" class="filter-btn" data-pb-cat="reset-automation">Reset Automation</button>
      </div>

      <div id="playbook-grid" class="card-grid-3">
        ${playbooksHtml}
      </div>
    </section>

    <!-- 4B) CROSS-AGENT & MULTI-SUBSCRIPTION ORCHESTRATION PLAYBOOKS + OPEN ECOSYSTEM BOUNTIES -->
    <section id="sec-multi-sub" class="${sectionClass("overview,save,burn")}" data-show-on="overview,save,burn" aria-labelledby="heading-multi-sub">
      <div class="section-head">
        <div>
          <div class="section-kicker">CROSS-AGENT FLEET PATTERNS // OPEN-SOURCE ORCHESTRATION</div>
          <h2 id="heading-multi-sub">Cross-Agent &amp; Multi-Subscription Playbooks + Open Ecosystem Bounties</h2>
        </div>
        <p class="section-note">Combine independent coding subscriptions with git worktree isolation, local routers, and verifiable public-good targets.</p>
      </div>

      <div class="console-panel">
        <div class="oss-playbook-grid">
          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">ORCHESTRATOR</span>
              <span class="tag green">MIT LICENSE</span>
            </div>
            <h3><a href="https://github.com/stablyai/orca" target="_blank" rel="noopener noreferrer">stablyai/orca &#8599;</a></h3>
            <p class="oss-desc">Multi-agent task orchestration across local coding CLIs with isolated git worktrees, scoped task queues, and clean PR handoffs so parallel workers never collide.</p>
            <div class="oss-meta">Pattern: Coordinator + Disjoint Worktree Pool</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">QUOTA ROUTER</span>
              <span class="tag green">MIT LICENSE</span>
            </div>
            <h3><a href="https://github.com/router-for-me/CLIProxyAPI" target="_blank" rel="noopener noreferrer">router-for-me/CLIProxyAPI &#8599;</a></h3>
            <p class="oss-desc">Local OpenAI, Claude, and Gemini-compatible proxy router bridging your own authorized CLI subscriptions into unified local tooling and failover routing.</p>
            <div class="oss-meta">Pattern: Local Multi-Pool Failover (Verify Provider ToS)</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">PLAYBOOK GUIDE</span>
              <span class="tag cyan">CROSS-AGENT</span>
            </div>
            <h3><a href="https://github.com/jvogan/a-fable-of-codexes" target="_blank" rel="noopener noreferrer">jvogan/a-fable-of-codexes &#8599;</a></h3>
            <p class="oss-desc">Field-tested multi-agent Codex and Claude handoff patterns: spec-first contracts, adversarial diff review across model families, and bounded test-gated loops.</p>
            <div class="oss-meta">Pattern: Cross-Model Planner / Reviewer Handoff</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">WORKER BRIDGE</span>
              <span class="tag green">OPEN SOURCE</span>
            </div>
            <h3><a href="https://github.com/lbc9168/antigravity-codex-worker" target="_blank" rel="noopener noreferrer">lbc9168/antigravity-codex-worker &#8599;</a></h3>
            <p class="oss-desc">Bridges Antigravity IDE orchestration with isolated Codex CLI worker execution, letting you drain expiring Codex quota without leaving your primary Antigravity flow.</p>
            <div class="oss-meta">Pattern: Antigravity Coordinator -> Codex Worker</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">MCP ACCELERATOR</span>
              <span class="tag green">MIT LICENSE &middot; 5.5K+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/INK-Q/agy-fast" target="_blank" rel="noopener noreferrer">INK-Q/agy-fast &#8599;</a></h3>
            <p class="oss-desc">Non-invasive MCP accelerator plugin for Google Antigravity that trims tool round-trips and context overhead (-34% LLM turns, -31% token quota).</p>
            <div class="oss-meta">Pattern: Antigravity MCP Turn &amp; Quota Compression</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">DIFFICULTY ROUTER</span>
              <span class="tag green">APACHE-2.0 &middot; 554+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/sherwinvishesh/Intelligent-Model-Router" target="_blank" rel="noopener noreferrer">sherwinvishesh/Intelligent-Model-Router &#8599;</a></h3>
            <p class="oss-desc">Local prompt-difficulty router that scores incoming requests and dispatches routine tasks to smaller models so simple prompts never burn frontier tokens.</p>
            <div class="oss-meta">Pattern: Complexity-Gated Tiered Model Dispatch</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">RUST GATEWAY</span>
              <span class="tag green">APACHE-2.0 &middot; 1.4K+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/respanai/respan-gateway" target="_blank" rel="noopener noreferrer">respanai/respan-gateway &#8599;</a></h3>
            <p class="oss-desc">Open-source Rust multi-vendor LLM gateway offering low-latency unified routing, provider failover, and centralized request control across model endpoints.</p>
            <div class="oss-meta">Pattern: High-Throughput Rust Multi-Vendor Routing</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">BUDGET GATEWAY</span>
              <span class="tag green">APACHE-2.0 &middot; 433+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/eliasbiondo/antirion" target="_blank" rel="noopener noreferrer">eliasbiondo/antirion &#8599;</a></h3>
            <p class="oss-desc">Single-binary open-source AI gateway combining multi-provider routing with hard spend and token budget caps to prevent runaway agent loops.</p>
            <div class="oss-meta">Pattern: Single-Binary Routing + Hard Budget Caps</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">OVERNIGHT BURNER</span>
              <span class="tag green">MIT LICENSE &middot; 1,178+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/erkamyaman/sleepytoken" target="_blank" rel="noopener noreferrer">erkamyaman/sleepytoken &#8599;</a></h3>
            <p class="oss-desc">Spends leftover AI coding tokens while you sleep, turning backlog ideas in your notes into working prototype projects before your weekly quota resets.</p>
            <div class="oss-meta">Pattern: Unattended Pre-Reset Notes-to-Prototype Queue</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">CLI / MCP BRIDGE</span>
              <span class="tag green">MIT LICENSE &middot; 669+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/hejingzhouai/geminidock" target="_blank" rel="noopener noreferrer">hejingzhouai/geminidock &#8599;</a></h3>
            <p class="oss-desc">Turns macOS Gemini.app into a background CLI and MCP subagent callable from Antigravity, Codex, Claude Code, and Cursor to tap idle Gemini desktop quota.</p>
            <div class="oss-meta">Pattern: macOS Gemini.app Background MCP Subagent</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">AGENT SKILLS</span>
              <span class="tag green">APACHE-2.0</span>
            </div>
            <h3><a href="https://github.com/anthropics/rattle" target="_blank" rel="noopener noreferrer">anthropics/rattle (AGENTS.md + SKILL.md Patterns) &#8599;</a></h3>
            <p class="oss-desc">Anthropic research preview (commit 3237c1496bb7, not maintained) demonstrating high-density Agent Skill ergonomics: a 642 B / 10-line AGENTS.md router with anti-prior-bias reset and 4-6 hr build circuit breaker, heading-grep over whole-file reads, zero-thought boilerplate, 28-row habit-drop &amp; 15-row error-to-fix tables, bidirectional term tactics without mutable state, opaque-by-default caching, and scoped --only PREFIX checks.</p>
            <div class="oss-meta">Pattern: Tiny Root Router + Heading-Grep + Dense Semantic/Symptom Tables</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">ACP BRIDGE</span>
              <span class="tag green">MIT LICENSE</span>
            </div>
            <h3><a href="https://github.com/sachdevaethan5-prog/duet-bridge" target="_blank" rel="noopener noreferrer">sachdevaethan5-prog/duet-bridge &#8599;</a></h3>
            <p class="oss-desc">Open-source local ACP bridge routing T3 Code sessions into Claude Duet credit pools so coding workloads can draw from underused Duet allowances.</p>
            <div class="oss-meta">Pattern: Local T3 Code -&gt; Claude Duet Pool Bridge</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">QUOTA FAILOVER</span>
              <span class="tag green">MIT LICENSE &middot; 48.7K+ &#9733;</span>
            </div>
            <h3><a href="https://github.com/yetone/magpie" target="_blank" rel="noopener noreferrer">yetone/magpie &#8599;</a></h3>
            <p class="oss-desc">Multi-subscription quota pooler and automatic failover router across paid coding plans (Claude, ChatGPT/Codex, Copilot, GLM Coding Plan, Kimi Code) inside Claude Code, Codex, and Claude Desktop when individual plan windows hit rate limits.</p>
            <div class="oss-meta">Pattern: Multi-Plan Quota Pooling &amp; Rate-Limit Failover (Verify Provider ToS)</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">SELF-SPECULATIVE LORA</span>
              <span class="tag green">MIT LICENSE &middot; UP TO 3.65X</span>
            </div>
            <h3><a href="https://github.com/NVlabs/SoloSpec" target="_blank" rel="noopener noreferrer">NVlabs/SoloSpec &#8599;</a></h3>
            <p class="oss-desc">NVIDIA self-speculative LoRA (92M/404M) + LiteTree parallel diffusion drafter achieving up to 3.65x local LLM speedup (Qwen3.8-27B, Nemotron-3.5-Lightning-30B-A3B, DiffusionGemma-26B) with zero quality loss and zero separate draft-model VRAM overhead (<a href="https://huggingface.co/collections/nvidia/solospec" target="_blank" rel="noopener noreferrer">HF Checkpoints &#8599;</a>).</p>
            <div class="oss-meta">Pattern: Zero-Draft-VRAM Local Speculative Decoding (SGLang / vLLM)</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">MCP SCHEMA DIET</span>
              <span class="tag green">APACHE-2.0 &middot; -99.2% TOK</span>
            </div>
            <h3><a href="https://github.com/activeing123/mcptoon" target="_blank" rel="noopener noreferrer">activeing123/mcptoon &#8599;</a></h3>
            <p class="oss-desc">Zero-dependency Python CLI unifying skills and MCP configs across 103+ coding agents while cutting tiktoken-measured MCP tool schema token overhead by 99.2%.</p>
            <div class="oss-meta">Pattern: Cross-Agent Unified MCP &amp; Skill Schema Compression</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">LAZY MCP WRAPPER</span>
              <span class="tag green">APACHE-2.0 &middot; ATLASSIAN LABS</span>
            </div>
            <h3><a href="https://github.com/atlassian-labs/mcp-compressor" target="_blank" rel="noopener noreferrer">atlassian-labs/mcp-compressor &#8599;</a></h3>
            <p class="oss-desc">Official Atlassian Labs progressive MCP tool schema discovery and execution wrapper (TypeScript, Python, and Rust) slashing idle system-prompt token burn.</p>
            <div class="oss-meta">Pattern: Progressive On-Demand MCP Tool Discovery</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">RUST DEDUP ENGINE</span>
              <span class="tag green">APACHE-2.0 / MIT &middot; 13-TOK REF</span>
            </div>
            <h3><a href="https://github.com/ojuschugh1/sqz" target="_blank" rel="noopener noreferrer">ojuschugh1/sqz &#8599;</a></h3>
            <p class="oss-desc">Pure-Rust zero-LLM-call context compressor deduplicating repeated tool payloads into compact 13-token references while preserving prefix KV-cache stability.</p>
            <div class="oss-meta">Pattern: Pre-Injection Session Payload Deduplication</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">CLI OUTPUT FILTER</span>
              <span class="tag green">APACHE-2.0 &middot; -60% TO -99%</span>
            </div>
            <h3><a href="https://github.com/ppgranger/token-saver" target="_blank" rel="noopener noreferrer">ppgranger/token-saver &#8599;</a></h3>
            <p class="oss-desc">36 deterministic CLI output processors (git, pytest, npm, docker, kubectl, terraform) cutting terminal output tokens by 60-99% while preserving stack traces and diffs.</p>
            <div class="oss-meta">Pattern: Deterministic Terminal Stdout Compression</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">KV-CACHE COMPRESSOR</span>
              <span class="tag green">APACHE-2.0 &middot; NVIDIA</span>
            </div>
            <h3><a href="https://github.com/NVIDIA/kvpress" target="_blank" rel="noopener noreferrer">NVIDIA/kvpress &#8599;</a></h3>
            <p class="oss-desc">Open-source KV-cache compression toolkit shrinking long-context memory footprints for local and self-hosted LLM inference without retraining base weights.</p>
            <div class="oss-meta">Pattern: Long-Context Local KV Memory Compression</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">CROSS-QUERY KV SHARE</span>
              <span class="tag green">APACHE-2.0 &middot; VLLM &amp; SGLANG</span>
            </div>
            <h3><a href="https://github.com/LMCache/LMCache" target="_blank" rel="noopener noreferrer">LMCache/LMCache &#8599;</a></h3>
            <p class="oss-desc">Reusable KV-cache persistence and cross-query prefix KV-cache sharing layer for vLLM and SGLang so parallel coding subagents never recompute shared repo context.</p>
            <div class="oss-meta">Pattern: Multi-Query Prefix KV Sharing for vLLM / SGLang</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag gold">SUBSYSTEM REGISTRY</span>
              <span class="tag cyan">GAME &amp; AI BLUEPRINTS</span>
            </div>
            <h3><a href="https://blueprintbin.com" target="_blank" rel="noopener noreferrer">BlueprintBin &#8599;</a></h3>
            <p class="oss-desc">Subsystem-level open-source game and AI code registry so coding agents reference verified architectural subsystems instead of burning output tokens rewriting boilerplate.</p>
            <div class="oss-meta">Pattern: Verified Subsystem Reuse Over Boilerplate Regen</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">LONG-HORIZON RULE</span>
              <span class="tag gold">0-TOKEN SCRIPTS</span>
            </div>
            <h3>Local Script Execution Over Chain-of-Thought</h3>
            <p class="oss-desc">Offload deterministic loops, batch validations, diff checks, and math sweeps to local Node.js or Python scripts (0 LLM tokens) rather than burning reasoning and output tokens across multi-hour agent runs (@paz_al3x pattern).</p>
            <div class="oss-meta">Pattern: Deterministic Local Script Loops -&gt; Compact JSON Summary</div>
          </article>

          <article class="oss-card">
            <div class="card-top">
              <span class="tag cyan">BURN STRATEGY</span>
              <span class="tag gold">FAST-MODE TIP</span>
            </div>
            <h3>Banked Reset Fast-Mode Ideas</h3>
            <p class="oss-desc">In the final hours before reset, switch to high-throughput fast mode and spin expiring quota into playable single-file Three.js 3D worlds (SkyBench), mechanical puzzle chambers, or storyboarded AI short-film packs.</p>
            <div class="oss-meta">Pattern: Final-Hour Surplus -&gt; 3D Worlds &amp; Short Films</div>
          </article>
        </div>

        <div class="eco-bounty-box">
          <div class="sub-box-head">
            <span>Direct Open Ecosystem Bounties (Zero-Login Public-Good Compute Targets)</span>
            <a href="#sec-bounties" class="btn btn-sm">Jump to 18 Live Bounties</a>
          </div>
          <div class="eco-bounty-strip">
            <a href="https://skybench.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>SkyBench 3D &#8599;</b>
              <span>Zero-asset WebGL2 &amp; Three.js spatial worlds</span>
            </a>
            <a href="https://ai3dindex.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>AI3DIndex &#8599;</b>
              <span>Open 3D model, PBR &amp; spatial benchmark index</span>
            </a>
            <a href="https://virtualcellathome.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>VirtualCellAtHome &#8599;</b>
              <span>Single-cell perturbation &amp; biology evals</span>
            </a>
            <a href="https://openbounds.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>OpenBounds &#8599;</b>
              <span>Lean 4 proofs &amp; extremal math witnesses</span>
            </a>
            <a href="https://livingclassicbooks.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>LivingClassicBooks &#8599;</b>
              <span>Spoiler-gated classic book graphs &amp; timelines</span>
            </a>
            <a href="https://howeverythingworksathome.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer" class="eco-bounty-pill">
              <b>HowEverythingWorksAtHome &#8599;</b>
              <span>First-principles causal mechanism DAGs</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 5) CROSS-ECOSYSTEM PUBLIC-GOOD BOUNTY ROUTER & LIVE BURN LEDGER -->
    <section id="sec-bounties" class="${sectionClass("overview,burn")}" data-show-on="overview,burn" aria-labelledby="heading-bounties">
      <div class="section-head">
        <div>
          <div class="section-kicker">FOLDING@HOME FOR EXPIRING AI TOKENS // <span id="bounty-count">Showing ${escapeHtml(snapshot.bounties.length)} public-good bounties</span></div>
          <h2 id="heading-bounties">Cross-Ecosystem Public-Good Bounty Router (7 Live Platforms)</h2>
        </div>
        <div class="search-wrap">
          <input type="search" id="bounty-search" placeholder="Search 3D worlds, math proofs, biology, books..." aria-label="Search public-good bounties" />
        </div>
      </div>

      <div class="ecosystem-pulse" aria-label="Live Ecosystem Network Counts">
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.skybench_worlds)}</b> SkyBench 3D Worlds</span>
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.colossus_chambers)}</b> COLOSSUS Chambers</span>
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.virtualcell_benchmarks)}</b> VirtualCell Benchmarks</span>
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.openbounds_problems)}</b> OpenBounds Math Problems</span>
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.livingclassics_books)}</b> LivingClassicBooks</span>
        <span class="pulse-chip"><b>${escapeHtml(stats.ecosystem_live.howeverythingworks_nodes)}</b> Tech-Tree Nodes</span>
      </div>

      <div class="filter-bar" role="group" aria-label="Filter Bounties by Platform">
        <button type="button" class="filter-btn active" data-bounty-platform="all">All 7 Platforms</button>
        <button type="button" class="filter-btn" data-bounty-platform="SkyBench">SkyBench</button>
        <button type="button" class="filter-btn" data-bounty-platform="COLOSSUS">COLOSSUS</button>
        <button type="button" class="filter-btn" data-bounty-platform="VirtualCellAtHome">VirtualCellAtHome</button>
        <button type="button" class="filter-btn" data-bounty-platform="OpenBounds">OpenBounds</button>
        <button type="button" class="filter-btn" data-bounty-platform="LivingClassicBooks">LivingClassicBooks</button>
        <button type="button" class="filter-btn" data-bounty-platform="HowEverythingWorksAtHome">HowEverythingWorksAtHome</button>
        <button type="button" class="filter-btn" data-bounty-platform="AITokenMaximizer">AITokenMaximizer</button>
      </div>

      <div class="filter-bar tier-filter-bar" role="group" aria-label="Filter Bounties by Token Budget">
        <button type="button" class="filter-btn active" data-bounty-tier="all">All Budgets</button>
        <button type="button" class="filter-btn" data-bounty-tier="quick-50k">Quick ~50K</button>
        <button type="button" class="filter-btn" data-bounty-tier="medium-250k">Medium ~250K</button>
        <button type="button" class="filter-btn" data-bounty-tier="mega-1m">Mega 1M+</button>
      </div>

      <div id="bounty-grid" class="card-grid-3">
        ${bountiesHtml}
      </div>

      <div class="console-panel ledger-panel">
        <div class="ledger-grid-2">
          <div class="receipt-form-col">
            <div class="section-kicker">VERIFIABLE PUBLIC-GOOD PROOF</div>
            <h3>Log Recovered Compute Burn Receipt</h3>
            <p class="section-note">Completed a pre-reset benchmark run or open-source hardening pass? Log your public artifact URL to credit the live recovered-compute ledger.</p>

            <form id="receipt-form" class="atm-form">
              <div class="field-group">
                <label class="field-label" for="rcpt-bounty">Completed Bounty</label>
                <select id="rcpt-bounty" class="atm-select" required>
                  ${bountySelectOptions}
                </select>
              </div>

              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="rcpt-handle">Builder Handle</label>
                  <input type="text" id="rcpt-handle" class="atm-input" placeholder="@your_handle" maxlength="64" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="rcpt-tool">Coding Agent Tool</label>
                  <select id="rcpt-tool" class="atm-select" required>
                    <option value="web-chat">Web / Phone Chat AI</option>
                    <option value="antigravity">Antigravity</option>
                    <option value="claude-code">Claude Code</option>
                    <option value="codex">Codex</option>
                    <option value="cursor">Cursor</option>
                    <option value="multi-agent">Multi-Agent</option>
                  </select>
                </div>
              </div>

              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="rcpt-model">Model Used</label>
                  <input type="text" id="rcpt-model" class="atm-input" placeholder="e.g. Claude Opus 4.6 / GPT-5.4 / Gemini 3.1 Pro" maxlength="80" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="rcpt-tokens">Expiring Tokens Routed</label>
                  <input type="number" id="rcpt-tokens" class="atm-input" min="5000" max="500000000" step="1000" value="250000" required />
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="rcpt-url">Public Artifact / Verification URL</label>
                <input type="url" id="rcpt-url" class="atm-input" placeholder="https://skybench.advancedsuperintelligence.workers.dev/... or public PR URL" required />
              </div>

              <div class="field-group">
                <label class="field-label" for="rcpt-summary">Run Summary &amp; Output Proof</label>
                <textarea id="rcpt-summary" class="atm-input" rows="3" placeholder="Describe the verified benchmark artifact, chamber, proof, or test suite produced..." maxlength="500" required></textarea>
              </div>

              <div class="action-row">
                <button type="submit" class="btn primary">Log Burn Receipt to D1 Ledger</button>
              </div>
              <div id="rcpt-status" class="form-feedback" aria-live="polite"></div>
            </form>
          </div>

          <div class="receipt-list-col">
            <div class="section-kicker">LIVE D1 TELEMETRY STREAM</div>
            <h3>Live Recovered Compute Ledger</h3>
            <div id="receipt-ledger-list" class="receipt-ledger-list">
              ${receiptsHtml}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- COMPACT AGENT & MCP QUICK-CONNECT STRIP ON OVERVIEW -->
    <section class="${sectionClass("overview", "agent-overview-strip")}" data-show-on="overview" aria-label="Agent and MCP Quick Connect">
      <div class="console-panel">
        <div class="agent-head">
          <div>
            <div class="section-kicker">MACHINE-READABLE PROTOCOL // STREAMABLE HTTP MCP + LLMS.TXT</div>
            <h2>Connect Coding Agents Directly or Submit a Playbook</h2>
            <p class="agent-sub">Zero API keys required. Point Claude Code, Codex, Cursor, or Antigravity at <code>/mcp</code> or <code>/llms.txt</code> to pull verified playbooks, audit context bloat, and claim 24h reset bounties autonomously.</p>
          </div>
          <a href="/submit" class="btn primary" data-nav-tab="submit">Open Full Submit &amp; MCP Console</a>
        </div>
        <div class="agent-grid">
          <div class="agent-card">
            <div class="agent-card-title"><span>Agent Discovery Manifest</span><span class="tag gold">GET</span></div>
            <p class="agent-card-role">Complete plain-text briefing for any LLM coding agent.</p>
            <div class="ep-row"><a href="/llms.txt">${escapeHtml(cleanOrigin)}/llms.txt</a></div>
          </div>
          <div class="agent-card">
            <div class="agent-card-title"><span>Streamable HTTP MCP Server</span><span class="tag cyan">POST / GET</span></div>
            <p class="agent-card-role">JSON-RPC 2.0 tools for audits, playbooks, bounties &amp; receipts.</p>
            <div class="ep-row"><a href="/mcp">${escapeHtml(cleanOrigin)}/mcp</a></div>
          </div>
          <div class="agent-card">
            <div class="agent-card-title"><span>Full JSON Hub Snapshot</span><span class="tag green">REST</span></div>
            <p class="agent-card-role">Live stats, playbooks, 7-platform bounties &amp; burn receipts.</p>
            <div class="ep-row"><a href="/api/v1/snapshot">${escapeHtml(cleanOrigin)}/api/v1/snapshot</a></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6) SUBMIT PLAYBOOK & AGENT MCP HUB -->
    <section id="sec-submit" class="${sectionClass("submit")}" data-show-on="submit" aria-labelledby="heading-submit">
      <div class="section-head">
        <div>
          <div class="section-kicker">COMMUNITY PROVING RIM &amp; MCP ENDPOINTS</div>
          <h2 id="heading-submit">Submit a Token-Compression Playbook &amp; Connect MCP Agents</h2>
        </div>
        <p class="section-note">All submissions run through our Anti-Slop Verifier: concrete 50-turn token delta, copyable rule snippet, and strict zero-secret screening. Code is 0BSD; data is CC0-1.0.</p>
      </div>

      <div class="console-panel">
        <div class="submit-grid-2">
          <div class="submit-form-col">
            <h3>Proving Rim Playbook Submission</h3>
            <form id="submit-pb-form" class="atm-form">
              <div class="field-group">
                <label class="field-label" for="sub-title">Playbook Title</label>
                <input type="text" id="sub-title" class="atm-input" placeholder="e.g. Static Prefix Header + On-Demand Subagent Logs" maxlength="110" required />
              </div>

              <div class="field-group">
                <label class="field-label" for="sub-tagline">One-Line Quantified Tagline</label>
                <input type="text" id="sub-tagline" class="atm-input" placeholder="e.g. Cuts 50-turn monorepo refactor cost 61% by isolating test logs to child tasks" maxlength="180" required />
              </div>

              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="sub-category">Category</label>
                  <select id="sub-category" class="atm-select" required>
                    <option value="cache-pinning">Cache Pinning</option>
                    <option value="context-diet">Context Diet</option>
                    <option value="model-routing">Model Routing</option>
                    <option value="mcp-hygiene">MCP Hygiene</option>
                    <option value="parallel-batching">Parallel Batching</option>
                    <option value="reset-automation">Reset Automation</option>
                  </select>
                </div>

                <div class="field-group">
                  <label class="field-label" for="sub-tools">Primary Agent Target</label>
                  <select id="sub-tools" class="atm-select" required>
                    <option value="multi-agent" selected>Multi-Agent (All Major CLIs)</option>
                    <option value="web-chat">Web / Phone Chat AI</option>
                    <option value="antigravity">Antigravity</option>
                    <option value="claude-code">Claude Code</option>
                    <option value="codex">Codex</option>
                    <option value="cursor">Cursor</option>
                  </select>
                </div>
              </div>

              <div class="field-row-3">
                <div class="field-group">
                  <label class="field-label" for="sub-before">50-Turn Before (tok)</label>
                  <input type="number" id="sub-before" class="atm-input" min="10000" max="50000000" step="1000" value="420000" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="sub-after">50-Turn After (tok)</label>
                  <input type="number" id="sub-after" class="atm-input" min="2000" max="50000000" step="1000" value="145000" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="sub-cache">Cache Hit Gain (%)</label>
                  <input type="number" id="sub-cache" class="atm-input" min="0" max="99" step="1" value="38" required />
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="sub-mechanism">Causal Mechanism (Why It Saves Tokens Without Hurting Quality)</label>
                <textarea id="sub-mechanism" class="atm-input" rows="3" placeholder="Explain the exact KV-cache, tool-schema, or routing mechanism..." required></textarea>
              </div>

              <div class="field-group">
                <label class="field-label" for="sub-snippet">Drop-In AGENTS.md / CLAUDE.md / CLI Config Snippet</label>
                <textarea id="sub-snippet" class="code-box editable-box" rows="6" placeholder="# Paste exact copyable rule or config block (never include API keys or secrets)..." required></textarea>
              </div>

              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="sub-verify">Benchmark / Reproduction Note</label>
                  <input type="text" id="sub-verify" class="atm-input" placeholder="e.g. Verified across 50-turn TypeScript Worker test loop" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="sub-author">Author Handle</label>
                  <input type="text" id="sub-author" class="atm-input" placeholder="@your_handle" maxlength="64" required />
                </div>
              </div>

              <div class="action-row">
                <button type="button" id="btn-dryrun-pb" class="btn">Dry-Run Anti-Slop Verifier</button>
                <button type="submit" id="btn-submit-pb" class="btn primary">Submit Playbook (CC0-1.0)</button>
              </div>
              <div id="submit-pb-feedback" class="form-feedback" aria-live="polite"></div>
            </form>
          </div>

          <div class="submit-mcp-col">
            <h3>Streamable HTTP <code>/mcp</code> &amp; REST API Quickstart</h3>
            <p class="section-note">Zero authentication, zero API keys, full CORS enabled. Connect any MCP-capable coding agent in 10 seconds:</p>

            <div class="agent-card">
              <div class="agent-card-title">
                <span>1. Claude Code &amp; Codex CLI Registration</span>
                <span class="tag gold">MCP</span>
              </div>
              <pre class="code-pre"><code>claude mcp add --transport http aitokenmaximizer ${escapeHtml(cleanOrigin)}/mcp</code></pre>
            </div>

            <div class="agent-card">
              <div class="agent-card-title">
                <span>2. Cursor / Generic <code>mcp.json</code> Config</span>
                <span class="tag cyan">JSON-RPC 2.0</span>
              </div>
              <pre class="code-pre"><code>{
  "mcpServers": {
    "aitokenmaximizer": {
      "url": "${escapeHtml(cleanOrigin)}/mcp"
    }
  }
}</code></pre>
            </div>

            <div class="agent-card">
              <div class="agent-card-title">
                <span>3. Open REST &amp; Discovery Endpoints</span>
                <span class="tag green">CC0-1.0</span>
              </div>
              <div class="ep-stack">
                <div class="ep-row"><span>GET</span><a href="/llms.txt">/llms.txt</a></div>
                <div class="ep-row"><span>GET</span><a href="/.well-known/mcp.json">/.well-known/mcp.json</a></div>
                <div class="ep-row"><span>GET</span><a href="/api/v1/snapshot">/api/v1/snapshot</a></div>
                <div class="ep-row"><span>GET</span><a href="/api/v1/playbooks">/api/v1/playbooks</a></div>
                <div class="ep-row"><span>GET</span><a href="/api/v1/bounties">/api/v1/bounties</a></div>
                <div class="ep-row"><span>POST</span><code>/api/v1/audit</code></div>
                <div class="ep-row"><span>POST</span><code>/api/v1/receipts</code></div>
                <div class="ep-row"><span>POST</span><code>/api/v1/playbooks</code></div>
              </div>
            </div>

            <div class="zero-trust-callout">
              <strong>Legal &amp; Provider ToS Alignment:</strong> AITokenMaximizer never proxies model APIs, never collects keys or cookies, never scrapes web UIs, and never pools accounts. Every prompt runs locally in your own authorized CLI on your own repositories or public-domain open science benchmarks.
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div>
      <strong>AITokenMaximizer</strong> by <a href="https://x.com/advancedsuperintelligence" target="_blank" rel="noopener noreferrer">@advancedsuperintelligence</a> // Zero-Trust Quota Efficiency &amp; Public-Good Compute Router // Code: <code>0BSD</code> // Benchmark Data: <code>CC0-1.0</code>
    </div>
    <div class="footer-links">
      <a href="/llms.txt">llms.txt</a>
      <a href="/openapi.json">openapi.json</a>
      <a href="/.well-known/mcp.json">mcp.json</a>
      <a href="/api/snapshot">API Snapshot</a>
      <a href="https://asi.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer">ASI Hub</a>
      <a href="https://skybench.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer">SkyBench</a>
      <a href="https://colossus.advancedsuperintelligence.workers.dev" target="_blank" rel="noopener noreferrer">COLOSSUS</a>
      <a href="mailto:advancedsuperintelligence@gmail.com">advancedsuperintelligence@gmail.com</a>
    </div>
  </footer>

  <div id="atm-toast" class="atm-toast" role="status" aria-live="polite"></div>

  <script>
    window.__ATM_SNAPSHOT__ = ${serializeForScript(snapshot)};
    window.__ATM_TAB__ = ${serializeForScript(activeTab)};
    window.__ATM_ORIGIN__ = ${serializeForScript(cleanOrigin)};
  </script>
  <script src="/app.js?v=titan2" defer></script>
</body>
</html>`;
}
