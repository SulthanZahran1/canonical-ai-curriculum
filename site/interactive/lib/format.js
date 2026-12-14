export function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatInt(value) {
  return Math.round(value).toLocaleString("en-US");
}

export function formatFixed(value, digits = 2) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatPercent(ratio, digits = 1) {
  return `${formatFixed(ratio * 100, digits)}%`;
}

export function formatGiB(bytes, digits = 2) {
  const gib = bytes / (1024 ** 3);
  return `${formatFixed(gib, digits)} GiB`;
}

export function formatBytesShort(bytes) {
  if (bytes >= 1024 ** 3) {
    return `${formatFixed(bytes / (1024 ** 3), 2)} GiB`;
  }
  if (bytes >= 1024 ** 2) {
    return `${formatFixed(bytes / (1024 ** 2), 2)} MiB`;
  }
  if (bytes >= 1024) {
    return `${formatFixed(bytes / 1024, 1)} KiB`;
  }
  return `${formatInt(bytes)} B`;
}

export function formatNs(ns) {
  if (ns < 1000) {
    return ns < 10 ? `${formatFixed(ns, 1)} ns` : `${formatInt(ns)} ns`;
  }
  if (ns < 1e6) {
    const us = ns / 1e3;
    return us < 10 ? `${formatFixed(us, 1)} us` : `${formatInt(us)} us`;
  }
  const ms = ns / 1e6;
  return ms < 10 ? `${formatFixed(ms, 1)} ms` : `${formatInt(ms)} ms`;
}
