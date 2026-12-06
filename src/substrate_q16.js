import { createHash } from 'node:crypto';

export const Q16_ONE = 65536; // 1.0 in Q16.16 fixed-point

export function toQ16(num) {
  return Math.round(num * Q16_ONE) | 0;
}

export function mulQ16(a, b) {
  return Number((BigInt(a) * BigInt(b)) >> 16n) | 0;
}

/**
 * Append-only Witness Event DAG with strict non-interpolation.
 * Preserves conflicting claims (H^1 != 0) rather than overwriting or hallucinating resolution.
 */
export class WitnessLedger {
  constructor() {
    this.events = [];
    this.headHash = '0'.repeat(64);
  }

  record({ op = 'BIND', claimId, value = null, sourceRef, timestamp = null }) {
    if (!['POP', 'BIND', 'COLLAPSE', 'REFUSE'].includes(op)) {
      throw new Error(`Invalid DAG operator: ${op}`);
    }

    // Strict non-interpolation: missing data is explicitly tagged UNESTABLISHED
    const normalizedValue = value === null || value === undefined || value === ''
      ? 'UNESTABLISHED'
      : String(value);

    const conflicts = this.events.filter(
      (e) => e.claimId === claimId && e.value !== 'UNESTABLISHED' && normalizedValue !== 'UNESTABLISHED' && e.value !== normalizedValue
    );

    const entry = {
      index: this.events.length,
      op,
      claimId,
      value: normalizedValue,
      sourceRef,
      timestamp: timestamp ?? 'UNESTABLISHED',
      h1GapCount: conflicts.length,
      prevHash: this.headHash,
    };

    const digest = createHash('sha256').update(JSON.stringify(entry)).digest('hex');
    entry.hash = digest;
    this.headHash = digest;
    this.events.push(entry);
    return entry;
  }

  totalSheafTensionQ16() {
    const gaps = this.events.reduce((acc, e) => acc + e.h1GapCount, 0);
    return toQ16(gaps);
  }
}
