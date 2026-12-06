# Account-Free Edge Sovereignty: Zero-Egress Provisioning, Embedded GGUF Vocabulary Extraction, and Air-Gapped Audit Protocols for `ndh-mimeograph-engine`

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (v0.1.0-alpha), `edge-sovereign-audit`, & ARM64/Termux Edge Nodes  
**License:** CC-BY-4.0 / Operational Protocol Preprint  

---

## Abstract

Deploying local language models for witness literature preservation and counter-bureaucracy simulations fails its primary security objective if setup requires corporate accounts, telemetry-enabled package managers (`npm`, `pip`), or cloud API tokens. This preprint defines a complete, zero-account operational protocol for provisioning and sealing `ndh-mimeograph-engine` on consumer ARM64 tablets (Termux) and offline workstations. We introduce a zero-dependency **Embedded GGUF Metadata Extractor** (`scripts/extract_gguf_vocab.mjs`) that reads subword vocabularies directly from quantized `.gguf` model binaries—eliminating external `tokenizer.json` dependencies—and formalize a four-stage **Clone $\to$ Seal $\to$ Verify $\to$ Air-Gap** lifecycle backed by falsifiable network and cryptographic checks (`BM-SOV-01` through `BM-SOV-04`).

---

## 1. Threat Model & Sovereignty Invariants

In high-scrutiny or transnational repression environments, metadata leakage during setup is as dangerous as runtime cloud surveillance. To eliminate third-party gatekeepers, the deployment pipeline enforces four invariants:

1. **Zero-Account Acquisition:** Every model weight, inference binary (`llama.cpp`), and runtime script must be retrievable via unauthenticated HTTP `GET` (`curl`) without creating accounts, accepting clickwrap EULAs, or storing API tokens.
2. **Zero-Dependency Runtime:** Both calibration and execution rely exclusively on standard Node.js 20+ built-ins (`node:fs`, `node:crypto`, `node:http`)—eliminating `node_modules` supply-chain risks and offline installation failures.
3. **Single-Artifact Model Custody:** Subword token tables are parsed directly from the binary header of the local `.gguf` model file (`tokenizer.ggml.tokens`), guaranteeing bit-exact alignment between the weights running in `llama-server` and the token IDs compiled into `calibrated_basis.json`.
4. **Hard Loopback Isolation (`0 B` Egress):** Once sealed, all non-loopback network interfaces are disabled at the OS level and blocked programmatically inside `src/server.js`.

---

## 2. Four-Stage Operational Lifecycle

| Stage | Network State | Action & Verification Artifact |
| :--- | :--- | :--- |
| **1. Fetch (Unauthenticated)** | Transient Read-Only | Download `ndh-mimeograph-engine`, prebuilt `llama-server` binary, and one ungated `.gguf` file (e.g., `qwen2.5-0.5b-instruct-q4_k_m.gguf`) via `curl`. |
| **2. Extract & Calibrate** | Offline / Local | Run `node scripts/extract_gguf_vocab.mjs model.gguf` to parse the GGUF binary header directly into `calibrated_basis.json` without internet access. |
| **3. Cryptographic Seal** | Offline / Local | Generate `MANIFEST.sha256` across all binaries, weights, and source files; run `node --test` to verify all mathematical and network invariants. |
| **4. Air-Gap & Operate** | **Permanent Air-Gap** | Enable OS Airplane Mode; launch `llama-server --host 127.0.0.1` and `node src/server.js`; distribute rendered zines via microSD, USB-C, or QR. |

---

## 3. Direct GGUF Binary Vocabulary Extraction

GGUF (v2/v3) files store the complete tokenizer table inside their binary key-value metadata header under the key `tokenizer.ggml.tokens`. Parsing this header directly in pure JavaScript (`DataView` + `TextDecoder`) removes any need for Python (`gguf-py`), Hugging Face Hub libraries, or external JSON files:

* **Header Magic Check:** Verifies bytes `0..3` equal `0x46554747` (`"GGUF"`) and version $\in \{2, 3\}$.
* **Zero-Copy String Table Scan:** Iterates through metadata key-value pairs until `tokenizer.ggml.tokens` (array of UTF-8 strings) is located, mapping array index $i \in [0, V-1]$ directly to token ID $i$.
* **Immediate Basis Compilation:** Pipes the extracted vocabulary map straight into `calibrateFromVocab()` (`scripts/calibrate_basis.mjs`) to produce a SHA-256 receipted basis file in under 50 milliseconds on ARM64.

---

## 4. Falsifiable Edge Sovereignty Benchmarks (`BM-SOV-01` – `BM-SOV-04`)

| Benchmark ID | Hypothesis Tested | Deterministic Verification Procedure | Falsifiable Pass Criterion |
| :--- | :--- | :--- | :--- |
| **`BM-SOV-01` Account-Free Bootstrap** | System initializes from cold storage with zero environment variables or tokens | Clear `env` (`env -i PATH=$PATH node --test`) and run full calibration + ledger test suite | `0` missing credential errors; all unit tests pass |
| **`BM-SOV-02` GGUF Header Parity** | Direct `.gguf` binary parser extracts identical token IDs to reference `tokenizer.json` | Run `extract_gguf_vocab.mjs` on a `.gguf` file and compare token IDs against its source `tokenizer.json` | `100%` exact ID match across all `LEXICON` entries |
| **`BM-SOV-03` Socket Egress Lock** | Application cannot open external TCP/UDP sockets even if OS network is re-enabled | Attempt outbound requests to public IPs/domains inside `assertLocalLoopbackUrl` and mock `fetch` | Immediate exception thrown; `0 B` external packets transmitted |
| **`BM-SOV-04` Storage Footprint** | Entire codebase + basis artifacts fit within constrained edge partition limits | Measure total byte size of `src/`, `scripts/`, `test/`, and `calibrated_basis.json` | Total footprint `< 1.0 MB` excluding `.gguf` model weights |
