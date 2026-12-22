export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  PUBLIC_ORIGIN: string;
  CONTACT_EMAIL: string;
}

export type AgentTool =
  | "web-chat"
  | "antigravity"
  | "claude-code"
  | "codex"
  | "cursor"
  | "multi-agent";

export type BudgetTier = "quick-50k" | "medium-250k" | "mega-1m";

export type ArtifactKind =
  | "html-3d"
  | "typescript"
  | "lean4"
  | "json-pack"
  | "python"
  | "markdown";

export type PlaybookCategory =
  | "cache-pinning"
  | "context-diet"
  | "model-routing"
  | "mcp-hygiene"
  | "parallel-batching"
  | "reset-automation";

export interface TokenPlaybook {
  slug: string;
  title: string;
  tagline: string;
  category: PlaybookCategory;
  tools: AgentTool[];
  reduction_pct: number;
  before_tokens_50t: number;
  after_tokens_50t: number;
  cache_hit_gain_pct: number;
  mechanism: string;
  rule_snippet: string;
  verification_note: string;
  author_handle: string;
  status: "verified" | "proving";
  votes_count: number;
  copies_count: number;
  created_at: string;
}

export interface EcosystemBounty {
  slug: string;
  platform_name: string;
  platform_url: string;
  platform_badge: string;
  category:
    | "3d-worlds"
    | "mech-puzzles"
    | "open-biology"
    | "formal-math"
    | "classic-books"
    | "tech-tree"
    | "self-upgrade";
  budget_tier: BudgetTier;
  est_tokens_label: string;
  est_minutes: number;
  title: string;
  summary: string;
  why_high_leverage: string;
  verify_endpoint: string;
  agent_prompt: string;
  claims_count: number;
  votes_count: number;
  live_stat?: string;
}

export interface BurnReceipt {
  id: string;
  bounty_slug: string;
  platform_name: string;
  builder_handle: string;
  agent_tool: string;
  model_name: string;
  tokens_utilized: number;
  est_value_usd: number;
  artifact_url: string;
  summary: string;
  created_at: string;
}

export interface WebArtifact {
  id: string;
  title: string;
  bounty_slug: string;
  artifact_kind: ArtifactKind;
  source_client: string;
  model_name: string;
  builder_handle: string;
  tokens_utilized: number;
  content: string;
  byte_length: number;
  created_at: string;
}

export interface GlobalStats {
  verified_playbooks: number;
  proving_playbooks: number;
  active_bounties: number;
  total_audits_run: number;
  total_tokens_saved: number;
  total_expiring_tokens_routed: number;
  total_recovered_usd: number;
  total_votes: number;
  hosted_artifacts?: number;
  ecosystem_live: {
    skybench_worlds: number;
    colossus_chambers: number;
    openbounds_problems: number;
    livingclassics_books: number;
    howeverythingworks_nodes: number;
    virtualcell_benchmarks: number;
  };
}

export interface HubSnapshot {
  generated_at: string;
  stats: GlobalStats;
  playbooks: TokenPlaybook[];
  bounties: EcosystemBounty[];
  recent_receipts: BurnReceipt[];
  recent_artifacts?: WebArtifact[];
}
