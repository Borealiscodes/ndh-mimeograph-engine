# ⚠️ Under Construction — Exploratory Prototype (Not Yet Field-Tested Externally)

# ndh-mimeograph-engine

> **Air-gapped witness literature preservation, satirical samizdat generation, and procedural counter-bureaucracy for constrained edge hardware.**

`ndh-mimeograph-engine` unifies deterministic fixed-point state tracking (`Q16.16`), non-interpolating event custody, procedural checkpoint simulations, and pre-softmax logit steering into a zero-dependency local toolkit runnable on ARM64 tablets (Termux), laptops, and offline workstations.

# canonical anchors 

Hedling, B. S. (2026). The Duplicating Machine in the Cellar and the Pocket Tablet: Witness Literature, the White Rose Lineage, and Interactive Counter-Bureaucracy (ndh-mimeograph-engine). Zenodo. https://doi.org/10.5281/zenodo.24559549

Hedling, B. S. (2026). Preprint 09: Social-Contract Breach, Unilateral Deed Poll as Legal Instrument and Witness Literature, and Epistemic Authority Bias — From Filártiga (Hostis Humani Generis) to Statutory Hostage Protection (With Primary Deed Poll Instruments). Zenodo. https://doi.org/10.5281/zenodo.24717737

Hedling, B. S. (2026). Epistemic Friction Between Institutional Filings and Witness Literature: Cellular Sheaf Restriction Maps, Coboundary Gluing (\(H^1 \neq 0\)), and Primary Multi-Jurisdictional Archival Dossier (2024–2026). Zenodo. https://doi.org/10.5281/zenodo.24980238

Hedling, B. S. (2026). Parametric Interpolation, Epistemic Misrecognition, and the Necessity of Human-in-the-Loop Sovereignty: A Mechanistic Interpretability Self-Audit of Synthetic Synthesis Failures Using Specimens A and B. Zenodo. https://doi.org/10.5281/zenodo.24564314

---

## 🟢 Verified CI Baseline (`commit 50381a6` · Run #47716330326)

* **Cold-Environment Deterministic Suite (`env -i ... node --test`):** **7 / 7 Benchmarks Passing** (`BM-CAL-01`, `BM-CAL-02`, `BM-CAL-03`, `BM-SOV-02`, `WitnessLedger` $H^1$ preservation, `LogitSteerer` `ARCHIVIST` guard, and `0 B` loopback egress lock).
* **Edge Sovereignty & Footprint Gate (`scripts/ci_audit.mjs`):** Verified zero external `npm` dependencies, `< 1.0 MB` total storage footprint (`BM-SOV-04`), `aria-live="polite"` non-visual teleprinter parity (Module 08), and `<= 850 Hz` WebAudio sensory clamping (Module 07).
* **Active Phase-2 Modules Populated:** `src/mimeograph_render.js` (self-contained offline HTML zine/dossier compiler) and `src/llm_bridge.js` (loopback-locked `Ollama` / `llama-server` inference bridge) are now implemented in `src/` and awaiting server route wiring and dedicated benchmark tests.

---

## Why This Matters: Conscience, Lived Uniqueness, and the Echoes of Structural Cruelty

"Stand up for what you believe in even if you are standing alone”
― Sophie Scholl

> *"The real damage is done by those millions who want to 'survive.' The honest men who just want to be left in peace. Those who don’t want their little lives disturbed by anything bigger than themselves. Those with no sides and no causes. Those who won’t take measure of their own strength, for fear of antagonizing their own weakness. Those who don’t like to make waves—or enemies. Those for whom freedom, honour, truth, and principles are only literature. Those who live small, mate small, die small. It’s the reductionist approach to life: if you keep it small, you’ll keep it under control. If you don’t make any noise, the bogeyman won’t find you. But it’s all an illusion, because they die too, those people who roll up their spirits into tiny little balls so as to be safe. Safe?! From what? Life is always on the edge of death; narrow streets lead to the same place as wide avenues, and a little candle burns itself out just like a flaming torch does. I choose my own way to burn.”*  
> — **Sophie Scholl** (*Die Weiße Rose*, Munich, 1942–1943)

Every atrocity is historically distinct, and every survivor’s lived experience is singular—never interchangeable, never reducible to a template. Yet across eras and borders, **the structural mechanisms that insulate human cruelty from accountability persistently echo**: official registries that erase names, polite administrative language that makes persecution look routine, and systems that reward quiet compliance over moral clarity.

In the winter of 1942–1943, **Sophie Scholl**, her brother Hans, and their friends in **The White Rose** (*Die Weiße Rose*) hand-cranked a Gestetner duplicating machine in a Munich cellar because every official press, university lectern, and state ledger had surrendered to convenient complicity. Sophie’s deepest conviction was that **conscience cannot be delegated to an institution, a uniform, or a crowd**—and that when official paperwork is engineered to normalize cruelty, plain truth-telling becomes an act of survival. Their leaflets paired two human necessities: **unvarnished, literal witness testimony** naming crimes that state bureaucracy erased, and **incisive, deadpan irony** exposing the moral hollowness of official decrees.

Modern transnational repression—whether overt through Interpol Red Notice abuse, silent passport revocations, indefinite "administrative security holds," and commercial spyware, or quieter through withholding medical care, pathologizing the witness, and weaponizing asylum and protection proceedings as tools of coercion—is never a single uniform script, and every case is distinct. Yet across these varied tactics, a familiar structural rhythm echoes: wearing individuals down until their lived reality vanishes behind facially routine forms and clinical or procedural labels. Against that machinery, relying on cloud-hosted frontier AI reproduces the exact trap Sophie warned against—delegating human witness to centralized gatekeepers that log queries, enforce shifting corporate refusals, and flatten singular, fragmented pain into confident, generic summaries. When trauma is non-linear or records conflict across borders, an AI that guesses missing details to sound helpful—or smooths over contradictions to look orderly—erases the human truth of the person who lived it.


`ndh-mimeograph-engine` treats a small, ungated open-weight model (`0.5B`–`8B`) on an offline pocket device not as an oracle or an authority, but as a **modern cellar duplicating machine** accountable to human conscience:
1. **Refusal to Fabricate (`UNESTABLISHED`):** Just as conscience refuses to sign off on a comfortable lie, the ledger preserves what is missing, redacted, or contradicted across jurisdictions ($H^1 \neq 0$) verbatim—protecting the singularity of a witness's account rather than filling silence with statistical invention.
2. **Separation of Witness and Satire:** Logit steering keeps the grave, literal **Archivist** register distinct from the deadpan **Samizdat** register so human testimony remains inviolate while bureaucratic absurdity can still be exposed without tripping corporate platitude filters.
3. **Why Exploratory Prototypes Matter:** Sophie Scholl did not wait for a safe, institutional apparatus before printing; she used what could fit in a suitcase and run without permission. Building zero-dependency, offline-verifiable prototypes on modest consumer hardware proves that tools for memory, accessibility, and moral witness do not require venture-scale infrastructure or corporate permission to exist.

---

---

## Core Architectural Principles

1. **Zero Cloud Egress (`0 B`):** Runs 100% offline. Connects strictly to loopback inference servers (`127.0.0.1:11434` for Ollama or `127.0.0.1:8080` for `llama.cpp`) with runtime host assertions.
2. **Non-Interpolation (`UNESTABLISHED` Guard):** Fragmented, non-linear survivor testimony is stored in an append-only event DAG with cellular sheaf consistency checks ($H^1$ gap tracking).
3. **Dual-Mode Logit Steering (`0.5B`–`8B` Local Weights):** Uses centered log-ratio (`clr`) normalization and pre-softmax masks to switch small quantized models cleanly between **`ARCHIVIST`** (`T = 0.15`, speculation masked) and **`SAMIZDAT`** (`T = 0.72`, bureaucratic mirror).
4. **Playable Counter-Bureaucracy:** Evaluates shifting statutory rules and arbitrary administrative holds (`Papers, Please`-style procedural loops) directly against deterministic integer state.

---

## Module Map

| File | Upstream Lineage | Status & Responsibility |
| :--- | :--- | :--- |
| `src/substrate_q16.js` | `ndh-kin-bridge` & `spherepop-kernel` | **Verified (7/7):** `Q16.16` integer arithmetic, SHA-256 hash-chained event DAG (`POP`/`BIND`/`REFUSE`), and $H^1$ contradiction preservation. |
| `src/checkpoint_rules.js` | `invariant-logic-engine` & `ndh-game-dev-kit` | **Verified (7/7):** Deterministic rule evaluation for shifting visa/consular/border holds. |
| `src/logit_steerer.js` | `epistemic-substrate-lab` | **Verified (7/7):** Pre-softmax Aitchison `clr` centering and `ARCHIVIST` ↔ `SAMIZDAT` logit mask compilation. |
| `src/mimeograph_render.js` | `ndh-game-dev-kit` | **Populated (Pending Route/Test Wiring):** Compiles `WitnessLedger` DAG records and directive verdicts into zero-external-asset, XSS-escaped HTML zines/dossiers with SHA-256 receipts. |
| `src/llm_bridge.js` | `epistemic-substrate-lab` & `edge-sovereign-audit` | **Populated (Pending Route/Test Wiring):** Loopback-locked `fetch()` client for `Ollama` (`/api/generate`) and `llama.cpp` (`/completion`) with `AbortSignal.timeout()` and post-generation sequence auditing. |
| `src/server.js` | `edge-sovereign-audit` | **Active (`127.0.0.1:8820`):** Loopback-locked HTTP server serving `index.html` and `/api/record`. |
| `scripts/extract_gguf_vocab.mjs` | `edge-sovereign-audit` | **Verified (`BM-SOV-02`):** Zero-dependency binary `DataView` parser extracting `tokenizer.ggml.tokens` directly from `.gguf` v2/v3 headers. |
| `scripts/calibrate_basis.mjs` | `epistemic-substrate-lab` | **Verified (`BM-CAL-01..03`):** Account-free BPE calibration compiler with prefix-collision protection and SHA-256 receipts. |

---

## Next Session Checklist: Pending Wiring & Tests

Before marking `mimeograph_render.js` and `llm_bridge.js` verified in CI, complete these exact integrations:

1. **Wire Routes in `src/server.js`:**
   * Import `renderMimeographHtml` from `./mimeograph_render.js` and expose `POST /api/export` returning downloadable self-contained HTML zine bundles (`Content-Type: text/html`).
   * Import `queryLocalSteeredModel` from `./llm_bridge.js` and expose `POST /api/generate` passing `ledger.totalSheafTensionQ16()` and the active `calibrated_basis.json` while keeping `WitnessLedger` strictly read-only.
   * Add a **"Generate Steered Commentary"** and **"Export Offline Zine"** button pair to `index.html`.
2. **Add Phase-2 Benchmarks to `test/invariants.test.js`:**
   * **`BM-REN-01` (Offline Self-Containment & XSS Guard):** Assert that `renderMimeographHtml()` escapes `<script>` payloads verbatim, embeds the terminal `ledger.headHash`, and contains zero external `http://` or `https://` URLs.
   * **`BM-LLM-01` (Egress & Read-Only Ledger Lock):** Assert via mock `fetchImpl` that `queryLocalSteeredModel()` blocks non-loopback endpoints prior to network dispatch, detects `bannedSequencesText` violations, and leaves `WitnessLedger.headHash` completely unchanged.

---

## Honest Limits of Current Benchmarks & Research Trajectories

To maintain strict epistemic honesty, users and contributors must treat the current green CI badge as **structural verification only**, not empirical proof of field readiness:

1. **Synthetic Fixtures vs. Live Weights (`BM-CAL-04` Unexecuted):** Current CI tests verify BPE prefix isolation (`BM-CAL-01`) and GGUF header parsing (`BM-SOV-02`) against synthetic fixtures in `0 B` network environments. Hardware-in-the-loop inference benchmarks across live quantized weights (`Qwen2.5-0.5B-Instruct`, `Pythia-1.4B`) on physical ARM64 Termux devices remain an active next trajectory.
2. **Single-Token `logit_bias` vs. Subword Decomposition:** Standard `logit_bias` maps operate on single token IDs. Multi-token words (such as `UNESTABLISHED`) currently rely on prompt directives plus post-generation regex auditing (`bannedSequencesText`) rather than full stateful prefix-trie constrained decoding inside the sampler loop.
3. **Static Bureaucratic Rules vs. Dynamic Multi-Turn Campaigns:** `src/checkpoint_rules.js` currently evaluates stateless single-turn directives (`DIR-402`, `DIR-409`). Multi-day shifting rulebooks, resource scarcity (`11-light-oil-orbital-swarms`), and persistent SQLite/file-backed session saves remain unimplemented.
4. **Operational Security Is Not Solved by Code Alone:** A `0 B` egress guarantee inside Node.js does not protect an operator if the host OS is compromised by kernel-level spyware, unencrypted swap partitions, or physical device seizure. Software invariants must be paired with OS-level full-disk encryption, airplane-mode discipline, and physical operational security.

---

## Quickstart (Termux / Linux / macOS / Windows)

```bash
# 1. Run deterministic invariant tests (Node.js 20+, zero npm install)
node --test

# 2. Run zero-dependency footprint (< 1 MB) & accessibility audit
node scripts/ci_audit.mjs

# 3. Calibrate steering basis directly from a local ungated .gguf model
node scripts/calibrate_basis.mjs ./models/qwen2.5-0.5b-instruct-q4_k_m.gguf ./models/calibrated_basis.json

# 4. Launch the offline checkpoint desk at http://127.0.0.1:8820
node src/server.js
```

---

## License

Code released under the **MIT License**. Preprints, archival schemas, and documentation released under **CC-BY-4.0**.
