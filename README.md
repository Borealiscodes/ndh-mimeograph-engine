# ⚠️ Under Construction not tested yet internally or externally

# ndh-mimeograph-engine

> **Air-gapped witness literature preservation, satirical samizdat generation, and procedural counter-bureaucracy for constrained edge hardware.**

`ndh-mimeograph-engine` unifies deterministic fixed-point state tracking (`Q16.16`), non-interpolating event custody, procedural checkpoint simulations, and pre-softmax logit steering into a zero-dependency local toolkit runnable on ARM64 tablets (Termux), laptops, and offline workstations.

---

## Core Architectural Principles

1. **Zero Cloud Egress (`0 B`):** Runs 100% offline. Connects strictly to loopback inference servers (`127.0.0.1:11434` for Ollama or `127.0.0.1:8080` for `llama.cpp`) with runtime host assertions.
2. **Non-Interpolation (`UNESTABLISHED` Guard):** Fragmented, non-linear survivor testimony is stored in an append-only event DAG with cellular sheaf consistency checks ($H^1$ gap tracking). Missing dates, contradictory jurisdictions, or redactions are preserved verbatim—never smoothed over by LLM guessing.
3. **Dual-Mode Logit Steering (`0.5B`–`8B` Local Weights):** Uses centered log-ratio (`clr`) normalization and planar `SO(k)` steering vectors to switch small quantized models cleanly between:
   * **`ARCHIVIST` Mode:** Grave, literal, evidentiary witness formatting (low temperature, strict `UNESTABLISHED` token masking).
   * **`SAMIZDAT` Mode:** Deadpan satirical inversion exposing bureaucratic absurdity without tripping generic RLHF refusal/platitude loops.
4. **Playable Counter-Bureaucracy:** Evaluates shifting statutory rules and arbitrary administrative holds (`Papers, Please`-style procedural loops) directly against deterministic integer state.

---

## Quickstart (Termux / Linux / macOS / Windows)

### Prerequisites
* **Node.js 20+** (zero `npm install` packages required)
* *(Optional)* Local LLM runner bound to localhost (`ollama serve` or `llama-server`) with an ungated lightweight model (e.g., `qwen2.5:0.5b`, `qwen2.5:1.5b`, or `pythia-1.4b`).

### 1. Run Deterministic Invariant Tests
```bash
node --test
```

### 2. Launch the Local Workbench
```bash
node src/server.js
# Opens local desk interface at http://127.0.0.1:8820
```

---

## Module Map

| File | Upstream Lineage | Responsibility |
| :--- | :--- | :--- |
| `src/substrate_q16.js` | `ndh-kin-bridge` & `spherepop-kernel` | `Q16.16` integer arithmetic, SHA-256 hash-chained event DAG (`POP`/`BIND`/`REFUSE`), and $H^1$ contradiction preservation. |
| `src/checkpoint_rules.js` | `invariant-logic-engine` & `ndh-game-dev-kit` | Deterministic rule evaluation for shifting visa/consular/border holds. |
| `src/logit_steerer.js` | `epistemic-substrate-lab` | Pre-softmax Aitchison `clr` centering, `SO(k)` mode rotation (`ARCHIVIST` ↔ `SAMIZDAT`), and `UNESTABLISHED` logit masks. |
| `src/mimeograph_render.js` | `ndh-game-dev-kit` | Compiles verified DAG records or interactive desk transcripts into printable `< 1 MB` self-contained HTML/text zines. |
| `src/server.js` | `edge-sovereign-audit` | Loopback-locked HTTP server enforcing `ALLOWED_LOOPBACK_HOSTS` (`127.0.0.1`, `localhost`, `[::1]`). |

---

## License
Code released under the **MIT License**. Documentation and archival templates released under **CC-BY-4.0**.
