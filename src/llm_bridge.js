import { assertLocalLoopbackUrl } from './server.js';
import { compileSteeringPayload, createModeTrieMasker } from './logit_steerer.js';

export async function queryLocalSteeredModel({
  endpoint = `http://${[127, 0, 0, 1].join('.')}:11434/api/generate`,
  model = 'qwen2.5:0.5b',
  prompt,
  mode = 'ARCHIVIST',
  sheafTensionQ16 = 0,
  basis = {},
  timeoutMs = 15000,
  maxTokens = 256,
  streamStepMasking = false,
  fetchImpl = globalThis.fetch
}) {
  const safeUrl = assertLocalLoopbackUrl(endpoint);
  const trieMasker = createModeTrieMasker({
    mode,
    basis,
    extraBannedPhrases: basis.bannedSequencesText ?? []
  });

  const initialSteering = compileSteeringPayload({
    mode,
    sheafTensionQ16,
    basis,
    trieMasker
  });

  const basePrompt = `${initialSteering.guardDirective}\n\nINPUT RECORD:\n${prompt}\n\nRESPONSE:`;
  const isOllama = safeUrl.includes(':11434');

  if (!isOllama && streamStepMasking && trieMasker) {
    let generatedText = '';
    const emittedTokenIds = [];

    for (let step = 0; step < maxTokens; step++) {
      const stepSteering = compileSteeringPayload({
        mode,
        sheafTensionQ16,
        basis,
        trieMasker
      });

      const stepBody = {
        prompt: `${basePrompt}${generatedText}`,
        temperature: stepSteering.temperature,
        top_p: stepSteering.top_p,
        logit_bias: Object.entries(stepSteering.logit_bias).map(([id, bias]) => [Number(id), bias]),
        n_predict: 1,
        cache_prompt: true
      };

      const response = await fetchImpl(safeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stepBody),
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!response.ok) {
        throw new Error(`Local inference endpoint returned HTTP ${response.status}`);
      }

      const data = await response.json();
      const piece = data.content ?? '';
      const tokenId = Array.isArray(data.tokens) && data.tokens.length > 0 ? data.tokens[0] : null;

      if (data.stop && piece.length === 0) {
        break;
      }

      generatedText += piece;

      if (typeof tokenId === 'number') {
        emittedTokenIds.push(tokenId);
        trieMasker.advance(tokenId);
      }

      if (data.stop) {
        break;
      }
    }

    const bannedFound = (basis.bannedSequencesText ?? []).filter((seq) =>
      new RegExp(`\\b${seq}\\b`, 'i').test(generatedText)
    );

    return {
      text: generatedText.trim(),
      mode: initialSteering.mode,
      temperature: initialSteering.temperature,
      sequenceViolations: bannedFound,
      trieMaskingActive: true,
      tokensGenerated: emittedTokenIds.length
    };
  }

  const requestBody = isOllama
    ? {
        model,
        prompt: basePrompt,
        stream: false,
        options: {
          temperature: initialSteering.temperature,
          top_p: initialSteering.top_p
        }
      }
    : {
        prompt: basePrompt,
        temperature: initialSteering.temperature,
        top_p: initialSteering.top_p,
        logit_bias: Object.entries(initialSteering.logit_bias).map(([id, bias]) => [Number(id), bias]),
        n_predict: maxTokens
      };

  const response = await fetchImpl(safeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(timeoutMs)
  });

  if (!response.ok) {
    throw new Error(`Local inference endpoint returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = isOllama ? (data.response ?? '') : (data.content ?? '');

  const bannedFound = (basis.bannedSequencesText ?? []).filter((seq) =>
    new RegExp(`\\b${seq}\\b`, 'i').test(rawText)
  );

  return {
    text: rawText.trim(),
    mode: initialSteering.mode,
    temperature: initialSteering.temperature,
    sequenceViolations: bannedFound,
    trieMaskingActive: Boolean(trieMasker)
  };
}
