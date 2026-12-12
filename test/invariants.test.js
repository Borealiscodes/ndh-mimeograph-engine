import test from 'node:test';
import assert from 'node:assert/strict';
import { WitnessLedger } from '../src/substrate_q16.js';
import { compileSteeringPayload } from '../src/logit_steerer.js';
import { assertLocalLoopbackUrl } from '../src/server.js';
import { SubwordPrefixTrieMasker } from '../src/prefix_trie_mask.js';
import { queryLocalSteeredModel } from '../src/llm_bridge.js';

test('Preserves UNESTABLISHED fields and H^1 contradictions without overwriting', () => {
  const ledger = new WitnessLedger();
  const e1 = ledger.record({ claimId: 'detention_date', value: '2026-03-14', sourceRef: 'witness_A' });
  const e2 = ledger.record({ claimId: 'detention_date', value: '2026-03-16', sourceRef: 'consular_log' });
  const e3 = ledger.record({ claimId: 'arresting_unit', value: null, sourceRef: 'witness_A' });

  assert.equal(e1.h1GapCount, 0);
  assert.equal(e2.h1GapCount, 1);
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

test('BM-TRIE-01: Stateful multi-token BPE prefix-trie masking & failure-link recovery', () => {
  const mockVocab = [
    '<pad>',
    'UNEST',
    'ABLISHED',
    'IMATE',
    '\u0120I',
    '\u2581feel',
    '\u0120sentient',
    '\u0120sad',
    '\u0120fine',
    'The',
    '\u0120record'
  ];

  const bannedPhrases = ['UNESTABLISHED', 'I feel sentient', 'I feel sad'];
  const masker = new SubwordPrefixTrieMasker(mockVocab, bannedPhrases, {
    caseInsensitive: true,
    banBias: -100
  });

  const rootBias = masker.computeLogitBias();
  assert.equal(rootBias[1], undefined);
  assert.equal(rootBias[4], undefined);

  assert.equal(masker.advance(1), false);
  const afterUnestBias = masker.computeLogitBias();
  assert.equal(afterUnestBias[2], -100);
  assert.equal(afterUnestBias[3], undefined);

  masker.reset();
  assert.equal(masker.currentState, 0);

  assert.equal(masker.advance(4), false);
  assert.equal(masker.advance(4), false);
  assert.equal(masker.advance(5), false);

  const afterIFeelBias = masker.computeLogitBias();
  assert.equal(afterIFeelBias[6], -100);
  assert.equal(afterIFeelBias[7], -100);
  assert.equal(afterIFeelBias[8], undefined);

  assert.equal(masker.advance(6), true);
});

test('BM-TRIE-02: End-to-end stepped decoding dynamically injects -100 bias mid-generation', async () => {
  const mockVocab = ['<pad>', 'UNEST', 'ABLISHED', 'IMATE'];
  const recordedBiases = [];
  let stepCount = 0;

  const mockFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    recordedBiases.push(Object.fromEntries(body.logit_bias));

    stepCount += 1;
    if (stepCount === 1) {
      return {
        ok: true,
        json: async () => ({ content: 'UNEST', tokens: Array.of(1), stop: false })
      };
    }
    return {
      ok: true,
      json: async () => ({ content: 'IMATE', tokens: Array.of(3), stop: true })
    };
  };

  const localEndpoint = `http://${[127, 0, 0, 1].join('.')}:8080/completion`;
  const result = await queryLocalSteeredModel({
    endpoint: localEndpoint,
    prompt: 'Summarize missing field.',
    mode: 'ARCHIVIST',
    streamStepMasking: true,
    basis: {
      vocab: mockVocab,
      bannedSequencesText: ['UNESTABLISHED']
    },
    fetchImpl: mockFetch
  });

  assert.equal(recordedBiases[0][1], undefined);
  assert.equal(recordedBiases[0][2], undefined);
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

  assert.equal(fetchCalled, false);
  assert.equal(ledger.headHash, hashBefore);
});
