import { formatFixed, formatInt } from "../lib/format.js";
import {
  DEFAULT_QUERY,
  DEFAULT_SOURCE,
  analyzeRag,
  normalizeWord,
} from "../lib/rag-chunking.js";

const queryInput = document.getElementById("queryInput");
const chunkSizeSlider = document.getElementById("chunkSize");
const chunkSizeOut = document.getElementById("chunkSizeOut");
const overlapSlider = document.getElementById("overlapWords");
const overlapOut = document.getElementById("overlapOut");
const topKSelect = document.getElementById("topK");
const sourceText = document.getElementById("sourceText");

const statChunks = document.getElementById("statChunks");
const statRepeated = document.getElementById("statRepeated");
const statTopChunk = document.getElementById("statTopChunk");
const topHeading = document.getElementById("topHeading");
const topChunksList = document.getElementById("topChunksList");

sourceText.value = DEFAULT_SOURCE;
queryInput.value = DEFAULT_QUERY;

function renderHighlightedWords(container, words, queryTermSet) {
  words.forEach((word, index) => {
    if (index > 0) {
      container.appendChild(document.createTextNode(" "));
    }
    const normalized = normalizeWord(word);
    if (normalized && queryTermSet.has(normalized)) {
      const mark = document.createElement("mark");
      mark.textContent = word;
      container.appendChild(mark);
    } else {
      container.appendChild(document.createTextNode(word));
    }
  });
}

function render() {
  const chunkSize = Number(chunkSizeSlider.value);
  const maxOverlap = Math.max(0, chunkSize - 1);
  overlapSlider.max = String(Math.min(40, maxOverlap));
  if (Number(overlapSlider.value) > Number(overlapSlider.max)) {
    overlapSlider.value = overlapSlider.max;
  }

  const overlap = Number(overlapSlider.value);
  const topK = Number(topKSelect.value);

  chunkSizeOut.textContent = `${formatInt(chunkSize)} words`;
  overlapOut.textContent = `${formatInt(overlap)} words`;

  const result = analyzeRag(sourceText.value, chunkSize, overlap, queryInput.value, topK);

  statChunks.textContent = formatInt(result.chunkCount);
  statRepeated.textContent = formatInt(result.repeatedWords);
  statTopChunk.textContent = result.topChunk
    ? `#${result.topChunk.id} (${formatFixed(result.topChunk.score, 2)})`
    : "None";

  topHeading.textContent = `Top ${result.topChunks.length} ranked ${result.topChunks.length === 1 ? "chunk" : "chunks"}`;
  topChunksList.replaceChildren();

  if (result.topChunks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hub-empty";
    empty.textContent = "Enter source text to generate chunks and BM25 scores.";
    topChunksList.appendChild(empty);
    return;
  }

  const queryTermSet = new Set(result.queryTerms);

  result.topChunks.forEach((chunk, rankIndex) => {
    const card = document.createElement("article");
    card.className = rankIndex === 0 ? "chunk-card is-top" : "chunk-card";

    const head = document.createElement("div");
    head.className = "chunk-head";

    const idSpan = document.createElement("span");
    idSpan.textContent = `Rank ${rankIndex + 1} · Chunk #${chunk.id} (words ${chunk.startWord + 1}-${chunk.endWord})`;

    const scoreSpan = document.createElement("span");
    scoreSpan.className = "chunk-score";
    scoreSpan.textContent = `BM25 ${formatFixed(chunk.score, 2)} · ${chunk.matchedTerms.length} term ${chunk.matchedTerms.length === 1 ? "hit" : "hits"}`;

    head.append(idSpan, scoreSpan);

    const body = document.createElement("p");
    body.className = "chunk-body";
    renderHighlightedWords(body, chunk.words, queryTermSet);

    card.append(head, body);
    topChunksList.appendChild(card);
  });
}

for (const el of [queryInput, chunkSizeSlider, overlapSlider, topKSelect, sourceText]) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

render();
