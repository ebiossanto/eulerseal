import { describe, expect, it } from 'vitest';
import { canonicalize, normalizeNfc } from '../packages/protocol/src/index.js';

describe('RFC 8785 (JCS)', () => {
  it('ordena chaves de objeto', () => {
    expect(canonicalize({ b: 2, a: 1 })).toBe('{"a":1,"b":2}');
    expect(canonicalize({ z: 1, a: { y: 2, x: 3 } })).toBe('{"a":{"x":3,"y":2},"z":1}');
  });

  it('preserva a ordem de arrays', () => {
    expect(canonicalize([3, 2, 1])).toBe('[3,2,1]');
  });

  it('serializa primitivos', () => {
    expect(canonicalize(null)).toBe('null');
    expect(canonicalize(true)).toBe('true');
    expect(canonicalize(false)).toBe('false');
    expect(canonicalize('é')).toBe('"é"');
  });

  it('serializa null dentro de objeto (JSON válido)', () => {
    expect(canonicalize({ x: null })).toBe('{"x":null}');
  });

  it('escapa strings conforme o mínimo do JSON', () => {
    expect(canonicalize({ a: 'b"c' })).toBe('{"a":"b\\"c"}');
    expect(canonicalize({ a: 'line\nbreak' })).toBe('{"a":"line\\nbreak"}');
    expect(canonicalize({ a: '\u0000' })).toBe('{"a":"\\u0000"}');
  });

  it('rejeita número fracionário, NaN e infinito', () => {
    expect(() => canonicalize({ x: 1.5 })).toThrow();
    expect(() => canonicalize({ x: Number.NaN })).toThrow();
    expect(() => canonicalize({ x: Number.POSITIVE_INFINITY })).toThrow();
  });

  it('serializa -0 como 0', () => {
    expect(canonicalize({ x: -0 })).toBe('{"x":0}');
  });

  it('é byte-exata: não normaliza Unicode na serialização', () => {
    const nfc = 'é';
    const nfd = 'e\u0301';
    expect(nfc).not.toBe(nfd);
    expect(canonicalize(nfc)).not.toBe(canonicalize(nfd));
  });
});

describe('normalização de entrada (NFC)', () => {
  it('unifica formas Unicode equivalentes', () => {
    expect(normalizeNfc('e\u0301')).toBe('é');
    expect(canonicalize(normalizeNfc({ s: 'e\u0301' }))).toBe(canonicalize({ s: 'é' }));
  });
});
