# Empirical Falsification in Sovereign Edge CI: Root-Cause Audit and Remediation of Run #47713165321 (`ndh-mimeograph-engine`)

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (commit `9dae4e5` $\to$ remediation build)  
**License:** CC-BY-4.0 / Scientific Provenance Preprint  

---

## Abstract

Automated CI suites in local-first AI architectures serve as empirical falsification engines rather than cosmetic green badges. During initial GitHub Actions verification (`Run #47713165321`) of `ndh-mimeograph-engine` under a stripped environment (`env -i PATH="$PATH" HOME="$HOME" node --test`), 4 of 7 invariant benchmarks passed (`BM-CAL-02`, `BM-CAL-03`, `WitnessLedger` $H^1$ gap preservation, and `ARCHIVIST` temperature/mask compilation) while 3 failed (`BM-CAL-01`, `BM-SOV-02`, and `invariants.test.js` loopback assertion). Preserving this intermediate failure log as scientific provenance, we diagnose three distinct architectural lessons: (1) separating multi-token **positive** target sequences (`UNESTABLISHED`) from negative ban lists in BPE calibration, (2) enforcing explicit bounds-checked `BinaryCursor` guards against truncated GGUF headers, and (3) empirical confirmation that `assertLocalLoopbackUrl` actively blocks malformed network-address loopbacks (`127.0.0.0`).

---

## 1. Empirical Audit Matrix (`Run #47713165321`)

| Subtest | Status | Empirical Finding & Architectural Meaning | Remediation |
| :--- | :--- | :--- | :--- |
| **1. `BM-CAL-01` Prefix Isolation** | **FAIL** (`AssertionError`) | **Positive/Negative Sequence Conflation:** Short benign prefix fragments (`"UN"`, `"un"`) were safely excluded from `-100` masks, confirming prefix safety. However, multi-token positive anchor `'UNESTABLISHED'` was captured in `archivist.multiTokenFallback` rather than `bannedSequencesText`. | Emit `archivistTargetSequences` separately from `bannedSequencesText` so multi-token positive anchors receive sequence-level boosting rather than ban routing. |
| **2. `BM-CAL-02` Aitchison `clr` Balance** | **PASS** (`0.26 ms`) | **Zero-Sum Log-Odds Conservation:** Centered positive steering weights sum to $0.000000$ within floating-point tolerance ($\le 10^{-3}$), preventing global softmax entropy drift. | Retain invariant; promote to cross-family regression check. |
| **3. `BM-CAL-03` SHA-256 Determinism** | **PASS** (`0.79 ms`) | **Bit-Exact Calibration Provenance:** Repeated calibration passes over identical BPE maps yield identical 64-character SHA-256 receipts under stripped `env -i`. | Retain invariant. |
| **4. `BM-SOV-02` GGUF v3 Extraction** | **FAIL** (`RangeError`) | **Unchecked Binary Cursor Bounds:** Reading malformed or truncated GGUF metadata buffers triggered an unguarded V8 `DataView` out-of-bounds fault rather than a structured domain error. | Add `ensureBytes(n)` bounds guards in `BinaryCursor` and fix synthetic GGUF fixture byte alignment in `test/calibration_benchmarks.test.js`. |
| **5. `WitnessLedger` $H^1$ Preservation** | **PASS** (`1.10 ms`) | **Non-Interpolating DAG Custody:** Contradictory claims increment `h1GapCount` and elevate `totalSheafTensionQ16()` without overwriting prior witness records or fabricating missing values. | Retain invariant. |
| **6. `LogitSteerer` `ARCHIVIST` Guard** | **PASS** (`0.17 ms`) | **Deterministic Register Clamp:** Under $H^1 > 0$, `ARCHIVIST` mode locks temperature to `0.15` and sets speculative token biases to `-100`. | Retain invariant. |
| **7. Loopback Egress Firewall** | **FAIL** (`0 B Egress Violation`) | **Firewall Verified Under Test Drift:** `assertLocalLoopbackUrl` threw an immediate egress violation when passed `127.0.0.0` (IPv4 network address) instead of host loopback `127.0.0.1`. | Fix test URL to `127.0.0.1` and add an explicit assertion verifying that `127.0.0.0` is rejected. |

---

## 2. Structural Enhancements Derived from Failure Analysis

1. **Tri-Partite BPE Sequence Routing:** Calibration artifacts now explicitly distinguish three token-level structures:
   - `logit_bias` (single-token scalar log-odds shifts),
   - `archivistTargetSequences` (multi-token positive evidentiary strings such as `UNESTABLISHED`), and
   - `bannedSequencesText` (multi-token negative speculative/platitude strings).
2. **Defensive GGUF Header Parsing (`GGUFTruncatedHeaderError`):** Edge storage media (microSD / flash) can suffer partial writes. Every `BinaryCursor` primitive (`u8`, `u16`, `u32`, `u64`, `str`, `skipScalar`) now validates remaining buffer capacity before advancing offsets.
3. **Node 24 Action Compatibility:** Upgraded `.github/workflows/ci.yml` to `actions/checkout@v4` with explicit Node `22`/`24` compatibility to eliminate runner deprecation warnings.
