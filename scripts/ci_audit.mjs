#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const MAX_EDGE_BYTES = 1024 * 1024; // 1.0 MB strict edge footprint ceiling (BM-SOV-04)

// 1. Enforce zero external npm dependencies
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) {
  throw new Error(`Zero-dependency invariant violated: found dependencies in package.json`);
}
if (pkg.devDependencies && Object.keys(pkg.devDependencies).length > 0) {
  throw new Error(`Zero-dependency invariant violated: found devDependencies in package.json`);
}

// 2. Measure total byte footprint of runtime + UI + scripts (excluding .git and .gguf weights)
const TARGET_PATHS = ['index.html', 'package.json', 'src', 'scripts', 'test'];
let totalBytes = 0;
const manifestLines = [];

function walk(entryPath) {
  const fullPath = path.join(ROOT, entryPath);
  if (!fs.existsSync(fullPath)) return;
  const stat = fs.statSync(fullPath);

  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(fullPath).sort()) {
      walk(path.join(entryPath, child));
    }
  } else if (!entryPath.endsWith('.gguf')) {
    const content = fs.readFileSync(fullPath);
    totalBytes += content.length;
    const hash = createHash('sha256').update(content).digest('hex');
    manifestLines.push(`${hash}  ${entryPath} (${content.length} B)`);
  }
}

for (const p of TARGET_PATHS) walk(p);

if (totalBytes >= MAX_EDGE_BYTES) {
  throw new Error(`BM-SOV-04 Footprint Failed: ${totalBytes} B exceeds ${MAX_EDGE_BYTES} B limit`);
}

// 3. Audit index.html for Ledger 2 accessibility & sensory invariants (Modules 07 & 08)
const indexPath = path.join(ROOT, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (!html.includes('aria-live="polite"')) {
    throw new Error('Module 08 Violation: index.html missing aria-live="polite" status region');
  }
  if (!html.includes('850')) {
    throw new Error('Module 07 Violation: index.html missing 850 Hz low-pass sensory ceiling');
  }
  if (/https?:\/\/(?!127\.0\.0\.1|localhost)/i.test(html)) {
    throw new Error('0 B Egress Violation: external HTTP(S) reference detected in index.html');
  }
}

console.log('=== NDH-MIMEOGRAPH CI AUDIT PASSED ===');
console.log(`Total Edge Footprint (BM-SOV-04): ${totalBytes} bytes / ${MAX_EDGE_BYTES} bytes`);
console.log('Cryptographic File Receipts:');
for (const line of manifestLines) console.log(`  ${line}`);
