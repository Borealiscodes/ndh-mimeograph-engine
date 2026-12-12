import { SubwordPrefixTrieMasker } from './prefix_trie_mask.js';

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

export function compileSteeringPayload({
  mode = 'ARCHIVIST',
  sheafTensionQ16 = 0,
  basis = {},
  trieMasker = null
} = {}) {
  const isSamizdat = mode === 'SAMIZDAT';
  const highContradiction = sheafTensionQ16 > 0;

  const activeChannel = isSamizdat ? (basis.samizdat ?? {}) : (basis.archivist ?? {});
  const entries = Object.entries(activeChannel);
  const meanShift = entries.length
    ? entries.reduce((sum, [, val]) => sum + val, 0) / entries.length
    : 0;

  const logitBias = {};
  for (const [tokenId, weight] of entries) {
    const gain = isSamizdat ? 1.25 : highContradiction ? 0.65 : 1.0;
    logitBias[tokenId] = Number(((weight - meanShift) * gain).toFixed(4));
  }

  const forbiddenTokens = isSamizdat
    ? (basis.platitudeTokens ?? [])
    : [...(basis.platitudeTokens ?? []), ...(basis.speculativeTokens ?? [])];

  for (const tokId of forbiddenTokens) {
    logitBias[tokId] = -100;
  }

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
