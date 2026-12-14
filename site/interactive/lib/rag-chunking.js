import { clamp } from "./format.js";

export const DEFAULT_SOURCE =
  "Retrieval-augmented generation fetches passages from an external index before the language model writes an answer. Source documents are broken into smaller chunks because embedding models, lexical indexes, and model context windows all have finite budgets. Short chunks target narrow facts cleanly, yet an abrupt boundary can sever a claim from the caveat or measurement right beside it. Larger chunks keep local reasoning together, though extra background paragraphs can dilute term matches and crowd the prompt. Adding word overlap repeats boundary tokens across neighboring chunks so key phrases survive a split. Overlap is not free: more repeated words increase index size, raise candidate count, and surface duplicate snippets during ranking. When a user asks a question, BM25 scores every chunk by term frequency saturation, inverse document frequency, and length normalization. Only the highest-ranked passages enter the prompt, so a chunking error becomes an invisible retrieval failure.";

export const DEFAULT_QUERY = "Why does chunk overlap help preserve context across boundaries?";

export function normalizeWord(token) {
  return String(token)
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
}

export function extractQueryTerms(query) {
  const matches = String(query ?? "").toLowerCase().match(/[a-z0-9]+/g) || [];
  return Array.from(new Set(matches));
}

export function chunkWords(text, chunkSize, overlap) {
  const words = String(text ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return { chunks: [], effectiveOverlap: 0, repeatedWords: 0 };
  }

  const size = Math.max(4, Math.round(Number(chunkSize) || 28));
  const effOverlap = clamp(Math.round(Number(overlap) || 0), 0, size - 1);
  const step = Math.max(1, size - effOverlap);

  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(words.length, start + size);
    const slice = words.slice(start, end);
    const repeatedFromPrev = chunks.length === 0 ? 0 : Math.min(effOverlap, slice.length);
    const terms = slice.map(normalizeWord).filter(Boolean);

    chunks.push({
      id: chunks.length + 1,
      startWord: start,
      endWord: end,
      words: slice,
      text: slice.join(" "),
      terms,
      repeatedFromPrev,
    });

    if (end >= words.length) {
      break;
    }
    start += step;
  }

  const repeatedWords = chunks.reduce((sum, c) => sum + c.repeatedFromPrev, 0);
  return { chunks, effectiveOverlap: effOverlap, repeatedWords };
}

export function rankChunksBM25(chunks, query, options = {}) {
  const k1 = options.k1 ?? 1.2;
  const b = options.b ?? 0.75;
  const queryTerms = extractQueryTerms(query);
  const n = chunks.length;

  if (n === 0) {
    return [];
  }

  const avgdl = chunks.reduce((sum, c) => sum + c.terms.length, 0) / n || 1;
  const df = new Map();

  for (const term of queryTerms) {
    let count = 0;
    for (const chunk of chunks) {
      if (chunk.terms.includes(term)) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  const scored = chunks.map((chunk) => {
    const dl = chunk.terms.length;
    const tf = new Map();
    for (const t of chunk.terms) {
      tf.set(t, (tf.get(t) || 0) + 1);
    }

    let score = 0;
    const matchedTerms = [];

    for (const term of queryTerms) {
      const freq = tf.get(term) || 0;
      if (freq === 0) continue;
      matchedTerms.push(term);
      const docFreq = df.get(term) || 0;
      const idf = Math.log(1 + (n - docFreq + 0.5) / (docFreq + 0.5));
      const num = freq * (k1 + 1);
      const den = freq + k1 * (1 - b + b * (dl / avgdl));
      score += idf * (num / den);
    }

    return {
      ...chunk,
      score,
      matchedTerms,
    };
  });

  return scored.sort((a, c) => {
    if (c.score !== a.score) return c.score - a.score;
    return a.id - c.id;
  });
}

export function analyzeRag(sourceText, chunkSize, overlap, query, topK = 3) {
  const { chunks, effectiveOverlap, repeatedWords } = chunkWords(
    sourceText,
    chunkSize,
    overlap
  );
  const ranked = rankChunksBM25(chunks, query, { k1: 1.2, b: 0.75 });
  const k = clamp(Math.round(Number(topK) || 3), 1, Math.max(1, ranked.length));
  const queryTerms = extractQueryTerms(query);

  return {
    chunkCount: chunks.length,
    effectiveOverlap,
    repeatedWords,
    queryTerms,
    allChunks: chunks,
    ranked,
    topChunks: ranked.slice(0, k),
    topChunk: ranked[0] || null,
  };
}
