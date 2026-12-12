export class SubwordPrefixTrieMasker {
  constructor(vocab, bannedPhrases, options = {}) {
    this.caseInsensitive = options.caseInsensitive ?? true;
    this.banBias = options.banBias ?? -100;
    this.vocab = vocab.map((tok) => this._normalizeToken(tok));
    this.nodes = [{ next: new Map(), fail: 0, isTerminal: false }];
    for (const phrase of bannedPhrases) {
      if (phrase && phrase.length > 0) {
        this._insertPhrase(this._normalizeText(phrase));
      }
    }
    this._buildFailureLinks();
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

  advance(tokenId) {
    const tok = this.vocab[tokenId] ?? "";
    const { nextState, matchedTerminal } = this._stepTokenFromState(this.currentState, tok);
    this.currentState = nextState;
    return matchedTerminal;
  }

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

  reset() {
    this.currentState = 0;
  }
}
