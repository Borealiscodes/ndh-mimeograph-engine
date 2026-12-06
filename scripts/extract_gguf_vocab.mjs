#!/usr/bin/env node
import fs from 'node:fs';

const GGUF_MAGIC = 0x46554747; // "GGUF" in little-endian
const GGUF_TYPE = {
  UINT8: 0, INT8: 1, UINT16: 2, INT16: 3, UINT32: 4, INT32: 5,
  FLOAT32: 6, BOOL: 7, STRING: 8, ARRAY: 9, UINT64: 10, INT64: 11, FLOAT64: 12
};

function normalizeBpeToken(rawToken) {
  return rawToken.replace(/^[\u0120\u2581]/, ' ');
}

class BinaryCursor {
  constructor(buffer) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.bytes = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.offset = 0;
    this.decoder = new TextDecoder('utf-8');
  }
  ensure(n) {
    if (this.offset + n > this.view.byteLength) {
      throw new Error(`GGUFTruncatedHeaderError: needed ${n} bytes at offset ${this.offset}, length ${this.view.byteLength}`);
    }
  }
  u8() { this.ensure(1); const v = this.view.getUint8(this.offset); this.offset += 1; return v; }
  u16() { this.ensure(2); const v = this.view.getUint16(this.offset, true); this.offset += 2; return v; }
  u32() { this.ensure(4); const v = this.view.getUint32(this.offset, true); this.offset += 4; return v; }
  u64() { this.ensure(8); const v = Number(this.view.getBigUint64(this.offset, true)); this.offset += 8; return v; }
  str() {
    const len = this.u64();
    this.ensure(len);
    const slice = this.bytes.subarray(this.offset, this.offset + len);
    this.offset += len;
    return this.decoder.decode(slice);
  }
  skipScalar(type) {
    switch (type) {
      case GGUF_TYPE.UINT8: case GGUF_TYPE.INT8: case GGUF_TYPE.BOOL: this.ensure(1); this.offset += 1; break;
      case GGUF_TYPE.UINT16: case GGUF_TYPE.INT16: this.ensure(2); this.offset += 2; break;
      case GGUF_TYPE.UINT32: case GGUF_TYPE.INT32: case GGUF_TYPE.FLOAT32: this.ensure(4); this.offset += 4; break;
      case GGUF_TYPE.UINT64: case GGUF_TYPE.INT64: case GGUF_TYPE.FLOAT64: this.ensure(8); this.offset += 8; break;
      case GGUF_TYPE.STRING: this.ensure(this.u64()); this.offset += 0; break;
      default: throw new Error(`Unsupported GGUF scalar type: ${type}`);
    }
  }
}


/**
 * Extracts { strToId, idToStr, vocabSize } directly from a GGUF v2/v3 Buffer or file path.
 */
export function loadGgufVocab(input) {
  // Read only the first 32 MB for header metadata so multi-GB model weights stay untouched
  let buf;
  if (Buffer.isBuffer(input) || input instanceof Uint8Array) {
    buf = input;
  } else {
    const fd = fs.openSync(input, 'r');
    const stat = fs.fstatSync(fd);
    const readLen = Math.min(stat.size, 32 * 1024 * 1024);
    buf = Buffer.allocUnsafe(readLen);
    fs.readSync(fd, buf, 0, readLen, 0);
    fs.closeSync(fd);
  }

  const cur = new BinaryCursor(buf);
  const magic = cur.u32();
  if (magic !== GGUF_MAGIC) {
    throw new Error(`Invalid GGUF magic bytes: 0x${magic.toString(16)}`);
  }

  const version = cur.u32();
  if (version < 2 || version > 3) {
    throw new Error(`Unsupported GGUF version: ${version}`);
  }

  const _tensorCount = cur.u64();
  const kvCount = cur.u64();

  for (let i = 0; i < kvCount; i++) {
    const key = cur.str();
    const valType = cur.u32();

    if (key === 'tokenizer.ggml.tokens' && valType === GGUF_TYPE.ARRAY) {
      const elemType = cur.u32();
      if (elemType !== GGUF_TYPE.STRING) {
        throw new Error(`Expected STRING array for tokenizer.ggml.tokens, got ${elemType}`);
      }
      const count = cur.u64();
      const strToId = new Map();
      const idToStr = new Map();

      for (let id = 0; id < count; id++) {
        const norm = normalizeBpeToken(cur.str());
        strToId.set(norm, id);
        idToStr.set(id, norm);
      }
      return { strToId, idToStr, vocabSize: count };
    }

    if (valType === GGUF_TYPE.ARRAY) {
      const elemType = cur.u32();
      const count = cur.u64();
      for (let j = 0; j < count; j++) cur.skipScalar(elemType);
    } else {
      cur.skipScalar(valType);
    }
  }

  throw new Error('GGUF metadata does not contain tokenizer.ggml.tokens');
}
