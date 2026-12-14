const input = document.getElementById("labFilter");
const rows = Array.from(document.querySelectorAll("#hubList .hub-row"));
const countEl = document.getElementById("labCount");
const emptyEl = document.getElementById("hubEmpty");

function applyFilter() {
  const query = (input.value || "").trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  let visible = 0;

  for (const row of rows) {
    const haystack = (row.dataset.search || row.textContent || "").toLowerCase();
    const matches = terms.every((term) => haystack.includes(term));
    row.hidden = !matches;
    if (matches) {
      visible += 1;
    }
  }

  countEl.textContent = `${visible} of ${rows.length} labs`;
  emptyEl.hidden = visible > 0;
}

if (input) {
  input.addEventListener("input", applyFilter);
  applyFilter();
}
