import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WitnessLedger } from './substrate_q16.js';
import { compileSteeringPayload } from './logit_steerer.js';
import { evaluateDossier } from './checkpoint_rules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const HOST = '127.0.0.1';
const PORT = 8820;
const ALLOWED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

export function assertLocalLoopbackUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error(`0 B Cloud Egress Violation: blocked non-loopback host "${parsed.hostname}"`);
  }
  return parsed.toString();
}

const ledger = new WitnessLedger();

const ACTIVE_DIRECTIVES = [
  { code: 'DIR-402', type: 'REQUIRE_FIELD', field: 'exit_permit' },
  { code: 'DIR-409', type: 'CONFLICT_HOLD' }
];

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, headHash: ledger.headHash, events: ledger.events.length }));
    return;
  }

  if (req.method === 'POST' && req.url === '/api/record') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const entry = ledger.record(payload);
        const steering = compileSteeringPayload({
          mode: payload.mode ?? 'ARCHIVIST',
          sheafTensionQ16: ledger.totalSheafTensionQ16()
        });

        const dossierSnapshot = Object.fromEntries(
          ledger.events.map((e) => [e.claimId, e.value])
        );
        dossierSnapshot.h1GapCount = ledger.events.reduce((acc, e) => acc + e.h1GapCount, 0);
        const verdict = evaluateDossier(dossierSnapshot, ACTIVE_DIRECTIVES);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ entry, steering, verdict, headHash: ledger.headHash }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  server.listen(PORT, HOST, () => {
    console.log(`ndh-mimeograph-engine desk listening offline at http://${HOST}:${PORT}`);
  });
}
