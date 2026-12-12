# Stateful BPE Prefix-Trie Logit Masking and Sub-50 KB Edge Sovereignty: Empirical Verification (`10/10` CI), Architectural Limits, and Technical Roadmap (`v0.2.0`)

**Series:** Witness Substrate Lab — Technical Verification Note  
**Target Repository:** `Borealiscodes/ndh-mimeograph-engine` (Commit `ea4cfd3`)  
**Date:** 2026-12-12  
**License:** Creative Commons Attribution 4.0 International (CC BY 4.0)  

---

## Abstract

Closing the gap between single-token `logit_bias` constraints and multi-token subword sequences is critical for preventing speculative fabrication in quantized local language models (`0.5B`–`8B`). In commit `ea4cfd3`, `ndh-mimeograph-engine` replaces post-generation regular-expression auditing with a zero-dependency Aho-Corasick / Byte-Pair Encoding (BPE) prefix-trie automaton (`src/prefix_trie_mask.js`) integrated directly into pre-softmax logit compilation (`src/logit_steerer.js`) and stepped loopback decoding (`src/llm_bridge.js`). Across a deterministic `10/10` continuous integration suite and static footprint audit (`scripts/ci_audit.mjs`), the complete system executes in `49,805` bytes (`4.75%` of its `1.0 MiB` edge ceiling) with zero external dependencies and `0 B` cloud egress. This note documents what the `10/10` verification proves, establishes strict boundaries around what remains unverified on live quantized weights, and defines the next execution steps across `ndh-mimeograph-engine`, `ndh-kin-bridge`, and `spherepop-llm`.

---

## 1. What Commit `ea4cfd3` Mathematically & Empirically Proves

Passing `10/10` deterministic benchmarks (`BM-CAL-01`–`03`, `BM-SOV-02`, `BM-TRIE-01`–`02`, `BM-LLM-01`, and `WitnessLedger` $H^1$ invariants) establishes four concrete engineering properties:

1. **Prefix-Preserving Subword Isolation (`BM-TRIE-01`):**
   Given a vocabulary $V$ normalized across GPT-2 (`Ġ`, `\u0120`) and SentencePiece (`▁`, `\u2581`) boundary markers, the finite-state automaton transitions over character prefixes without penalizing benign partial matches. For a forbidden sequence $w = c_1 c_2 \dots c_m$, tokens matching proper prefixes $c_1 \dots c_k$ ($k < m$) retain unmasked logits ($\Delta z = 0$), while any token $v \in V$ whose transition enters an accepting state receives a hard pre-softmax mask ($z_v \leftarrow -100$).
2. **Closed-Loop Stepped Logit Mutation (`BM-TRIE-02`):**
   In stepped decoding mode (`streamStepMasking: true` over loopback `llama.cpp`), advancing the trie on emitted token $t_1$ (`"UNEST"`) dynamically mutates the `logit_bias` payload sent at step $t_2$ to block the completing subword (`"ABLISHED"` $\mapsto -100$) while leaving valid continuations (`"IMATE"`) unmasked.
3. **One-Way Read-Only Ledger Containment (`BM-LLM-01`):**
   Non-loopback endpoints (`https://openai.com...`) fail prior to `fetch()` invocation, and `WitnessLedger.headHash` remains bit-identical across inference calls, proving that stochastic generation cannot mutate Q16.16 state or overwrite $H^1 \neq 0$ contradiction records.
4. **Sub-50 KB Edge Footprint (`BM-SOV-04`):**
   The entire 14-file codebase totals `49,805` bytes (`< 0.05 MiB`) with zero `node_modules` dependencies, guaranteeing deployability on constrained ARM64/Termux devices.

### Verified Cryptographic File Receipts (`commit ea4cfd3`)

| Module | Size (Bytes) | SHA-256 Digest |
| :--- | :---: | :--- |
| `src/prefix_trie_mask.js` | `3,073` | `866844f9756e25c6b2313fc4fcef7dcd63c5adbbef08fc0206a996c023253829` |
| `src/logit_steerer.js` | `2,231` | `2c42c83ad4d0b343e83055518fdc72666be9dc3b602deb7a3f86f0e58e45d1bc` |
| `src/llm_bridge.js` | `3,985` | `54e46e11887b737797b7f0b22919b867fd05afd21cfa584f29217270d34ed0ec` |
| `test/invariants.test.js` | `5,338` | `c59933425fc8b30b1e9c00901db4dc71bc34b9ddf0104e24e272005db41a1c44` |

---

## 2. Explicit Limitations (What `10/10` Does *Not* Prove)

To maintain strict epistemic honesty, `10/10` CI status must be treated as **structural and algorithmic verification**, not proof of end-to-end field readiness:

1. **Stepped HTTP Latency Overhead (`n_predict: 1`):**
   Executing `streamStepMasking: true` over REST (`POST /completion` per token) incurs one loopback HTTP round-trip per generated token. While fast on local Unix sockets/loopback, native C++ sampler integration (`llama_sampler` callback) is required for zero-overhead streaming at high token rates.
2. **Backend API Asymmetry (Ollama vs. `llama.cpp`):**
   Standard Ollama `/api/generate` endpoints do not expose per-step dynamic `logit_bias` mutation or returned subword token IDs in non-raw mode; thus, active mid-generation trie masking currently requires `llama.cpp` (`/completion`), while Ollama falls back to root-level token masks plus post-generation regex auditing.
3. **Synthetic Fixtures vs. Live Quantized Weights (`BM-CAL-04` Pending):**
   `BM-TRIE-01` and `BM-TRIE-02` validate automaton correctness against synthetic GGUF vocabularies and mock transports. Empirical perplexity and constraint-compliance measurements on physical ARM64 silicon running live `Q4_K_M` weights (`Qwen-2.5-0.5B`, `Gemma-2-2B`) remain unexecuted.
4. **Unwired Server Export/Generate Routes:**
   `src/mimeograph_render.js` and `src/llm_bridge.js` are verified as standalone modules, but HTTP routes (`POST /api/export` and `POST /api/generate`) in `src/server.js` and `BM-REN-01` XSS/containment tests remain pending wiring.

---

## 3. Next Steps on the Technical Roadmap

1. **Port Prefix-Trie Masker to `Borealiscodes/ndh-kin-bridge` (Roadmap Phase 2.1 / Trajectory #3):**
   Copy `src/prefix_trie_mask.js` into `ndh-kin-bridge/src/` and integrate it with `PersonaZero` forbidden-sentience phrase lists so `ndh-kin-bridge` achieves parity with `ndh-mimeograph-engine`.
2. **Wire `src/server.js` Routes & Export Containment Tests (Roadmap Phase 1):**
   Expose `POST /api/export` and `POST /api/generate` in `ndh-mimeograph-engine/src/server.js` and add `BM-REN-01` (verifying HTML escaping and zero external URLs in compiled zines).
3. **Integrate `SpherePOP` Event Transitions (`kernel.py` $\to$ `checkpoint_rules.js`, Roadmap Phase 2.2):**
   Replace static single-turn directives (`DIR-402`) with an append-only `Bind` / `Pop` / `Refuse` / `Collapse` state machine driven by `WitnessLedger.totalSheafTensionQ16()`.
4. **Complete Lean 4 Truncation & Spectral Gap Proofs (Roadmap Phase 3.1):**
   Extend `ndh-kin-bridge/lean4/LedgerBridgeMathlib.lean` with machine-checked bounds for Q16.16 shift truncation ($\le 1\text{ LSB}$) and twisted-cycle Laplacian positive definiteness ($\lambda_1(L_{\mathcal{F}}) > 0$).
