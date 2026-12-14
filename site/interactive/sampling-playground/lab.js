import { formatFixed, formatInt, formatPercent } from "../lib/format.js";
import {
  CANDIDATES,
  PROMPT_PREFIX,
  computeSamplingDistribution,
  drawFromDistribution,
} from "../lib/sampling.js";

const promptPrefixEl = document.getElementById("promptPrefix");
const sampledTokenEl = document.getElementById("sampledToken");
const sampleBtn = document.getElementById("sampleBtn");
const lastDrawOut = document.getElementById("lastDrawOut");

const tempRange = document.getElementById("tempRange");
const tempOut = document.getElementById("tempOut");
const topKRange = document.getElementById("topKRange");
const topKOut = document.getElementById("topKOut");
const topPRange = document.getElementById("topPRange");
const topPOut = document.getElementById("topPOut");

const statKept = document.getElementById("statKept");
const statRemoved = document.getElementById("statRemoved");
const statEntropy = document.getElementById("statEntropy");
const statTopToken = document.getElementById("statTopToken");
const distBars = document.getElementById("distBars");

promptPrefixEl.textContent = `${PROMPT_PREFIX} `;

let currentDist = null;
let lastDrawnToken = null;

function renderDistribution() {
  currentDist = computeSamplingDistribution(CANDIDATES, {
    temperature: tempRange.value,
    topK: topKRange.value,
    topP: topPRange.value,
  });

  tempOut.textContent = formatFixed(currentDist.temperature, 2);
  topKOut.textContent = formatInt(currentDist.topK);
  topPOut.textContent = formatFixed(currentDist.topP, 2);

  statKept.textContent = formatInt(currentDist.keptCount);
  statRemoved.textContent = formatInt(currentDist.removedCount);
  statEntropy.textContent = `${formatFixed(currentDist.entropyBits, 2)} bits`;
  statTopToken.textContent = currentDist.mostLikely;

  if (!lastDrawnToken) {
    sampledTokenEl.textContent = currentDist.mostLikely;
  }

  distBars.replaceChildren();

  for (const item of currentDist.items) {
    const row = document.createElement("div");
    row.className = item.kept ? "bar-row" : "bar-row is-removed";

    const label = document.createElement("div");
    label.className = "bar-label mono";
    label.textContent = `${item.token} (z=${formatFixed(item.logit, 1)})`;

    const track = document.createElement("div");
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");

    const fill = document.createElement("div");
    if (!item.kept) {
      fill.className = "bar-fill is-muted";
      fill.style.width = "0%";
    } else {
      fill.className =
        item.token === lastDrawnToken ? "bar-fill is-accent" : "bar-fill";
      fill.style.width = `${(item.finalProb * 100).toFixed(1)}%`;
    }
    track.appendChild(fill);

    const val = document.createElement("div");
    val.className = "bar-val";
    val.textContent = item.kept ? formatPercent(item.finalProb, 1) : `0.0% (${item.reason})`;

    row.append(label, track, val);
    distBars.appendChild(row);
  }
}

sampleBtn.addEventListener("click", () => {
  if (!currentDist) return;
  const pick = drawFromDistribution(currentDist.items, Math.random());
  lastDrawnToken = pick.token;
  sampledTokenEl.textContent = pick.token;
  lastDrawOut.textContent = `Last draw: "${pick.token}" (p=${formatPercent(pick.prob, 1)}, u=${formatFixed(pick.draw, 4)})`;
  renderDistribution();
});

for (const el of [tempRange, topKRange, topPRange]) {
  el.addEventListener("input", renderDistribution);
}

renderDistribution();
