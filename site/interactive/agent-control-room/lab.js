import { formatFixed, formatInt, formatPercent } from "../lib/format.js";
import { evaluateAgentWorkflow } from "../lib/agent-control-room.js";

const fields = {
  steps: document.getElementById("steps"),
  primarySuccess: document.getElementById("primarySuccess"),
  fallbackRecovery: document.getElementById("fallbackRecovery"),
  retries: document.getElementById("retries"),
  allowedTools: document.getElementById("allowedTools"),
  sensitiveTools: document.getElementById("sensitiveTools"),
  approvalGated: document.getElementById("approvalGated"),
  autonomy: document.getElementById("autonomy"),
  retentionDays: document.getElementById("retentionDays"),
  primaryCents: document.getElementById("primaryCents"),
  fallbackCents: document.getElementById("fallbackCents"),
};

const primaryOut = document.getElementById("primaryOut");
const fallbackOut = document.getElementById("fallbackOut");
const autonomyOut = document.getElementById("autonomyOut");

const summaryBand = document.getElementById("summaryBand");
const outStepSuccess = document.getElementById("outStepSuccess");
const outAttempt = document.getElementById("outAttempt");
const outCompletion = document.getElementById("outCompletion");
const outAttempts = document.getElementById("outAttempts");
const outCost = document.getElementById("outCost");
const outRisk = document.getElementById("outRisk");
const riskBox = document.getElementById("riskBox");
const outApproval = document.getElementById("outApproval");
const riskMeterLabel = document.getElementById("riskMeterLabel");
const riskProgress = document.getElementById("riskProgress");
const riskFill = document.getElementById("riskFill");

function render() {
  const res = evaluateAgentWorkflow({
    steps: fields.steps.value,
    primarySuccessPct: fields.primarySuccess.value,
    fallbackRecoveryPct: fields.fallbackRecovery.value,
    retries: fields.retries.value,
    allowedTools: fields.allowedTools.value,
    sensitiveTools: fields.sensitiveTools.value,
    approvalGated: fields.approvalGated.value,
    autonomy: fields.autonomy.value,
    retentionDays: fields.retentionDays.value,
    primaryCents: fields.primaryCents.value,
    fallbackCents: fields.fallbackCents.value,
  });

  primaryOut.textContent = `${formatInt(res.primary * 100)}%`;
  fallbackOut.textContent = `${formatInt(res.fallback * 100)}%`;
  autonomyOut.textContent = `${formatInt(res.autonomy)} / 5`;

  outStepSuccess.textContent = formatPercent(res.stepSuccess, 2);
  outAttempt.textContent = formatPercent(res.attemptCompletion, 2);
  outCompletion.textContent = formatPercent(res.completionAfterRetries, 2);
  outAttempts.textContent = formatFixed(res.expectedAttempts, 3);
  outCost.textContent = `${formatFixed(res.expectedCostCents, 2)} cents`;
  outRisk.textContent = `${formatFixed(res.riskIndex, 1)} / 100`;
  outApproval.textContent = res.hasSensitive
    ? formatPercent(res.approvalCoverage, 0)
    : "N/A (0 sensitive)";

  riskMeterLabel.textContent = `${formatFixed(res.riskIndex, 1)} / 100`;
  riskProgress.setAttribute("aria-valuenow", String(Math.round(res.riskIndex)));
  riskFill.style.width = `${res.riskIndex.toFixed(1)}%`;

  const elevatedRisk = res.riskIndex >= 50;
  riskFill.classList.toggle("is-accent", elevatedRisk);
  riskBox.classList.toggle("is-accent", elevatedRisk);

  summaryBand.replaceChildren();
  const strong = document.createElement("strong");
  strong.textContent = `${formatPercent(res.completionAfterRetries, 2)} modeled completion `;
  const rest = document.createTextNode(
    `at ${formatFixed(res.expectedCostCents, 2)} expected cents (${formatFixed(res.expectedAttempts, 3)} attempts) and permission risk rubric ${formatFixed(res.riskIndex, 1)} / 100.`
  );
  summaryBand.append(strong, rest);
}

for (const el of Object.values(fields)) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

render();
