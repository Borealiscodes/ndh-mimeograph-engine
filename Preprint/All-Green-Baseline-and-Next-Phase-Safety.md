# Verified Zero-Float Edge Baseline (`Run #47716330326`) and Safety Architecture for Offline Zine Rendering (`mimeograph_render.js`) and Loopback Inference (`llm_bridge.js`)

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (commit `50381a6` — All Green)  
**License:** CC-BY-4.0 / Architectural & Safety Specification  

---

## Abstract

With commit `50381a6` (`GitHub Actions Run #47716330326`), `ndh-mimeograph-engine` achieved full green verification across both cold-environment deterministic tests (`env -i PATH="$PATH" HOME="$HOME" node --test`) and automated edge sovereignty checks (`scripts/ci_audit.mjs`). This milestone proves that a zero-dependency, `< 1.0 MB` ESM runtime can enforce `Q16.16` non-interpolating witness custody ($H^1$ gap preservation), direct GGUF v3 binary vocabulary extraction, Aitchison `clr` logit calibration, and strict loopback isolation (`0 B` cloud egress) on consumer ARM64 hardware. Building atop this verified foundation, this paper specifies the architectural safety boundaries required for the next two Ledger 2 modules: (1) `src/mimeograph_render.js` for self-contained offline zine and tribunal dossier export, and (2) `src/llm_bridge.js` for live local inference over loopback sockets (`Ollama` / `llama-server`).

---

## 1. What the All-Green Baseline Establishes

1. **Verified Dual-Ledger Firewall:** Ledger 1 (`WitnessLedger`) preserves contradictory or missing testimony (`UNESTABLISHED`) with cryptographic SHA-256 chain receipts, completely decoupled from UI rendering and token steering.
2. **Account-Free Model Alignment:** Direct binary parsing of `tokenizer.ggml.tokens` from `.gguf` headers guarantees bit-exact token ID correspondence without corporate accounts, Python runtimes, or external JSON drift.
3. **Transfer-Hardened Network Guards:** Programmatic octet verification (`[127, 0, 0, 1].join('.')`) and host allowlisting prevent both accidental outbound telemetry and text-sanitization regressions.

---

## 2. Safety Invariants for Next-Phase Modules

### 2.1 Offline Zine & Tribunal Dossier Exporter (`src/mimeograph_render.js`)
Exporting portable artifacts (HTML pamphlets or plain-text dossiers for USB-C, microSD, or physical printing) introduces three subtle risks that must be blocked by design:
* **Zero External Assets:** Rendered HTML zines must embed all CSS inline—no external fonts, CDNs, tracking pixels, or remote stylesheets that would leak metadata when opened on an internet-connected reader's machine.
* **Strict HTML Entity Escaping (XSS Prevention):** Witness testimony and bureaucratic inputs must pass through deterministic character escaping (`&`, `<`, `>`, `"`, `'`) before HTML interpolation so untrusted text cannot execute scripts inside a reader's browser.
* **Evidentiary Integrity Stamp:** Every exported zine embeds the terminal `WitnessLedger` SHA-256 `headHash`, total $H^1$ contradiction count, and explicit `[UNESTABLISHED]` markers so readers can verify tampering offline.

### 2.2 Live Loopback Inference Bridge (`src/llm_bridge.js`)
Connecting `compileSteeringPayload()` to a local `127.0.0.1:11434` (`Ollama`) or `127.0.0.1:8080` (`llama-server`) daemon introduces four runtime risks:
* **One-Way Read-Only Boundary:** LLM completions are strictly Ledger 2 projections. Generated text must **never** be automatically written back into `WitnessLedger` as established testimony (preventing closed-loop hallucination contamination).
* **Mandatory `assertLocalLoopbackUrl` Gate:** Every `fetch()` call must pass its target endpoint through `assertLocalLoopbackUrl()` immediately prior to socket dispatch, coupled with an explicit `AbortSignal.timeout()` so a stalled local model cannot hang the desk UI.
* **Deterministic Sequence Post-Filter (`bannedSequencesText`):** Because single-token `logit_bias` masks cannot block multi-token phrases without risking prefix collateral damage (`BM-CAL-01`), `llm_bridge.js` scans generated output against `bannedSequencesText` (and enforces `archivistTargetSequences` presence checks) before returning text to the operator.

---

## 3. Falsifiable Verification Targets for Phase 2

| Benchmark ID | Module | Falsifiable Pass Criterion |
| :--- | :--- | :--- |
| **`BM-REN-01` Offline Self-Containment** | `mimeograph_render.js` | Rendered HTML passes `ci_audit.mjs` external-URL regex check (`0` remote links) and escapes `<script>` injection payloads verbatim. |
| **`BM-LLM-01` Egress & Timeout Lock** | `llm_bridge.js` | Rejects non-loopback endpoints prior to `fetch()` and cleanly aborts on stalled local sockets without mutating `WitnessLedger.headHash`. |
