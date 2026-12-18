// AITokenMaximizer Worker Entrypoint (REST API + SSR UI + OpenAPI 3.1 + Streamable HTTP MCP)
// License: 0BSD (code) / CC0-1.0 (data) - @advancedsuperintelligence

import {
  Env,
  AgentTool,
  BudgetTier,
  PlaybookCategory,
  TokenPlaybook,
  EcosystemBounty,
  BurnReceipt,
  GlobalStats,
  HubSnapshot,
} from './types';
import {
  SEED_PLAYBOOKS,
  SEED_BOUNTIES,
  SEED_RECEIPTS,
  SEED_TELEMETRY,
} from './seed_data';
import {
  fetchEcosystemLiveStats,
  attachLiveStatsToBounties,
  DEFAULT_ECOSYSTEM_LIVE,
} from './federation';
import {
  validatePlaybookInput,
  validateReceiptInput,
  auditPromptContextText,
} from './verifier';
import { renderAppPage, ActiveTab } from './ui';
import {
  QuotaPlanInput,
  BreakageInput,
  buildQuotaAuditPlan,
  calculateBreakageReport,
} from './prompt_engine';

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version',
};

const DEFAULT_ORIGIN = 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev';
const DEFAULT_CONTACT = 'advancedsuperintelligence@gmail.com';

let dbMemoized = false;
const initializedDbs = new WeakSet<object>();
const inflightInits = new WeakMap<object, Promise<void>>();

function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...CORS_HEADERS,
      ...(extraHeaders || {}),
    },
  });
}

function htmlResponse(rendered: string | Response): Response {
  if (rendered instanceof Response) return rendered;
  return new Response(rendered, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function resolveOrigin(request: Request, env: Env): string {
  const url = new URL(request.url);
  if (url.hostname && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    return url.origin.replace(/\/+$/, '');
  }
  const configured = (env?.PUBLIC_ORIGIN || url.origin || DEFAULT_ORIGIN).trim();
  return configured.replace(/\/+$/, '') || DEFAULT_ORIGIN;
}

async function parseJsonBody<T = Record<string, unknown>>(request: Request): Promise<T | null> {
  try {
    const text = await request.text();
    if (!text || !text.trim()) return {} as T;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function computeVoterHash(request: Request): Promise<string> {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '0.0.0.0';
  const ua = request.headers.get('User-Agent') || 'unknown-agent';
  const raw = `atm-vote-v1|${ip}|${ua}`;
  const bytes = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const arr = Array.from(new Uint8Array(digest));
  return arr.map((b) => b.toString(16).padStart(2, '0')).join('');
}

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS playbooks (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    tagline TEXT NOT NULL,
    category TEXT NOT NULL,
    tools_json TEXT NOT NULL,
    reduction_pct INTEGER NOT NULL,
    before_tokens_50t INTEGER NOT NULL,
    after_tokens_50t INTEGER NOT NULL,
    cache_hit_gain_pct INTEGER NOT NULL,
    mechanism TEXT NOT NULL,
    rule_snippet TEXT NOT NULL,
    verification_note TEXT NOT NULL,
    author_handle TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'verified',
    votes_count INTEGER NOT NULL DEFAULT 0,
    copies_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_playbooks_category ON playbooks(category)`,
  `CREATE INDEX IF NOT EXISTS idx_playbooks_status_votes ON playbooks(status, votes_count DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_playbooks_reduction ON playbooks(reduction_pct DESC)`,
  `CREATE TABLE IF NOT EXISTS bounties (
    slug TEXT PRIMARY KEY,
    platform_name TEXT NOT NULL,
    platform_url TEXT NOT NULL,
    platform_badge TEXT NOT NULL,
    category TEXT NOT NULL,
    budget_tier TEXT NOT NULL,
    est_tokens_label TEXT NOT NULL,
    est_minutes INTEGER NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    why_high_leverage TEXT NOT NULL,
    verify_endpoint TEXT NOT NULL,
    agent_prompt TEXT NOT NULL,
    claims_count INTEGER NOT NULL DEFAULT 0,
    votes_count INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_bounties_tier ON bounties(budget_tier)`,
  `CREATE INDEX IF NOT EXISTS idx_bounties_category ON bounties(category)`,
  `CREATE INDEX IF NOT EXISTS idx_bounties_platform ON bounties(platform_name)`,
  `CREATE TABLE IF NOT EXISTS burn_receipts (
    id TEXT PRIMARY KEY,
    bounty_slug TEXT NOT NULL,
    platform_name TEXT NOT NULL,
    builder_handle TEXT NOT NULL,
    agent_tool TEXT NOT NULL,
    model_name TEXT NOT NULL,
    tokens_utilized INTEGER NOT NULL,
    est_value_usd REAL NOT NULL,
    artifact_url TEXT NOT NULL,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_burn_receipts_created ON burn_receipts(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_burn_receipts_bounty ON burn_receipts(bounty_slug)`,
  `CREATE TABLE IF NOT EXISTS votes (
    entity_type TEXT NOT NULL,
    entity_slug TEXT NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (entity_type, entity_slug, voter_hash)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_votes_entity ON votes(entity_type, entity_slug)`,
  `CREATE TABLE IF NOT EXISTS telemetry (
    key TEXT PRIMARY KEY,
    int_value INTEGER NOT NULL DEFAULT 0,
    float_value REAL NOT NULL DEFAULT 0
  )`,
];

async function runEnsureDbInternal(db: D1Database): Promise<void> {
  for (const sql of SCHEMA_STATEMENTS) {
    await db.prepare(sql).run();
  }

  for (const pb of SEED_PLAYBOOKS) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO playbooks (
          slug, title, tagline, category, tools_json, reduction_pct,
          before_tokens_50t, after_tokens_50t, cache_hit_gain_pct,
          mechanism, rule_snippet, verification_note, author_handle,
          status, votes_count, copies_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        pb.slug,
        pb.title,
        pb.tagline,
        pb.category,
        JSON.stringify(pb.tools),
        pb.reduction_pct,
        pb.before_tokens_50t,
        pb.after_tokens_50t,
        pb.cache_hit_gain_pct,
        pb.mechanism,
        pb.rule_snippet,
        pb.verification_note,
        pb.author_handle,
        pb.status,
        pb.votes_count,
        pb.copies_count,
        pb.created_at
      )
      .run();
  }

  for (const b of SEED_BOUNTIES) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO bounties (
          slug, platform_name, platform_url, platform_badge, category,
          budget_tier, est_tokens_label, est_minutes, title, summary,
          why_high_leverage, verify_endpoint, agent_prompt, claims_count, votes_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        b.slug,
        b.platform_name,
        b.platform_url,
        b.platform_badge,
        b.category,
        b.budget_tier,
        b.est_tokens_label,
        b.est_minutes,
        b.title,
        b.summary,
        b.why_high_leverage,
        b.verify_endpoint,
        b.agent_prompt,
        b.claims_count,
        b.votes_count
      )
      .run();
  }

  for (const r of SEED_RECEIPTS) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO burn_receipts (
          id, bounty_slug, platform_name, builder_handle, agent_tool,
          model_name, tokens_utilized, est_value_usd, artifact_url, summary, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        r.id,
        r.bounty_slug,
        r.platform_name,
        r.builder_handle,
        r.agent_tool,
        r.model_name,
        r.tokens_utilized,
        r.est_value_usd,
        r.artifact_url,
        r.summary,
        r.created_at
      )
      .run();
  }

  const telemetryPairs: Array<{ key: string; intVal: number; floatVal: number }> = [];
  const rawTelemetry: unknown = SEED_TELEMETRY;
  if (Array.isArray(rawTelemetry)) {
    for (const item of rawTelemetry) {
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const key = String(rec.key || '').trim();
        if (key) {
          const intVal = Math.round(Number(rec.int_value ?? rec.value ?? 0) || 0);
          const floatVal = Number(rec.float_value ?? rec.value ?? 0) || 0;
          telemetryPairs.push({ key, intVal, floatVal });
        }
      }
    }
  } else if (rawTelemetry && typeof rawTelemetry === 'object') {
    for (const [key, val] of Object.entries(rawTelemetry as Record<string, unknown>)) {
      const num = Number(val) || 0;
      telemetryPairs.push({
        key,
        intVal: Math.round(num),
        floatVal: num,
      });
    }
  }

  const seedVoteSum =
    SEED_PLAYBOOKS.reduce((sum, p) => sum + (Number(p.votes_count) || 0), 0) +
    SEED_BOUNTIES.reduce((sum, b) => sum + (Number(b.votes_count) || 0), 0);

  const defaults: Array<{ key: string; intVal: number; floatVal: number }> = [
    { key: 'total_audits_run', intVal: 0, floatVal: 0 },
    { key: 'total_tokens_saved', intVal: 0, floatVal: 0 },
    { key: 'total_expiring_tokens_routed', intVal: 0, floatVal: 0 },
    { key: 'total_recovered_usd', intVal: 0, floatVal: 0 },
    { key: 'total_votes', intVal: seedVoteSum, floatVal: seedVoteSum },
  ];

  for (const row of [...telemetryPairs, ...defaults]) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO telemetry (key, int_value, float_value) VALUES (?, ?, ?)`
      )
      .bind(row.key, row.intVal, row.floatVal)
      .run();
  }
}

export async function ensureDb(db: D1Database): Promise<void> {
  if (!db) return;
  const dbRef = db as unknown as object;
  if (dbMemoized && initializedDbs.has(dbRef)) {
    return;
  }
  const existing = inflightInits.get(dbRef);
  if (existing) {
    await existing;
    return;
  }
  const initPromise = (async () => {
    try {
      await runEnsureDbInternal(db);
      initializedDbs.add(dbRef);
      dbMemoized = true;
    } finally {
      inflightInits.delete(dbRef);
    }
  })();
  inflightInits.set(dbRef, initPromise);
  await initPromise;
}

async function incrementTelemetryInt(db: D1Database, key: string, delta: number): Promise<void> {
  const cleanDelta = Math.max(0, Math.round(Number(delta) || 0));
  await db
    .prepare(`INSERT OR IGNORE INTO telemetry (key, int_value, float_value) VALUES (?, 0, 0)`)
    .bind(key)
    .run();
  if (cleanDelta > 0) {
    await db
      .prepare(
        `UPDATE telemetry SET int_value = int_value + ?, float_value = float_value + ? WHERE key = ?`
      )
      .bind(cleanDelta, cleanDelta, key)
      .run();
  }
}

async function incrementTelemetryFloat(db: D1Database, key: string, delta: number): Promise<void> {
  const cleanDelta = Math.max(0, Number(delta) || 0);
  await db
    .prepare(`INSERT OR IGNORE INTO telemetry (key, int_value, float_value) VALUES (?, 0, 0)`)
    .bind(key)
    .run();
  if (cleanDelta > 0) {
    await db
      .prepare(
        `UPDATE telemetry SET float_value = ROUND(float_value + ?, 2), int_value = CAST(ROUND(float_value + ?) AS INTEGER) WHERE key = ?`
      )
      .bind(cleanDelta, cleanDelta, key)
      .run();
  }
}

function mapPlaybookRow(row: Record<string, unknown>): TokenPlaybook {
  let tools: AgentTool[] = ['multi-agent'];
  if (Array.isArray(row.tools)) {
    tools = row.tools as AgentTool[];
  } else if (typeof row.tools_json === 'string') {
    try {
      const parsed = JSON.parse(row.tools_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        tools = parsed as AgentTool[];
      }
    } catch {
      tools = ['multi-agent'];
    }
  }
  const status = row.status === 'proving' ? 'proving' : 'verified';
  return {
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    tagline: String(row.tagline ?? ''),
    category: String(row.category ?? 'context-diet') as PlaybookCategory,
    tools,
    reduction_pct: Number(row.reduction_pct) || 0,
    before_tokens_50t: Number(row.before_tokens_50t) || 0,
    after_tokens_50t: Number(row.after_tokens_50t) || 0,
    cache_hit_gain_pct: Number(row.cache_hit_gain_pct) || 0,
    mechanism: String(row.mechanism ?? ''),
    rule_snippet: String(row.rule_snippet ?? ''),
    verification_note: String(row.verification_note ?? ''),
    author_handle: String(row.author_handle ?? '@community'),
    status,
    votes_count: Number(row.votes_count) || 0,
    copies_count: Number(row.copies_count) || 0,
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapBountyRow(row: Record<string, unknown>): EcosystemBounty {
  return {
    slug: String(row.slug ?? ''),
    platform_name: String(row.platform_name ?? ''),
    platform_url: String(row.platform_url ?? ''),
    platform_badge: String(row.platform_badge ?? ''),
    category: String(row.category ?? 'self-upgrade') as EcosystemBounty['category'],
    budget_tier: String(row.budget_tier ?? 'medium-250k') as BudgetTier,
    est_tokens_label: String(row.est_tokens_label ?? ''),
    est_minutes: Number(row.est_minutes) || 20,
    title: String(row.title ?? ''),
    summary: String(row.summary ?? ''),
    why_high_leverage: String(row.why_high_leverage ?? ''),
    verify_endpoint: String(row.verify_endpoint ?? ''),
    agent_prompt: String(row.agent_prompt ?? ''),
    claims_count: Number(row.claims_count) || 0,
    votes_count: Number(row.votes_count) || 0,
    ...(typeof row.live_stat === 'string' && row.live_stat ? { live_stat: row.live_stat } : {}),
  };
}

function mapReceiptRow(row: Record<string, unknown>): BurnReceipt {
  return {
    id: String(row.id ?? ''),
    bounty_slug: String(row.bounty_slug ?? ''),
    platform_name: String(row.platform_name ?? ''),
    builder_handle: String(row.builder_handle ?? '@anonymous'),
    agent_tool: String(row.agent_tool ?? 'multi-agent'),
    model_name: String(row.model_name ?? ''),
    tokens_utilized: Number(row.tokens_utilized) || 0,
    est_value_usd: Number(row.est_value_usd) || 0,
    artifact_url: String(row.artifact_url ?? ''),
    summary: String(row.summary ?? ''),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

async function readPlaybooksFromDb(db: D1Database): Promise<TokenPlaybook[]> {
  const res = await db
    .prepare(
      `SELECT * FROM playbooks ORDER BY CASE WHEN status = 'verified' THEN 0 ELSE 1 END, votes_count DESC, reduction_pct DESC, created_at DESC`
    )
    .all<Record<string, unknown>>();
  return (res.results || []).map(mapPlaybookRow);
}

async function readBountiesFromDb(db: D1Database): Promise<EcosystemBounty[]> {
  const res = await db
    .prepare(`SELECT * FROM bounties ORDER BY votes_count DESC, claims_count DESC, slug ASC`)
    .all<Record<string, unknown>>();
  return (res.results || []).map(mapBountyRow);
}

async function readRecentReceiptsFromDb(db: D1Database, limit = 20): Promise<BurnReceipt[]> {
  const res = await db
    .prepare(`SELECT * FROM burn_receipts ORDER BY created_at DESC LIMIT ?`)
    .bind(limit)
    .all<Record<string, unknown>>();
  return (res.results || []).map(mapReceiptRow);
}

export async function buildSnapshot(env: Env): Promise<HubSnapshot> {
  await ensureDb(env.DB);

  const [playbooks, rawBounties, recentReceipts, telemetryRes, ecosystemLive] = await Promise.all([
    readPlaybooksFromDb(env.DB),
    readBountiesFromDb(env.DB),
    readRecentReceiptsFromDb(env.DB, 20),
    env.DB.prepare(`SELECT key, int_value, float_value FROM telemetry`).all<Record<string, unknown>>(),
    fetchEcosystemLiveStats().catch(() => ({ ...DEFAULT_ECOSYSTEM_LIVE })),
  ]);

  const bounties = attachLiveStatsToBounties(rawBounties, ecosystemLive);

  const teleMap = new Map<string, { intVal: number; floatVal: number }>();
  for (const row of telemetryRes.results || []) {
    const k = String(row.key ?? '');
    if (k) {
      teleMap.set(k, {
        intVal: Number(row.int_value) || 0,
        floatVal: Number(row.float_value) || 0,
      });
    }
  }

  const verifiedCount = playbooks.filter((p) => p.status === 'verified').length;
  const provingCount = playbooks.filter((p) => p.status === 'proving').length;
  const computedVotes =
    playbooks.reduce((s, p) => s + p.votes_count, 0) +
    bounties.reduce((s, b) => s + b.votes_count, 0);

  const stats: GlobalStats = {
    verified_playbooks: verifiedCount,
    proving_playbooks: provingCount,
    active_bounties: bounties.length,
    total_audits_run: teleMap.get('total_audits_run')?.intVal ?? 0,
    total_tokens_saved: teleMap.get('total_tokens_saved')?.intVal ?? 0,
    total_expiring_tokens_routed: teleMap.get('total_expiring_tokens_routed')?.intVal ?? 0,
    total_recovered_usd: Number(
      (
        teleMap.get('total_recovered_usd')?.floatVal ||
        teleMap.get('total_recovered_usd')?.intVal ||
        0
      ).toFixed(2)
    ),
    total_votes: Math.max(computedVotes, teleMap.get('total_votes')?.intVal ?? 0),
    ecosystem_live: ecosystemLive,
  };

  return {
    generated_at: new Date().toISOString(),
    stats,
    playbooks,
    bounties,
    recent_receipts: recentReceipts,
  };
}

function extractContextDietSavings(report: unknown): number {
  if (!report || typeof report !== 'object') return 0;
  const r = report as Record<string, unknown>;
  const before = Number(
    r.projected_50t_before ?? r.before_tokens_50t ?? r.tokens_50t_before ?? 0
  );
  const after = Number(
    r.projected_50t_after ?? r.after_tokens_50t ?? r.tokens_50t_after ?? 0
  );
  if (Number.isFinite(before) && Number.isFinite(after) && before > after) {
    return Math.round(before - after);
  }
  const direct =
    r.est_tokens_saved ??
    r.tokens_saved ??
    r.estimated_tokens_saved ??
    r.saved_tokens_50t ??
    r.est_50_turn_savings ??
    r.recoverable_tokens;
  if (typeof direct === 'number' && Number.isFinite(direct) && direct > 0) {
    return Math.round(direct);
  }
  return 0;
}

async function createPlaybookInDb(
  db: D1Database,
  body: unknown
): Promise<{ status: number; payload: Record<string, unknown> }> {
  const result = validatePlaybookInput(body as Parameters<typeof validatePlaybookInput>[0]);
  if (!result.ok || !result.sanitized) {
    return {
      status: 400,
      payload: {
        ok: false,
        error: result.errors.join(' '),
        errors: result.errors,
      },
    };
  }

  const s = result.sanitized as Partial<TokenPlaybook> & Record<string, unknown>;
  const slug = String(s.slug || '').trim();
  const existing = await db
    .prepare(`SELECT slug FROM playbooks WHERE slug = ?`)
    .bind(slug)
    .first<Record<string, unknown>>();

  if (existing) {
    const dupMsg = `A playbook with slug '${slug}' already exists. Please use a more distinct title.`;
    return {
      status: 409,
      payload: {
        ok: false,
        error: dupMsg,
        errors: [dupMsg],
      },
    };
  }

  const playbook: TokenPlaybook = {
    ...result.sanitized,
    status: 'proving',
    votes_count: typeof result.sanitized.votes_count === 'number' ? result.sanitized.votes_count : 1,
    copies_count: 0,
    created_at: result.sanitized.created_at || new Date().toISOString(),
  };

  await db
    .prepare(
      `INSERT INTO playbooks (
        slug, title, tagline, category, tools_json, reduction_pct,
        before_tokens_50t, after_tokens_50t, cache_hit_gain_pct,
        mechanism, rule_snippet, verification_note, author_handle,
        status, votes_count, copies_count, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      playbook.slug,
      playbook.title,
      playbook.tagline,
      playbook.category,
      JSON.stringify(playbook.tools),
      playbook.reduction_pct,
      playbook.before_tokens_50t,
      playbook.after_tokens_50t,
      playbook.cache_hit_gain_pct,
      playbook.mechanism,
      playbook.rule_snippet,
      playbook.verification_note,
      playbook.author_handle,
      playbook.status,
      playbook.votes_count,
      playbook.copies_count,
      playbook.created_at
    )
    .run();

  return {
    status: 201,
    payload: { ok: true, playbook },
  };
}

async function createReceiptInDb(
  db: D1Database,
  body: unknown
): Promise<{ status: number; payload: Record<string, unknown> }> {
  const bountyRows = await db
    .prepare(`SELECT slug, platform_name FROM bounties`)
    .all<{ slug: string; platform_name: string }>();

  const bountyMap = new Map<string, string>();
  const slugList: string[] = [];
  for (const row of bountyRows.results || []) {
    if (row.slug) {
      slugList.push(row.slug);
      bountyMap.set(row.slug, row.platform_name || 'AITokenMaximizer');
    }
  }

  const validSlugsSet = new Set<string>(slugList);
  const result = validateReceiptInput(body, validSlugsSet);

  if (!result.ok || !result.sanitized) {
    return {
      status: 400,
      payload: {
        ok: false,
        error: result.errors.join(' '),
        errors: result.errors,
      },
    };
  }

  const s = result.sanitized;
  const receipt: BurnReceipt = {
    ...s,
    platform_name: bountyMap.get(s.bounty_slug) || s.platform_name || 'AITokenMaximizer',
  };

  await db
    .prepare(
      `INSERT INTO burn_receipts (
        id, bounty_slug, platform_name, builder_handle, agent_tool,
        model_name, tokens_utilized, est_value_usd, artifact_url, summary, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      receipt.id,
      receipt.bounty_slug,
      receipt.platform_name,
      receipt.builder_handle,
      receipt.agent_tool,
      receipt.model_name,
      receipt.tokens_utilized,
      receipt.est_value_usd,
      receipt.artifact_url,
      receipt.summary,
      receipt.created_at
    )
    .run();

  await incrementTelemetryInt(db, 'total_expiring_tokens_routed', receipt.tokens_utilized);
  await incrementTelemetryFloat(db, 'total_recovered_usd', receipt.est_value_usd);

  return {
    status: 201,
    payload: { ok: true, receipt },
  };
}

function buildLlmsTxt(origin: string, contactEmail: string): string {
  return `# AITokenMaximizer - Zero-Waste AI Quota Router & Token Compression Hub
> Public Identity: @advancedsuperintelligence | Contact: ${contactEmail}
> License: 0BSD (source code) / CC0-1.0 (playbooks, benchmarks & burn ledger)
> Canonical Origin: ${origin}
> Streamable HTTP MCP Endpoint: ${origin}/mcp
> OpenAPI 3.1 Specification: ${origin}/openapi.json

## 1. Zero-Trust Legal & Privacy Architecture
- ZERO API keys, ZERO OAuth tokens, ZERO session cookies, ZERO account logins.
- Never proxy model APIs, never pool or share subscriptions, and never scrape web billing UIs.
- Every diagnostic and execution prompt runs 100% locally inside the developer's own authorized CLI (Antigravity, Claude Code, Codex, Cursor, or Multi-Agent git worktrees) on their own repositories or public-domain CC0/0BSD open-science benchmarks.

## 2. Save Mode (Mid-Week Runway Conservation & Prefix-Cache Pinning)
Use Save Mode when remaining weekly quota is below 45% mid-week or whenever stretching active coding runway:
1. Prefix-Cache Clock Isolation: Remove dynamic wall-clock timestamps, random session IDs, and live git-status headers from the top of AGENTS.md / CLAUDE.md so 90%+ of transformer KV prefix cache stays warm across 50+ turns.
2. Ignore-File Hygiene: Enforce strict .claudeignore / .cursorignore exclusions (node_modules, dist, build, coverage, *.lock, *.min.js, *.map).
3. Scout-Builder Subagent Tiering: Offload grep, AST discovery, and log triage to fast scout subagents (Flash / Haiku tier) returning <=400-token JSON maps to the frontier coordinator.
4. Lazy MCP Schema & Tool-Output Compression: Disable idle global MCP tool schemas and compress active MCP definitions + CLI outputs via mcptoon, mcp-compressor, sqz, and token-saver.
5. Local Script Execution Over Chain-of-Thought (@paz_al3x Long-Horizon Rule): Offload deterministic loops, batch validations, diff checks, and math sweeps to local Node/Python scripts (0 LLM tokens) emitting compact JSON summaries instead of burning reasoning/output tokens across multi-hour runs.

## 3. 24-Hour Reset Burn Mode & <15m 1-Shot Web / Phone Sprint
Use Burn Mode within 24 hours of a hard 7-day subscription reset (or <15m 1-Shot Sprint right before reset) when >=10-20% quota would otherwise evaporate:
- Client Modes:
  * Local IDE / CLI Agent (Antigravity, Claude Code, Codex, Cursor, Multi-Agent): Local zero-trust repo scan + 4-choice ranked allocation menu (or immediate Turn-1 <15m sprint).
  * Web / Phone Chat AI (Gemini Web, ChatGPT, Claude.ai): Self-contained single-turn mega-prompt with inline deliverable specs (never asks web chat to run local terminal commands or browse unindexed URLs).
- 4 Siloed Quota Pools:
  1. Web / Phone Chat Pool (Gemini Web / ChatGPT / Claude.ai + separate daily media pools)
  2. Local IDE Gemini Pool (Antigravity / Gemini CLI)
  3. Local IDE Partner / Claude Pool (Claude Code / Cursor / Codex)
  4. Local GPU / BYO API Key Pool (Ollama / vLLM / SGLang / NVlabs SoloSpec / pay-per-token overflow)
- Curated Open-Source Cross-Agent, Token-Efficiency, Compression & Local Acceleration Tools:
  * yetone/magpie (MIT, 48.7k+ stars, https://github.com/yetone/magpie) - Multi-subscription quota pooler and automatic failover router across paid coding plans (Claude, ChatGPT/Codex, Copilot, GLM Coding Plan, Kimi Code) inside Claude Code, Codex, and Claude Desktop when individual plan windows hit rate limits
  * NVlabs/SoloSpec (MIT, https://github.com/NVlabs/SoloSpec | Checkpoints: https://huggingface.co/collections/nvidia/solospec including https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec, https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec, https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec) - NVIDIA self-speculative LoRA (92M/404M) + LiteTree parallel diffusion drafter achieving up to 3.65x local LLM speedup with zero quality loss and zero separate draft-model VRAM overhead
  * activeing123/mcptoon (Apache-2.0, https://github.com/activeing123/mcptoon) - Zero-dependency Python CLI unifying skills & MCP configs across 103+ coding agents while cutting tiktoken-measured MCP tool schema token overhead by 99.2%
  * atlassian-labs/mcp-compressor (Apache-2.0, https://github.com/atlassian-labs/mcp-compressor) - Official Atlassian Labs progressive MCP tool schema discovery/execution wrapper (TS/Python/Rust) slashing idle system-prompt token burn
  * ojuschugh1/sqz (Apache-2.0 / MIT, https://github.com/ojuschugh1/sqz) - Pure-Rust zero-LLM-call context compressor deduplicating repeated tool payloads into 13-token references while preserving prefix KV-cache stability
  * ppgranger/token-saver (Apache-2.0, https://github.com/ppgranger/token-saver) - 36 deterministic CLI output processors (git, pytest, npm, docker, kubectl, terraform) cutting terminal output tokens by 60-99% while preserving stack traces and diffs
  * NVIDIA/kvpress (Apache-2.0, https://github.com/NVIDIA/kvpress) - Local/self-hosted KV-cache compression toolkit shrinking long-context memory footprints without retraining
  * LMCache/LMCache (Apache-2.0, https://github.com/LMCache/LMCache) - Local/self-hosted KV-cache persistence and cross-query prefix KV-cache sharing for vLLM & SGLang
  * BlueprintBin (https://blueprintbin.com) - Subsystem-level open-source game/AI code registry so coding agents reference verified subsystems instead of burning tokens rewriting boilerplate
  * stablyai/orca (MIT, https://github.com/stablyai/orca) - Multi-agent worktree orchestration
  * router-for-me/CLIProxyAPI (MIT, https://github.com/router-for-me/CLIProxyAPI) - Local multi-CLI proxy router
  * jvogan/a-fable-of-codexes (https://github.com/jvogan/a-fable-of-codexes) - Cross-agent Codex + Claude review & handoff guide
  * lbc9168/antigravity-codex-worker (https://github.com/lbc9168/antigravity-codex-worker) - Antigravity coordinator to Codex worker bridge
  * INK-Q/agy-fast (MIT, 5.5k+ stars, https://github.com/INK-Q/agy-fast) - Non-invasive MCP accelerator plugin for Google Antigravity (-34% LLM turns, -31% token quota)
  * sherwinvishesh/Intelligent-Model-Router (Apache-2.0, 554+ stars, https://github.com/sherwinvishesh/Intelligent-Model-Router) - Local prompt-difficulty router so simple prompts never burn frontier tokens
  * respanai/respan-gateway (Apache-2.0, 1.4k+ stars, https://github.com/respanai/respan-gateway) - Open-source Rust multi-vendor LLM gateway
  * eliasbiondo/antirion (Apache-2.0, 433+ stars, https://github.com/eliasbiondo/antirion) - Single-binary open-source AI gateway with routing and budget caps
  * erkamyaman/sleepytoken (MIT, 1,178+ stars, https://github.com/erkamyaman/sleepytoken) - Spends leftover AI tokens while you sleep, turning ideas in your notes into working projects
  * hejingzhouai/geminidock (MIT, 669+ stars, https://github.com/hejingzhouai/geminidock) - Turns macOS Gemini.app into a background CLI/MCP subagent for Antigravity, Codex, Claude Code, and Cursor
  * sachdevaethan5-prog/duet-bridge (MIT, https://github.com/sachdevaethan5-prog/duet-bridge) - Open-source local ACP bridge from T3 Code to Claude Duet credit pools
  * anthropics/rattle (Apache-2.0, commit 3237c1496bb7, https://github.com/anthropics/rattle) - Research preview (not maintained) showcasing exemplary token-saving Agent Skill architecture: 642 B / 10-line AGENTS.md router with anti-prior-bias reset and build circuit breaker, ~250-line SKILL.md files (rattle + antt) with heading-grep discipline, zero-thought import boilerplate, dense error/trap dispatch tables, and scoped --only PREFIX verification loops
- Banked Reset Fast-Mode Ideas: In the final hours before weekly reset, switch to fast mode and spin expiring quota into playable single-file 3D worlds (SkyBench), mechanical chambers, or storyboarded AI short-film packs.

## 4. Open Public-Good Ecosystem Platforms (Folding@Home for Expiring AI Tokens)
1. SkyBench 3D (https://skybench.advancedsuperintelligence.workers.dev) - Interactive 3D WebGL/Three.js worlds & spatial reasoning benchmarks (category: 3d-worlds).
2. AI3DIndex (https://ai3dindex.advancedsuperintelligence.workers.dev) - Open 3D model, PBR & spatial benchmark index.
3. COLOSSUS (https://colossus.advancedsuperintelligence.workers.dev) - Deterministic mechanical puzzle chambers, cams, gears & kinematic verification (category: mech-puzzles).
4. VirtualCellAtHome (https://virtualcellathome.advancedsuperintelligence.workers.dev) - Open single-cell perturbation & computational biology evaluations (category: open-biology).
5. OpenBounds (https://openbounds.advancedsuperintelligence.workers.dev) - Computer-assisted formal math bounds, extremal combinatorics & proof certificates (category: formal-math).
6. LivingClassicBooks (https://livingclassicbooks.advancedsuperintelligence.workers.dev) - Public-domain Gutenberg classic editions enriched with verified character graphs & chronology (category: classic-books).
7. HowEverythingWorksAtHome (https://howeverythingworksathome.advancedsuperintelligence.workers.dev) - First-principles interactive causal mechanism DAGs & physical simulations (category: tech-tree).
8. AITokenMaximizer (${origin}) - Reproducible 50-turn token-compression playbooks & agent efficiency benchmarks (category: self-upgrade).

## 5. Open REST API Endpoints (CORS *, No Auth Required)
- GET  ${origin}/api/health                 -> Operational health status
- GET  ${origin}/api/snapshot               -> Complete HubSnapshot (stats, playbooks, live-enriched bounties, latest 20 burn receipts)
- POST ${origin}/api/audit-plan             -> Build tailored QuotaPlanOutput + copy-paste Master Audit Prompt
- POST ${origin}/api/context-diet           -> Run deterministic Anti-Bloat Context Diet Auditor on AGENTS.md / CLAUDE.md text
- POST ${origin}/api/breakage               -> Compute annual subscription breakage USD + X-algorithm-safe 2-post thread
- POST ${origin}/api/playbooks/validate     -> Dry-run Anti-Slop Verifier on a candidate playbook submission
- POST ${origin}/api/playbooks              -> Submit a new CC0-1.0 playbook to the Proving Rim (auto-promotes to verified at 3 votes)
- POST ${origin}/api/playbooks/:slug/vote   -> Upvote a playbook (deduplicated SHA-256 voter hash; >=3 votes promotes status to verified)
- POST ${origin}/api/playbooks/:slug/copy   -> Record playbook rule copy and credit global tokens saved telemetry
- POST ${origin}/api/bounties/:slug/claim   -> Claim an active public-good ecosystem bounty before quota reset
- POST ${origin}/api/bounties/:slug/vote    -> Upvote a public-good ecosystem bounty
- POST ${origin}/api/receipts               -> Log a verified public-good compute BurnReceipt to the D1 ledger

## 6. Streamable HTTP MCP Server (${origin}/mcp)
Protocol: JSON-RPC 2.0 (MCP protocolVersion "2025-03-26", server "aitokenmaximizer-mcp" v1.0.0)
Quick connect:
  claude mcp add --transport http aitokenmaximizer ${origin}/mcp

Available MCP Tools (tools/list & tools/call):
1. get_quota_plan       - Generate BURN_NOW / PACED_HYBRID / SAVE_RUNWAY plan + Master Audit Prompt for any coding CLI.
2. audit_context_diet   - Audit non-secret instruction text (AGENTS.md / CLAUDE.md) for prefix-cache killers and token bloat.
3. list_bounties        - Query verified public-good compute bounties across all 7 platforms by budget_tier, category, or platform_name.
4. list_playbooks       - Query benchmarked token-compression playbooks by category, tool, or verification status.
5. submit_playbook      - Validate and publish a new CC0-1.0 token-compression playbook to the Proving Rim.
6. record_burn_receipt  - Record a verified public-good compute burn receipt with artifact URL and token count.
`;
}

function buildOpenApiSpec(origin: string, contactEmail: string): Record<string, unknown> {
  return {
    openapi: '3.1.0',
    info: {
      title: 'AITokenMaximizer API & Streamable HTTP MCP Hub',
      version: '1.0.0',
      summary:
        'Zero-trust AI coding subscription quota router, 50-turn token-compression benchmark registry, and 7-platform public-good compute bounty ledger.',
      description:
        'Public zero-auth API and MCP endpoint operated by @advancedsuperintelligence. Never accepts or stores API keys, OAuth tokens, or session cookies.',
      contact: {
        name: '@advancedsuperintelligence',
        email: contactEmail,
        url: origin,
      },
      license: {
        name: '0BSD (Code) / CC0-1.0 (Data)',
        identifier: '0BSD',
      },
    },
    servers: [{ url: origin, description: 'Cloudflare Workers Global Edge' }],
    paths: {
      '/api/health': {
        get: {
          operationId: 'getHealth',
          summary: 'Service health probe',
          responses: {
            '200': {
              description: 'Operational status JSON',
            },
          },
        },
      },
      '/api/snapshot': {
        get: {
          operationId: 'getHubSnapshot',
          summary: 'Fetch full hub snapshot (stats, playbooks, live-enriched bounties, latest 20 burn receipts)',
          responses: {
            '200': {
              description: 'HubSnapshot payload',
            },
          },
        },
      },
      '/api/audit-plan': {
        post: {
          operationId: 'buildQuotaAuditPlan',
          summary: 'Compute BURN_NOW / PACED_HYBRID / SAVE_RUNWAY plan and local zero-trust Master Audit Prompt',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/QuotaPlanInput' },
              },
            },
          },
          responses: {
            '200': { description: 'Generated QuotaPlanOutput' },
          },
        },
      },
      '/api/context-diet': {
        post: {
          operationId: 'auditContextDiet',
          summary: 'Audit non-secret instruction/config text for KV prefix-cache invalidation and token bloat',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string', description: 'Non-secret AGENTS.md / CLAUDE.md text' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Deterministic context diet audit report' },
          },
        },
      },
      '/api/breakage': {
        post: {
          operationId: 'calculateBreakage',
          summary: 'Calculate annual subscription evaporation + context-bloat waste and X-safe 2-post thread',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BreakageInput' },
              },
            },
          },
          responses: {
            '200': { description: 'BreakageReport JSON' },
          },
        },
      },
      '/api/playbooks/validate': {
        post: {
          operationId: 'validatePlaybook',
          summary: 'Dry-run Anti-Slop Verifier on candidate playbook payload',
          responses: {
            '200': { description: 'Validation result and sanitized preview' },
          },
        },
      },
      '/api/playbooks': {
        get: {
          operationId: 'listPlaybooks',
          summary: 'List token-compression playbooks',
          responses: { '200': { description: 'Playbook list' } },
        },
        post: {
          operationId: 'submitPlaybook',
          summary: 'Validate and insert a new playbook into D1 with proving status',
          responses: {
            '201': { description: 'Created proving playbook' },
            '400': { description: 'Validation errors' },
            '409': { description: 'Duplicate playbook slug' },
          },
        },
      },
      '/api/playbooks/{slug}/vote': {
        post: {
          operationId: 'votePlaybook',
          summary: 'Cast deduplicated upvote on playbook (promotes proving -> verified at 3 votes)',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Updated vote count and verification status' },
            '404': { description: 'Playbook not found' },
          },
        },
      },
      '/api/playbooks/{slug}/copy': {
        post: {
          operationId: 'copyPlaybook',
          summary: 'Increment playbook copy count and credit 50-turn token savings telemetry',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Updated copies_count' },
            '404': { description: 'Playbook not found' },
          },
        },
      },
      '/api/bounties/{slug}/claim': {
        post: {
          operationId: 'claimBounty',
          summary: 'Increment claim count on an active public-good ecosystem bounty',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Updated claims_count' },
            '404': { description: 'Bounty not found' },
          },
        },
      },
      '/api/bounties/{slug}/vote': {
        post: {
          operationId: 'voteBounty',
          summary: 'Cast deduplicated upvote on an ecosystem bounty',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Updated votes_count' },
            '404': { description: 'Bounty not found' },
          },
        },
      },
      '/api/receipts': {
        post: {
          operationId: 'recordBurnReceipt',
          summary: 'Validate and record a public-good compute BurnReceipt in D1',
          responses: {
            '201': { description: 'Recorded BurnReceipt' },
            '400': { description: 'Validation errors' },
          },
        },
      },
      '/llms.txt': {
        get: {
          operationId: 'getLlmsTxt',
          summary: 'Plain-text Markdown manual for autonomous coding agents',
          responses: { '200': { description: 'Markdown manual' } },
        },
      },
      '/mcp': {
        get: {
          operationId: 'getMcpManifest',
          summary: 'Streamable HTTP MCP server capabilities and tools manifest',
          responses: { '200': { description: 'MCP discovery JSON' } },
        },
        post: {
          operationId: 'postMcpRpc',
          summary: 'Streamable HTTP MCP JSON-RPC 2.0 endpoint (protocolVersion 2025-03-26)',
          responses: { '200': { description: 'JSON-RPC 2.0 response' } },
        },
      },
    },
    components: {
      schemas: {
        QuotaPlanInput: {
          type: 'object',
          required: ['tool', 'reset_window', 'remaining_pct', 'plan_tier_usd', 'focus_mode'],
          properties: {
            tool: {
              type: 'string',
              enum: ['antigravity', 'claude-code', 'codex', 'cursor', 'multi-agent'],
            },
            reset_window: {
              type: 'string',
              enum: ['lt-2h', 'today-24h', '2-3d', 'mid-week'],
            },
            remaining_pct: { type: 'number', minimum: 0, maximum: 100 },
            plan_tier_usd: { type: 'number', minimum: 5, maximum: 5000 },
            focus_mode: {
              type: 'string',
              enum: ['balanced', 'personal-repos', 'public-good-bounties', 'save-runway'],
            },
            preferred_platform: { type: 'string' },
          },
        },
        BreakageInput: {
          type: 'object',
          required: [
            'monthly_spend_usd',
            'typical_weekly_used_pct',
            'window_waste_pct',
            'context_bloat_tokens_per_turn',
            'turns_per_week',
          ],
          properties: {
            monthly_spend_usd: { type: 'number' },
            typical_weekly_used_pct: { type: 'number' },
            window_waste_pct: { type: 'number' },
            context_bloat_tokens_per_turn: { type: 'number' },
            turns_per_week: { type: 'number' },
          },
        },
      },
    },
  };
}

interface McpToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

const MCP_TOOLS: McpToolDef[] = [
  {
    name: 'get_quota_plan',
    description:
      'Build a zero-trust quota allocation plan (BURN_NOW, PACED_HYBRID, or SAVE_RUNWAY) and a copy-paste Master Audit Prompt tailored to the active coding CLI.',
    inputSchema: {
      type: 'object',
      properties: {
        tool: {
          type: 'string',
          enum: ['antigravity', 'claude-code', 'codex', 'cursor', 'multi-agent'],
          description: 'Active coding agent CLI or IDE.',
        },
        reset_window: {
          type: 'string',
          enum: ['lt-2h', 'today-24h', '2-3d', 'mid-week'],
          description: 'Time remaining until subscription quota hard reset.',
        },
        remaining_pct: {
          type: 'number',
          minimum: 0,
          maximum: 100,
          description: 'Estimated percentage of weekly subscription quota still unused.',
        },
        plan_tier_usd: {
          type: 'number',
          description: 'Monthly subscription plan cost in USD (e.g. 20, 100, 200).',
        },
        focus_mode: {
          type: 'string',
          enum: ['balanced', 'personal-repos', 'public-good-bounties', 'save-runway'],
          description: 'Allocation priority between personal repositories and public-good bounties.',
        },
        preferred_platform: {
          type: 'string',
          description: 'Optional preferred ecosystem platform (e.g. SkyBench, COLOSSUS, OpenBounds).',
        },
      },
      required: ['tool', 'reset_window', 'remaining_pct'],
    },
  },
  {
    name: 'audit_context_diet',
    description:
      'Audit non-secret AGENTS.md, CLAUDE.md, or MCP configuration text for KV prefix-cache invalidators and 50-turn token bloat. Never send secrets or API keys.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'Non-secret instruction file or MCP tool summary text to audit.',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'list_bounties',
    description:
      'List verified public-good compute bounties across all 7 live ecosystem platforms (SkyBench, COLOSSUS, VirtualCellAtHome, OpenBounds, LivingClassicBooks, HowEverythingWorksAtHome, AITokenMaximizer).',
    inputSchema: {
      type: 'object',
      properties: {
        budget_tier: {
          type: 'string',
          enum: ['quick-50k', 'medium-250k', 'mega-1m'],
          description: 'Optional token budget tier filter.',
        },
        category: {
          type: 'string',
          enum: [
            '3d-worlds',
            'mech-puzzles',
            'open-biology',
            'formal-math',
            'classic-books',
            'tech-tree',
            'self-upgrade',
          ],
          description: 'Optional bounty category filter.',
        },
        platform_name: {
          type: 'string',
          description: 'Optional platform name substring filter.',
        },
      },
    },
  },
  {
    name: 'list_playbooks',
    description:
      'List benchmarked 50-turn token-compression playbooks with drop-in rule snippets for AGENTS.md, CLAUDE.md, and .cursor/rules.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: [
            'cache-pinning',
            'context-diet',
            'model-routing',
            'mcp-hygiene',
            'parallel-batching',
            'reset-automation',
          ],
          description: 'Optional playbook category filter.',
        },
        tool: {
          type: 'string',
          enum: ['antigravity', 'claude-code', 'codex', 'cursor', 'multi-agent'],
          description: 'Optional coding agent tool filter.',
        },
        status: {
          type: 'string',
          enum: ['verified', 'proving'],
          description: 'Optional verification status filter.',
        },
      },
    },
  },
  {
    name: 'submit_playbook',
    description:
      'Validate via Anti-Slop Verifier and publish a new CC0-1.0 token-compression playbook to the Proving Rim (never include secrets or personal data).',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        tagline: { type: 'string' },
        category: {
          type: 'string',
          enum: [
            'cache-pinning',
            'context-diet',
            'model-routing',
            'mcp-hygiene',
            'parallel-batching',
            'reset-automation',
          ],
        },
        tools: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['antigravity', 'claude-code', 'codex', 'cursor', 'multi-agent'],
          },
        },
        before_tokens_50t: { type: 'number' },
        after_tokens_50t: { type: 'number' },
        cache_hit_gain_pct: { type: 'number' },
        mechanism: { type: 'string' },
        rule_snippet: { type: 'string' },
        verification_note: { type: 'string' },
        author_handle: { type: 'string' },
      },
      required: [
        'title',
        'tagline',
        'category',
        'before_tokens_50t',
        'after_tokens_50t',
        'mechanism',
        'rule_snippet',
        'verification_note',
        'author_handle',
      ],
    },
  },
  {
    name: 'record_burn_receipt',
    description:
      'Record a verified public-good compute BurnReceipt after completing an ecosystem bounty with expiring subscription tokens.',
    inputSchema: {
      type: 'object',
      properties: {
        bounty_slug: { type: 'string' },
        builder_handle: { type: 'string' },
        agent_tool: { type: 'string' },
        model_name: { type: 'string' },
        tokens_utilized: { type: 'number' },
        est_value_usd: { type: 'number' },
        artifact_url: { type: 'string' },
        summary: { type: 'string' },
      },
      required: [
        'bounty_slug',
        'builder_handle',
        'agent_tool',
        'model_name',
        'tokens_utilized',
        'artifact_url',
        'summary',
      ],
    },
  },
];

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

async function handleSingleMcpRpc(
  rpc: JsonRpcRequest,
  env: Env,
  origin: string
): Promise<Record<string, unknown>> {
  const id = rpc.id !== undefined ? rpc.id : null;
  const method = typeof rpc.method === 'string' ? rpc.method : '';
  const params = (rpc.params && typeof rpc.params === 'object' ? rpc.params : {}) as Record<
    string,
    unknown
  >;

  if (!method) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid Request: missing method' },
    };
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: 'aitokenmaximizer-mcp',
          version: '1.0.0',
        },
        instructions:
          'Zero-trust AI coding quota router, token-compression benchmark registry, and 7-platform CC0-1.0 public-good compute bounty hub (@advancedsuperintelligence). Never send API keys, OAuth tokens, or credentials.',
      },
    };
  }

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return {
      jsonrpc: '2.0',
      id,
      result: { acknowledged: true },
    };
  }

  if (method === 'ping') {
    return {
      jsonrpc: '2.0',
      id,
      result: {},
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: MCP_TOOLS,
      },
    };
  }

  if (method === 'tools/call') {
    const toolName = typeof params.name === 'string' ? params.name : '';
    const args = (params.arguments && typeof params.arguments === 'object'
      ? params.arguments
      : {}) as Record<string, unknown>;

    await ensureDb(env.DB);

    if (toolName === 'get_quota_plan') {
      const planInput: QuotaPlanInput = {
        tool: (args.tool as AgentTool) || 'antigravity',
        reset_window: (args.reset_window as QuotaPlanInput['reset_window']) || 'today-24h',
        remaining_pct: Number(args.remaining_pct ?? 50),
        plan_tier_usd: Number(args.plan_tier_usd ?? 200),
        focus_mode: (args.focus_mode as QuotaPlanInput['focus_mode']) || 'balanced',
        preferred_platform:
          typeof args.preferred_platform === 'string' ? args.preferred_platform : undefined,
      };
      const plan = buildQuotaAuditPlan(planInput, origin);
      await incrementTelemetryInt(env.DB, 'total_audits_run', 1);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }],
          structuredContent: plan,
          isError: false,
        },
      };
    }

    if (toolName === 'audit_context_diet') {
      const text = typeof args.text === 'string' ? args.text : '';
      if (!text.trim()) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ ok: false, error: 'Parameter text is required' }) }],
            isError: true,
          },
        };
      }
      const report = auditPromptContextText(text);
      const savedDelta = extractContextDietSavings(report);
      await incrementTelemetryInt(env.DB, 'total_audits_run', 1);
      if (savedDelta > 0) {
        await incrementTelemetryInt(env.DB, 'total_tokens_saved', savedDelta);
      }
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
          structuredContent: report,
          isError: false,
        },
      };
    }

    if (toolName === 'list_bounties') {
      const [rawBounties, liveStats] = await Promise.all([
        readBountiesFromDb(env.DB),
        fetchEcosystemLiveStats().catch(() => ({ ...DEFAULT_ECOSYSTEM_LIVE })),
      ]);
      let bounties = attachLiveStatsToBounties(rawBounties, liveStats);
      if (typeof args.budget_tier === 'string' && args.budget_tier) {
        bounties = bounties.filter((b) => b.budget_tier === args.budget_tier);
      }
      if (typeof args.category === 'string' && args.category) {
        bounties = bounties.filter((b) => b.category === args.category);
      }
      if (typeof args.platform_name === 'string' && args.platform_name.trim()) {
        const needle = args.platform_name.trim().toLowerCase();
        bounties = bounties.filter((b) => b.platform_name.toLowerCase().includes(needle));
      }
      const payload = { count: bounties.length, bounties };
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
          isError: false,
        },
      };
    }

    if (toolName === 'list_playbooks') {
      let playbooks = await readPlaybooksFromDb(env.DB);
      if (typeof args.category === 'string' && args.category) {
        playbooks = playbooks.filter((p) => p.category === args.category);
      }
      if (typeof args.tool === 'string' && args.tool) {
        playbooks = playbooks.filter((p) => p.tools.includes(args.tool as AgentTool));
      }
      if (typeof args.status === 'string' && args.status) {
        playbooks = playbooks.filter((p) => p.status === args.status);
      }
      const payload = { count: playbooks.length, playbooks };
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
          isError: false,
        },
      };
    }

    if (toolName === 'submit_playbook') {
      const outcome = await createPlaybookInDb(env.DB, args);
      const isErr = outcome.status >= 400;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(outcome.payload, null, 2) }],
          structuredContent: outcome.payload,
          isError: isErr,
        },
      };
    }

    if (toolName === 'record_burn_receipt') {
      const outcome = await createReceiptInDb(env.DB, args);
      const isErr = outcome.status >= 400;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(outcome.payload, null, 2) }],
          structuredContent: outcome.payload,
          isError: isErr,
        },
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32602,
        message: `Unknown MCP tool '${toolName}'. Available tools: ${MCP_TOOLS.map((t) => t.name).join(', ')}`,
      },
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: {
      code: -32601,
      message: `Method not found: ${method}`,
    },
  };
}

export default {
  async fetch(request: Request, env: Env, _ctx?: ExecutionContext): Promise<Response> {
    // Serve metadata probes through the same read-only routes as GET.
    const method = request.method === "HEAD" && ["/", "/llms.txt", "/save", "/burn", "/breakage"].includes(new URL(request.url).pathname)
      ? "GET" : request.method.toUpperCase();

    if (method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS,
      });
    }

    const url = new URL(request.url);
    const rawPath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
    const origin = resolveOrigin(request, env);
    const contactEmail = (env?.CONTACT_EMAIL || DEFAULT_CONTACT).trim() || DEFAULT_CONTACT;

    try {
      // 1. SSR UI Tabs
      const tabRoutes: Record<string, ActiveTab> = {
        '/': 'overview',
        '/save': 'save',
        '/burn': 'burn',
        '/breakage': 'breakage',
        '/submit': 'submit',
      };
      if (method === 'GET' && rawPath in tabRoutes) {
        const snapshot = await buildSnapshot(env);
        const tab = tabRoutes[rawPath] as ActiveTab;
        return htmlResponse(renderAppPage(tab, snapshot, origin));
      }

      // 2. Machine-readable discovery manuals & OpenAPI
      if (method === 'GET' && rawPath === '/llms.txt') {
        return new Response(buildLlmsTxt(origin, contactEmail), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=120',
            'X-Content-Type-Options': 'nosniff',
            ...CORS_HEADERS,
          },
        });
      }

      if (method === 'GET' && rawPath === '/openapi.json') {
        return jsonResponse(buildOpenApiSpec(origin, contactEmail), 200);
      }

      if (method === 'GET' && rawPath === '/.well-known/mcp.json') {
        return jsonResponse({
          ok: true,
          protocolVersion: '2025-03-26',
          transport: 'streamable-http',
          endpoint: `${origin}/mcp`,
          serverInfo: {
            name: 'aitokenmaximizer-mcp',
            version: '1.0.0',
          },
          authentication: 'none',
          tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
        });
      }

      // 3. Streamable HTTP MCP Endpoint (GET & POST /mcp)
      if (rawPath === '/mcp') {
        if (method === 'GET') {
          return jsonResponse({
            ok: true,
            jsonrpc: '2.0',
            protocolVersion: '2025-03-26',
            transport: 'streamable-http',
            serverInfo: {
              name: 'aitokenmaximizer-mcp',
              version: '1.0.0',
            },
            capabilities: {
              tools: { listChanged: false },
            },
            tools: MCP_TOOLS,
          });
        }

        if (method === 'POST') {
          const rpcPayload = await parseJsonBody<JsonRpcRequest | JsonRpcRequest[]>(request);
          if (rpcPayload === null) {
            return jsonResponse(
              {
                jsonrpc: '2.0',
                id: null,
                error: { code: -32700, message: 'Parse error: invalid JSON body' },
              },
              400
            );
          }

          if (Array.isArray(rpcPayload)) {
            const responses = await Promise.all(
              rpcPayload.map((item) => handleSingleMcpRpc(item || {}, env, origin))
            );
            return jsonResponse(responses, 200);
          }

          const rpcResponse = await handleSingleMcpRpc(rpcPayload, env, origin);
          return jsonResponse(rpcResponse, 200);
        }
      }

      // Normalize /api/v1/* aliases to /api/*
      const apiPath = rawPath.startsWith('/api/v1/')
        ? `/api/${rawPath.slice('/api/v1/'.length)}`
        : rawPath;

      // 4. REST API Endpoints
      if (method === 'GET' && apiPath === '/api/health') {
        return jsonResponse({
          ok: true,
          service: 'aitokenmaximizer',
          status: 'operational',
        });
      }

      if (method === 'GET' && apiPath === '/api/snapshot') {
        const snapshot = await buildSnapshot(env);
        return jsonResponse(snapshot);
      }

      if (method === 'GET' && apiPath === '/api/playbooks') {
        await ensureDb(env.DB);
        const playbooks = await readPlaybooksFromDb(env.DB);
        return jsonResponse({ ok: true, count: playbooks.length, playbooks });
      }

      if (method === 'GET' && apiPath === '/api/bounties') {
        await ensureDb(env.DB);
        const [rawBounties, liveStats] = await Promise.all([
          readBountiesFromDb(env.DB),
          fetchEcosystemLiveStats().catch(() => ({ ...DEFAULT_ECOSYSTEM_LIVE })),
        ]);
        const bounties = attachLiveStatsToBounties(rawBounties, liveStats);
        return jsonResponse({ ok: true, count: bounties.length, bounties });
      }

      if (method === 'GET' && apiPath === '/api/receipts') {
        await ensureDb(env.DB);
        const receipts = await readRecentReceiptsFromDb(env.DB, 20);
        return jsonResponse({ ok: true, count: receipts.length, receipts });
      }

      if (method === 'POST' && (apiPath === '/api/audit-plan' || apiPath === '/api/audit')) {
        await ensureDb(env.DB);
        const body = await parseJsonBody<QuotaPlanInput>(request);
        if (!body) {
          return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
        }
        const plan = buildQuotaAuditPlan(body, origin);
        await incrementTelemetryInt(env.DB, 'total_audits_run', 1);
        return jsonResponse({ ok: true, plan });
      }

      if (method === 'POST' && apiPath === '/api/context-diet') {
        await ensureDb(env.DB);
        const body = await parseJsonBody<{
          text?: unknown;
          tokens_saved?: unknown;
          before_tokens_50t?: unknown;
          after_tokens_50t?: unknown;
          reduction_pct?: unknown;
        }>(request);
        if (!body) {
          return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
        }
        if (typeof body.text === 'string') {
          const report = auditPromptContextText(body.text);
          const savedDelta = extractContextDietSavings(report);
          await incrementTelemetryInt(env.DB, 'total_audits_run', 1);
          if (savedDelta > 0) {
            await incrementTelemetryInt(env.DB, 'total_tokens_saved', savedDelta);
          }
          return jsonResponse({ ok: true, report });
        }
        if (
          typeof body.tokens_saved === 'number' ||
          typeof body.before_tokens_50t === 'number'
        ) {
          const before50t = Math.max(0, Math.round(Number(body.before_tokens_50t) || 0));
          const after50t = Math.max(0, Math.round(Number(body.after_tokens_50t) || 0));
          const savedDelta = Math.min(
            50_000_000,
            Math.max(
              0,
              Math.round(Number(body.tokens_saved ?? before50t - after50t) || 0)
            )
          );
          await incrementTelemetryInt(env.DB, 'total_audits_run', 1);
          if (savedDelta > 0) {
            await incrementTelemetryInt(env.DB, 'total_tokens_saved', savedDelta);
          }
          return jsonResponse({
            ok: true,
            report: {
              est_tokens: Math.round(before50t / 50),
              waste_score: Math.min(100, Math.max(0, Math.round(Number(body.reduction_pct) || 0))),
              projected_50t_before: before50t,
              projected_50t_after: after50t,
              savings_pct: Math.min(99, Math.max(0, Math.round(Number(body.reduction_pct) || 0))),
              findings: [],
              optimized_preview: '',
            },
          });
        }
        return jsonResponse({ ok: false, error: 'Field text (string) is required' }, 400);
      }

      if (method === 'POST' && apiPath === '/api/breakage') {
        const body = await parseJsonBody<BreakageInput>(request);
        if (!body) {
          return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
        }
        const report = calculateBreakageReport(body, origin);
        return jsonResponse({ ok: true, report });
      }

      if (method === 'POST' && apiPath === '/api/playbooks/validate') {
        const body = await parseJsonBody<unknown>(request);
        if (body === null) {
          return jsonResponse({ ok: false, errors: ['Invalid JSON request body'], preview: null }, 400);
        }
        const result = validatePlaybookInput(body as Parameters<typeof validatePlaybookInput>[0]);
        return jsonResponse({
          ok: result.ok,
          errors: result.errors,
          preview: result.sanitized,
        });
      }

      if (method === 'POST' && apiPath === '/api/playbooks') {
        await ensureDb(env.DB);
        const body = await parseJsonBody<unknown>(request);
        if (body === null) {
          return jsonResponse({ ok: false, errors: ['Invalid JSON request body'] }, 400);
        }
        const outcome = await createPlaybookInDb(env.DB, body);
        return jsonResponse(outcome.payload, outcome.status);
      }

      // POST /api/playbooks/:slug/vote & POST /api/playbooks/:slug/copy
      const pbActionMatch = /^\/api\/playbooks\/([a-zA-Z0-9_-]+)\/(vote|copy)$/.exec(apiPath);
      if (method === 'POST' && pbActionMatch) {
        await ensureDb(env.DB);
        const slug = decodeURIComponent(pbActionMatch[1] || '');
        const action = pbActionMatch[2];

        const row = await env.DB
          .prepare(
            `SELECT slug, status, votes_count, copies_count, before_tokens_50t, after_tokens_50t FROM playbooks WHERE slug = ?`
          )
          .bind(slug)
          .first<Record<string, unknown>>();

        if (!row) {
          return jsonResponse({ ok: false, error: `Playbook '${slug}' not found` }, 404);
        }

        if (action === 'vote') {
          const voterHash = await computeVoterHash(request);
          const existingVote = await env.DB
            .prepare(
              `SELECT 1 AS found FROM votes WHERE entity_type = 'playbook' AND entity_slug = ? AND voter_hash = ?`
            )
            .bind(slug, voterHash)
            .first<Record<string, unknown>>();

          let alreadyVoted = Boolean(existingVote);
          let votesCount = Number(row.votes_count) || 0;
          let status: 'verified' | 'proving' = row.status === 'proving' ? 'proving' : 'verified';

          if (!alreadyVoted) {
            const ins = await env.DB
              .prepare(
                `INSERT OR IGNORE INTO votes (entity_type, entity_slug, voter_hash, created_at) VALUES ('playbook', ?, ?, ?)`
              )
              .bind(slug, voterHash, new Date().toISOString())
              .run();

            const changed =
              ins?.meta && typeof ins.meta.changes === 'number' ? ins.meta.changes > 0 : true;

            if (changed) {
              votesCount += 1;
              if (votesCount >= 3) {
                status = 'verified';
              }
              await env.DB
                .prepare(`UPDATE playbooks SET votes_count = ?, status = ? WHERE slug = ?`)
                .bind(votesCount, status, slug)
                .run();
              await incrementTelemetryInt(env.DB, 'total_votes', 1);
            } else {
              alreadyVoted = true;
            }
          }

          return jsonResponse({
            ok: true,
            slug,
            votes_count: votesCount,
            status,
            already_voted: alreadyVoted,
          });
        }

        if (action === 'copy') {
          const nextCopies = (Number(row.copies_count) || 0) + 1;
          const savedPer50t = Math.max(
            0,
            (Number(row.before_tokens_50t) || 0) - (Number(row.after_tokens_50t) || 0)
          );
          await env.DB
            .prepare(`UPDATE playbooks SET copies_count = ? WHERE slug = ?`)
            .bind(nextCopies, slug)
            .run();
          if (savedPer50t > 0) {
            await incrementTelemetryInt(env.DB, 'total_tokens_saved', savedPer50t);
          }
          return jsonResponse({
            ok: true,
            slug,
            copies_count: nextCopies,
          });
        }
      }

      // POST /api/bounties/:slug/claim & POST /api/bounties/:slug/vote
      const bountyActionMatch = /^\/api\/bounties\/([a-zA-Z0-9_-]+)\/(claim|vote)$/.exec(apiPath);
      if (method === 'POST' && bountyActionMatch) {
        await ensureDb(env.DB);
        const slug = decodeURIComponent(bountyActionMatch[1] || '');
        const action = bountyActionMatch[2];

        const row = await env.DB
          .prepare(`SELECT slug, claims_count, votes_count FROM bounties WHERE slug = ?`)
          .bind(slug)
          .first<Record<string, unknown>>();

        if (!row) {
          return jsonResponse({ ok: false, error: `Bounty '${slug}' not found` }, 404);
        }

        if (action === 'claim') {
          const claimsCount = (Number(row.claims_count) || 0) + 1;
          await env.DB
            .prepare(`UPDATE bounties SET claims_count = ? WHERE slug = ?`)
            .bind(claimsCount, slug)
            .run();
          return jsonResponse({
            ok: true,
            slug,
            claims_count: claimsCount,
          });
        }

        if (action === 'vote') {
          const voterHash = await computeVoterHash(request);
          const existingVote = await env.DB
            .prepare(
              `SELECT 1 AS found FROM votes WHERE entity_type = 'bounty' AND entity_slug = ? AND voter_hash = ?`
            )
            .bind(slug, voterHash)
            .first<Record<string, unknown>>();

          let alreadyVoted = Boolean(existingVote);
          let votesCount = Number(row.votes_count) || 0;

          if (!alreadyVoted) {
            const ins = await env.DB
              .prepare(
                `INSERT OR IGNORE INTO votes (entity_type, entity_slug, voter_hash, created_at) VALUES ('bounty', ?, ?, ?)`
              )
              .bind(slug, voterHash, new Date().toISOString())
              .run();

            const changed =
              ins?.meta && typeof ins.meta.changes === 'number' ? ins.meta.changes > 0 : true;

            if (changed) {
              votesCount += 1;
              await env.DB
                .prepare(`UPDATE bounties SET votes_count = ? WHERE slug = ?`)
                .bind(votesCount, slug)
                .run();
              await incrementTelemetryInt(env.DB, 'total_votes', 1);
            } else {
              alreadyVoted = true;
            }
          }

          return jsonResponse({
            ok: true,
            slug,
            votes_count: votesCount,
            already_voted: alreadyVoted,
          });
        }
      }

      if (method === 'POST' && apiPath === '/api/receipts') {
        await ensureDb(env.DB);
        const body = await parseJsonBody<unknown>(request);
        if (body === null) {
          return jsonResponse({ ok: false, errors: ['Invalid JSON request body'] }, 400);
        }
        const outcome = await createReceiptInDb(env.DB, body);
        return jsonResponse(outcome.payload, outcome.status);
      }

      if (apiPath.startsWith('/api/')) {
        return jsonResponse({ ok: false, error: `API route not found: ${method} ${rawPath}` }, 404);
      }

      // 5. Fallback to static public/ assets
      if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
        return await env.ASSETS.fetch(request);
      }

      return jsonResponse({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal server error';
      return jsonResponse({ ok: false, error: msg }, 500);
    }
  },
};
