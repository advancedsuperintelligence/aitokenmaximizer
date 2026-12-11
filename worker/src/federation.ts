import type { EcosystemBounty, GlobalStats } from "./types";

export const DEFAULT_ECOSYSTEM_LIVE: GlobalStats["ecosystem_live"] = {
  skybench_worlds: 36,
  colossus_chambers: 12,
  openbounds_problems: 48,
  livingclassics_books: 34,
  howeverythingworks_nodes: 140,
  virtualcell_benchmarks: 9,
};

type LiveStats = GlobalStats["ecosystem_live"];

const CACHE_TTL_MS = 120_000;

let cachedStats: LiveStats | null = null;
let cachedAtMs = 0;

interface ProbeSpec {
  key: keyof LiveStats;
  url: string;
  candidateFields: string[];
  textPattern?: RegExp;
}

const PROBES: ProbeSpec[] = [
  {
    key: "skybench_worlds",
    url: "https://skybench.advancedsuperintelligence.workers.dev/api/worlds",
    candidateFields: ["total_worlds", "worlds_count", "world_count", "worlds", "items", "count", "total"],
    textPattern: /(\d+)\s+(?:live\s+)?worlds/i,
  },
  {
    key: "colossus_chambers",
    url: "https://colossus.advancedsuperintelligence.workers.dev/api/chambers",
    candidateFields: ["total_chambers", "chambers_count", "chamber_count", "chambers", "modules", "items", "count", "total"],
    textPattern: /(\d+)\s+(?:mech\s+)?chambers/i,
  },
  {
    key: "openbounds_problems",
    url: "https://openbounds.advancedsuperintelligence.workers.dev/api/problems",
    candidateFields: ["total_problems", "problems_count", "problem_count", "problems", "bounds", "items", "count", "total"],
    textPattern: /(\d+)\s+(?:open\s+)?(?:problems|bounds)/i,
  },
  {
    key: "livingclassics_books",
    url: "https://livingclassicbooks.advancedsuperintelligence.workers.dev/api/books",
    candidateFields: ["total_books", "books_count", "book_count", "books", "editions", "items", "count", "total"],
    textPattern: /(\d+)\s+(?:classic\s+)?books/i,
  },
  {
    key: "howeverythingworks_nodes",
    url: "https://howeverythingworksathome.advancedsuperintelligence.workers.dev/api/nodes",
    candidateFields: ["total_nodes", "nodes_count", "node_count", "nodes", "mechanisms", "items", "count", "total"],
    textPattern: /(\d+)\s+(?:mechanism\s+|tech\s+)?nodes/i,
  },
  {
    key: "virtualcell_benchmarks",
    url: "https://virtualcellathome.advancedsuperintelligence.workers.dev/api/benchmarks",
    candidateFields: ["total_benchmarks", "benchmarks_count", "benchmark_count", "benchmarks", "datasets", "items", "count", "total"],
    textPattern: /(\d+)\s+benchmarks/i,
  },
];

function extractPositiveCount(payload: unknown, fields: string[]): number | null {
  if (Array.isArray(payload) && payload.length > 0) {
    return payload.length;
  }
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const record = payload as Record<string, unknown>;
  for (const field of fields) {
    const val = record[field];
    if (typeof val === "number" && Number.isFinite(val) && val > 0 && val < 1_000_000) {
      return Math.round(val);
    }
    if (Array.isArray(val) && val.length > 0) {
      return val.length;
    }
  }
  if (record.stats && typeof record.stats === "object") {
    const nested = extractPositiveCount(record.stats, fields);
    if (nested !== null) {
      return nested;
    }
  }
  return null;
}

async function probeSingleEndpoint(spec: ProbeSpec): Promise<number | null> {
  try {
    const res = await fetch(spec.url, {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain;q=0.8",
        "User-Agent": "AITokenMaximizer-Federation/1.0 (@advancedsuperintelligence)",
      },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) {
      return null;
    }
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    const rawText = await res.text();
    if (!rawText) {
      return null;
    }
    if (contentType.includes("json") || rawText.trimStart().startsWith("{") || rawText.trimStart().startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(rawText);
        const count = extractPositiveCount(parsed, spec.candidateFields);
        if (count !== null) {
          return count;
        }
      } catch {
        // Fall through to text pattern check if JSON parse fails
      }
    }
    if (spec.textPattern) {
      const match = spec.textPattern.exec(rawText);
      if (match && match[1]) {
        const num = Number.parseInt(match[1], 10);
        if (Number.isFinite(num) && num > 0 && num < 1_000_000) {
          return num;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchEcosystemLiveStats(): Promise<GlobalStats["ecosystem_live"]> {
  const now = Date.now();
  if (cachedStats && now - cachedAtMs < CACHE_TTL_MS) {
    return { ...cachedStats };
  }

  const next: LiveStats = { ...DEFAULT_ECOSYSTEM_LIVE };

  try {
    const results = await Promise.allSettled(PROBES.map((spec) => probeSingleEndpoint(spec)));
    for (let i = 0; i < PROBES.length; i++) {
      const outcome = results[i];
      const spec = PROBES[i];
      if (outcome && outcome.status === "fulfilled" && outcome.value !== null && spec) {
        next[spec.key] = outcome.value;
      }
    }
  } catch {
    // Always fall back cleanly to DEFAULT_ECOSYSTEM_LIVE
  }

  cachedStats = next;
  cachedAtMs = now;
  return { ...next };
}

export function attachLiveStatsToBounties(
  bounties: EcosystemBounty[],
  live: GlobalStats["ecosystem_live"]
): EcosystemBounty[] {
  return bounties.map((bounty) => {
    const platformKey = bounty.platform_name.toLowerCase();
    let liveStat = bounty.live_stat;

    if (platformKey.includes("skybench")) {
      liveStat = `${live.skybench_worlds} live worlds online`;
    } else if (platformKey.includes("colossus")) {
      liveStat = `${live.colossus_chambers} mech chambers active`;
    } else if (platformKey.includes("openbounds")) {
      liveStat = `${live.openbounds_problems} open bound problems`;
    } else if (platformKey.includes("livingclassic")) {
      liveStat = `${live.livingclassics_books} living classics indexed`;
    } else if (platformKey.includes("howeverythingworks")) {
      liveStat = `${live.howeverythingworks_nodes} causal tech-tree nodes`;
    } else if (platformKey.includes("virtualcell")) {
      liveStat = `${live.virtualcell_benchmarks} perturbation benchmarks live`;
    } else if (platformKey.includes("aitokenmaximizer")) {
      liveStat = "16 verified playbooks active";
    }

    return {
      ...bounty,
      ...(liveStat ? { live_stat: liveStat } : {}),
    };
  });
}
