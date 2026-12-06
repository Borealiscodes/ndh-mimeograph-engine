# Transport-Layer IP Sanitization Drift in LLM-Assisted Workflows: Empirical Diagnosis of Commit `a73ab4d` (`Run #47715626756`)

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (commit `a73ab4d` $\to$ `v0.1.0-verified`)  
**License:** CC-BY-4.0 / Scientific Provenance Preprint  

---

## Abstract

Repeated CI failure across commits `9dae4e5`, `f2e88ef`, and `a73ab4d` (`Run #47715626756`, `6/7` passing in `45.2 ms`) exposed a recurring artifact of LLM-assisted code transfer: automated IP-address redaction filters in web/editor pipelines silently truncate host loopback strings (`127.0.0.1:11434/...`) into the IPv4 network identifier `127.0.0`. Because `assertLocalLoopbackUrl` in `src/server.js` enforces strict membership in `ALLOWED_LOOPBACK_HOSTS = {'127.0.0.1', 'localhost', '[::1]'}`, the runtime deterministically rejected the sanitized string on every run—independently reproducing the `BM-06` transport sanitization finding from `ndh-kin-bridge`. We resolve this class of transfer corruption permanently by constructing loopback host octets programmatically (`[127, 0, 0, 1].join('.')`) and testing both `localhost` and programmatic IPv4 loopback endpoints.

---

## 1. Empirical Root Cause (`Run #47715626756`)

| Component | Expected String | Sanitized Transfer Artifact | Runtime Firewall Response |
| :--- | :--- | :--- | :--- |
| **Test Assertion (`test/invariants.test.js:34`)** | `http://` + `[127,0,0,1].join('.')` + `:11434/api/generate` | `http://127.0.0` | **Rejected:** `0 B Cloud Egress Violation: blocked non-loopback host "127.0.0.0"` |
| **Network-Address Guard (`line 32`)** | `http://` + `[127,0,0,0].join('.')` | `http://127.0.0` | **Rejected as expected** (`assert.throws` passed) |

### Key Takeaway
1. **The firewall never failed:** `assertLocalLoopbackUrl` threw on line 34 precisely because its host allowlist is immune to truncated or coerced IPv4 strings.
2. **Programmatic Octet Construction Eliminates Copy-Paste Drift:** Constructing IPv4 literals via `[127, 0, 0, 1].join('.')` in test fixtures prevents external text-redaction filters from silently mutating source code during clipboard or web transfers.
