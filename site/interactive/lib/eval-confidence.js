import { clamp } from "./format.js";

export const Z_SCORES = {
  90: 1.6448536269514722,
  95: 1.959963984540054,
  99: 2.5758293035489004,
};

export function computeEvalConfidence(raw) {
  const examples = clamp(Math.round(Number(raw.examples) || 200), 1, 100000);
  const observedPctInput = clamp(Number(raw.observedRatePct), 0, 100);
  const baselinePctInput = clamp(Number(raw.baselineRatePct), 0, 100);
  const confidenceLevel = [90, 95, 99].includes(Number(raw.confidenceLevel))
    ? Number(raw.confidenceLevel)
    : 95;

  const passes = clamp(Math.round(examples * (observedPctInput / 100)), 0, examples);
  const observed = passes / examples;
  const baseline = baselinePctInput / 100;
  const delta = observed - baseline;

  const z = Z_SCORES[confidenceLevel];
  const z2 = z * z;
  const denom = 1 + z2 / examples;
  const center = (observed + z2 / (2 * examples)) / denom;
  const margin =
    (z *
      Math.sqrt(
        (observed * (1 - observed)) / examples + z2 / (4 * examples * examples)
      )) /
    denom;

  const lower = clamp(center - margin, 0, 1);
  const upper = clamp(center + margin, 0, 1);
  const largerSide = Math.max(observed - lower, upper - observed);

  const clearsGain = lower > baseline;
  const belowBaseline = upper < baseline;

  let verdict = "The confidence interval overlaps the baseline.";
  if (clearsGain) {
    verdict = "The observed gain clears the baseline interval.";
  } else if (belowBaseline) {
    verdict = "The observed score sits below the baseline interval.";
  }

  return {
    examples,
    passes,
    observed,
    baseline,
    delta,
    confidenceLevel,
    z,
    lower,
    upper,
    largerSide,
    clearsGain,
    belowBaseline,
    verdict,
  };
}
