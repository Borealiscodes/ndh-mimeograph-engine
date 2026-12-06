import http from 'node:http';
import { WitnessLedger } from './substrate_q16.js';
import { compileSteeringPayload } from './logit_steerer.js';
import { evaluateDossier } from './checkpoint_rules.js';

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

const server = http.createServer((req, res) => {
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
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ entry, steering }));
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
    console.log(`ndh-mimeograph-engine listening offline at http://${HOST}:${PORT}`);
  });
}
