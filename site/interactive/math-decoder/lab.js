import { GROUPS, SYMBOLS, filterSymbols, groupSymbols } from "../lib/math-decoder.js";

const searchInput = document.getElementById("symbolSearch");
const groupSelect = document.getElementById("groupSelect");
const matchCountEl = document.getElementById("matchCount");
const resultsEl = document.getElementById("decoderResults");
const expandAllBtn = document.getElementById("expandAllBtn");
const collapseAllBtn = document.getElementById("collapseAllBtn");

const expandedKeys = new Set();

for (const groupName of GROUPS) {
  const opt = document.createElement("option");
  opt.value = groupName;
  opt.textContent = groupName;
  groupSelect.appendChild(opt);
}

function itemKey(entry) {
  return `${entry.group}::${entry.symbol}::${entry.name}`;
}

function render() {
  const matches = filterSymbols(searchInput.value, groupSelect.value);
  const grouped = groupSymbols(matches);

  matchCountEl.textContent = `${matches.length} of ${SYMBOLS.length} entries`;
  resultsEl.replaceChildren();

  if (grouped.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hub-empty";
    empty.textContent = "No notation entries match that search. Clear the filter or choose All groups.";
    resultsEl.appendChild(empty);
    return;
  }

  for (const [groupName, list] of grouped) {
    const section = document.createElement("section");
    section.className = "decoder-group";

    const head = document.createElement("div");
    head.className = "decoder-group-head";

    const heading = document.createElement("h2");
    heading.textContent = groupName;

    const count = document.createElement("span");
    count.className = "section-note";
    count.textContent = `${list.length} ${list.length === 1 ? "entry" : "entries"}`;

    head.append(heading, count);
    section.appendChild(head);

    const listEl = document.createElement("div");
    listEl.className = "decoder-list";

    for (const entry of list) {
      const key = itemKey(entry);
      const isOpen = expandedKeys.has(key);

      const item = document.createElement("div");
      item.className = "decoder-item";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "decoder-trigger";
      trigger.setAttribute("aria-expanded", String(isOpen));

      const symSpan = document.createElement("span");
      symSpan.className = "decoder-symbol";
      symSpan.textContent = entry.symbol;

      const nameSpan = document.createElement("span");
      nameSpan.className = "decoder-name";
      nameSpan.textContent = entry.name;

      const toggleSpan = document.createElement("span");
      toggleSpan.className = "decoder-toggle";
      toggleSpan.textContent = isOpen ? "Hide" : "Show";

      trigger.append(symSpan, nameSpan, toggleSpan);

      const panel = document.createElement("div");
      panel.className = "decoder-panel";
      panel.hidden = !isOpen;

      const meaningP = document.createElement("p");
      meaningP.textContent = entry.meaning;

      const exampleP = document.createElement("p");
      exampleP.className = "decoder-example";
      exampleP.textContent = `Example: ${entry.example}`;

      panel.append(meaningP, exampleP);

      trigger.addEventListener("click", () => {
        const nextOpen = !expandedKeys.has(key);
        if (nextOpen) {
          expandedKeys.add(key);
        } else {
          expandedKeys.delete(key);
        }
        trigger.setAttribute("aria-expanded", String(nextOpen));
        toggleSpan.textContent = nextOpen ? "Hide" : "Show";
        panel.hidden = !nextOpen;
      });

      item.append(trigger, panel);
      listEl.appendChild(item);
    }

    section.appendChild(listEl);
    resultsEl.appendChild(section);
  }
}

expandAllBtn.addEventListener("click", () => {
  const matches = filterSymbols(searchInput.value, groupSelect.value);
  for (const entry of matches) {
    expandedKeys.add(itemKey(entry));
  }
  render();
});

collapseAllBtn.addEventListener("click", () => {
  expandedKeys.clear();
  render();
});

searchInput.addEventListener("input", render);
groupSelect.addEventListener("change", render);

render();
