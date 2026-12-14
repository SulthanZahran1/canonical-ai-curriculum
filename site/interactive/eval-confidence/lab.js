import { formatFixed, formatInt, formatPercent } from "../lib/format.js";
import { computeEvalConfidence } from "../lib/eval-confidence.js";

const examplesInput = document.getElementById("examplesInput");
const observedRate = document.getElementById("observedRate");
const observedOut = document.getElementById("observedOut");
const passesHint = document.getElementById("passesHint");
const baselineRate = document.getElementById("baselineRate");
const baselineOut = document.getElementById("baselineOut");
const confRadios = Array.from(document.querySelectorAll('input[name="confidenceLevel"]'));

const evalVerdict = document.getElementById("evalVerdict");
const intervalRange = document.getElementById("intervalRange");
const intervalObserved = document.getElementById("intervalObserved");
const intervalBaseline = document.getElementById("intervalBaseline");
const intervalSpanText = document.getElementById("intervalSpanText");

const outObserved = document.getElementById("outObserved");
const outLower = document.getElementById("outLower");
const outUpper = document.getElementById("outUpper");
const outDelta = document.getElementById("outDelta");
const deltaBox = document.getElementById("deltaBox");

function selectedConfidence() {
  const checked = confRadios.find((r) => r.checked);
  return checked ? Number(checked.value) : 95;
}

function render() {
  const res = computeEvalConfidence({
    examples: examplesInput.value,
    observedRatePct: observedRate.value,
    baselineRatePct: baselineRate.value,
    confidenceLevel: selectedConfidence(),
  });

  observedOut.textContent = `${formatInt(observedRate.value)}%`;
  baselineOut.textContent = `${formatInt(baselineRate.value)}%`;
  passesHint.textContent = `${formatInt(res.passes)} passes of ${formatInt(res.examples)} examples (${formatPercent(res.observed, 1)}).`;

  outObserved.textContent = formatPercent(res.observed, 1);
  outLower.textContent = formatPercent(res.lower, 1);
  outUpper.textContent = formatPercent(res.upper, 1);

  const deltaPts = res.delta * 100;
  const sign = deltaPts > 0 ? "+" : "";
  outDelta.textContent = `${sign}${formatFixed(deltaPts, 1)}%`;

  deltaBox.classList.toggle("is-accent", res.clearsGain);
  evalVerdict.classList.toggle("is-accent", res.clearsGain);

  evalVerdict.replaceChildren();
  const strong = document.createElement("strong");
  strong.textContent = `${res.verdict} `;
  const detail = document.createTextNode(
    `At ${res.confidenceLevel}% confidence, the Wilson interval is ${formatPercent(res.lower, 1)} to ${formatPercent(res.upper, 1)} against a ${formatPercent(res.baseline, 1)} baseline.`
  );
  evalVerdict.append(strong, detail);

  const leftPct = res.lower * 100;
  const widthPct = Math.max(0.6, (res.upper - res.lower) * 100);
  intervalRange.style.left = `${leftPct.toFixed(2)}%`;
  intervalRange.style.width = `${widthPct.toFixed(2)}%`;
  intervalObserved.style.left = `${(res.observed * 100).toFixed(2)}%`;
  intervalBaseline.style.left = `${(res.baseline * 100).toFixed(2)}%`;
  intervalSpanText.textContent = `Interval ${formatPercent(res.lower, 1)} to ${formatPercent(res.upper, 1)}`;
}

for (const el of [examplesInput, observedRate, baselineRate, ...confRadios]) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

render();
