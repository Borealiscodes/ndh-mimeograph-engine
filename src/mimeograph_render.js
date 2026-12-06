function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Compiles WitnessLedger events into a self-contained, 0-external-request HTML zine/dossier.
 */
export function renderMimeographHtml({
  title = 'SECTOR 4 WITNESS & TRANSIT DOSSIER',
  mode = 'ARCHIVIST',
  ledger,
  verdict = { status: 'UNREVIEWED', violations: [] },
  generatedCommentary = ''
}) {
  const totalGaps = ledger.events.reduce((acc, e) => acc + e.h1GapCount, 0);
  const rowsHtml = ledger.events
    .map(
      (ev) => `
      <tr>
        <td>#${ev.index}</td>
        <td><code>${escapeHtml(ev.op)}</code></td>
        <td><strong>${escapeHtml(ev.claimId)}</strong></td>
        <td>${ev.value === 'UNESTABLISHED' ? '<mark>[UNESTABLISHED]</mark>' : escapeHtml(ev.value)}</td>
        <td>${escapeHtml(ev.sourceRef)}</td>
        <td>${ev.h1GapCount > 0 ? `H1_GAP(${ev.h1GapCount})` : 'CONSISTENT'}</td>
      </tr>`
    )
    .join('\n');

  const violationsHtml = verdict.violations.length
    ? `<ul>${verdict.violations
        .map((v) => `<li><strong>${escapeHtml(v.code)}:</strong> ${escapeHtml(v.reason)}</li>`)
        .join('')}</ul>`
    : '<p>No active directive violations recorded.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Courier New", Courier, monospace; background: #f4efe1; color: #181612; max-width: 820px; margin: 24px auto; padding: 20px; border: 2px solid #222; }
    header { border-bottom: 2px solid #222; padding-bottom: 10px; margin-bottom: 16px; }
    .stamp { display: inline-block; border: 3px solid #7a1c18; color: #7a1c18; padding: 4px 10px; font-weight: bold; transform: rotate(-2deg); margin-top: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 13px; }
    th, td { border: 1px solid #333; padding: 6px 8px; text-align: left; }
    th { background: #e2dac4; }
    mark { background: #222; color: #f4efe1; padding: 1px 4px; }
    .commentary { border-left: 4px solid #222; padding: 8px 12px; background: #ebe4d1; white-space: pre-wrap; }
    footer { margin-top: 20px; border-top: 1px dashed #333; padding-top: 8px; font-size: 11px; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <div>REGISTER: <strong>${escapeHtml(mode)}</strong> | H<sup>1</sup> CONTRADICTION GAPS: <strong>${totalGaps}</strong></div>
    <div class="stamp">VERDICT: ${escapeHtml(verdict.status)}</div>
  </header>

  <section>
    <h2>1. Established &amp; Unestablished Evidentiary Ledger</h2>
    <table>
      <thead>
        <tr><th>Idx</th><th>Op</th><th>Field</th><th>Value</th><th>Source</th><th>Sheaf Status</th></tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </section>

  <section>
    <h2>2. Administrative Directive Audit</h2>
    ${violationsHtml}
  </section>

  ${
    generatedCommentary
      ? `<section><h2>3. Steered Interface Transcript (Ledger 2 Read-Only)</h2><div class="commentary">${escapeHtml(generatedCommentary)}</div></section>`
      : ''
  }

  <footer>
    <div>TERMINAL SHA-256 RECEIPT: <code>${escapeHtml(ledger.headHash)}</code></div>
    <div>GENERATED OFFLINE BY NDH-MIMEOGRAPH-ENGINE (0 B CLOUD EGRESS | NON-INTERPOLATING CUSTODY)</div>
  </footer>
</body>
</html>`;
}
