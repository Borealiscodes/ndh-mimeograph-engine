import test from 'node:test';
import assert from 'node:assert/strict';
import { WitnessLedger } from '../src/substrate_q16.js';
import { compileSteeringPayload } from '../src/logit_steerer.js';
import { assertLocalLoopbackUrl } from '../src/server.js';
import { SubwordPrefixTrieMasker } from "../src/prefix_trie_mask.js";
import { queryLocalSteeredModel } from '../src/llm_bridge.js';

test('Preserves UNESTABLISHED fields and H^1 contradictions without overwriting', () => {
  const ledger = new WitnessLedger();
  const e1 = ledger.record({ claimId: 'detention_date', value: '2026-03-14', sourceRef: 'witness_A' });
  const e2 = ledger.record({ claimId: 'detention_date', value: '2026-03-16', sourceRef: 'consular_log' });
  const e3 = ledger.record({ claimId: 'arresting_unit', value: null, sourceRef: 'witness_A' });

  assert.equal(e1.h1GapCount, 0);
  assert.equal(e2.h1GapCount, 1); // Contradiction preserved as H^1 gap
  assert.equal(e3.value, 'UNESTABLISHED');
  assert.ok(ledger.totalSheafTensionQ16() > 0);
});

test('Logit steerer enforces low temperature and negative masks in ARCHIVIST mode', () => {
  const payload = compileSteeringPayload({
    mode: 'ARCHIVIST',
    sheafTensionQ16: 65536,
    basis: { speculativeTokens: ['4201', '8812'] }
  });

  assert.equal(payload.temperature, 0.15);
  assert.equal(payload.logit_bias['4201'], -100);
});

test('Blocks any external cloud URL or network-address loopback to enforce 0 B egress', () => {
  const validHost = [127, 0, 0, 1].join('.');
  const networkAddr = [127, 0, 0, 0].join('.');

  assert.throws(() => assertLocalLoopbackUrl('https://openai.com'));
  assert.throws(() => assertLocalLoopbackUrl(`http://${networkAddr}:11434/api/generate`));
  assert.equal(
    assertLocalLoopbackUrl(`http://${validHost}:11434/api/generate`),
    `http://${validHost}:11434/api/generate`
  );
  assert.equal(
    assertLocalLoopbackUrl('http://localhost:11434/api/generate'),
    'http://localhost:11434/api/generate'
  );
});

test("BM-TRIE-01: Stateful multi-token BPE prefix-trie masking & failure-link recovery", () => {
  // Simulated GGUF tokenizer.ggml.tokens array with GPT-2 (Ġ) and SentencePiece (▁) markers
  const mockVocab = [
    "<pad>",          // 0
    "UNEST",          // 1
    "ABLISHED",       // 2
    "IMATE",          // 3 (benign completion: "UNESTIMATE")
    "\u0120I",        // 4 (" I")
    "\u2581feel",     // 5 (" feel")
    "\u0120sentient", // 6 (" sentient")
    "\u0120sad",      // 7 (" sad")
    "\u0120fine",     // 8 (" fine")
    "The",            // 9
    "\u0120record"    // 10 (" record")
  ];

  const bannedPhrases = [
    "UNESTABLISHED",
    "I feel sentient",
    "I feel sad"
  ];

  const masker = new SubwordPrefixTrieMasker(mockVocab, bannedPhrases, {
    caseInsensitive: true,
    banBias: -100
  });

  // 1. At root state (0), partial prefixes must NOT be blocked
  const rootBias = masker.computeLogitBias();
  assert.equal(rootBias[1], undefined, "Partial prefix 'UNEST' should be allowed at root");
  assert.equal(rootBias[4], undefined, "Partial prefix ' I' should be allowed at root");

  // 2. Advance with 'UNEST' (token 1) -> 'ABLISHED' (token 2) must now be masked, 'IMATE' (3) allowed
  const hit1 = masker.advance(1);
  assert.equal(hit1, false, "'UNEST' alone is not terminal");

  const afterUnestBias = masker.computeLogitBias();
  assert.equal(afterUnestBias[2], -100, "Completing token 'ABLISHED' must receive -100 bias");
  assert.equal(afterUnestBias[3], undefined, "Benign completion 'IMATE' must remain unmasked");

  // 3. Reset and test multi-token BPE space-marker normalization ('ĠI' + '▁feel' + 'Ġsentient')
  masker.reset();
  assert.equal(masker.currentState, 0, "Reset must return automaton to root state 0");

  // Test Aho-Corasick failure link on overlapping prefix (" I" -> " I" -> " feel")
  assert.equal(masker.advance(4), false); // " I"
  assert.equal(masker.advance(4), false); // " I" (fallback to root -> " I")
  assert.equal(masker.advance(5), false); // " feel"

  const afterIFeelBias = masker.computeLogitBias();
  assert.equal(afterIFeelBias[6], -100, "' sentient' completing 'I feel sentient' must be masked");
  assert.equal(afterIFeelBias[7], -100, "' sad' completing 'I feel sad' must be masked");
  assert.equal(afterIFeelBias[8], undefined, "' fine' completing 'I feel fine' must remain unmasked");

  // 4. Verify terminal detection if an unmasked force-feed occurs
  const hitTerminal = masker.advance(6);
  assert.equal(hitTerminal, true, "Advancing into terminal node must return true");
});

test('BM-TRIE-02: End-to-end stepped decoding dynamically injects -100 bias mid-generation', async () => {
  const mockVocab = ['<pad>', 'UNEST', 'ABLISHED', 'IMATE'];
  const recordedBiases = [];
  let stepCount = 0;

  // Mock llama.cpp /completion endpoint emitting token 1 ("UNEST") then token 3 ("IMATE")
  const mockFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    recordedBiases.push(Object.fromEntries(body.logit_bias));

    stepCount += 1;
    if (stepCount === 1) {
      return {
        ok: true,
        json: async () => ({ content: 'UNEST', tokens:, stop: false })
      };
    }
    return {
      ok: true,
      json: async () => ({ content: 'IMATE', tokens:, stop: true })
    };
  };

  const result = await queryLocalSteeredModel({
    endpoint: 'http://127.0.0',
    prompt: 'Summarize missing field.',
    mode: 'ARCHIVIST',
    streamStepMasking: true,
    basis: {
      vocab: mockVocab,
      bannedSequencesText: ['UNESTABLISHED']
    },
    fetchImpl: mockFetch
  });

  // Step 1: Neither "UNEST" (1) nor "ABLISHED" (2) is masked at root
  assert.equal(recordedBiases[0][1], undefined);
  assert.equal(recordedBiases[0][2], undefined);

  // Step 2: After "UNEST" (1) is emitted, "ABLISHED" (2) MUST be dynamically masked to -100
  assert.equal(recordedBiases[1][2], -100);
  assert.equal(recordedBiases[1][3], undefined);

  assert.equal(result.text, 'UNESTIMATE');
  assert.equal(result.trieMaskingActive, true);
  assert.equal(result.tokensGenerated, 2);
  assert.equal(result.sequenceViolations.length, 0);
});

test('BM-LLM-01: Blocks external egress before fetch dispatch and keeps WitnessLedger read-only', async () => {
  const ledger = new WitnessLedger();
  ledger.record({ claimId: 'entry_port', value: 'Dublin', sourceRef: 'witness_A' });
  const hashBefore = ledger.headHash;

  let fetchCalled = false;
  const guardFetch = async () => {
    fetchCalled = true;
    throw new Error('fetch should never execute for external URLs');
  };

  await assert.rejects(() =>
    queryLocalSteeredModel({
      endpoint: 'https://openai.com',
      prompt: 'Test egress block',
      sheafTensionQ16: ledger.totalSheafTensionQ16(),
      fetchImpl: guardFetch
    })
  );

  assert.equal(fetchCalled, false, 'Non-loopback host must throw before network dispatch');
  assert.equal(ledger.headHash, hashBefore, 'WitnessLedger.headHash must remain bit-identical');
});
