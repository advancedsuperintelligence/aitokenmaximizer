-- AITokenMaximizer D1 Schema (0BSD / CC0-1.0 @advancedsuperintelligence)

CREATE TABLE IF NOT EXISTS playbooks (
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
);

CREATE INDEX IF NOT EXISTS idx_playbooks_category ON playbooks(category);
CREATE INDEX IF NOT EXISTS idx_playbooks_status_votes ON playbooks(status, votes_count DESC);
CREATE INDEX IF NOT EXISTS idx_playbooks_reduction ON playbooks(reduction_pct DESC);

CREATE TABLE IF NOT EXISTS bounties (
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
);

CREATE INDEX IF NOT EXISTS idx_bounties_tier ON bounties(budget_tier);
CREATE INDEX IF NOT EXISTS idx_bounties_category ON bounties(category);
CREATE INDEX IF NOT EXISTS idx_bounties_platform ON bounties(platform_name);

CREATE TABLE IF NOT EXISTS burn_receipts (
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
);

CREATE INDEX IF NOT EXISTS idx_burn_receipts_created ON burn_receipts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_burn_receipts_bounty ON burn_receipts(bounty_slug);

CREATE TABLE IF NOT EXISTS votes (
  entity_type TEXT NOT NULL,
  entity_slug TEXT NOT NULL,
  voter_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (entity_type, entity_slug, voter_hash)
);

CREATE INDEX IF NOT EXISTS idx_votes_entity ON votes(entity_type, entity_slug);

CREATE TABLE IF NOT EXISTS telemetry (
  key TEXT PRIMARY KEY,
  int_value INTEGER NOT NULL DEFAULT 0,
  float_value REAL NOT NULL DEFAULT 0
);
