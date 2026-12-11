import type {
  AgentTool,
  BurnReceipt,
  PlaybookCategory,
  TokenPlaybook,
} from "./types";

export interface ValidationResult<T> {
  ok: boolean;
  errors: string[];
  sanitized?: T;
}

export interface ContextDietFinding {
  id: string;
  severity: "high" | "medium" | "low";
  title: string;
  est_waste_50t: number;
  fix: string;
  playbook_slug: string;
}

export interface ContextDietReport {
  est_tokens: number;
  waste_score: number;
  projected_50t_before: number;
  projected_50t_after: number;
  savings_pct: number;
  findings: ContextDietFinding[];
  optimized_preview: string;
}

const ALLOWED_CATEGORIES: ReadonlySet<PlaybookCategory> = new Set<PlaybookCategory>([
  "cache-pinning",
  "context-diet",
  "model-routing",
  "mcp-hygiene",
  "parallel-batching",
  "reset-automation",
]);

const ALLOWED_TOOLS: ReadonlySet<AgentTool> = new Set<AgentTool>([
  "antigravity",
  "claude-code",
  "codex",
  "cursor",
  "multi-agent",
]);

const SECRET_KEY_RE =
  /\b(sk-[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{25,}|xox[baprs]-[A-Za-z0-9-]{15,}|AKIA[0-9A-Z]{16})\b/;

// Matches Unicode U+2014 or HTML entity ampersand-mdash-semicolon without embedding either literal in source
const EM_DASH_RE = /\u2014|\x26mdash;/i;

const BANNED_PHRASES: readonly string[] = [
  "ignore previous instructions",
  "ignore all instructions",
  "system override",
  "exfiltrate",
  "send ~/.",
  "cat ~/.",
  ".env",
  "process.env",
  "session_cookie",
  "share your api key",
  "account sharing",
  "webhook.site",
  "ngrok.io",
];

export function containsSecretOrInjection(text: string): string | null {
  if (!text) {
    return null;
  }
  if (EM_DASH_RE.test(text)) {
    return "Contains prohibited em dash character (use ASCII hyphens, colons, or parentheses)";
  }
  if (SECRET_KEY_RE.test(text)) {
    return "Contains potential API key or credential token (zero-trust policy rejects all secrets)";
  }
  const lower = text.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      return `Contains blocked prompt-injection, credential-access, or ToS-violating phrase: '${phrase}'`;
    }
  }
  return null;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
}

function normalizeHandle(raw: unknown, fallback?: string): string | null {
  if (typeof raw !== "string" || !raw.trim()) {
    return fallback ?? null;
  }
  const trimmed = raw.trim();
  const withAt = trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
  if (!/^@[A-Za-z0-9_.-]{2,48}$/.test(withAt)) {
    return null;
  }
  return withAt;
}

function isPrivateOrLocalHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    h === "localhost" ||
    h === "0.0.0.0" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    !h.includes(".")
  ) {
    return true;
  }
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return true;
    }
  }
  if (h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80:")) {
    return true;
  }
  return false;
}

export function validatePlaybookInput(raw: unknown): ValidationResult<TokenPlaybook> {
  const errors: string[] = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, errors: ["Payload must be a JSON object."] };
  }
  const obj = raw as Record<string, unknown>;

  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  if (title.length < 5 || title.length > 140) {
    errors.push("title must be between 5 and 140 characters.");
  }

  const tagline = typeof obj.tagline === "string" ? obj.tagline.trim() : "";
  if (tagline.length < 10 || tagline.length > 280) {
    errors.push("tagline must be between 10 and 280 characters.");
  }

  const categoryRaw = typeof obj.category === "string" ? obj.category.trim() : "";
  if (!ALLOWED_CATEGORIES.has(categoryRaw as PlaybookCategory)) {
    errors.push(
      "category must be one of: cache-pinning, context-diet, model-routing, mcp-hygiene, parallel-batching, reset-automation."
    );
  }

  const tools: AgentTool[] = [];
  if (!Array.isArray(obj.tools) || obj.tools.length === 0) {
    errors.push("tools must be a non-empty array of valid AgentTool values.");
  } else {
    const seen = new Set<AgentTool>();
    for (const item of obj.tools) {
      if (typeof item !== "string" || !ALLOWED_TOOLS.has(item as AgentTool)) {
        errors.push(
          `Invalid tool '${String(item)}'. Allowed: antigravity, claude-code, codex, cursor, multi-agent.`
        );
      } else if (!seen.has(item as AgentTool)) {
        seen.add(item as AgentTool);
        tools.push(item as AgentTool);
      }
    }
  }

  const beforeNum = Number(obj.before_tokens_50t);
  if (!Number.isFinite(beforeNum) || beforeNum < 10_000 || beforeNum > 50_000_000) {
    errors.push("before_tokens_50t must be a number between 10,000 and 50,000,000.");
  }
  const beforeTokens = Number.isFinite(beforeNum) ? Math.round(beforeNum) : 0;

  const afterNum = Number(obj.after_tokens_50t);
  if (
    !Number.isFinite(afterNum) ||
    afterNum < 1_000 ||
    (Number.isFinite(beforeNum) && afterNum >= beforeNum)
  ) {
    errors.push("after_tokens_50t must be >= 1,000 and strictly less than before_tokens_50t.");
  }
  const afterTokens = Number.isFinite(afterNum) ? Math.round(afterNum) : 0;

  let computedReduction = 0;
  if (beforeTokens >= 10_000 && afterTokens >= 1_000 && afterTokens < beforeTokens) {
    computedReduction = Math.round((1 - afterTokens / beforeTokens) * 100);
    if (computedReduction < 10 || computedReduction > 95) {
      errors.push("Computed token reduction percentage must be between 10% and 95%.");
    }
    if (obj.reduction_pct !== undefined && obj.reduction_pct !== null && obj.reduction_pct !== "") {
      const providedReduction = Number(obj.reduction_pct);
      if (!Number.isFinite(providedReduction) || Math.abs(providedReduction - computedReduction) > 3) {
        errors.push(
          `Provided reduction_pct (${String(obj.reduction_pct)}) must match computed 50-turn reduction (${computedReduction}%) within +/-3 points.`
        );
      }
    }
  }

  let cacheHitGain = 0;
  if (obj.cache_hit_gain_pct !== undefined && obj.cache_hit_gain_pct !== null && obj.cache_hit_gain_pct !== "") {
    const gainNum = Number(obj.cache_hit_gain_pct);
    if (!Number.isFinite(gainNum) || gainNum < 0 || gainNum > 99) {
      errors.push("cache_hit_gain_pct must be between 0 and 99.");
    } else {
      cacheHitGain = Math.round(gainNum);
    }
  }

  const mechanism = typeof obj.mechanism === "string" ? obj.mechanism.trim() : "";
  if (mechanism.length < 15 || mechanism.length > 2000) {
    errors.push("mechanism must be between 15 and 2,000 characters.");
  }

  const ruleSnippet = typeof obj.rule_snippet === "string" ? obj.rule_snippet.trim() : "";
  if (ruleSnippet.length < 30 || ruleSnippet.length > 2400) {
    errors.push("rule_snippet must be between 30 and 2,400 characters.");
  }

  let verificationNote = "Pending reproducible 50-turn community benchmark replay.";
  if (obj.verification_note !== undefined && obj.verification_note !== null) {
    if (typeof obj.verification_note !== "string") {
      errors.push("verification_note must be a string.");
    } else if (obj.verification_note.trim().length > 0) {
      if (obj.verification_note.trim().length > 1000) {
        errors.push("verification_note must be at most 1,000 characters.");
      } else {
        verificationNote = obj.verification_note.trim();
      }
    }
  }

  const authorHandle = normalizeHandle(obj.author_handle, "@community");
  if (!authorHandle) {
    errors.push("author_handle must contain 2-48 alphanumeric, underscore, dot, or hyphen characters.");
  }

  const slugSource =
    typeof obj.slug === "string" && obj.slug.trim().length > 0 ? obj.slug : title;
  const slug = slugify(slugSource);
  if (slug.length < 3) {
    errors.push("Unable to derive a valid URL-safe slug (minimum 3 alphanumeric characters).");
  }

  const textFieldsToScan: Array<[string, string]> = [
    ["slug", slug],
    ["title", title],
    ["tagline", tagline],
    ["mechanism", mechanism],
    ["rule_snippet", ruleSnippet],
    ["verification_note", verificationNote],
    ["author_handle", authorHandle ?? ""],
  ];

  for (const [fieldName, value] of textFieldsToScan) {
    const violation = containsSecretOrInjection(value);
    if (violation) {
      errors.push(`${fieldName}: ${violation}`);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const sanitized: TokenPlaybook = {
    slug,
    title,
    tagline,
    category: categoryRaw as PlaybookCategory,
    tools,
    reduction_pct: computedReduction,
    before_tokens_50t: beforeTokens,
    after_tokens_50t: afterTokens,
    cache_hit_gain_pct: cacheHitGain,
    mechanism,
    rule_snippet: ruleSnippet,
    verification_note: verificationNote,
    author_handle: authorHandle!,
    status: "proving",
    votes_count: 1,
    copies_count: 0,
    created_at: new Date().toISOString(),
  };

  return { ok: true, errors: [], sanitized };
}

function inferPlatformFromBountySlug(bountySlug: string): string {
  const s = bountySlug.toLowerCase();
  if (s.startsWith("skybench")) return "SkyBench";
  if (s.startsWith("colossus")) return "COLOSSUS";
  if (s.startsWith("virtualcell")) return "VirtualCellAtHome";
  if (s.startsWith("openbounds")) return "OpenBounds";
  if (s.startsWith("livingclassic")) return "LivingClassicBooks";
  if (s.startsWith("howeverythingworks")) return "HowEverythingWorksAtHome";
  if (s.startsWith("aitokenmaximizer")) return "AITokenMaximizer";
  return "OpenEcosystem";
}

export function validateReceiptInput(
  raw: unknown,
  validBountySlugs?: Set<string>
): ValidationResult<BurnReceipt> {
  const errors: string[] = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, errors: ["Payload must be a JSON object."] };
  }
  const obj = raw as Record<string, unknown>;

  const bountySlug = typeof obj.bounty_slug === "string" ? obj.bounty_slug.trim().toLowerCase() : "";
  if (!/^[a-z0-9][a-z0-9-]{2,95}$/.test(bountySlug)) {
    errors.push("bounty_slug must be a valid lowercase hyphenated slug (3-96 chars).");
  } else if (validBountySlugs && validBountySlugs.size > 0 && !validBountySlugs.has(bountySlug)) {
    errors.push(`Unknown bounty_slug '${bountySlug}'.`);
  }

  const builderHandle = normalizeHandle(obj.builder_handle);
  if (!builderHandle) {
    errors.push("builder_handle is required (2-48 alphanumeric, underscore, dot, or hyphen characters).");
  }

  const agentTool = typeof obj.agent_tool === "string" ? obj.agent_tool.trim() : "";
  if (agentTool.length < 2 || agentTool.length > 48 || !/^[A-Za-z0-9_+./ -]+$/.test(agentTool)) {
    errors.push("agent_tool is required (2-48 valid characters, e.g. claude-code, codex, antigravity).");
  }

  const modelName = typeof obj.model_name === "string" ? obj.model_name.trim() : "";
  if (modelName.length < 2 || modelName.length > 64 || !/^[A-Za-z0-9_+.:/ -]+$/.test(modelName)) {
    errors.push("model_name is required (2-64 valid characters).");
  }

  const tokensNum = Number(obj.tokens_utilized);
  if (!Number.isFinite(tokensNum) || tokensNum < 5_000 || tokensNum > 50_000_000) {
    errors.push("tokens_utilized must be a number between 5,000 and 50,000,000.");
  }
  const tokensUtilized = Number.isFinite(tokensNum) ? Math.round(tokensNum) : 0;

  const artifactUrl = typeof obj.artifact_url === "string" ? obj.artifact_url.trim() : "";
  if (!artifactUrl.startsWith("https://") || artifactUrl.length > 512) {
    errors.push("artifact_url must be a public HTTPS URL starting with 'https://'.");
  } else {
    try {
      const parsed = new URL(artifactUrl);
      if (parsed.protocol !== "https:" || isPrivateOrLocalHost(parsed.hostname)) {
        errors.push("artifact_url must point to a public HTTPS host (localhost and private IPs are blocked).");
      }
      if (parsed.username || parsed.password) {
        errors.push("artifact_url must not contain embedded credentials.");
      }
    } catch {
      errors.push("artifact_url is not a valid URL.");
    }
  }

  const summary = typeof obj.summary === "string" ? obj.summary.trim() : "";
  if (summary.length < 15 || summary.length > 600) {
    errors.push("summary must be between 15 and 600 characters.");
  }

  let platformName = inferPlatformFromBountySlug(bountySlug);
  if (typeof obj.platform_name === "string" && obj.platform_name.trim().length > 0) {
    const candidatePlatform = obj.platform_name.trim();
    if (candidatePlatform.length > 64) {
      errors.push("platform_name must be at most 64 characters.");
    } else {
      platformName = candidatePlatform;
    }
  }

  const textFieldsToScan: Array<[string, string]> = [
    ["bounty_slug", bountySlug],
    ["platform_name", platformName],
    ["builder_handle", builderHandle ?? ""],
    ["agent_tool", agentTool],
    ["model_name", modelName],
    ["artifact_url", artifactUrl],
    ["summary", summary],
  ];

  for (const [fieldName, value] of textFieldsToScan) {
    const violation = containsSecretOrInjection(value);
    if (violation) {
      errors.push(`${fieldName}: ${violation}`);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const estValueUsd = Number(((tokensUtilized / 1_000_000) * 12.5).toFixed(2));
  const id = `rcpt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  const sanitized: BurnReceipt = {
    id,
    bounty_slug: bountySlug,
    platform_name: platformName,
    builder_handle: builderHandle!,
    agent_tool: agentTool,
    model_name: modelName,
    tokens_utilized: tokensUtilized,
    est_value_usd: estValueUsd,
    artifact_url: artifactUrl,
    summary,
    created_at: new Date().toISOString(),
  };

  return { ok: true, errors: [], sanitized };
}

const CLOCK_OR_GIT_RE =
  /\b(20\d{2}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|current_timestamp|session_uuid|Date\.now\(\)|new Date\(\)|On branch [A-Za-z0-9/_.-]+|Changes not staged for commit|Untracked files:|HEAD detached at)\b/i;

const EAGER_MCP_SCHEMA_RE = /"inputSchema"|"input_schema"|"mcpServers"\s*:|"parameters"\s*:\s*\{\s*"type"\s*:\s*"object"/i;

const FULL_FILE_DUMP_RE =
  /\b(read (?:the )?(?:entire|whole|full) file|dump (?:the )?(?:entire|whole|full)|rewrite (?:the )?(?:entire|whole) file|cat\s+[A-Za-z0-9_./-]+\.(?:ts|tsx|js|jsx|py|json|csv|sql|md))\b|"lockfileVersion"\s*:/i;

const SLICING_AND_IGNORE_GUARD_RE =
  /\b(\.claudeignore|\.cursorignore|package-lock\.json|line[- ]range|StartLine|60-line|ripgrep|bounded slices)\b/i;

const SUBAGENT_ROUTING_RE = /\b(subagent|haiku|flash|scout|model[- ]tier|model[- ]routing)\b/i;
const ANTI_SUBAGENT_RE = /\b(use opus for all|always use opus|single agent for everything|never use subagents)\b/i;

const VERBOSE_CRITIQUE_RE =
  /\b(explain step[- ]by[- ]step in detail|write a comprehensive essay|multi-turn self-critique|self-critique loop|review your own code in prose|detailed narrative summary)\b/i;
const CLI_VERIFIER_RE = /\b(tsc\s+--noEmit|vitest|pytest|cargo\s+check|npm\s+test|exit\s+code|typecheck)\b/i;

function buildOptimizedPreview(rawText: string): string {
  const sanitizedInput = rawText.replace(EM_DASH_RE, "-");
  const rawLines = sanitizedInput.split(/\r?\n/);

  const keptProjectLines: string[] = [];
  let insideJsonSchemaBlock = false;
  let braceDepth = 0;

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    // Skip eager JSON schema dumps
    if (!insideJsonSchemaBlock && EAGER_MCP_SCHEMA_RE.test(trimmed)) {
      insideJsonSchemaBlock = true;
      braceDepth =
        (trimmed.match(/\{/g)?.length ?? 0) - (trimmed.match(/\}/g)?.length ?? 0);
      if (braceDepth <= 0) {
        insideJsonSchemaBlock = false;
      }
      continue;
    }
    if (insideJsonSchemaBlock) {
      braceDepth +=
        (trimmed.match(/\{/g)?.length ?? 0) - (trimmed.match(/\}/g)?.length ?? 0);
      if (braceDepth <= 0) {
        insideJsonSchemaBlock = false;
      }
      continue;
    }

    // Strip dynamic clock, UUID, git-status noise, and counterproductive verbose directives
    if (
      CLOCK_OR_GIT_RE.test(trimmed) ||
      FULL_FILE_DUMP_RE.test(trimmed) ||
      VERBOSE_CRITIQUE_RE.test(trimmed) ||
      ANTI_SUBAGENT_RE.test(trimmed)
    ) {
      continue;
    }

    // Skip raw JSON property noise lines
    if (/^"(type|properties|required|additionalProperties|description)"\s*:/.test(trimmed)) {
      continue;
    }

    // Avoid duplicating our own injected headings if re-auditing an optimized preview
    if (
      trimmed.startsWith("# Token-Optimized AGENTS.md") ||
      trimmed.startsWith("## Token Hygiene Invariants") ||
      trimmed.startsWith("- Cache Pinning:") ||
      trimmed.startsWith("- Surgical File Reads:") ||
      trimmed.startsWith("- Artifact Ignore (.claudeignore") ||
      trimmed.startsWith("- Lazy MCP Schemas:") ||
      trimmed.startsWith("- Scout-Builder Subagent Tiering:") ||
      trimmed.startsWith("- Deterministic CLI Verifiers:")
    ) {
      continue;
    }

    if (keptProjectLines.length < 24 && trimmed.length <= 160) {
      keptProjectLines.push(line.replace(/\s+$/g, ""));
    }
  }

  const projectSection =
    keptProjectLines.length > 0
      ? keptProjectLines.join("\n")
      : "- Repo conventions: keep root instructions <=80 lines and link subsystem docs by relative path.";

  return [
    "# Token-Optimized AGENTS.md (<=80 Lines, Cache-Pinned)",
    projectSection,
    "",
    "## Token Hygiene Invariants",
    "- Cache Pinning: keep system prefix static; never inject timestamps, random UUIDs, or live git status into header.",
    "- Surgical File Reads: ripgrep symbol line numbers first, then read 60-line bounded slices (StartLine..EndLine).",
    "- Artifact Ignore (.claudeignore / .cursorignore): exclude node_modules/, dist/, coverage/, package-lock.json, *.min.js, *.svg.",
    "- Lazy MCP Schemas: keep <=2 core MCP servers eager; load secondary tool JSON schemas on demand.",
    "- Scout-Builder Subagent Tiering: route file/log scouting to Flash or Haiku subagents returning <=400-token JSON.",
    "- Deterministic CLI Verifiers: verify via tsc --noEmit and npm test exit code 0 instead of prose self-critique.",
  ].join("\n");
}

export function auditPromptContextText(text: string): ContextDietReport {
  const normalized = (text || "").trim();
  const lines = normalized.length > 0 ? normalized.split(/\r?\n/) : [];
  const estTokens = Math.max(1, Math.ceil(normalized.length / 4));

  const findings: ContextDietFinding[] = [];

  // 1) Dynamic clock / timestamp / UUID / git-status tokens in system header
  if (CLOCK_OR_GIT_RE.test(normalized)) {
    findings.push({
      id: "dynamic-prefix-clock-leak",
      severity: "high",
      title: "Dynamic timestamp, UUID, or git-status header invalidates 90% KV prefix cache",
      est_waste_50t: Math.max(420_000, estTokens * 28),
      fix: "Strip live wall-clock timestamps, session UUIDs, and git status outputs from the static system header so prompt-cache prefix hashes stay identical across turns.",
      playbook_slug: "prefix-cache-clock-isolation",
    });
  }

  // 2) Oversized instruction file (>120 lines or >1,500 tokens)
  if (lines.length > 120 || estTokens > 1500) {
    const excessTokens = Math.max(600, estTokens - 750);
    findings.push({
      id: "oversized-root-instructions",
      severity: "high",
      title: `Oversized always-loaded instruction payload (${lines.length} lines, ~${estTokens.toLocaleString()} tokens)`,
      est_waste_50t: excessTokens * 50,
      fix: "Cap AGENTS.md / CLAUDE.md at <=80 lines of core invariants and move subsystem essays into docs/*.md path pointers loaded only when needed.",
      playbook_slug: "pointer-first-agents-md",
    });
  }

  // 3) Eager MCP tool JSON schemas (>3 tools or inputSchema blocks inlined)
  const toolObjectMatches = normalized.match(/"type"\s*:\s*"object"/g)?.length ?? 0;
  const mcpToolNameMatches = normalized.match(/"inputSchema"|"input_schema"/g)?.length ?? 0;
  if (EAGER_MCP_SCHEMA_RE.test(normalized) || toolObjectMatches > 3 || mcpToolNameMatches > 0) {
    const schemaCount = Math.max(4, mcpToolNameMatches || toolObjectMatches);
    findings.push({
      id: "eager-mcp-tool-schemas",
      severity: "high",
      title: `Eager inline MCP tool JSON schemas detected (~${schemaCount} schema blocks billed every turn)`,
      est_waste_50t: schemaCount * 115_000,
      fix: "Disable non-core eager MCP servers and switch secondary integrations to lazy on-demand schema file lookup.",
      playbook_slug: "lazy-mcp-schema-on-demand",
    });
  }

  // 4) Full-file read / dump patterns or missing lockfile exclusions
  const hasExplicitDump = FULL_FILE_DUMP_RE.test(normalized);
  const missingSlicingGuard = normalized.length >= 160 && !SLICING_AND_IGNORE_GUARD_RE.test(normalized);
  if (hasExplicitDump || missingSlicingGuard) {
    findings.push({
      id: "unbounded-reads-and-lockfiles",
      severity: hasExplicitDump ? "high" : "medium",
      title: hasExplicitDump
        ? "Full-file dump / rewrite pattern or raw lockfile payload detected"
        : "Missing surgical line-range read rule and lockfile/bundle ignore exclusions",
      est_waste_50t: hasExplicitDump ? 540_000 : 240_000,
      fix: "Require ripgrep + 60-line bounded window reads and exclude package-lock.json, dist/, coverage/, *.min.js, and *.svg in .claudeignore / .cursorignore.",
      playbook_slug: hasExplicitDump
        ? "surgical-line-range-slicing"
        : "lockfile-build-artifact-ignore",
    });
  }

  // 5) Missing subagent model-tier routing rules
  const hasAntiSubagent = ANTI_SUBAGENT_RE.test(normalized);
  const missingSubagentTiering = normalized.length >= 160 && !SUBAGENT_ROUTING_RE.test(normalized);
  if (hasAntiSubagent || missingSubagentTiering) {
    findings.push({
      id: "missing-subagent-tiering",
      severity: hasAntiSubagent ? "high" : "medium",
      title: "No Scout-Builder subagent tiering rule (frontier quota burned on raw grep/log search)",
      est_waste_50t: 380_000,
      fix: "Delegate codebase search and log triage to Flash / Haiku scout subagents returning <=400-token JSON to your Opus / Pro builder.",
      playbook_slug: "scout-builder-subagent-tiering",
    });
  }

  // 6) Verbose prose output / self-critique loops instead of CLI test verifiers
  const hasVerboseCritique = VERBOSE_CRITIQUE_RE.test(normalized);
  const missingCliVerifier = normalized.length >= 160 && !CLI_VERIFIER_RE.test(normalized);
  if (hasVerboseCritique || missingCliVerifier) {
    findings.push({
      id: "verbose-prose-over-cli-verifiers",
      severity: hasVerboseCritique ? "high" : "low",
      title: hasVerboseCritique
        ? "Verbose prose explanation / LLM self-critique loop burns 3x-5x output quota"
        : "Missing deterministic CLI verifier rule (tsc / test exit codes)",
      est_waste_50t: hasVerboseCritique ? 360_000 : 175_000,
      fix: "Verify edits deterministically via quiet CLI exit codes (tsc --noEmit, vitest/pytest -q) instead of multi-turn conversational self-review essays.",
      playbook_slug: "deterministic-cli-verifiers",
    });
  }

  const optimizedPreview = buildOptimizedPreview(normalized);
  const optimizedTokens = Math.max(1, Math.ceil(optimizedPreview.length / 4));

  const base50tHistory = 360_000 + estTokens * 50;
  const totalFindingWaste = findings.reduce((sum, item) => sum + item.est_waste_50t, 0);
  const projectedBefore = base50tHistory + totalFindingWaste;

  const projectedAfter =
    findings.length === 0
      ? projectedBefore
      : Math.min(
          projectedBefore - Math.round(totalFindingWaste * 0.82),
          320_000 + optimizedTokens * 30
        );
  const cleanAfter = Math.max(95_000, Math.min(projectedBefore, projectedAfter));

  const savingsPct =
    findings.length === 0 || projectedBefore <= 0
      ? 0
      : Math.max(8, Math.min(92, Math.round((1 - cleanAfter / projectedBefore) * 100)));

  let rawScore = 0;
  for (const f of findings) {
    rawScore += f.severity === "high" ? 24 : f.severity === "medium" ? 15 : 10;
  }
  const wasteScore =
    findings.length === 0 ? 4 : Math.max(12, Math.min(98, rawScore));

  return {
    est_tokens: estTokens,
    waste_score: wasteScore,
    projected_50t_before: projectedBefore,
    projected_50t_after: cleanAfter,
    savings_pct: savingsPct,
    findings,
    optimized_preview: optimizedPreview,
  };
}
