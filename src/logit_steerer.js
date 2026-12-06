/**
 * Builds deterministic pre-softmax logit_bias & sampling parameters
 * for local llama.cpp / Ollama endpoints without bloated system prompts.
 */
export function compileSteeringPayload({ mode = 'ARCHIVIST', sheafTensionQ16 = 0, basis = {} }) {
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

  // Hard suppress speculative filler tokens in Archivist mode
  const forbiddenTokens = isSamizdat
    ? (basis.platitudeTokens ?? [])
    : [...(basis.platitudeTokens ?? []), ...(basis.speculativeTokens ?? [])];

  for (const tokId of forbiddenTokens) {
    logitBias[tokId] = -100;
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
