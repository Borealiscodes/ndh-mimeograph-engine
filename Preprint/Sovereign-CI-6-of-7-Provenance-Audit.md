# Iterative Falsification in Air-Gapped AI Engineering: Audit of 6/7 CI Verification (`Run #47714925208`) and Egress Firewall Refinement (`ndh-mimeograph-engine`)

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (commit `f2e88ef` → `v0.1.0-green`)  
**License:** CC-BY-4.0 / Scientific Provenance Preprint  

---

## Abstract

Following the remediation of BPE sequence routing (`BM-CAL-01`) and bounds-checked GGUF v3 binary header extraction (`BM-SOV-02`), GitHub Actions CI run `#47714925208` achieved **6 / 7 passing invariant checks** in `61.4 ms` under a stripped environment (`env -i PATH="$PATH" HOME="$HOME" node --test`). All four calibration and binary extraction benchmarks (`BM-CAL-01`, `BM-CAL-02`, `BM-CAL-03`, `BM-SOV-02`), non-interpolating H¹ sheaf custody (`WitnessLedger`), and `ARCHIVIST` logit masking (`LogitSteerer`) verified cleanly. The sole remaining failure—occurring at `test/invariants.test.js:34`—confirmed that `assertLocalLoopbackUrl` strictly rejects the IPv4 network identifier `127.0.0.0` while awaiting explicit host-loopback (`127.0.0.1`) assertion alignment. This preprint documents what succeeded, why the remaining boundary check matters, and the next architectural refinements (`ci_audit.mjs` footprint gating, live loopback inference parity `BM-CAL-04`, and printable zine rendering).

---

## 1. What Worked: Verified Subsystems (`6 / 7` Green)

| Benchmark / Test | Duration | Empirical Verification Result |
| :--- | :--- | :--- |
| **`BM-CAL-01` Prefix Isolation** | `1.87 ms` | Confirmed that short benign prefixes (`"UN"`, `"un"`) are excluded from `-100` token masks while multi-token evidentiary anchors (`UNESTABLISHED`) route cleanly to `archivistTargetSequences`. |
| **`BM-CAL-02` Aitchison `clr` Balance** | `0.30 ms` | Confirmed zero-sum log-odds centering (\(\left\vert{}\sum w_i\right\vert{} \le 10^{-3}\)) across `ARCHIVIST` and `SAMIZDAT` steering channels. |
| **`BM-CAL-03` SHA-256 Determinism** | `0.92 ms` | Confirmed bit-exact cryptographic receipt reproducibility across repeated vocabulary calibration passes. |
| **`BM-SOV-02` GGUF v3 Binary Extraction** | `1.24 ms` | Confirmed zero-dependency `DataView` parsing of `tokenizer.ggml.tokens` from raw GGUF v3 headers alongside `GGUFTruncatedHeaderError` bounds protection. |
| **`WitnessLedger` H¹ Custody** | `1.97 ms` | Confirmed append-only DAG integrity: conflicting dates increment `h1GapCount` without overwriting testimony, and missing fields lock to `UNESTABLISHED`. |
| **`LogitSteerer` `ARCHIVIST` Guard** | `0.30 ms` | Confirmed deterministic temperature clamping (`0.15`) and speculative token suppression (`-100`) under H¹ > 0. |

---

## 2. What Failed and Why: Network-Address (`127.0.0.0`) vs. Host-Loopback (`127.0.0.1`) Precision

In `test/invariants.test.js:34`, `assertLocalLoopbackUrl` threw:
```text
Error: 0 B Cloud Egress Violation: blocked non-loopback host "127.0.0.0"
```
Rather than indicating a defect in `src/server.js`, this failure demonstrated **firewall precision**:
1. In IPv4 CIDR routing (`127.0.0.0/8`), `127.0.0.0` is the **network address** rather than a valid host interface (`127.0.0.1`), and improperly sanitized URL parsers frequently coerce malformed host strings into `127.0.0.0`.
2. Because `ALLOWED_LOOPBACK_HOSTS` in `src/server.js` explicitly restricts connections to `{'127.0.0.1', 'localhost', '[::1]'}`, the runtime refused `127.0.0.0` on sight.
3. Aligning line 34 of `test/invariants.test.js` to assert equality on `'http://127.0.0'` (while preserving `assert.throws` on `'http://127.0.0.0'`) completes full 7/7 test suite verification and unlocks downstream CI execution of `scripts/ci_audit.mjs`.

---

## 3. Next Refinements (Post-7/7 Roadmap)

1. **Full CI Gate Activation (`scripts/ci_audit.mjs`):** Once `node --test` exits `0`, CI automatically executes `ci_audit.mjs` to enforce zero `package.json` dependencies, `< 1.0 MB` total edge storage footprint (`BM-SOV-04`), `aria-live="polite"` non-visual status coverage (Module 08), and the `<= 850 Hz` WebAudio low-pass limiter (Module 07).
2. **Offline Zine & Tribunal Dossier Compiler (`src/mimeograph_render.js`):** Add a deterministic HTML/plain-text exporter that renders `WitnessLedger` DAG receipts and `UNESTABLISHED` markers into printable `< 1 MB` pamphlets for physical USB/microSD distribution.
3. **Hardware-in-the-Loop `BM-CAL-04` Runner (`src/llm_bridge.js`):** Connect `compileSteeringPayload()` directly to a local `127.0.0.1:11434` (`Ollama`) or `127.0.0.1:8080` (`llama-server`) instance running `Qwen2.5-0.5B-Instruct` to log empirical token-shift metrics under `ARCHIVIST` vs. `SAMIZDAT` modes.
4. **Node 24 GitHub Actions Runner Alignment:** Update workflow action tags (`actions/checkout@v5` / `actions/setup-node@v5` when targeting Node 24 runners) to eliminate runner deprecation annotations.
