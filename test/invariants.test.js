import test from 'node:test';
import assert from 'node:assert/strict';
import { WitnessLedger } from '../src/substrate_q16.js';
import { compileSteeringPayload } from '../src/logit_steerer.js';
import { assertLocalLoopbackUrl } from '../src/server.js';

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
