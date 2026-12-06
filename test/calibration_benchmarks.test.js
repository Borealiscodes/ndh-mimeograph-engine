import test from 'node:test';
import assert from 'node:assert/strict';
import { calibrateFromVocab } from '../scripts/calibrate_basis.mjs';
import { loadGgufVocab } from '../scripts/extract_gguf_vocab.mjs';

// Synthetic BPE fixture mirroring Qwen-2.5 / Llama-3 subword splits
function makeMockBpeVocab() {
  const entries = [
    ['UN', 101], ['EST', 102], ['ABL', 103], ['ISHED', 104], // Multi-token split
    ['\u0120REDACTED', 201],
    ['\u0120verbatim', 202],
    ['\u0120witness', 203],
    ['\u0120circular', 301],
    ['\u0120directive', 302],
    ['\u0120provisional', 303],
    ['\u0120perhaps', 401],
    ['\u0120probably', 402],
    ['\u0120delve', 501],
    ['\u0120certainly', 502],
    ['un', 601] // Short benign prefix that MUST NOT be masked
  ];
  const strToId = new Map(entries.map(([k, v]) => [k.replace(/^\u0120/, ' '), v]));
  const idToStr = new Map(entries.map(([k, v]) => [v, k.replace(/^\u0120/, ' ')]));
  return { strToId, idToStr, vocabSize: strToId.size };
}

// Builds a valid binary GGUF v3 header containing tokenizer.ggml.tokens
function buildSyntheticGgufBuffer(tokens) {
  const enc = new TextEncoder();
  const chunks = [];
  const pushU32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); chunks.push(b); };
  const pushU64 = (v) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(v)); chunks.push(b); };
  const pushStr = (s) => { const raw = enc.encode(s); pushU64(raw.length); chunks.push(Buffer.from(raw)); };

  pushU32(0x46554747); // Magic "GGUF"
  pushU32(3);          // Version 3
  pushU64(0);          // tensor_count = 0
  pushU64(2);          // kv_count = 2

  // KV 0: dummy string metadata to verify cursor skipping
  pushStr('general.architecture');
  pushU32(8); // STRING
  pushStr('qwen2');

  // KV 1: tokenizer.ggml.tokens array
  pushStr('tokenizer.ggml.tokens');
  pushU32(9); // ARRAY
  pushU32(8); // element type = STRING
  pushU64(tokens.length);
  for (const tok of tokens) pushStr(tok);

  return Buffer.concat(chunks);
}

test('BM-CAL-01: Prefix isolation prevents censoring short benign subwords', () => {
  const basis = calibrateFromVocab(makeMockBpeVocab(), 'mock-qwen2.5');
  const maskedIds = [...basis.speculativeTokens, ...basis.platitudeTokens];

  assert.ok(!maskedIds.includes('101'), 'Must not mask "UN" prefix fragment');
  assert.ok(!maskedIds.includes('601'), 'Must not mask "un" prefix fragment');
  assert.ok(
    basis.archivistTargetSequences.includes('UNESTABLISHED'),
    'Multi-token positive anchor routed to archivistTargetSequences'
  );
});

test('BM-CAL-02: Positive steering channels satisfy Aitchison zero-sum clr balance', () => {
  const basis = calibrateFromVocab(makeMockBpeVocab(), 'mock-qwen2.5');
  const archSum = Object.values(basis.archivist).reduce((a, b) => a + b, 0);
  const samSum = Object.values(basis.samizdat).reduce((a, b) => a + b, 0);

  assert.ok(Math.abs(archSum) <= 1e-3, `Archivist channel sum drifted: ${archSum}`);
  assert.ok(Math.abs(samSum) <= 1e-3, `Samizdat channel sum drifted: ${samSum}`);
});

test('BM-CAL-03: Calibration produces bit-exact deterministic SHA-256 receipts', () => {
  const vocab = makeMockBpeVocab();
  const runA = calibrateFromVocab(vocab, 'mock-qwen2.5');
  const runB = calibrateFromVocab(vocab, 'mock-qwen2.5');

  assert.equal(runA.sha256, runB.sha256);
});

test('BM-SOV-02: Direct GGUF v3 binary header extraction matches expected token IDs', () => {
  const ggufBuf = buildSyntheticGgufBuffer([
    '<unk>',           // ID 0
    '\u0120REDACTED',  // ID 1
    '\u0120circular',  // ID 2
    '\u0120perhaps',   // ID 3
    'un'               // ID 4 (benign short prefix)
  ]);

  const vocab = loadGgufVocab(ggufBuf);
  const basis = calibrateFromVocab(vocab, 'synthetic-gguf-v3');

  assert.equal(vocab.vocabSize, 5);
  assert.ok('1' in basis.archivist, 'Token ID 1 (" REDACTED") mapped to archivist channel');
  assert.ok('2' in basis.samizdat, 'Token ID 2 (" circular") mapped to samizdat channel');
  assert.ok(basis.speculativeTokens.includes('3'), 'Token ID 3 (" perhaps") masked');
  assert.ok(!basis.speculativeTokens.includes('4'), 'Token ID 4 ("un") preserved');

  // Verify truncated GGUF headers throw structured GGUFTruncatedHeaderError
  assert.throws(
    () => loadGgufVocab(ggufBuf.subarray(0, 20)),
    /GGUFTruncatedHeaderError/
  );
});
