import { clamp } from "./format.js";

export function evaluateAgentWorkflow(raw) {
  const steps = Math.max(1, Math.round(Number(raw.steps) || 1));
  const primary = clamp(Number(raw.primarySuccessPct) / 100, 0, 1);
  const fallback = clamp(Number(raw.fallbackRecoveryPct) / 100, 0, 1);
  const retries = clamp(Math.round(Number(raw.retries) || 0), 0, 5);

  const allowedTools = clamp(Math.round(Number(raw.allowedTools) || 0), 0, 50);
  const sensitiveTools = clamp(Math.round(Number(raw.sensitiveTools) || 0), 0, 50);
  const approvalGated = clamp(Math.round(Number(raw.approvalGated) || 0), 0, 50);
  const autonomy = clamp(Math.round(Number(raw.autonomy) || 1), 1, 5);
  const retentionDays = clamp(Math.round(Number(raw.retentionDays) || 0), 0, 3650);

  const primaryCents = Math.max(0, Number(raw.primaryCents) || 0);
  const fallbackCents = Math.max(0, Number(raw.fallbackCents) || 0);

  // Disclosed reliability and cost formulas
  const stepSuccess = primary + (1 - primary) * fallback;
  const attemptCompletion = Math.pow(stepSuccess, steps);
  const completionAfterRetries = 1 - Math.pow(1 - attemptCompletion, retries + 1);
  const expectedAttempts =
    attemptCompletion > 0
      ? completionAfterRetries / attemptCompletion
      : retries + 1;

  const costPerAttemptCents =
    steps * (primaryCents + (1 - primary) * fallbackCents);
  const expectedCostCents = expectedAttempts * costPerAttemptCents;

  // Disclosed permission risk rubric (0-100) with zero-division guards
  const sensitiveShare =
    allowedTools > 0 ? clamp(sensitiveTools / allowedTools, 0, 1) : 0;
  const hasSensitive = sensitiveTools > 0;
  const approvalCoverage = hasSensitive
    ? clamp(approvalGated / sensitiveTools, 0, 1)
    : 1;
  const unapprovedFraction = hasSensitive ? 1 - approvalCoverage : 0;
  const retentionTerm = Math.min(1, Math.log10(retentionDays + 1) / 3);

  const rawRisk =
    0.55 * sensitiveShare +
    0.25 * unapprovedFraction +
    0.15 * (autonomy / 5) +
    0.05 * retentionTerm;
  const riskIndex = 100 * clamp(rawRisk, 0, 1);

  return {
    steps,
    primary,
    fallback,
    retries,
    allowedTools,
    sensitiveTools,
    approvalGated,
    autonomy,
    retentionDays,
    primaryCents,
    fallbackCents,
    stepSuccess,
    attemptCompletion,
    completionAfterRetries,
    expectedAttempts,
    costPerAttemptCents,
    expectedCostCents,
    hasSensitive,
    approvalCoverage,
    riskIndex,
  };
}
