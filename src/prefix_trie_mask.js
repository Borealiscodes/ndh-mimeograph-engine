// src/prefix_trie_mask.js
// Zero-dependency BPE Subword Prefix-Trie Masker (ES2022, FP_OPS = 0)
// Unifies ndh-kin-bridge Trajectory #3 & ndh-mimeograph-engine Limit #2

export class SubwordPrefixTrieMasker {
  /**
   * @param {string[]} vocab - Array of token strings indexed by token ID (from extract_gguf_vocab.mjs)
   * @param {string[]} bannedPhrases - Forbidden multi-token strings (e.g., ["UNESTABLISHED", "I feel"])
   * @param {object} [options]
   * @param {boolean} [options.caseInsensitive=true]
   * @param {number} [options.banBias=-100] - Pre-softmax logit bias (-100 acts as -Infinity in llama.cpp/Ollama)
   */
  constructor(vocab, bannedPhrases, options = {}) {
    this.caseInsensitive = options.caseInsensitive ?? true;
    this.banBias = options.banBias ?? -100;

    // Normalize GGUF BPE space markers (Ġ = U+0120, ▁ = U+2581) to standard ASCII space
    this.vocab = vocab.map((tok) => this._normalizeToken(tok));

    // Build character-level Trie + Aho-Corasick failure links
    this.nodes = [{ next: new Map(), fail: 0, isTerminal: false }];
    for (const phrase of bannedPhrases) {
      if (phrase && phrase.length > 0) {
        this._insertPhrase(this._normalizeText(phrase));
      }
    }
    this._buildFailureLinks();

    // Active automaton state (node index in this.nodes)
    this.currentState = 0;
  }

  _normalizeToken(tok) {
    if (typeof tok !== "string") return "";
    const replaced = tok.replace(/[\u0120\u2581]/g, " ");
    return this.caseInsensitive ? replaced.toLowerCase() : replaced;
  }

  _normalizeText(str) {
    return this.caseInsensitive ? str.toLowerCase() : str;
  }

  _insertPhrase(phrase) {
    let state = 0;
    for (let i = 0; i < phrase.length; i++) {
      const ch = phrase[i];
      if (!this.nodes[state].next.has(ch)) {
        this.nodes[state].next.set(ch, this.nodes.length);
        this.nodes.push({ next: new Map(), fail: 0, isTerminal: false });
      }
      state = this.nodes[state].next.get(ch);
    }
    this.nodes[state].isTerminal = true;
  }

  _buildFailureLinks() {
    const queue = [];
    for (const [, nextState] of this.nodes[0].next) {
      this.nodes[nextState].fail = 0;
      queue.push(nextState);
    }

    while (queue.length > 0) {
      const curr = queue.shift();
      for (const [ch, target] of this.nodes[curr].next) {
        queue.push(target);
        let fallback = this.nodes[curr].fail;
        while (fallback !== 0 && !this.nodes[fallback].next.has(ch)) {
          fallback = this.nodes[fallback].fail;
        }
        const failState = this.nodes[fallback].next.get(ch) ?? 0;
        this.nodes[target].fail = failState;
        if (this.nodes[failState].isTerminal) {
          this.nodes[target].isTerminal = true;
        }
      }
    }
  }

  /**
   * Simulates feeding a single token string from a given automaton state.
   * Returns { nextState, matchedTerminal }.
   */
  _stepTokenFromState(startState, tokenStr) {
    let state = startState;
    for (let i = 0; i < tokenStr.length; i++) {
      const ch = tokenStr[i];
      while (state !== 0 && !this.nodes[state].next.has(ch)) {
        state = this.nodes[state].fail;
      }
      state = this.nodes[state].next.get(ch) ?? 0;
      if (this.nodes[state].isTerminal) {
        return { nextState: state, matchedTerminal: true };
      }
    }
    return { nextState: state, matchedTerminal: false };
  }

  /**
   * Advances internal automaton state after a token ID is sampled.
   * @param {number} tokenId
   * @returns {boolean} True if a terminal banned sequence was hit
   */
  advance(tokenId) {
    const tok = this.vocab[tokenId] ?? "";
    const { nextState, matchedTerminal } = this._stepTokenFromState(this.currentState, tok);
    this.currentState = nextState;
    return matchedTerminal;
  }

  /**
   * Computes the pre-softmax logit_bias map for the current state.
   * Blocks any token ID whose characters would complete a banned phrase.
   * @returns {Record<number, number>}
   */
  computeLogitBias() {
    const bias = {};
    for (let id = 0; id < this.vocab.length; id++) {
      const tok = this.vocab[id];
      if (!tok) continue;
      const { matchedTerminal } = this._stepTokenFromState(this.currentState, tok);
      if (matchedTerminal) {
        bias[id] = this.banBias;
      }
    }
    return bias;
  }

  /**
   * Resets the automaton state for a new generation turn.
   */
  reset() {
    this.currentState = 0;
  }
}
