import { formatFixed, formatInt, formatNs } from "../lib/format.js";
import { computeLatencyLadder } from "../lib/latency.js";

const yearRange = document.getElementById("yearRange");
const yearOutput = document.getElementById("yearOutput");
const barsContainer = document.getElementById("latencyBars");
const tableBody = document.getElementById("latencyTableBody");

function render() {
  const result = computeLatencyLadder(Number(yearRange.value));
  yearOutput.textContent = String(result.year);

  barsContainer.replaceChildren();
  tableBody.replaceChildren();

  for (const row of result.rows) {
    // Bar row
    const barRow = document.createElement("div");
    barRow.className = "bar-row";

    const label = document.createElement("div");
    label.className = "bar-label";
    label.textContent = `${row.name} (${row.family})`;

    const track = document.createElement("div");
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");

    const fill = document.createElement("div");
    fill.className = row.id === "main-memory" || row.id === "wan-rtt" ? "bar-fill is-accent" : "bar-fill";
    fill.style.width = `${row.barPct.toFixed(1)}%`;
    track.appendChild(fill);

    const val = document.createElement("div");
    val.className = "bar-val";
    val.textContent = formatNs(row.ns);

    barRow.append(label, track, val);
    barsContainer.appendChild(barRow);

    // Table row
    const tr = document.createElement("tr");

    const tdOp = document.createElement("td");
    tdOp.textContent = row.name;

    const tdFam = document.createElement("td");
    tdFam.textContent = row.family;

    const tdHuman = document.createElement("td");
    tdHuman.className = "num";
    tdHuman.textContent = formatNs(row.ns);

    const tdNs = document.createElement("td");
    tdNs.className = "num";
    tdNs.textContent = row.ns < 10 ? `${formatFixed(row.ns, 1)} ns` : `${formatInt(row.ns)} ns`;

    const tdSpeedup = document.createElement("td");
    tdSpeedup.className = "num";
    tdSpeedup.textContent = `${formatFixed(row.ratioVs1990, 1)}x`;

    tr.append(tdOp, tdFam, tdHuman, tdNs, tdSpeedup);
    tableBody.appendChild(tr);
  }
}

yearRange.addEventListener("input", render);
render();
