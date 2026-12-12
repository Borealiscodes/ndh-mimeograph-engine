// src/logit_steerer.js
import { SubwordPrefixTrieMasker } from './prefix_trie_mask.js';

/**
 * Instantiates a stateful BPE subword prefix-trie masker from calibrated basis metadata.
 * Expects `basis.vocab` (extracted via extract_gguf_vocab.mjs) and optional phrase lists.
 */
export function createModeTrieMasker({ mode = 'ARCHIVIST', basis = {}, extraBannedPhrases = [] } = {}) {
  const vocab = basis.vocab ?? [];
  if (!Array.isArray(vocab) || vocab.length === 0) {
    return null;
  }

  const isSamizdat = mode === 'SAMIZDAT';
  const phrasePool = isSamizdat
    ? [...(basis.platitudePhrases ?? []), ...extraBannedPhrases]
    : [...(basis.platitudePhrases ?? []), ...(basis.speculativePhrases ?? []), ...extraBannedPhrases];

  if (phrasePool.length === 0) {
    return null;
  }

  return new SubwordPrefixTrieMasker(vocab, phrasePool, {
    caseInsensitive: true,
    banBias: -100
  });
}

/**
 * Builds deterministic pre-softmax logit_bias & sampling parameters
 * for local llama.cpp / Ollama endpoints without bloated system prompts.
 * Optionally merges stateful multi-token subword masks from `trieMasker`.
 */
export function compileSteeringPayload({
  mode = 'ARCHIVIST',
  sheafTensionQ16 = 0,
  basis = {},
  trieMasker = null
} = {}) {
  const isSamizdat = mode === 'SAMIZDAT';
  const highContradiction = sheafTensionQ16 > 0;

  // Center basis weights (Aitchison clr-style zero-sum shift in log-odds space)
  const activeChannel = isSamizdat ? (basis.samizdat ?? {}) : (basis.archivist ?? {});
  const entries = Object.entries(activeChannel);
  const meanShift = entries.length
    ? entries.reduce((sum, [, val]) => sum + val, 0) / entries.length
    : 0;

  const logitBias = {};
  for (const [tokenId, weight] of entries) {
    // Gain scales down in Archivist mode when H^1 gaps exist to avoid creative embellishment
    const gain = isSamizdat ? 1.25 : highContradiction ? 0.65 : 1.0;
    logitBias[tokenId] = Number(((weight - meanShift) * gain).toFixed(4));
  }

  // Hard suppress single-token speculative filler tokens
  const forbiddenTokens = isSamizdat
    ? (basis.platitudeTokens ?? [])
    : [...(basis.platitudeTokens ?? []), ...(basis.speculativeTokens ?? [])];

  for (const tokId of forbiddenTokens) {
    logitBias[tokId] = -100;
  }

  // Merge active multi-token prefix-trie masks (takes precedence over positive clr weights)
  if (trieMasker && typeof trieMasker.computeLogitBias === 'function') {
    const dynamicMasks = trieMasker.computeLogitBias();
    for (const [tokId, biasVal] of Object.entries(dynamicMasks)) {
      logitBias[tokId] = biasVal;
    }
  }

  return {
    mode,
    temperature: isSamizdat ? 0.72 : 0.15,
    top_p: isSamizdat ? 0.9 : 0.75,
    logit_bias: logitBias,
    guardDirective: isSamizdat
      ? 'MODE: DEADPAN SAMIZDAT. Mirror official bureaucratic phrasing verbatim to expose contradiction.'
      : 'MODE: WITNESS ARCHIVIST. Report only established facts. Output [UNESTABLISHED] for any missing field.'
  };
}
