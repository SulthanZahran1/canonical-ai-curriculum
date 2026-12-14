import { clamp } from "./format.js";

export const PROMPT_PREFIX = "After inspecting the GPU memory trace, the engineer chose to";

export const CANDIDATES = [
  { token: "quantize", logit: 3.1 },
  { token: "batch", logit: 2.4 },
  { token: "profile", logit: 1.9 },
  { token: "cache", logit: 1.2 },
  { token: "prune", logit: 0.4 },
  { token: "offload", logit: -0.3 },
];

export function computeSamplingDistribution(candidates, rawControls) {
  const temperature = clamp(Number(rawControls.temperature) || 1.0, 0.1, 2.5);
  const topK = clamp(Math.round(Number(rawControls.topK) || candidates.length), 1, candidates.length);
  const topP = clamp(Number(rawControls.topP) || 1.0, 0.05, 1.0);

  // Step 1: Temperature scaling + numerically stable softmax
  const scaled = candidates.map((c, idx) => ({
    ...c,
    originalIndex: idx,
    scaledLogit: c.logit / temperature,
  }));
  const maxScaled = Math.max(...scaled.map((c) => c.scaledLogit));
  const exps = scaled.map((c) => Math.exp(c.scaledLogit - maxScaled));
  const sumExp = exps.reduce((acc, v) => acc + v, 0) || 1;

  const withTemp = scaled
    .map((c, idx) => ({
      ...c,
      tempProb: exps[idx] / sumExp,
    }))
    .sort((a, b) => {
      if (b.tempProb !== a.tempProb) return b.tempProb - a.tempProb;
      return a.originalIndex - b.originalIndex;
    });

  // Step 2: Top-k filter, then Step 3: Top-p (nucleus) filter on surviving ranked set
  let cumulative = 0;
  let nucleusClosed = false;

  const filtered = withTemp.map((item, rank) => {
    const passesTopK = rank < topK;
    if (!passesTopK) {
      return { ...item, kept: false, reason: "cut by top-k" };
    }
    if (rank === 0) {
      cumulative += item.tempProb;
      if (cumulative >= topP) {
        nucleusClosed = true;
      }
      return { ...item, kept: true, reason: "kept" };
    }
    if (nucleusClosed) {
      return { ...item, kept: false, reason: "cut by top-p" };
    }
    cumulative += item.tempProb;
    if (cumulative >= topP) {
      nucleusClosed = true;
    }
    return { ...item, kept: true, reason: "kept" };
  });

  // Step 4: Renormalize surviving probabilities
  const keptMass = filtered
    .filter((item) => item.kept)
    .reduce((acc, item) => acc + item.tempProb, 0) || 1;

  const items = filtered.map((item) => ({
    ...item,
    finalProb: item.kept ? item.tempProb / keptMass : 0,
  }));

  let entropyBits = 0;
  for (const item of items) {
    if (item.finalProb > 0) {
      entropyBits -= item.finalProb * Math.log2(item.finalProb);
    }
  }

  const keptCount = items.filter((item) => item.kept).length;
  const removedCount = items.length - keptCount;
  const mostLikely = items[0] ? items[0].token : "";

  return {
    temperature,
    topK,
    topP,
    items,
    keptCount,
    removedCount,
    entropyBits,
    mostLikely,
  };
}

export function drawFromDistribution(items, uniformRandom) {
  const u = clamp(Number(uniformRandom) || 0, 0, 0.999999999999);
  let cumulative = 0;
  let lastKept = null;

  for (const item of items) {
    if (!item.kept || item.finalProb <= 0) continue;
    lastKept = item;
    cumulative += item.finalProb;
    if (u < cumulative) {
      return { token: item.token, prob: item.finalProb, draw: u };
    }
  }

  if (lastKept) {
    return { token: lastKept.token, prob: lastKept.finalProb, draw: u };
  }
  return { token: "", prob: 0, draw: u };
}
