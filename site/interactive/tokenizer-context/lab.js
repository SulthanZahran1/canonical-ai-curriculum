import { formatFixed, formatInt } from "../lib/format.js";
import { DEFAULT_TEXT, analyzeContext } from "../lib/tokenizer.js";

const sourceText = document.getElementById("sourceText");
const contextWindowSelect = document.getElementById("contextWindow");
const reservedOutputSlider = document.getElementById("reservedOutput");
const reservedOutputVal = document.getElementById("reservedOutputVal");

const statTokens = document.getElementById("statTokens");
const statChars = document.getElementById("statChars");
const statWords = document.getElementById("statWords");
const statRoomLeft = document.getElementById("statRoomLeft");
const roomBox = document.getElementById("roomBox");
const budgetUsedPct = document.getElementById("budgetUsedPct");
const budgetProgress = document.getElementById("budgetProgress");
const budgetFill = document.getElementById("budgetFill");
const budgetStatus = document.getElementById("budgetStatus");
const tokenStreamLegend = document.getElementById("tokenStreamLegend");
const tokenStream = document.getElementById("tokenStream");

sourceText.value = DEFAULT_TEXT;

function syncSliderBounds() {
  const win = Number(contextWindowSelect.value);
  reservedOutputSlider.max = String(win);
  const step = win <= 8192 ? 128 : 256;
  reservedOutputSlider.step = String(step);
  if (Number(reservedOutputSlider.value) >= win) {
    reservedOutputSlider.value = String(Math.floor(win / 4));
  }
}

function displayChipLabel(token) {
  return token.text.replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
}

function render() {
  const contextWindow = Number(contextWindowSelect.value);
  const reservedOutput = Number(reservedOutputSlider.value);
  const result = analyzeContext(sourceText.value, reservedOutput, contextWindow);

  reservedOutputVal.textContent = formatInt(result.reservedOutput);
  statTokens.textContent = formatInt(result.tokenCount);
  statChars.textContent = formatInt(result.charCount);
  statWords.textContent = formatInt(result.wordCount);
  statRoomLeft.textContent = formatInt(result.inputRoomLeft);

  const pctText = Number.isFinite(result.inputUsedRatio)
    ? `${formatFixed(result.inputUsedRatio * 100, 2)}%`
    : "Over 100%";
  budgetUsedPct.textContent = pctText;
  budgetProgress.setAttribute("aria-valuenow", String(Math.round(result.meterPct)));
  budgetFill.style.width = `${result.meterPct.toFixed(2)}%`;

  // Meter turns accent ONLY when the budget is exceeded.
  budgetFill.classList.toggle("is-accent", result.exceeded);
  roomBox.classList.toggle("is-accent", result.exceeded);

  if (result.exceeded) {
    budgetStatus.textContent = `Budget exceeded by ${formatInt(Math.abs(result.inputRoomLeft))} tokens (input budget: ${formatInt(result.inputBudget)} tokens).`;
  } else {
    budgetStatus.textContent = `Input budget: ${formatInt(result.inputBudget)} tokens (${formatInt(result.contextWindow)} window minus ${formatInt(result.reservedOutput)} reserved for output).`;
  }

  if (tokenStreamLegend) {
    const idLabel = result.vocabSize === 1 ? "unique ID" : "unique IDs";
    tokenStreamLegend.textContent = `Token pieces (${formatInt(result.vocabSize)} ${idLabel}; hover any chip for token ID)`;
  }

  tokenStream.replaceChildren();
  const maxChips = 400;
  const shown = result.tokens.slice(0, maxChips);

  for (const token of shown) {
    const chip = document.createElement("span");
    chip.className = "token-chip";
    if (token.whitespace) {
      chip.classList.add("is-space");
    } else if (token.index % 2 === 1) {
      chip.classList.add("is-alt");
    }
    chip.dataset.tokenId = String(token.id);
    chip.textContent = displayChipLabel(token);
    chip.title = `Token #${token.index + 1} · ID ${token.id} (chars ${token.start}-${token.end}): ${JSON.stringify(token.text)}`;
    tokenStream.appendChild(chip);
  }

  if (result.tokens.length > maxChips) {
    const note = document.createElement("span");
    note.className = "token-chip is-space";
    note.textContent = `+${formatInt(result.tokens.length - maxChips)} more tokens`;
    note.title = "Chip preview capped at 400 tokens for responsiveness; counts reflect the entire input.";
    tokenStream.appendChild(note);
  }
}

contextWindowSelect.addEventListener("change", () => {
  syncSliderBounds();
  render();
});
reservedOutputSlider.addEventListener("input", render);
sourceText.addEventListener("input", render);

syncSliderBounds();
render();
