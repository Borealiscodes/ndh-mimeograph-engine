import { assertLocalLoopbackUrl } from './server.js';
import { compileSteeringPayload } from './logit_steerer.js';

/**
 * Dispatches a strictly loopback-locked inference request to Ollama or llama.cpp.
 * Never mutates Ledger 1 state.
 */
export async function queryLocalSteeredModel({
  endpoint = `http://${[127, 0, 0, 1].join('.')}:11434/api/generate`,
  model = 'qwen2.5:0.5b',
  prompt,
  mode = 'ARCHIVIST',
  sheafTensionQ16 = 0,
  basis = {},
  timeoutMs = 15000,
  fetchImpl = globalThis.fetch
}) {
  const safeUrl = assertLocalLoopbackUrl(endpoint);
  const steering = compileSteeringPayload({ mode, sheafTensionQ16, basis });

  const fullPrompt = `${steering.guardDirective}\n\nINPUT RECORD:\n${prompt}\n\nRESPONSE:`;
  const isOllama = safeUrl.includes(':11434');

  const requestBody = isOllama
    ? {
        model,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: steering.temperature,
          top_p: steering.top_p
        }
      }
    : {
        // llama.cpp /completion schema supporting exact logit_bias map
        prompt: fullPrompt,
        temperature: steering.temperature,
        top_p: steering.top_p,
        logit_bias: Object.entries(steering.logit_bias).map(([id, bias]) => [Number(id), bias]),
        n_predict: 256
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

  // Audit multi-token banned sequences (BM-CAL-01 sequence-level guard)
  const bannedFound = (basis.bannedSequencesText ?? []).filter((seq) =>
    new RegExp(`\\b${seq}\\b`, 'i').test(rawText)
  );

  return {
    text: rawText.trim(),
    mode: steering.mode,
    temperature: steering.temperature,
    sequenceViolations: bannedFound
  };
}
