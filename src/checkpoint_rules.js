/**
 * Deterministic checkpoint evaluator for playable counter-bureaucracy scenarios.
 */
export function evaluateDossier(dossier, activeDirectives) {
  const violations = [];

  for (const rule of activeDirectives) {
    if (rule.type === 'REQUIRE_FIELD' && (!dossier[rule.field] || dossier[rule.field] === 'UNESTABLISHED')) {
      violations.push({ code: rule.code, reason: `Missing required attestation: ${rule.field}` });
    }
    if (rule.type === 'RETROACTIVE_BAN' && dossier.originRegion === rule.region && dossier.issueYear >= rule.afterYear) {
      violations.push({ code: rule.code, reason: `Circular ${rule.code}: Documents issued after ${rule.afterYear} invalidated.` });
    }
    if (rule.type === 'CONFLICT_HOLD' && dossier.h1GapCount > 0) {
      violations.push({ code: rule.code, reason: 'Administrative security hold: unresolved record discrepancy.' });
    }
  }

  return {
    status: violations.length === 0 ? 'CLEARED' : 'DETAINED_FOR_REVIEW',
    violations
  };
}
