// AITokenMaximizer 0/1 Dynamic Programming Completion-Probability & Knapsack Router
// License: 0BSD (code) / CC0-1.0 (data) - @advancedsuperintelligence

import type { EcosystemBounty } from "./types";

export type EcosystemTarget =
  | "skybench-3d-worlds"
  | "colossus-mech-chambers"
  | "openbounds-lean4"
  | "virtualcellathome-bio"
  | "livingclassicbooks"
  | "howeverythingworksathome"
  | "aitokenmaximizer-self"
  | "local-repo-hardening";

export type ModelTier =
  | "gemini-4-carbon"
  | "gemini-4-neon"
  | "gemini-3-flash"
  | "claude-sonnet-5"
  | "claude-opus-5"
  | "gpt-5-codex"
  | "qwen-3.8-27b-local";

export interface QuotaTelemetry {
  readonly totalCycleTokens: number;
  readonly remainingPercent: number;
  readonly safetyReservePercent: number;
  readonly minutesUntilReset: number;
  readonly maxParallelWorkers: number;
  readonly activeModel: ModelTier;
  readonly isSiloedWebReset?: boolean;
}

export interface BountyTaskSpec {
  readonly id: string;
  readonly title: string;
  readonly platformName?: string;
  readonly ecosystem: EcosystemTarget;
  readonly baseRoiScore: number;
  readonly verifiableGate: boolean;
  readonly basePromptTokens: number;
  readonly expectedSteps: number;
  readonly avgOutputTokensPerStep: number;
  readonly tokenStdDevRatio: number;
  readonly maxHardCeilingTokens: number;
  readonly requiresSandbox: boolean;
  readonly verifyEndpoint?: string;
}

export interface EvaluatedTaskCandidate {
  readonly task: BountyTaskSpec;
  readonly expectedTotalTokens: number;
  readonly reservedCeilingTokens: number;
  readonly completionProbability: number;
  readonly estimatedMinutes: number;
  readonly expectedVerifiedUtility: number;
  readonly assignedLane?: number;
}

export interface AllocationPlan {
  readonly timestampIso: string;
  readonly enforcedReservePercent: number;
  readonly deployableTokens: number;
  readonly safetyReserveTokens: number;
  readonly remainingAfterPlanPercent: number;
  readonly parallelLanes: number;
  readonly selectedTasks: readonly EvaluatedTaskCandidate[];
  readonly rejectedTasks: readonly { id: string; reason: string }[];
  readonly totalReservedTokens: number;
  readonly totalExpectedTokens: number;
  readonly aggregateExpectedUtility: number;
  readonly jointCompletionProbability: number;
}

export const MODEL_THROUGHPUT_TOKENS_PER_MIN: Record<ModelTier, number> = {
  "gemini-4-carbon": 145_000,
  "gemini-4-neon": 95_000,
  "gemini-3-flash": 340_000,
  "claude-sonnet-5": 125_000,
  "claude-opus-5": 75_000,
  "gpt-5-codex": 135_000,
  "qwen-3.8-27b-local": 68_000,
};

export const MODEL_CAPABILITY_MULTIPLIER: Record<ModelTier, number> = {
  "gemini-4-carbon": 1.0,
  "gemini-4-neon": 1.06,
  "gemini-3-flash": 0.84,
  "claude-sonnet-5": 0.99,
  "claude-opus-5": 1.05,
  "gpt-5-codex": 1.03,
  "qwen-3.8-27b-local": 0.82,
};

export function normalizeModelTier(raw?: unknown): ModelTier {
  if (typeof raw !== "string" || !raw.trim()) {
    return "gemini-4-carbon";
  }
  const clean = raw.trim().toLowerCase();
  if (clean in MODEL_THROUGHPUT_TOKENS_PER_MIN) {
    return clean as ModelTier;
  }
  if (clean.includes("neon")) return "gemini-4-neon";
  if (clean.includes("flash")) return "gemini-3-flash";
  if (clean.includes("opus")) return "claude-opus-5";
  if (clean.includes("sonnet") || clean.includes("claude")) return "claude-sonnet-5";
  if (clean.includes("codex") || clean.includes("gpt")) return "gpt-5-codex";
  if (clean.includes("qwen") || clean.includes("local")) return "qwen-3.8-27b-local";
  return "gemini-4-carbon";
}

/**
 * Abramowitz & Stegun 7.1.26 rational approximation for standard normal CDF Phi(z).
 * Max absolute error < 1.5e-7; zero external math dependencies.
 */
export function standardNormalCdf(z: number): number {
  if (Number.isNaN(z)) return 0;
  if (z < -8) return 0;
  if (z > 8) return 1;

  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1.0 / (1.0 + 0.3275911 * x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  const erf = 1.0 - poly * Math.exp(-x * x);
  return 0.5 * (1.0 + sign * erf);
}

/**
 * Computes multi-turn quadratic context compounding cost:
 * Turn k reads: basePromptTokens + (k - 1) * avgStepContextGrowth
 * Plus output tokens weighted at 3x input cost-equivalent on frontier quota meters.
 */
export function estimateQuadraticTurnBurn(task: BountyTaskSpec): {
  meanTokens: number;
  p90Tokens: number;
  sigmaLog: number;
  muLog: number;
} {
  const N = Math.max(1, Math.floor(task.expectedSteps));
  const B = Math.max(250, task.basePromptTokens);
  const outPerStep = Math.max(100, task.avgOutputTokensPerStep);
  const contextDeltaPerStep = outPerStep * 1.35;

  // Sum_{k=0..N-1} (B + k * delta) = N*B + (N*(N-1)/2)*delta
  const cumulativeInputTokens = N * B + ((N * (N - 1)) / 2) * contextDeltaPerStep;
  const cumulativeWeightedOutputTokens = N * outPerStep * 3.0;
  const meanTokens = Math.ceil(cumulativeInputTokens + cumulativeWeightedOutputTokens);

  const cv = Math.min(1.5, Math.max(0.08, task.tokenStdDevRatio));
  const sigmaLog = Math.sqrt(Math.log(1 + cv * cv));
  const muLog = Math.log(meanTokens) - 0.5 * sigmaLog * sigmaLog;

  // Z_0.90 = 1.281551565545
  const p90Raw = Math.ceil(Math.exp(muLog + 1.281551565545 * sigmaLog));
  const p90Tokens = Math.min(task.maxHardCeilingTokens, p90Raw);

  return { meanTokens, p90Tokens, sigmaLog, muLog };
}

/**
 * Scores a single task's completion probability given hard token ceiling and wall-clock deadline.
 */
export function evaluateTaskCandidate(
  task: BountyTaskSpec,
  telemetry: QuotaTelemetry,
  deployableBudgetTokens: number
): EvaluatedTaskCandidate | { rejectedReason: string } {
  if (task.expectedSteps <= 0 || task.maxHardCeilingTokens <= 0) {
    return { rejectedReason: "Invalid task step or token ceiling parameters" };
  }

  const { meanTokens, p90Tokens, sigmaLog, muLog } = estimateQuadraticTurnBurn(task);
  const effectiveCeiling = Math.min(task.maxHardCeilingTokens, deployableBudgetTokens);

  if (effectiveCeiling < meanTokens * 0.55) {
    return {
      rejectedReason: `Deployable budget (${effectiveCeiling}) below 55% of quadratic mean burn (${meanTokens})`,
    };
  }

  const zBudget = (Math.log(effectiveCeiling) - muLog) / sigmaLog;
  const pWithinTokenCeiling = standardNormalCdf(zBudget);

  const activeModel = normalizeModelTier(telemetry.activeModel);
  const throughput = MODEL_THROUGHPUT_TOKENS_PER_MIN[activeModel];
  const estimatedMinutes = p90Tokens / throughput;
  const safeWindowMinutes = Math.max(0.25, telemetry.minutesUntilReset - 0.5);

  if (estimatedMinutes > safeWindowMinutes * 1.15) {
    return {
      rejectedReason: `Est. duration (${estimatedMinutes.toFixed(2)}m) exceeds reset clock (${telemetry.minutesUntilReset}m)`,
    };
  }

  const timeSlackRatio = safeWindowMinutes / Math.max(0.1, estimatedMinutes);
  const pWithinClock = standardNormalCdf((timeSlackRatio - 1.0) / 0.28);

  const capabilityFactor = MODEL_CAPABILITY_MULTIPLIER[activeModel];
  const verifiabilityBonus = task.verifiableGate ? 1.25 : 0.9;

  const completionProbability = Math.max(
    0,
    Math.min(0.999, pWithinTokenCeiling * pWithinClock * Math.min(1.0, capabilityFactor))
  );

  if (completionProbability < 0.35) {
    return {
      rejectedReason: `Completion likelihood (${(completionProbability * 100).toFixed(1)}%) below 35% router floor`,
    };
  }

  const reservedCeilingTokens = Math.min(effectiveCeiling, Math.max(meanTokens, p90Tokens));
  const expectedVerifiedUtility =
    task.baseRoiScore * verifiabilityBonus * capabilityFactor * completionProbability;

  return {
    task,
    expectedTotalTokens: meanTokens,
    reservedCeilingTokens,
    completionProbability: Number(completionProbability.toFixed(4)),
    estimatedMinutes: Number(estimatedMinutes.toFixed(2)),
    expectedVerifiedUtility: Number(expectedVerifiedUtility.toFixed(2)),
  };
}

/**
 * Solves the 0/1 Discretized Dynamic Programming Knapsack over quantized token buckets
 * while respecting parallel tab/worker wall-clock capacity and mandatory >=8% safety reserve
 * (allows optional 0% reserve ONLY when isSiloedWebReset === true and < 30m until hard web reset).
 */
export function buildOptimalBurnPlan(
  telemetry: QuotaTelemetry,
  candidates: readonly BountyTaskSpec[],
  nowIso: string = new Date().toISOString()
): AllocationPlan {
  const totalCycleTokens = Math.max(50_000, Math.round(Number(telemetry.totalCycleTokens) || 5_000_000));
  const minutesUntilReset = Math.max(0, Number(telemetry.minutesUntilReset) || 0);
  const allowZeroReserveSiloedWeb =
    telemetry.isSiloedWebReset === true && minutesUntilReset > 0 && minutesUntilReset <= 30;
  const requestedReserve = Number.isFinite(telemetry.safetyReservePercent)
    ? telemetry.safetyReservePercent
    : 8;
  const enforcedReservePercent = allowZeroReserveSiloedWeb
    ? Math.max(0, Math.min(50, requestedReserve))
    : Math.max(8, Math.min(50, requestedReserve));

  const clampedRemainingPercent = Math.max(0, Math.min(100, Number(telemetry.remainingPercent) || 0));
  const netBurnablePercent = Math.max(0, clampedRemainingPercent - enforcedReservePercent);

  const safetyReserveTokens = Math.ceil((enforcedReservePercent / 100) * totalCycleTokens);
  const deployableTokens = Math.floor((netBurnablePercent / 100) * totalCycleTokens);
  const parallelLanes = Math.max(1, Math.min(16, Math.floor(Number(telemetry.maxParallelWorkers) || 1)));

  const normalizedTelemetry: QuotaTelemetry = {
    ...telemetry,
    totalCycleTokens,
    remainingPercent: clampedRemainingPercent,
    safetyReservePercent: enforcedReservePercent,
    minutesUntilReset,
    maxParallelWorkers: parallelLanes,
    activeModel: normalizeModelTier(telemetry.activeModel),
  };

  const rejectedTasks: { id: string; reason: string }[] = [];
  const viable: EvaluatedTaskCandidate[] = [];

  if (deployableTokens <= 0 || minutesUntilReset <= 0.5) {
    for (const c of candidates) {
      rejectedTasks.push({
        id: c.id,
        reason:
          deployableTokens <= 0
            ? `Quota (${clampedRemainingPercent}%) at or below mandatory ${enforcedReservePercent}% safety reserve`
            : "Insufficient wall-clock time (<30s) before reset",
      });
    }
    return {
      timestampIso: nowIso,
      enforcedReservePercent,
      deployableTokens,
      safetyReserveTokens,
      remainingAfterPlanPercent: clampedRemainingPercent,
      parallelLanes,
      selectedTasks: [],
      rejectedTasks,
      totalReservedTokens: 0,
      totalExpectedTokens: 0,
      aggregateExpectedUtility: 0,
      jointCompletionProbability: 1,
    };
  }

  for (const spec of candidates) {
    const res = evaluateTaskCandidate(spec, normalizedTelemetry, deployableTokens);
    if ("rejectedReason" in res) {
      rejectedTasks.push({ id: spec.id, reason: res.rejectedReason });
    } else {
      viable.push(res);
    }
  }

  const BUCKET_COUNT = 1000;
  const bucketSize = Math.max(1000, Math.ceil(deployableTokens / BUCKET_COUNT));
  const maxWeight = Math.floor(deployableTokens / bucketSize);
  const n = viable.length;

  const dp = new Float64Array(maxWeight + 1);
  const keep: Uint8Array[] = Array.from({ length: n }, () => new Uint8Array(maxWeight + 1));

  for (let i = 0; i < n; i++) {
    const item = viable[i]!;
    const itemWeight = Math.max(1, Math.ceil(item.reservedCeilingTokens / bucketSize));
    if (itemWeight > maxWeight) continue;

    for (let w = maxWeight; w >= itemWeight; w--) {
      const candidateUtility = (dp[w - itemWeight] ?? 0) + item.expectedVerifiedUtility;
      if (candidateUtility > (dp[w] ?? 0)) {
        dp[w] = candidateUtility;
        keep[i]![w] = 1;
      }
    }
  }

  const dpPicked: EvaluatedTaskCandidate[] = [];
  let cursorW = maxWeight;
  for (let i = n - 1; i >= 0; i--) {
    if (keep[i]![cursorW] === 1) {
      const item = viable[i]!;
      const itemWeight = Math.max(1, Math.ceil(item.reservedCeilingTokens / bucketSize));
      dpPicked.push(item);
      cursorW -= itemWeight;
    }
  }

  dpPicked.sort(
    (a, b) =>
      b.expectedVerifiedUtility / Math.max(1, b.reservedCeilingTokens) -
      a.expectedVerifiedUtility / Math.max(1, a.reservedCeilingTokens)
  );

  const laneClocks = new Float64Array(parallelLanes);
  const safeWindowMinutes = Math.max(0.25, minutesUntilReset - 0.5);
  const finalSelected: EvaluatedTaskCandidate[] = [];
  let runningReservedTokens = 0;

  for (const candidate of dpPicked) {
    let minLaneIdx = 0;
    for (let l = 1; l < parallelLanes; l++) {
      if ((laneClocks[l] ?? 0) < (laneClocks[minLaneIdx] ?? 0)) {
        minLaneIdx = l;
      }
    }

    if (
      runningReservedTokens + candidate.reservedCeilingTokens <= deployableTokens &&
      (laneClocks[minLaneIdx] ?? 0) + candidate.estimatedMinutes <= safeWindowMinutes
    ) {
      laneClocks[minLaneIdx] = (laneClocks[minLaneIdx] ?? 0) + candidate.estimatedMinutes;
      runningReservedTokens += candidate.reservedCeilingTokens;
      finalSelected.push({
        ...candidate,
        assignedLane: minLaneIdx + 1,
      });
    } else {
      rejectedTasks.push({
        id: candidate.task.id,
        reason: "Pruned by multi-worker/tab wall-clock makespan or exact token boundary",
      });
    }
  }

  const chosenIds = new Set(finalSelected.map((s) => s.task.id));
  const alreadyRejectedIds = new Set(rejectedTasks.map((r) => r.id));
  for (const v of viable) {
    if (!chosenIds.has(v.task.id) && !alreadyRejectedIds.has(v.task.id)) {
      rejectedTasks.push({
        id: v.task.id,
        reason: "Dominated in 0/1 knapsack by higher-ROI task combination",
      });
    }
  }

  const totalExpectedTokens = finalSelected.reduce((acc, s) => acc + s.expectedTotalTokens, 0);
  const aggregateExpectedUtility = finalSelected.reduce(
    (acc, s) => acc + s.expectedVerifiedUtility,
    0
  );
  const jointCompletionProbability = finalSelected.reduce(
    (acc, s) => acc * s.completionProbability,
    1.0
  );

  const consumedPercent = (runningReservedTokens / totalCycleTokens) * 100;
  const remainingAfterPlanPercent = Math.max(
    enforcedReservePercent,
    Number((clampedRemainingPercent - consumedPercent).toFixed(2))
  );

  return {
    timestampIso: nowIso,
    enforcedReservePercent,
    deployableTokens,
    safetyReserveTokens,
    remainingAfterPlanPercent,
    parallelLanes,
    selectedTasks: finalSelected,
    rejectedTasks,
    totalReservedTokens: runningReservedTokens,
    totalExpectedTokens,
    aggregateExpectedUtility: Number(aggregateExpectedUtility.toFixed(2)),
    jointCompletionProbability: Number(jointCompletionProbability.toFixed(4)),
  };
}

function mapCategoryToEcosystem(cat: EcosystemBounty["category"]): EcosystemTarget {
  switch (cat) {
    case "3d-worlds":
      return "skybench-3d-worlds";
    case "mech-puzzles":
      return "colossus-mech-chambers";
    case "formal-math":
      return "openbounds-lean4";
    case "open-biology":
      return "virtualcellathome-bio";
    case "classic-books":
      return "livingclassicbooks";
    case "tech-tree":
      return "howeverythingworksathome";
    case "self-upgrade":
    default:
      return "aitokenmaximizer-self";
  }
}

/**
 * Maps live EcosystemBounty rows into calibrated quadratic-turn BountyTaskSpec items
 * so /api/knapsack-plan, MCP optimize_knapsack_burn, and the Burn Planner UI pack live bounties.
 */
export function bountiesToKnapsackSpecs(
  bounties: readonly EcosystemBounty[],
  executionSurface: "cli" | "web-chat" = "cli"
): BountyTaskSpec[] {
  const isOneShotWeb = executionSurface === "web-chat";
  return bounties.map((b) => {
    let basePromptTokens: number;
    let expectedSteps: number;
    let avgOutputTokensPerStep: number;
    let maxHardCeilingTokens: number;
    let tierBaseRoi: number;

    if (b.budget_tier === "quick-50k") {
      basePromptTokens = isOneShotWeb ? 4_200 : 6_000;
      expectedSteps = isOneShotWeb ? 1 : 2;
      avgOutputTokensPerStep = isOneShotWeb ? 11_500 : 5_500;
      maxHardCeilingTokens = 95_000;
      tierBaseRoi = 620;
    } else if (b.budget_tier === "medium-250k") {
      basePromptTokens = isOneShotWeb ? 7_500 : 10_500;
      expectedSteps = isOneShotWeb ? 2 : 5;
      avgOutputTokensPerStep = isOneShotWeb ? 18_000 : 9_500;
      maxHardCeilingTokens = 380_000;
      tierBaseRoi = 840;
    } else {
      basePromptTokens = isOneShotWeb ? 12_000 : 18_000;
      expectedSteps = isOneShotWeb ? 4 : 9;
      avgOutputTokensPerStep = isOneShotWeb ? 26_000 : 15_500;
      maxHardCeilingTokens = 1_400_000;
      tierBaseRoi = 960;
    }

    const volatility =
      b.category === "formal-math"
        ? 0.3
        : b.category === "3d-worlds" || b.category === "mech-puzzles"
        ? 0.22
        : 0.2;

    const voteBoost = Math.min(120, Math.round((Number(b.votes_count) || 0) * 1.1));
    const webFriendlyBonus =
      isOneShotWeb &&
      (b.category === "3d-worlds" ||
        b.category === "mech-puzzles" ||
        b.category === "formal-math" ||
        b.category === "classic-books" ||
        b.category === "self-upgrade")
        ? 65
        : 0;

    return {
      id: b.slug,
      title: b.title,
      platformName: b.platform_name,
      ecosystem: mapCategoryToEcosystem(b.category),
      baseRoiScore: Math.min(1000, tierBaseRoi + voteBoost + webFriendlyBonus),
      verifiableGate: true,
      basePromptTokens,
      expectedSteps,
      avgOutputTokensPerStep,
      tokenStdDevRatio: volatility,
      maxHardCeilingTokens,
      requiresSandbox: true,
      verifyEndpoint: b.verify_endpoint,
    };
  });
}
