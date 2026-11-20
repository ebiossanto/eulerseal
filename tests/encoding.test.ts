import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  base64urlToBytes,
  bytesToBase64url,
  bytesToHex,
  hexToBytes,
} from '../packages/protocol/src/index.js';

const byteArrayArb = fc.array(fc.integer({ min: 0, max: 255 }), { maxLength: 64 });

describe('codificação cross-runtime', () => {
  it('base64url round-trip preserva os bytes', () => {
    fc.assert(
      fc.property(byteArrayArb, (bytes) => {
        const encoded = bytesToBase64url(new Uint8Array(bytes));
        expect(base64urlToBytes(encoded)).toEqual(new Uint8Array(bytes));
      }),
    );
  });

  it('hex round-trip preserva os bytes', () => {
    fc.assert(
      fc.property(byteArrayArb, (bytes) => {
        expect(hexToBytes(bytesToHex(new Uint8Array(bytes)))).toEqual(new Uint8Array(bytes));
      }),
    );
  });

  it('base64url de 32 bytes tem 43 caracteres sem padding', () => {
    const encoded = bytesToBase64url(new Uint8Array(32));
    expect(encoded).toHaveLength(43);
    expect(encoded).not.toContain('=');
    expect(base64urlToBytes(encoded)).toHaveLength(32);
  });

  it('base64url rejeita caractere inválido', () => {
    expect(() => base64urlToBytes('!!!!')).toThrow('invalido');
  });
});
