# AITokenMaximizer

Zero-Trust AI Coding Quota Router, 50-Turn Token Compression Benchmark Registry, and 7-Platform Public-Good Compute Flywheel by `@advancedsuperintelligence`.

- **Live Hub**: https://aitokenmaximizer.advancedsuperintelligence.workers.dev
- **Agent Manual (`llms.txt`)**: https://aitokenmaximizer.advancedsuperintelligence.workers.dev/llms.txt
- **Streamable HTTP MCP**: https://aitokenmaximizer.advancedsuperintelligence.workers.dev/mcp
- **OpenAPI 3.1 Spec**: https://aitokenmaximizer.advancedsuperintelligence.workers.dev/openapi.json
- **ASI Portfolio Directory**: https://asi.advancedsuperintelligence.workers.dev

## Architecture & Zero-Trust Privacy Model

AITokenMaximizer operates on Cloudflare Workers + D1 SQLite with zero external client dependencies:

1. **Zero-Trust Guarantee**: Never requests, accepts, proxies, or stores API keys, OAuth tokens, or session cookies. All quota inspection and pre-reset execution prompts run 100% locally inside your own authenticated coding CLI (`Antigravity`, `Claude Code`, `Codex`, `Cursor`, or `Multi-Agent` git worktrees).
2. **Engine 1: Save Mode (-60% Daily Burn)**:
   - Client-side and REST/MCP `AGENTS.md` / `CLAUDE.md` Context-Diet Simulator detecting dynamic clock/UUID prefix-cache killers, oversized root instruction files, eager MCP JSON schema bloat, unbounded file reads, and prose self-critique loops.
   - 62 verified 50-turn token-compression playbooks (including Local Script Execution Over Chain-of-Thought, MCP/CLI compression with `mcptoon`, `mcp-compressor`, `sqz`, and `token-saver`, NVIDIA `SoloSpec` 3.65x local speculative decoding, `kvpress` + `LMCache` + `BlueprintBin` reuse, `yetone/magpie` multi-plan failover, `anthropics/rattle` Agent Skill routing/heading-grep patterns, Meta `Muse Glimmer 1.5` + `muse-inference`, `actual-cpp`, `nemochonk-engine`, `ollama v0.40.25-rc0`, `llama.cpp b13520`/`b13559`, `vLLM`/`SGLang`/`MLX` server fusions, `ComfyUI-Ref2VA-VSA`, `BLACKADDER`, `CausalElastic-750B`, `spark.cu`, `redgum-inference`, `glimmer-turbo-win`, `kvfit`, `Mistral5-Flash-NemoChonk-A100`, `Arcane`, `LiquidLilly-stack`, and Dec 2026 local/distributed inference, quantization, multimodal RAG & zero-output gating playbooks) plus a community **Proving Rim** gated by a deterministic Anti-Slop Verifier (quantified 50-turn token math, secret/injection blocking, and SHA-256 deduplicated 3-vote verification promotion).
3. **Engine 2: 24-Hour Reset Burn Router**:
   - Synthesizes tailored local zero-trust Master Audit Prompts (`BURN_NOW`, `PACED_HYBRID`, `SAVE_RUNWAY`) keeping an 8% hotfix safety reserve.
   - Routes expiring pre-reset tokens into local repository test/security hardening or 18 verified public-good compute bounties across 7 live `@advancedsuperintelligence` platforms (`SkyBench`, `COLOSSUS`, `VirtualCellAtHome`, `OpenBounds`, `LivingClassicBooks`, `HowEverythingWorksAtHome`, and `AITokenMaximizer`).
4. **Viral Subscription Breakage Calculator**:
   - Quantifies annual weekly-reset quota evaporation + prefix-cache bloat across `$20`, `$100`, `$200`, and `$400` tiers and generates an X-algorithm-safe 2-post share thread (zero links in Post 1, link in self-reply Post 2).

## Connect an MCP Coding Agent

```bash
claude mcp add --transport http aitokenmaximizer https://aitokenmaximizer.advancedsuperintelligence.workers.dev/mcp
```

Exposed Streamable HTTP MCP Tools (`protocolVersion: "2025-03-26"`):
- `get_quota_plan`
- `audit_context_diet`
- `list_bounties`
- `list_playbooks`
- `submit_playbook`
- `record_burn_receipt`

## Local Development & Verification

```powershell
Set-Location worker
npx.cmd tsc --noEmit
node --check public/app.js
npx.cmd tsx test/verify.ts
npx.cmd wrangler dev
```

## License

- **Source Code**: `0BSD` (Zero-Clause BSD)
- **Playbooks, Benchmarks & Burn Ledger Data**: `CC0-1.0` (Public Domain Dedication)
- **Maintainer**: `@advancedsuperintelligence` (`advancedsuperintelligence@gmail.com`)
