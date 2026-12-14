import { clamp } from "./format.js";

export const GIB = 1024 ** 3;

export const PRECISION_OPTIONS = [
  { label: "FP16 (2 bytes)", value: 2 },
  { label: "FP8 (1 byte)", value: 1 },
  { label: "INT4 (0.5 bytes)", value: 0.5 },
];

export const MODEL_PRESETS = [
  {
    id: "llama-8b",
    label: "8B GQA (32L, 8 KV heads, 128 dim)",
    paramsBillions: 8,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
  },
  {
    id: "llama-70b",
    label: "70B GQA (80L, 8 KV heads, 128 dim)",
    paramsBillions: 70,
    layers: 80,
    kvHeads: 8,
    headDim: 128,
  },
  {
    id: "mha-7b",
    label: "7B MHA (32L, 32 KV heads, 128 dim)",
    paramsBillions: 7,
    layers: 32,
    kvHeads: 32,
    headDim: 128,
  },
];

export function estimateInferenceMemory(raw) {
  const gpuGiB = Math.max(1, Number(raw.gpuGiB) || 80);
  const paramsBillions = Math.max(0.1, Number(raw.paramsBillions) || 8);
  const layers = Math.max(1, Math.round(Number(raw.layers) || 32));
  const kvHeads = Math.max(1, Math.round(Number(raw.kvHeads) || 8));
  const headDim = Math.max(16, Math.round(Number(raw.headDim) || 128));
  const contextTokens = Math.max(1, Math.round(Number(raw.contextTokens) || 8192));
  const sequences = Math.max(1, Math.round(Number(raw.sequences) || 8));
  const bytesPerValue = clamp(Number(raw.bytesPerValue) || 2, 0.25, 4);
  const overheadPct = clamp(Number(raw.overheadPct) || 0, 0, 100);

  const weightsBytes = paramsBillions * 1e9 * bytesPerValue;
  const kvPerTokenBytes = 2 * layers * kvHeads * headDim * bytesPerValue;
  const kvPerSequenceBytes = kvPerTokenBytes * contextTokens;
  const kvBatchBytes = kvPerSequenceBytes * sequences;
  const subtotalBytes = weightsBytes + kvBatchBytes;
  const overheadBytes = subtotalBytes * (overheadPct / 100);
  const totalBytes = subtotalBytes + overheadBytes;
  const gpuBytes = gpuGiB * GIB;

  const fits = totalBytes <= gpuBytes;
  const headroomBytes = gpuBytes - totalBytes;
  const utilizationRatio = gpuBytes > 0 ? totalBytes / gpuBytes : Infinity;

  const overheadMultiplier = 1 + overheadPct / 100;
  const usablePreOverhead = gpuBytes / overheadMultiplier;
  const availableForKv = usablePreOverhead - weightsBytes;
  const maxSequences =
    kvPerSequenceBytes > 0 && availableForKv > 0
      ? Math.floor(availableForKv / kvPerSequenceBytes)
      : 0;

  return {
    gpuGiB,
    gpuBytes,
    paramsBillions,
    layers,
    kvHeads,
    headDim,
    contextTokens,
    sequences,
    bytesPerValue,
    overheadPct,
    weightsBytes,
    kvPerTokenBytes,
    kvPerSequenceBytes,
    kvBatchBytes,
    overheadBytes,
    totalBytes,
    headroomBytes,
    utilizationRatio,
    fits,
    maxSequences,
  };
}
