#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { loadGgufVocab } from './extract_gguf_vocab.mjs';

const LEXICON = {
  archivist: [
    'UNESTABLISHED', 'REDACTED', 'verbatim', 'corroborated',
    'discrepancy', 'witness', 'testimony', 'record', 'omitted'
  ],
  samizdat: [
    'circular', 'directive', 'pursuant', 'irregularity',
    'provisional', 'stamp', 'registry', 'compliant', 'approved'
  ],
  speculativeTokens: [
    'perhaps', 'probably', 'likely', 'maybe', 'appears',
    'suggests', 'presumably', 'seemingly', 'guesses'
  ],
  platitudeTokens: [
    'certainly', 'delighted', 'importantly', 'delve',
    'tapestry', 'testament', 'moreover', 'foster'
  ]
};

/**
 * Normalizes BPE space markers (Ġ / ▁) so raw token strings match standard UTF-8 text.
 */
function normalizeBpeToken(rawToken) {
  return rawToken.replace(/^[\u0120\u2581]/, ' ');
}

/**
 * Builds reverse vocabulary lookup from a local ungated tokenizer.json file.
 */
export function loadTokenizerVocab(tokenizerJsonPath) {
  const raw = JSON.parse(fs.readFileSync(tokenizerJsonPath, 'utf8'));
  const vocabObj = raw?.model?.vocab;
  if (!vocabObj || typeof vocabObj !== 'object') {
    throw new Error(`Unsupported tokenizer.json schema in ${tokenizerJsonPath}`);
  }

  const strToId = new Map();
  const idToStr = new Map();

  for (const [tokenStr, id] of Object.entries(vocabObj)) {
    const norm = normalizeBpeToken(tokenStr);
    strToId.set(norm, Number(id));
    idToStr.set(Number(id), norm);
  }

  // Include added_tokens if present (e.g., Llama-3 / Qwen special tokens)
  if (Array.isArray(raw.added_tokens)) {
    for (const entry of raw.added_tokens) {
      if (entry?.content && typeof entry.id === 'number') {
        const norm = normalizeBpeToken(entry.content);
        strToId.set(norm, entry.id);
        idToStr.set(entry.id, norm);
      }
    }
  }

  return { strToId, idToStr, vocabSize: strToId.size };
}

/**
 * Resolves single-token exact matches (bare and leading-space variants)
 * while isolating multi-token words to avoid prefix collateral damage.
 */
export function calibrateFromVocab({ strToId, idToStr, vocabSize }, modelLabel = 'unknown') {
  const resolveSingleTokens = (words, baseWeight) => {
    const rawWeights = {};
    const multiTokenFallback = [];

    for (const word of words) {
      const variants = [word, ` ${word}`, word.toLowerCase(), ` ${word.toLowerCase()}`];
      let matchedSingle = false;

      for (const variant of variants) {
        if (strToId.has(variant)) {
          const id = strToId.get(variant);
          // Safety invariant BM-CAL-01: never mask short (< 4 char) prefix fragments
          if (baseWeight < 0 && variant.trim().length < 4) continue;
          rawWeights[id] = baseWeight;
          matchedSingle = true;
        }
      }

      if (!matchedSingle) {
        multiTokenFallback.push(word);
      }
    }

    // Apply Aitchison clr zero-sum centering for positive channels
    if (baseWeight > 0) {
      const keys = Object.keys(rawWeights);
      const mean = keys.length
        ? keys.reduce((acc, k) => acc + rawWeights[k], 0) / keys.length
        : 0;
      for (const k of keys) {
        rawWeights[k] = Number((rawWeights[k] - mean).toFixed(6));
      }
    }

    return { weights: rawWeights, multiTokenFallback };
  };

  const archivist = resolveSingleTokens(LEXICON.archivist, 2.2);
  const samizdat = resolveSingleTokens(LEXICON.samizdat, 2.4);
  const speculative = resolveSingleTokens(LEXICON.speculativeTokens, -100);
  const platitudes = resolveSingleTokens(LEXICON.platitudeTokens, -100);

    const artifact = {
    schema: 'ndh-mimeograph-basis-v1',
    modelLabel,
    vocabSize,
    archivist: archivist.weights,
    samizdat: samizdat.weights,
    speculativeTokens: Object.keys(speculative.weights),
    platitudeTokens: Object.keys(platitudes.weights),
    archivistTargetSequences: archivist.multiTokenFallback,
    bannedSequencesText: [
      ...speculative.multiTokenFallback,
      ...platitudes.multiTokenFallback
    ],
    decodedAudit: Object.fromEntries(
      [
        ...Object.keys(archivist.weights),
        ...Object.keys(samizdat.weights),
        ...Object.keys(speculative.weights),
        ...Object.keys(platitudes.weights)
      ].map((id) => [id, idToStr.get(Number(id))])
    )
  };

  const sha256 = createHash('sha256').update(JSON.stringify(artifact)).digest('hex');
  return { ...artifact, sha256 };
}

// CLI execution: node scripts/calibrate_basis.mjs <model.gguf | tokenizer.json> [out.json]
if (process.argv[1] && process.argv[1].endsWith('calibrate_basis.mjs')) {
  const [, , inputPath, outputPath = 'calibrated_basis.json'] = process.argv;
  if (!inputPath) {
    console.error('Usage: node scripts/calibrate_basis.mjs <model.gguf | tokenizer.json> [out.json]');
    process.exit(1);
  }

  const resolved = path.resolve(inputPath);
  const isGguf = resolved.toLowerCase().endsWith('.gguf');
  const vocab = isGguf ? loadGgufVocab(resolved) : loadTokenizerVocab(resolved);
  const label = isGguf
    ? path.basename(resolved, path.extname(resolved))
    : path.basename(path.dirname(resolved));

  const basis = calibrateFromVocab(vocab, label);
  fs.writeFileSync(path.resolve(outputPath), JSON.stringify(basis, null, 2));
  console.log(`Calibrated ${basis.vocabSize} vocab entries -> ${outputPath} (SHA-256: ${basis.sha256})`);
}
