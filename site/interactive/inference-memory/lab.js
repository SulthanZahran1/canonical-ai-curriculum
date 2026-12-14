import { clamp, formatBytesShort, formatFixed, formatGiB, formatInt } from "../lib/format.js";
import { MODEL_PRESETS, estimateInferenceMemory } from "../lib/inference-memory.js";

const fields = {
  gpuGiB: document.getElementById("gpuGiB"),
  paramsBillions: document.getElementById("paramsBillions"),
  layers: document.getElementById("layers"),
  kvHeads: document.getElementById("kvHeads"),
  headDim: document.getElementById("headDim"),
  contextTokens: document.getElementById("contextTokens"),
  sequences: document.getElementById("sequences"),
  bytesPerValue: document.getElementById("bytesPerValue"),
  overheadPct: document.getElementById("overheadPct"),
};

const overheadOut = document.getElementById("overheadOut");
const fitVerdict = document.getElementById("fitVerdict");
const gpuUtilOut = document.getElementById("gpuUtilOut");
const gpuProgress = document.getElementById("gpuProgress");
const gpuFill = document.getElementById("gpuFill");

const outWeights = document.getElementById("outWeights");
const outKvPerTok = document.getElementById("outKvPerTok");
const outKvBatch = document.getElementById("outKvBatch");
const outOverhead = document.getElementById("outOverhead");
const outTotal = document.getElementById("outTotal");
const totalBox = document.getElementById("totalBox");
const outMaxSeq = document.getElementById("outMaxSeq");
const memoryBars = document.getElementById("memoryBars");
const presetButtons = document.getElementById("presetButtons");

for (const preset of MODEL_PRESETS) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn";
  btn.textContent = preset.label;
  btn.addEventListener("click", () => {
    fields.paramsBillions.value = String(preset.paramsBillions);
    fields.layers.value = String(preset.layers);
    fields.kvHeads.value = String(preset.kvHeads);
    fields.headDim.value = String(preset.headDim);
    render();
  });
  presetButtons.appendChild(btn);
}

function render() {
  const est = estimateInferenceMemory({
    gpuGiB: fields.gpuGiB.value,
    paramsBillions: fields.paramsBillions.value,
    layers: fields.layers.value,
    kvHeads: fields.kvHeads.value,
    headDim: fields.headDim.value,
    contextTokens: fields.contextTokens.value,
    sequences: fields.sequences.value,
    bytesPerValue: fields.bytesPerValue.value,
    overheadPct: fields.overheadPct.value,
  });

  overheadOut.textContent = `${formatInt(est.overheadPct)}%`;
  outWeights.textContent = formatGiB(est.weightsBytes);
  outKvPerTok.textContent = `${formatBytesShort(est.kvPerTokenBytes)} (${formatInt(est.kvPerTokenBytes)} B)`;
  outKvBatch.textContent = formatGiB(est.kvBatchBytes);
  outOverhead.textContent = formatGiB(est.overheadBytes);
  outTotal.textContent = formatGiB(est.totalBytes);
  outMaxSeq.textContent = formatInt(est.maxSequences);

  const utilPct = est.utilizationRatio * 100;
  gpuUtilOut.textContent = `${formatFixed(utilPct, 1)}%`;
  const clampedPct = clamp(utilPct, 0, 100);
  gpuProgress.setAttribute("aria-valuenow", String(Math.round(clampedPct)));
  gpuFill.style.width = `${clampedPct.toFixed(1)}%`;
  gpuFill.classList.toggle("is-accent", !est.fits);
  totalBox.classList.toggle("is-accent", !est.fits);
  fitVerdict.classList.toggle("is-accent", !est.fits);

  fitVerdict.replaceChildren();
  const strong = document.createElement("strong");
  strong.textContent = est.fits ? "Fits in GPU memory. " : "Does not fit in GPU memory. ";
  const detail = document.createTextNode(
    est.fits
      ? `${formatGiB(est.headroomBytes)} remaining on ${formatInt(est.gpuGiB)} GiB. Up to ${formatInt(est.maxSequences)} concurrent sequences at ${formatInt(est.contextTokens)} context tokens.`
      : `Exceeds ${formatInt(est.gpuGiB)} GiB by ${formatGiB(Math.abs(est.headroomBytes))}. At ${formatInt(est.contextTokens)} context tokens, maximum concurrent sequences is ${formatInt(est.maxSequences)}.`
  );
  fitVerdict.append(strong, detail);

  const scaleDenom = Math.max(est.gpuBytes, est.totalBytes, 1);
  const parts = [
    { label: "Model weights", bytes: est.weightsBytes, accent: false },
    { label: "KV cache (batch)", bytes: est.kvBatchBytes, accent: true },
    { label: "Runtime overhead", bytes: est.overheadBytes, accent: false },
  ];

  memoryBars.replaceChildren();
  for (const part of parts) {
    const row = document.createElement("div");
    row.className = "bar-row";

    const label = document.createElement("div");
    label.className = "bar-label";
    label.textContent = part.label;

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = part.accent ? "bar-fill is-accent" : "bar-fill";
    fill.style.width = `${clamp((part.bytes / scaleDenom) * 100, 1, 100).toFixed(1)}%`;
    track.appendChild(fill);

    const val = document.createElement("div");
    val.className = "bar-val";
    val.textContent = formatGiB(part.bytes);

    row.append(label, track, val);
    memoryBars.appendChild(row);
  }
}

for (const el of Object.values(fields)) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

render();
