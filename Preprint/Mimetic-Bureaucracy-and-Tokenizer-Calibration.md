# Tactile Samizdat and Deterministic Token Calibration: Integrating Zero-Float Retro-Bureaucratic Aesthetics (`ndh-game-dev-kit`) with Empirical Logit Basis Extraction in `ndh-mimeograph-engine`

**Author:** Borealis Serenity Hedling  
**Date:** December 6, 2026  
**Target Systems:** `ndh-mimeograph-engine` (v0.1.0-alpha) & `Borealiscodes/ndh-game-dev-kit` (v2.1.0-exp)  
**License:** CC-BY-4.0 / Technical Working Preprint  

---

## Abstract

Interactive counter-bureaucracy tools and witness literature archives require two seemingly opposed properties: an evocative, tactile presentation that communicates institutional weight (a 1980s Eastern Bloc checkpoint desk and cellar mimeograph aesthetic) and strict mathematical determinism that prevents language models from fabricating evidence or drifting out of character. This preprint specifies the architectural integration of five zero-float (`Q16.16`, `FP_OPS = 0`) modules from `Borealiscodes/ndh-game-dev-kit` into Ledger 2 of `ndh-mimeograph-engine`, establishing a sensory-safe retro-Soviet desk interface without polluting Ledger 1 evidentiary state. Furthermore, it replaces placeholder token IDs in pre-softmax logit steering with an empirical **Tokenizer Basis Calibration** pipeline (`scripts/calibrate_basis.mjs`) that parses local HuggingFace `tokenizer.json` artifacts (across Qwen-2.5, Llama-3, and Gemma-2 families) and enforces four falsifiable CI verification benchmarks (`BM-CAL-01` through `BM-CAL-04`).

**Keywords:** `Q16.16` fixed-point arithmetic, CLUT8 Bayer dithering, logit steering, BPE tokenizer calibration, witness preservation, counter-bureaucracy, formal verification

---

## 1. Aesthetic Architecture: Retro-Soviet Checkpoint Desk via `ndh-game-dev-kit`

To evoke the physical sensation of stamped carbon-copy dossiers, phosphor green/amber CRT terminals, and cellar duplicating drums—while obeying the **Dual-Ledger Firewall** (`AGENTS.md`)—all visual and acoustic rendering lives strictly inside **Ledger 2** as a read-only projection $\pi_{\text{ro}}(S_t)$ of Ledger 1's `WitnessLedger` and `checkpoint_rules` state.

### 1.1 Mapping `ndh-game-dev-kit` Math Toys to Desk Primitives

| `ndh-game-dev-kit` Module | Retro-Soviet Desk & Mimeograph Function | Deterministic `Q16.16` Mechanism |
| :--- | :--- | :--- |
| **`10-clut8-bayer-relief`** | **Phosphor CRT & Stamped Ink Relief:** Renders stamped visa seals (*APPROVED* / *DETAINED*), paper grain, and low-res witness portraits in a strict 256-color bank (`CLUT8`) using $4 \times 4$ ordered Bayer matrices and height-map relief ($\nabla H \cdot \vec{L}$). | Eliminates modern anti-aliased UI gloss via integer threshold dithering; ink emboss depth scales with `checkpoint_rules` violation count. |
| **`09-causal-ca-popcount`** | **Mimeograph Ink Bleed & Static Grain:** Simulates subtle spirit-duplicator drum streaks and CRT scanline drift during idle periods without triggering photosensitivity hazards. | Alternating 18-bit outer-totalistic Moore cellular automata bounded by an 8-frame Hamming-weight trail (`POPCOUNT_8`) to prevent stroboscopic flicker. |
| **`11-light-oil-orbital-swarms`** | **Desk Lamp Oil & Curfew Pressure:** Models physical session pacing during extended dossier audits—the desk lamp dims as bureaucratic review drags on, while redacted margins swarm around the focal text. | Coupled `Q16.16` linear fuel decay ($F_{t+1} = \max(0, F_t - \lambda_{\text{decay}})$) driving tangential-radial boid offsets around the active dossier field. |
| **`07-sensory-regulation-envelope`** | **Acoustic & Visual Safety Envelope:** Guarantees that mechanical teleprinter clicks, stamp thuds, and CRT hum never exceed safe sensory thresholds. | Hard low-pass WebAudio clamp ($\le 850\text{ Hz}$), zero screen-shake on stamp impact, and locked zero-strobe frame luminance deltas. |
| **`08-nonvisual-spatial-bridge`** | **Teleprinter Braille & Screen-Reader Parity:** Translates sheaf contradiction tension ($H^1$ gaps) and stamp verdicts into non-visual output. | Emits `aria-live="polite"` teleprinter bulletins and 5-cell Unicode Braille tension bars (`U+2800`–`U+28FF`) synchronized with Ledger 1 receipts. |

---

## 2. Empirical Tokenizer Basis Calibration (`calibrate_basis.mjs`)

Hardcoding vocabulary token IDs breaks across model families because Byte-Pair Encoding (BPE) vocabularies assign distinct integer indices to identical strings—and split leading-space variants (`"UNESTABLISHED"` vs. `" UNESTABLISHED"` vs. `"[UNESTABLISHED]"`).

### 2.1 Subword Prefix Resolution & Aitchison Zero-Sum Centering

Given a local `tokenizer.json` file (`0 B` network access), the calibration compiler extracts exact subword sequences for four lexical sets:

1. **Archivist Anchors ($\mathcal{V}_{\text{arch}}$):** Literal evidentiary markers (`"UNESTABLISHED"`, `"REDACTED"`, `"corroborated"`, `"discrepancy"`, `"verbatim"`, `"witness"`), boosted by $+\beta_{\text{arch}}$ in `ARCHIVIST` mode.
2. **Deadpan Samizdat Anchors ($\mathcal{V}_{\text{sam}}$):** Bureaucratic irony markers (`"circular"`, `"directive"`, `"pursuant"`, `"irregularity"`, `"form"`, `"stamp"`, `"provisional"`), boosted by $+\beta_{\text{sam}}$ in `SAMIZDAT` mode.
3. **Speculative Filler ($\mathcal{V}_{\text{spec}}$):** Hedging or fabrication verbs (`"perhaps"`, `"probably"`, `"likely"`, `"maybe"`, `"appears"`, `"suggests"`), masked to `-100` in `ARCHIVIST` mode whenever `UNESTABLISHED` fields or $H^1$ contradictions exist.
4. **RLHF Platitude Traps ($\mathcal{V}_{\text{plat}}$):** Corporate assistant boilerplate (`"certainly"`, `"happy"`, `"delighted"`, `"importantly"`, `"delve"`, `"tapestry"`), masked to `-100` across both modes.

To prevent additive logit shifts from distorting base token entropy, positive channel weights undergo **Aitchison centered log-ratio (`clr`) normalization** prior to export:

$$\tilde{w}_i = w_i - \frac{1}{|\mathcal{V}_{\text{active}}|} \sum_{j \in \mathcal{V}_{\text{active}}} w_j$$

### 2.2 Multi-Token Boundary Safety Rule

In BPE tokenizers (such as Qwen-2.5's 151,936-token vocabulary or Llama-3's 128,256-token vocabulary), multi-character words frequently decompose into multiple subword tokens (e.g., `UNESTABLISHED` $\to$ `["UN", "EST", "ABL", "ISHED"]`). Assigning `-100` to common prefix subwords like `"UN"` or `"pro"` would catastrophically ban valid words (*"until"*, *"protect"*). Therefore, the calibration compiler enforces a strict **single-token isolation invariant**:

- Single-token lexical matches receive direct scalar entries in `logit_bias`.
- Multi-token words are routed exclusively to `banned_sequences` (prefix-trie masking) rather than unigram `logit_bias`, preserving collateral vocabulary integrity.

---

## 3. Falsifiable Engineering Benchmarks (`node --test`)

Every calibrated basis artifact (`models/calibrated_basis.json`) must pass four automated, deterministic verification benchmarks before deployment:

| Benchmark ID | Hypothesis Tested | Deterministic Procedure | Falsifiable Pass Criterion |
| :--- | :--- | :--- | :--- |
| **`BM-CAL-01` Prefix Isolation** | Negative logit masks do not censor benign common words via shared BPE prefixes | Compile basis from target `tokenizer.json` and check all `-100` token IDs against a 500-word benign English/legal whitelist | **0 collisions:** No token ID in `logit_bias == -100` decodes to a prefix subword of length $< 4$ characters |
| **`BM-CAL-02` Zero-Sum `clr` Balance** | Positive steering weights preserve mean logit baseline without uncalibrated drift | Sum all non-masked (`> -100`) weights in `ARCHIVIST` and `SAMIZDAT` channels | $\left|\sum_{v \notin \mathcal{M}} \text{logit\_bias}[v]\right| \le 10^{-3}$ across all steering gain regimes |
| **`BM-CAL-03` Cross-Family Determinism** | Identical `tokenizer.json` input yields bit-exact basis JSON across ARM64/x86_64 | Run `calibrate_basis.mjs` twice on identical `tokenizer.json` and hash output with SHA-256 | Terminal SHA-256 digests match identically (`0-ULP` parity, `FP_OPS = 0` in receipt check) |
| **`BM-CAL-04` Loopback Inference Parity** | Calibrated `logit_bias` measurably shifts local `0.5B`–`8B` output distribution offline | Send identical witness prompt with $H^1 > 0$ to `127.0.0.1:11434` under `ARCHIVIST` vs. `SAMIZDAT` basis | `ARCHIVIST` output contains zero `speculativeTokens` and emits `[UNESTABLISHED]`; `SAMIZDAT` shifts lexical register without cloud egress |
