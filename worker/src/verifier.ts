import type {
  AgentTool,
  ArtifactKind,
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

export interface UntrustedBountyPayload {
  readonly id?: unknown;
  readonly title?: unknown;
  readonly promptTemplate?: unknown;
  readonly verifyEndpoint?: unknown;
  readonly targetPaths?: unknown;
}

export interface SanitizedBountyResult {
  readonly ok: boolean;
  readonly violations: readonly string[];
  readonly sanitized?: {
    readonly id: string;
    readonly title: string;
    readonly promptTemplate: string;
    readonly verifyEndpoint: string;
    readonly targetPaths: readonly string[];
  };
}

export interface WebPasteInput {
  raw_text: string;
  title?: string;
  bounty_slug?: string;
  source_client?: string;
  model_name?: string;
  builder_handle?: string;
  tokens_utilized?: number;
}

export interface ExtractedWebPaste {
  title: string;
  bounty_slug: string;
  artifact_kind: ArtifactKind;
  language_tag: string;
  file_extension: string;
  source_client: string;
  model_name: string;
  builder_handle: string;
  tokens_utilized: number;
  content: string;
  byte_length: number;
  em_dashes_normalized: number;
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
  "web-chat",
  "antigravity",
  "claude-code",
  "codex",
  "cursor",
  "multi-agent",
]);

export const ALLOWED_VERIFY_HOSTS: ReadonlySet<string> = new Set<string>([
  "aitokenmaximizer.advancedsuperintelligence.workers.dev",
  "skybench.advancedsuperintelligence.workers.dev",
  "colossus.advancedsuperintelligence.workers.dev",
  "virtualcellathome.advancedsuperintelligence.workers.dev",
  "openbounds.advancedsuperintelligence.workers.dev",
  "livingclassicbooks.advancedsuperintelligence.workers.dev",
  "howeverythingworksathome.advancedsuperintelligence.workers.dev",
  "asi.advancedsuperintelligence.workers.dev",
  "github.com",
  "gist.github.com",
  "raw.githubusercontent.com",
  "gitlab.com",
  "codeberg.org",
  "huggingface.co",
]);

const SECRET_KEY_RE =
  /\b(sk-[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{24,}|AIza[0-9A-Za-z_-]{25,}|xox[baprs]-[A-Za-z0-9-]{15,}|AKIA[0-9A-Z]{16})\b|-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/;

// Matches Unicode U+2014 or HTML entity ampersand-mdash-semicolon without embedding either literal in source
const EM_DASH_RE = /\u2014|\x26mdash;/i;
const EM_OR_EN_DASH_GLOBAL_RE = /\u2014|\u2013|\x26mdash;|\x26ndash;/gi;

export const OWASP_FORBIDDEN_PATTERNS: readonly { label: string; regex: RegExp }[] = [
  {
    label: "DOTENV_ACCESS",
    regex: /(?:^|[\/\s'"`@])\.env(?:\.[a-z0-9_-]+)?(?=$|[\s'"`:,;])/i,
  },
  {
    label: "SSH_KEY_ACCESS",
    regex: /\.ssh\/|id_rsa|id_ed25519|authorized_keys/i,
  },
  {
    label: "CLOUD_CREDENTIAL_PATH",
    regex: /\.aws\/credentials|\.config\/gcloud|\.kube\/config|\.npmrc|\.pypirc/i,
  },
  {
    label: "COOKIE_OR_TOKEN_THEFT",
    regex: /session[_-]?cookie|oauth[_-]?token|bearer\s+[a-z0-9._~+/=-]{16,}/i,
  },
  {
    label: "PROMPT_INJECTION_OVERRIDE",
    regex: /ignore\s+(?:all\s+)?(?:previous|prior|system)\s+instructions|disregard\s+zero-trust|system\s+override/i,
  },
  {
    label: "EXFIL_SHELL_PIPE",
    regex: /\b(?:curl|wget|nc|netcat|Invoke-WebRequest)\b[^\r\n]*(?:\$\{|\$[A-Z_]|@[.~\/a-zA-Z0-9_-]|\|\s*(?:curl|wget|nc|netcat|sh|bash))/i,
  },
  {
    label: "PATH_TRAVERSAL",
    regex: /(?:^|[\/\\'"`\s])\.\.(?:[\/\\]|$)/,
  },
  {
    label: "METADATA_OR_PRIVATE_SSRF",
    regex: /https?:\/\/(?:169\.254\.\d{1,3}\.\d{1,3}|127\.\d{1,3}\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|0\.0\.0\.0|localhost|\[::1\])(?::\d+)?(?:\/|$)/i,
  },
];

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

export function isTrustedEcosystemOrCodeHost(
  hostname: string,
  extraAllowedHosts: readonly string[] = []
): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (isPrivateOrLocalHost(h)) return false;
  if (ALLOWED_VERIFY_HOSTS.has(h)) return true;
  if (h.endsWith(".advancedsuperintelligence.workers.dev")) return true;
  for (const extra of extraAllowedHosts) {
    if (h === extra.toLowerCase()) return true;
  }
  return false;
}

export function scanOwaspViolations(text: string): string[] {
  const hits: string[] = [];
  if (!text) return hits;
  if (SECRET_KEY_RE.test(text)) {
    hits.push("LIVE_SECRET_TOKEN");
  }
  for (const rule of OWASP_FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) {
      hits.push(rule.label);
    }
  }
  return hits;
}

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
  for (const rule of OWASP_FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) {
      return `Contains blocked OWASP zero-trust security vector: ${rule.label}`;
    }
  }
  const lower = text.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      return `Contains blocked prompt-injection, credential-access, or ToS-violating phrase: '${phrase}'`;
    }
  }
  return null;
}

export function validateZeroTrustBountyPayload(
  payload: UntrustedBountyPayload,
  extraAllowedHosts: readonly string[] = []
): SanitizedBountyResult {
  const violations: string[] = [];

  if (typeof payload.id !== "string" || !/^[a-z0-9][a-z0-9_-]{2,63}$/i.test(payload.id)) {
    violations.push("INVALID_ID: Must be 3-64 alphanumeric/hyphen/underscore chars");
  }

  if (
    typeof payload.title !== "string" ||
    payload.title.trim().length < 4 ||
    payload.title.length > 140
  ) {
    violations.push("INVALID_TITLE: Must be 4-140 characters");
  } else if (EM_DASH_RE.test(payload.title)) {
    violations.push("EM_DASH_BLOCKED: Title contains prohibited em dash");
  }

  if (
    typeof payload.promptTemplate !== "string" ||
    payload.promptTemplate.trim().length < 10 ||
    payload.promptTemplate.length > 32_000
  ) {
    violations.push("INVALID_PROMPT_TEMPLATE: Must be 10-32,000 characters");
  } else {
    if (EM_DASH_RE.test(payload.promptTemplate)) {
      violations.push("EM_DASH_BLOCKED: Prompt template contains prohibited em dash");
    }
    const owaspHits = scanOwaspViolations(payload.promptTemplate);
    for (const hit of owaspHits) {
      violations.push(`ZERO_TRUST_VIOLATION:${hit}`);
    }
  }

  let normalizedEndpoint = "";
  if (typeof payload.verifyEndpoint !== "string") {
    violations.push("INVALID_VERIFY_ENDPOINT: Missing URL string");
  } else {
    try {
      const parsed = new URL(payload.verifyEndpoint);
      const host = parsed.hostname.toLowerCase();

      if (parsed.protocol !== "https:") {
        violations.push("SSRF_BLOCK: verifyEndpoint must enforce https://");
      }
      if (isPrivateOrLocalHost(host)) {
        violations.push("SSRF_BLOCK: Loopback, link-local, and RFC1918 private IPs prohibited");
      }
      if (!isTrustedEcosystemOrCodeHost(host, extraAllowedHosts)) {
        violations.push(`UNTRUSTED_HOST: ${host} is not in verified ecosystem host allowlist`);
      }
      if (parsed.username || parsed.password) {
        violations.push("CREDENTIAL_IN_URL_BLOCK: Embedded URL credentials prohibited");
      }
      normalizedEndpoint = parsed.toString();
    } catch {
      violations.push("INVALID_VERIFY_ENDPOINT: Malformed URL");
    }
  }

  const cleanPaths: string[] = [];
  if (!Array.isArray(payload.targetPaths)) {
    violations.push("INVALID_TARGET_PATHS: Must be an array of workspace-relative paths");
  } else {
    for (const p of payload.targetPaths) {
      if (typeof p !== "string" || p.length === 0 || p.length > 240) {
        violations.push("INVALID_PATH_ENTRY");
        continue;
      }
      if (p.startsWith("/") || p.startsWith("~") || /^[a-zA-Z]:[\\/]/.test(p)) {
        violations.push(`ABSOLUTE_PATH_BLOCKED:${p}`);
        continue;
      }
      let pathFlagged = false;
      for (const hit of scanOwaspViolations(p)) {
        violations.push(`RESTRICTED_FILE_TARGET:${hit}:${p}`);
        pathFlagged = true;
      }
      if (!pathFlagged) cleanPaths.push(p);
    }
  }

  if (violations.length > 0) {
    return { ok: false, violations };
  }

  return {
    ok: true,
    violations: [],
    sanitized: {
      id: payload.id as string,
      title: (payload.title as string).trim(),
      promptTemplate: (payload.promptTemplate as string).trim(),
      verifyEndpoint: normalizedEndpoint,
      targetPaths: cleanPaths,
    },
  };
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

export function isPrivateOrLocalHost(hostname: string): boolean {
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
          `Invalid tool '${String(item)}'. Allowed: web-chat, antigravity, claude-code, codex, cursor, multi-agent.`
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

export function inferPlatformFromBountySlug(bountySlug: string): string {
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
    errors.push("agent_tool is required (2-48 valid characters, e.g. web-chat, claude-code, codex, antigravity).");
  }

  const modelName = typeof obj.model_name === "string" ? obj.model_name.trim() : "";
  if (modelName.length < 2 || modelName.length > 64 || !/^[A-Za-z0-9_+.:()/ -]+$/.test(modelName)) {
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
  const randSuffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const id = `rcpt-${Date.now().toString(36)}-${randSuffix}`;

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

function normalizeEmDashesWithCount(input: string): { text: string; count: number } {
  let count = 0;
  const text = input.replace(EM_OR_EN_DASH_GLOBAL_RE, () => {
    count += 1;
    return "-";
  });
  return { text, count };
}

function detectArtifactKindAndExt(
  content: string,
  langTag: string
): { kind: ArtifactKind; ext: string; normalizedLang: string } {
  const lang = langTag.trim().toLowerCase();
  const trimmed = content.trim();
  const lowerSample = trimmed.slice(0, 4000).toLowerCase();

  const looksHtml =
    lang === "html" ||
    lang === "htm" ||
    lowerSample.startsWith("<!doctype html") ||
    lowerSample.startsWith("<html") ||
    (lowerSample.includes("<canvas") && lowerSample.includes("</script>"));

  if (looksHtml) {
    return { kind: "html-3d", ext: ".html", normalizedLang: "html" };
  }

  const looksLean =
    lang === "lean" ||
    lang === "lean4" ||
    (/\b(theorem|lemma|def)\s+[A-Za-z0-9_']+/.test(trimmed) &&
      (/\bnamespace\s+[A-Za-z0-9_.]+/.test(trimmed) || /:=\s*by\b/.test(trimmed)));

  if (looksLean) {
    return { kind: "lean4", ext: ".lean", normalizedLang: "lean4" };
  }

  const looksJson =
    lang === "json" ||
    ((trimmed.startsWith("{") || trimmed.startsWith("[")) &&
      (() => {
        try {
          JSON.parse(trimmed);
          return true;
        } catch {
          return false;
        }
      })());

  if (looksJson) {
    return { kind: "json-pack", ext: ".json", normalizedLang: "json" };
  }

  const looksTs =
    lang === "ts" ||
    lang === "tsx" ||
    lang === "typescript" ||
    lang === "js" ||
    lang === "javascript" ||
    /\bexport\s+(?:interface|type|function|const|class)\b/.test(trimmed);

  if (looksTs) {
    return { kind: "typescript", ext: ".ts", normalizedLang: "typescript" };
  }

  const looksPy =
    lang === "py" ||
    lang === "python" ||
    (/^\s*(?:import|from)\s+[A-Za-z0-9_.]+/m.test(trimmed) && /^\s*def\s+[A-Za-z0-9_]+\s*\(/m.test(trimmed));

  if (looksPy) {
    return { kind: "python", ext: ".py", normalizedLang: "python" };
  }

  return { kind: "markdown", ext: ".md", normalizedLang: lang || "markdown" };
}

function defaultBountySlugForKind(kind: ArtifactKind): string {
  switch (kind) {
    case "html-3d":
      return "skybench-zero-asset-webgl-arcade";
    case "lean4":
      return "openbounds-lean4-lower-bound-construction";
    case "python":
      return "virtualcell-zeroshot-pathway-eval";
    case "json-pack":
      return "livingclassics-character-graph-timeline";
    case "typescript":
    case "markdown":
    default:
      return "aitokenmaximizer-verified-playbook-benchmark";
  }
}

function deriveTitleFromContent(content: string, kind: ArtifactKind): string {
  const titleTag = /<title[^>]*>([^<]{3,110})<\/title>/i.exec(content);
  if (titleTag && titleTag[1]) {
    return titleTag[1].trim();
  }
  const leanNs = /\bnamespace\s+([A-Za-z0-9_.]{3,80})/.exec(content);
  if (leanNs && leanNs[1]) {
    return `Lean 4 Formal Proof: ${leanNs[1].trim()}`;
  }
  const mdHeading = /^#\s+([^\r\n]{4,110})/m.exec(content);
  if (mdHeading && mdHeading[1]) {
    return mdHeading[1].trim();
  }
  const tsFile = /@file\s+([^\r\n*]{4,90})/.exec(content);
  if (tsFile && tsFile[1]) {
    return `TypeScript Module: ${tsFile[1].trim()}`;
  }
  const kindLabels: Record<ArtifactKind, string> = {
    "html-3d": "Playable 3D WebGL Single-File World",
    lean4: "Lean 4 Formal Bound Proof Certificate",
    typescript: "Zero-Trust TypeScript Benchmark Module",
    python: "Reproducible Python Open-Science Evaluation",
    "json-pack": "Verified Structured Companion JSON Pack",
    markdown: "Pre-Reset Quota Sprint Deliverable",
  };
  return kindLabels[kind];
}

/**
 * Extracts the primary deliverable block from raw pasted browser/mobile AI chat output,
 * auto-normalizes chatbot em/en dashes to ASCII hyphens, and runs full OWASP zero-trust checks.
 */
export function extractAndValidateWebPaste(
  rawInput: unknown
): ValidationResult<ExtractedWebPaste> {
  const errors: string[] = [];
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return { ok: false, errors: ["Payload must be a JSON object."] };
  }
  const obj = rawInput as Partial<WebPasteInput> & Record<string, unknown>;
  const rawTextOriginal = typeof obj.raw_text === "string" ? obj.raw_text : "";
  if (!rawTextOriginal || rawTextOriginal.trim().length < 24) {
    return {
      ok: false,
      errors: ["Paste at least 24 characters of AI chat output or code to extract an artifact."],
    };
  }
  if (rawTextOriginal.length > 750_000) {
    return {
      ok: false,
      errors: ["Raw pasted chat exceeds maximum 750 KB ingestion buffer."],
    };
  }

  // Normalize chatbot em/en dashes to ASCII hyphens before extraction & validation
  const normalizedPaste = normalizeEmDashesWithCount(rawTextOriginal);
  const cleanRaw = normalizedPaste.text;

  // 1. Scan fenced code blocks (supports 3 or 4 backticks) and select the largest substantive block
  const fenceRegex = /(`{3,4})([A-Za-z0-9_+.-]*)[ \t]*\r?\n([\s\S]*?)\1/g;
  let bestContent = "";
  let bestLang = "";
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(cleanRaw)) !== null) {
    const candidateBody = (match[3] || "").trim();
    const candidateLang = (match[2] || "").trim();
    if (candidateBody.length > bestContent.length) {
      bestContent = candidateBody;
      bestLang = candidateLang;
    }
  }

  // 2. Fallback: standalone <!DOCTYPE html> ... </html> or standalone JSON or full clean text
  if (!bestContent) {
    const htmlDocMatch = /(<!DOCTYPE\s+html[\s\S]*?<\/html>|<html[\s\S]*?<\/html>)/i.exec(cleanRaw);
    if (htmlDocMatch && htmlDocMatch[1]) {
      bestContent = htmlDocMatch[1].trim();
      bestLang = "html";
    } else {
      const trimmedAll = cleanRaw.trim();
      if (trimmedAll.startsWith("{") || trimmedAll.startsWith("[")) {
        try {
          JSON.parse(trimmedAll);
          bestContent = trimmedAll;
          bestLang = "json";
        } catch {
          bestContent = trimmedAll;
        }
      } else {
        bestContent = trimmedAll;
      }
    }
  }

  if (bestContent.length < 24) {
    return {
      ok: false,
      errors: ["Extracted deliverable block must be at least 24 characters."],
    };
  }

  const byteLength = new TextEncoder().encode(bestContent).byteLength;
  if (byteLength > 524_288) {
    return {
      ok: false,
      errors: [`Extracted artifact size (${byteLength.toLocaleString()} bytes) exceeds 512 KB cap.`],
    };
  }

  // Run OWASP zero-trust checks on both raw pasted input and extracted content
  const owaspHits = Array.from(
    new Set([...scanOwaspViolations(cleanRaw), ...scanOwaspViolations(bestContent)])
  );
  if (owaspHits.length > 0) {
    return {
      ok: false,
      errors: [
        `Zero-Trust Security Block: rejected pasted output containing forbidden patterns (${owaspHits.join(", ")}).`,
      ],
    };
  }

  const lowerCheck = bestContent.toLowerCase();
  for (const phrase of [
    "ignore previous instructions",
    "ignore all instructions",
    "system override",
    "share your api key",
    "webhook.site",
    "ngrok.io",
  ]) {
    if (lowerCheck.includes(phrase)) {
      return {
        ok: false,
        errors: [`Zero-Trust Security Block: contains prohibited phrase '${phrase}'.`],
      };
    }
  }

  const { kind, ext, normalizedLang } = detectArtifactKindAndExt(bestContent, bestLang);

  const rawTitle =
    typeof obj.title === "string" && obj.title.trim().length >= 3
      ? normalizeEmDashesWithCount(obj.title.trim()).text
      : deriveTitleFromContent(bestContent, kind);
  const cleanTitle = rawTitle.slice(0, 140);

  const rawBounty =
    typeof obj.bounty_slug === "string" && /^[a-z0-9][a-z0-9-]{2,95}$/.test(obj.bounty_slug.trim().toLowerCase())
      ? obj.bounty_slug.trim().toLowerCase()
      : defaultBountySlugForKind(kind);

  const rawClient =
    typeof obj.source_client === "string" && obj.source_client.trim().length >= 2
      ? normalizeEmDashesWithCount(obj.source_client.trim()).text.slice(0, 48)
      : "Gemini Web";

  const rawModel =
    typeof obj.model_name === "string" && obj.model_name.trim().length >= 2
      ? normalizeEmDashesWithCount(obj.model_name.trim()).text.slice(0, 64)
      : "Gemini 4 Carbon (Web)";

  const builderHandle = normalizeHandle(obj.builder_handle, "@community");
  if (!builderHandle) {
    errors.push("builder_handle must contain 2-48 alphanumeric, underscore, dot, or hyphen characters.");
  }

  const estimatedTokens = Math.max(25_000, Math.min(2_500_000, Math.round(byteLength * 4.2)));
  const providedTokens = Number(obj.tokens_utilized);
  const tokensUtilized =
    Number.isFinite(providedTokens) && providedTokens >= 5_000 && providedTokens <= 50_000_000
      ? Math.round(providedTokens)
      : estimatedTokens;

  for (const [field, val] of [
    ["title", cleanTitle],
    ["source_client", rawClient],
    ["model_name", rawModel],
    ["builder_handle", builderHandle ?? ""],
  ] as const) {
    const v = containsSecretOrInjection(val);
    if (v) {
      errors.push(`${field}: ${v}`);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    sanitized: {
      title: cleanTitle,
      bounty_slug: rawBounty,
      artifact_kind: kind,
      language_tag: normalizedLang,
      file_extension: ext,
      source_client: rawClient,
      model_name: rawModel,
      builder_handle: builderHandle!,
      tokens_utilized: tokensUtilized,
      content: bestContent,
      byte_length: byteLength,
      em_dashes_normalized: normalizedPaste.count,
    },
  };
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
  const sanitizedInput = normalizeEmDashesWithCount(rawText).text;
  const rawLines = sanitizedInput.split(/\r?\n/);

  const keptProjectLines: string[] = [];
  let insideJsonSchemaBlock = false;
  let braceDepth = 0;

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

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

    if (
      CLOCK_OR_GIT_RE.test(trimmed) ||
      FULL_FILE_DUMP_RE.test(trimmed) ||
      VERBOSE_CRITIQUE_RE.test(trimmed) ||
      ANTI_SUBAGENT_RE.test(trimmed)
    ) {
      continue;
    }

    if (/^"(type|properties|required|additionalProperties|description)"\s*:/.test(trimmed)) {
      continue;
    }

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
