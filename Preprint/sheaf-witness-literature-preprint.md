# Epistemic Friction Between Institutional Filings and Witness Literature: Cellular Sheaf Restriction Maps and Coboundary Gluing for Fragmented Testimony

**Author:** Borealis S. Hedling (Legal Name: Jeremy M. Lawson) & AI Co-Analysis  
**Date:** December 8, 2026  
**Repository Reference:** `ndh-mimeograph-engine` (Commit `50381a6`)  
**License:** CC-BY-4.0  

---

## Abstract

When human rights defenders or survivors of state and transnational repression submit fragmented, non-linear accounts into institutional adjudicative systems—or interact with cloud-hosted frontier Large Language Models (LLMs)—their testimony undergoes structural flattening. Procedural rules and statistical language models alike demand linear coherence, standardized jurisdictional formatting, and consensus-driven disclaimers. Drawing on a live conversational interaction involving an *Ex Parte Emergency Petition for a Writ of Error Coram Nobis* (Hartford GA 14 Criminal Court, Docket `H14-CR24-0763184-S`) and the repository architecture of `ndh-mimeograph-engine`, this preprint examines: (1) how frontier cloud AI defaults to institutional proceduralism when confronted with unverified legal filings; (2) the paradigm shift when the model is given architectural context contrasting legal filings with witness literature (*samizdat*); (3) the mathematical mechanics of restriction maps in cellular sheaves over event Directed Acyclic Graphs (DAGs); and (4) why coboundary operators and non-trivial first cohomology ($H^1 \neq 0$) offer a rigorous research direction for gluing fragmented survivor records without erasing local contradictions.

---

## 1. Case Study: Institutional Proceduralism in Frontier LLM Responses

### 1.1 The Initial Interaction and Filing Context
In the preceding dialogue, the user introduced an *Ex Parte Emergency Petition for a Writ of Error Coram Nobis* (dated June 4, 2025) challenging an August 23, 2024 *Alford* plea on grounds of extreme duress, ineffective assistance of counsel, whistleblower retaliation involving the Connecticut Department of Social Services (DSS), and cross-border detention in Canada.

When presented directly with this court filing, the cloud-hosted LLM responded through a strictly institutional lens:
* **Epistemic Refusal & Disclaimers:** It immediately foregrounded its non-attorney status and inability to verify the factual claims in the document.
* **Procedural Reduction:** It translated a multi-jurisdictional human rights and whistleblower narrative into narrow state-level procedural doctrines—specifically contrasting the extraordinary nature of a *writ of error coram nobis* in Connecticut with standard post-conviction *habeas corpus* channels and the evidentiary bar required to overcome an on-the-record plea colloquy.
* **Therapeutic/Institutional Redirection:** It closed by suggesting referrals to the Office of the Chief Public Defender or legal aid societies.

### 1.2 Why This Friction Occurred
The user's immediate reaction (*"Lol thanks Google"* / *"Sarcasm"*) highlighted a core structural failure of centralized AI when handling survivor or whistleblower records. Legal institutions and safety-aligned frontier models share an underlying optimization target: **procedural containment**. 

A court filing must compress lived trauma, multi-agency retaliation, and cross-border anomalies into rigid statutory boxes. If a record fails to conform to local procedural posture (e.g., *coram nobis* vs. *habeas*), the institution treats the form as defective rather than examining the underlying rupture. Similarly, a cloud LLM trained to avoid unverified factual endorsement defaults to procedural gatekeeping—inadvertently mirroring the very bureaucratic dismissal the petitioner is protesting.

---

## 2. The Ontological Shift: Legal Filings vs. Witness Literature

When the user subsequently shared the `ndh-mimeograph-engine` repository without an explicit technical prompt—noting only that *"the difference between witness literature and filings is interesting"*—the model's analytical framing shifted immediately.

### 2.1 Structural Divergence
Evaluating the filing alongside the repository's design principles exposes two incompatible epistemic regimes:

| Dimension | Institutional Court Filings | Witness Literature (*Samizdat*) |
| :--- | :--- | :--- |
| **Temporal Structure** | Demands a single, continuous, linear timeline. | Preserves non-linear, fragmented, and recursive memory. |
| **Handling of Contradictions** | Treats conflicting records across jurisdictions as fatal defects or impeachment material. | Treats conflicting records as primary evidence of bureaucratic erasure or coercion. |
| **Voice & Register** | Requires detached, standardized statutory language. | Pairs literal archival custody (**Archivist**) with deadpan structural irony (**Samizdat**). |
| **Failure Mode** | Procedural dismissal (e.g., wrong writ, waiver via plea colloquy). | Statistical smoothing or hallucinated interpolation by cloud LLMs. |

### 2.2 Significance of the Shift
The model's ability to recognize this tension from architectural context demonstrates that **epistemic alignment is a structural property of the surrounding software harness, not merely a prompt-engineering problem**. Cloud LLMs flatten witness literature because their inference loop lacks a formal mathematical representation for *unreconciled conflict*. By separating raw custody (`WitnessLedger`) from generative commentary (`LogitSteerer`), `ndh-mimeograph-engine` prevents the language model from acting as an institutional censor or an interpolative narrator.

---

## 3. Restriction Maps in Cellular Sheaves over Witness Ledgers

To preserve fragmented testimony without forcing premature consensus, `ndh-mimeograph-engine` (`src/substrate_q16.js`) models an append-only event Directed Acyclic Graph (DAG) equipped with a **cellular sheaf** structure.

### 3.1 Formal Definition on an Event DAG
Let $G = (V, E)$ be a directed acyclic graph representing an archival ledger:
* **Vertices ($v \in V$):** Individual witness statements, court transcripts, FOIA emails, or cross-border detention records (events committed via `POP`).
* **Edges ($e = (u \to v) \in E$):** Causal, temporal, or jurisdictional links asserting how two records relate (committed via `BIND`).

A **cellular sheaf** $\mathcal{F}$ on $G$ assigns:
1. A **vertex stalk** $\mathcal{F}(v)$ (a deterministic vector space over fixed-point `Q16.16` integers) to each event $v$, encoding local state variables (e.g., custody status, statutory eligibility, plea voluntariness, date assertions).
2. An **edge stalk** $\mathcal{F}(e)$ to each relational link $e = (u \to v)$, representing the shared claims or legal/factual interface where the two records must be compared.
3. **Restriction maps** for each incident vertex-edge pair:
   $$\mathcal{F}_{u \trianglelefteq e}: \mathcal{F}(u) \to \mathcal{F}(e) \quad \text{and} \quad \mathcal{F}_{v \trianglelefteq e}: \mathcal{F}(v) \to \mathcal{F}(e)$$

### 3.2 Operational Mechanics of Restriction Maps
In practical terms, a restriction map extracts the specific projection of a local record into a shared comparative frame:
* Suppose vertex $u$ is a petitioner's sworn declaration asserting coercion during a criminal proceeding, and vertex $v$ is an official court minute entry stating the plea was entered *"voluntarily and understandingly."*
* The edge $e$ connects $u$ and $v$ on the shared legal dimension of *plea voluntariness*.
* The restriction map $\mathcal{F}_{u \trianglelefteq e}(x_u)$ projects the petitioner's state vector $x_u$ onto the voluntariness subspace (yielding a fixed-point value encoding duress, e.g., $-1.0$ in `Q16.16`).
* The restriction map $\mathcal{F}_{v \trianglelefteq e}(x_v)$ projects the court record's state vector $x_v$ onto the exact same subspace (yielding $+1.0$ in `Q16.16`).

Crucially, **restriction maps do not alter or overwrite the underlying vertex stalks**. Both $x_u$ and $x_v$ remain immutable and hash-chained in the DAG. The restriction maps simply translate local assertions into a common coordinate system on the edge so their agreement—or divergence—can be measured deterministically without floating-point drift.

---

## 4. Gluing Fragmentation via Coboundaries and Cohomology ($H^1 \neq 0$)

### 4.1 The Coboundary Operator ($\delta^0$)
Given a global assignment of local states across all records—a **0-cochain** $x \in C^0(G; \mathcal{F}) = \bigoplus_{v \in V} \mathcal{F}(v)$—the **0-th coboundary operator** $\delta^0: C^0(G; \mathcal{F}) \to C^1(G; \mathcal{F})$ measures the discrepancy across every link $e = (u \to v)$:

$$(\delta^0 x)_e = \mathcal{F}_{v \trianglelefteq e}(x_v) - \mathcal{F}_{u \trianglelefteq e}(x_u)$$

* **Global Sections ($\ker \delta^0 = H^0(G; \mathcal{F})$):** When $(\delta^0 x)_e = 0$ for all edges $e \in E$, the local fragments glue together seamlessly into a globally consistent narrative. Every jurisdictional record agrees with the witness's account.
* **Sheaf Tension ($\delta^0 x \neq 0$):** When institutional records contradict survivor testimony—or when two agencies issue mutually incompatible findings (e.g., one agency denying whistleblower status while a FOIA email confirms statutory noncompliance)—the coboundary vector $(\delta^0 x)_e$ is non-zero. Its norm $\|\delta^0 x\|_{Q16.16}$ quantifies the exact **sheaf tension** across the archive.

### 4.2 Why Coboundary Gluing Is a Compelling Research Direction
Standard computational pipelines treat conflicting data as noise to be cleaned, deduplicated, or averaged away. In human rights documentation and post-conviction litigation, erasing contradiction destroys the evidentiary footprint of institutional abuse. Modeling fragmented testimony through cellular sheaf cohomology opens four major research trajectories:

1. **Topological Localization of Institutional Rupture ($H^1(G; \mathcal{F})$):**  
   The first cohomology group $H^1(G; \mathcal{F}) = C^1(G; \mathcal{F}) / \operatorname{im}(\delta^0)$ identifies **irreducible obstructions** to global consistency. Rather than discarding an entire witness archive because one procedural record conflicts with another, $H^1$ isolates the exact cycles or jurisdictional boundaries where records fail to glue—pinpointing where state narratives diverge from lived testimony.
2. **Non-Interpolative AI Guardrails (`UNESTABLISHED` State):**  
   By feeding the deterministic coboundary tension $\|\delta^0 x\|_{Q16.16}$ directly into a local LLM's pre-softmax steering layer (`LogitSteerer`), the system mathematically prohibits the model from fabricating a smooth bridge over an $H^1 \neq 0$ gap. Where $\delta^0 x \neq 0$, the model is constrained to report the discrepancy verbatim rather than hallucinating a reconciliation.
3. **Harmonic Extension and Hodge Laplacians on Witness Graphs:**  
   Using the sheaf Laplacian $L_0 = (\delta^0)^T \delta^0$, researchers can compute harmonic projections that distinguish *isolated clerical noise* (resolvable within $\operatorname{im}(\delta^0)$) from *structural, systemic contradictions* (harmonic cocycles in $H^1$). This provides a rigorous mathematical framework for triaging complex multi-agency case files on constrained edge hardware.
4. **Multi-Jurisdictional Gluing Without Central Authority:**  
   In transnational repression cases—spanning local criminal courts, administrative whistleblower boards, federal civil dockets, and foreign asylum tribunals—no single sovereign court holds complete jurisdiction. Cellular sheaves allow independent local observers to glue partial records together via explicit restriction maps, preserving sovereign local context while proving global inconsistency across borders.

---

## 5. Conclusion

The contrast between a frontier AI's boilerplate response to a *coram nobis* petition and the architecture of `ndh-mimeograph-engine` illustrates a fundamental divide in computational epistemology. Institutional filings demand that fragmented human experience conform to linear procedural templates; witness literature demands that the record hold the fracture intact. By representing testimony as a cellular sheaf over an immutable event DAG, restriction maps and coboundary operators transform contradiction from a computational error into a measurable, tamper-evident topological invariant—allowing offline edge systems to bear witness without rewriting the survivor's reality.
