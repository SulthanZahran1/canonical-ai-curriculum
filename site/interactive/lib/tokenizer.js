import { clamp } from "./format.js";

export const CONTEXT_WINDOWS = [8192, 32768, 131072, 200000];
export const MAX_WHOLE_WORD_LENGTH = 8;

export const DEFAULT_TEXT =
  "A tokenizer merges repeated pairs into subword tokens. Common words like token, context, budget, and window merge into single tokens, while longer words like autoregressive split into smaller subword pieces. Every input token spends context window budget, and output tokens share that same context window budget too.";

const COMMON_WHOLE_WORDS = new Set([
  "tokenizer",
  "character",
  "characters",
  "languages",
  "different",
  "important",
  "something",
  "sometimes",
  "following",
  "including",
  "available",
  "questions",
  "sentences",
  "documents",
  "paragraph",
  "knowledge",
  "thousands",
  "standards",
  "resources",
  "functions",
  "variables",
  "computers",
  "engineers",
  "algorithm",
  "benchmark",
  "structure",
  "precision",
  "threshold",
  "responses",
  "generally",
  "currently",
  "typically",
  "therefore",
]);

const PREFIXES = [
  "counter",
  "hyper",
  "inter",
  "intra",
  "macro",
  "micro",
  "multi",
  "proto",
  "super",
  "trans",
  "ultra",
  "under",
  "infra",
  "retro",
  "anti",
  "auto",
  "back",
  "meta",
  "mini",
  "mono",
  "over",
  "para",
  "poly",
  "post",
  "semi",
  "self",
  "dis",
  "mis",
  "non",
  "out",
  "pre",
  "sub",
  "uni",
  "de",
  "re",
  "un",
];

const SUFFIXES = [
  "ization",
  "isation",
  "ibility",
  "ability",
  "ically",
  "ations",
  "ation",
  "ition",
  "ative",
  "itive",
  "izing",
  "ising",
  "ments",
  "istic",
  "fully",
  "iness",
  "tions",
  "sions",
  "ities",
  "ables",
  "ibles",
  "ings",
  "ives",
  "ions",
  "tion",
  "sion",
  "ment",
  "ness",
  "able",
  "ible",
  "ized",
  "ised",
  "izer",
  "iser",
  "less",
  "ship",
  "hood",
  "ward",
  "wise",
  "ally",
  "ical",
  "ious",
  "eous",
  "ence",
  "ance",
  "ists",
  "isms",
  "like",
  "ware",
  "ing",
  "ive",
  "ity",
  "ize",
  "ise",
  "ous",
  "ful",
  "ist",
  "ism",
  "ary",
  "ory",
  "ate",
  "est",
  "ers",
  "ies",
  "ion",
  "ent",
  "ant",
  "ual",
  "ure",
  "ed",
  "er",
  "es",
  "ly",
  "al",
  "ic",
];

const NO_SPLIT_PAIRS = new Set(["ch", "sh", "th", "ph", "wh", "ck", "qu", "ng", "gh"]);
const ONSET_BLENDS = new Set([
  "pr",
  "br",
  "tr",
  "dr",
  "cr",
  "gr",
  "fr",
  "pl",
  "bl",
  "cl",
  "gl",
  "fl",
  "st",
  "sp",
  "sc",
  "sk",
]);

const SEGMENT_RE =
  /(\r\n|\n|\r)|( ?)([0-9]+(?:[.,][0-9]+)*|\p{L}+(?:['’]\p{L}+)*|[^\s\p{L}0-9])|([^\S\r\n]+(?=[ ]\S)|[^\S\r\n]+)/gu;
const WORD_RE = /^\p{L}+(?:['’]\p{L}+)*$/u;
const CONTRACTION_RE = /(n['’]t|['’](?:s|re|ve|ll|d|m))$/i;

function isVowel(ch) {
  return /[aeiouy]/i.test(ch);
}

function splitChunkByBoundary(piece) {
  const chunks = [];
  let rest = piece;

  while (rest.length > 6) {
    const lower = rest.toLowerCase();
    const minCut = 3;
    const maxCut = Math.min(6, rest.length - 3);
    let bestCut = Math.min(4, maxCut);
    let bestScore = -Infinity;

    for (let cut = minCut; cut <= maxCut; cut++) {
      const left = lower[cut - 1];
      const right = lower[cut];
      const next = lower[cut + 1] || "";
      const pair = left + right;
      let score = 0;

      if (isVowel(left) && !isVowel(right)) {
        score += next && isVowel(next) ? 6 : 4;
      } else if (!isVowel(left) && !isVowel(right)) {
        if (NO_SPLIT_PAIRS.has(pair)) {
          score -= 6;
        } else if (ONSET_BLENDS.has(pair)) {
          score -= 2;
        } else {
          score += 5;
        }
      } else if (!isVowel(left) && isVowel(right)) {
        score += 2;
      } else {
        score -= 5;
      }

      if (cut === 4 || cut === 5) {
        score += 1;
      }
      if (rest.length <= 12 && rest.length - cut <= 6) {
        score += 2;
      }

      if (score > bestScore) {
        bestScore = score;
        bestCut = cut;
      }
    }

    chunks.push(rest.slice(0, bestCut));
    rest = rest.slice(bestCut);
  }

  if (rest) {
    chunks.push(rest);
  }
  return chunks;
}

export function splitWordPieces(word) {
  const raw = String(word ?? "");
  if (!raw) {
    return [];
  }
  if (raw.length <= MAX_WHOLE_WORD_LENGTH || COMMON_WHOLE_WORDS.has(raw.toLowerCase())) {
    return [raw];
  }

  const contractionMatch = raw.match(CONTRACTION_RE);
  if (contractionMatch && raw.length - contractionMatch[0].length >= 3) {
    const base = raw.slice(0, raw.length - contractionMatch[0].length);
    return [...splitWordPieces(base), contractionMatch[0]];
  }

  const prefixes = [];
  const suffixes = [];
  let stem = raw;

  for (let pass = 0; pass < 2; pass++) {
    const lower = stem.toLowerCase();
    let matched = false;
    for (const prefix of PREFIXES) {
      if (lower.startsWith(prefix) && stem.length - prefix.length >= (pass === 0 ? 4 : 6)) {
        const rem = lower.slice(prefix.length);
        if (rem.length >= 2 && rem[0] === rem[1] && !isVowel(rem[0])) {
          continue;
        }
        if (pass === 1 && prefix.length <= 2) {
          continue;
        }
        prefixes.push(stem.slice(0, prefix.length));
        stem = stem.slice(prefix.length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      break;
    }
  }

  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1 && stem.length <= 7) {
      break;
    }
    const lower = stem.toLowerCase();
    let matched = false;
    for (const suffix of SUFFIXES) {
      if (lower.endsWith(suffix) && stem.length - suffix.length >= (pass === 0 ? 3 : 4)) {
        suffixes.unshift(stem.slice(stem.length - suffix.length));
        stem = stem.slice(0, stem.length - suffix.length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      break;
    }
  }

  const middle = stem.length > 7 ? splitChunkByBoundary(stem) : stem ? [stem] : [];
  return [...prefixes, ...middle, ...suffixes];
}

export function encodeWordPieces(text) {
  const source = String(text ?? "");
  if (!source) {
    return { tokens: [], vocabSize: 0 };
  }

  const pieces = [];
  for (const match of source.matchAll(SEGMENT_RE)) {
    const [, newline, leadingSpace, core, extraSpace] = match;
    if (newline) {
      pieces.push(newline);
    } else if (extraSpace) {
      pieces.push(extraSpace);
    } else if (core) {
      if (WORD_RE.test(core)) {
        const parts = splitWordPieces(core);
        if (parts.length > 0) {
          pieces.push((leadingSpace || "") + parts[0]);
          for (let i = 1; i < parts.length; i++) {
            pieces.push(parts[i]);
          }
        }
      } else {
        pieces.push((leadingSpace || "") + core);
      }
    }
  }

  const symbolToId = new Map();
  const tokens = [];
  let offset = 0;

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    let id = symbolToId.get(piece);
    if (id === undefined) {
      id = symbolToId.size;
      symbolToId.set(piece, id);
    }
    tokens.push({
      index: i,
      id,
      text: piece,
      start: offset,
      end: offset + piece.length,
      whitespace: /^\s+$/.test(piece),
    });
    offset += piece.length;
  }

  return {
    tokens,
    vocabSize: symbolToId.size,
  };
}

export function tokenize(text) {
  return encodeWordPieces(text).tokens;
}

export function countWords(text) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function analyzeContext(text, reservedOutput, contextWindow) {
  const source = String(text ?? "");
  const windowSize = Math.max(1, Math.round(Number(contextWindow) || 8192));
  const reserved = clamp(Math.round(Number(reservedOutput) || 0), 0, windowSize);
  const { tokens, vocabSize } = encodeWordPieces(source);
  const tokenCount = tokens.length;
  const charCount = source.length;
  const wordCount = countWords(source);
  const inputBudget = Math.max(0, windowSize - reserved);
  const inputRoomLeft = inputBudget - tokenCount;
  const exceeded = tokenCount > inputBudget;
  const inputUsedRatio = inputBudget > 0 ? tokenCount / inputBudget : tokenCount > 0 ? Infinity : 0;
  const meterPct = inputBudget > 0 ? clamp((tokenCount / inputBudget) * 100, 0, 100) : tokenCount > 0 ? 100 : 0;

  return {
    tokens,
    tokenCount,
    vocabSize,
    charCount,
    wordCount,
    contextWindow: windowSize,
    reservedOutput: reserved,
    inputBudget,
    inputRoomLeft,
    inputUsedRatio,
    meterPct,
    exceeded,
  };
}
