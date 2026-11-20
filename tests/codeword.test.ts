import { describe, expect, it } from 'vitest';
import {
  CODEWORD_MIN_DISTANCE,
  CODEWORD_VERSION,
  codewordCatalog,
  deriveCodeword,
  hammingDistance,
  minimumDistance,
} from '../packages/protocol/src/index.js';

describe('codeword perceptual v1 (RM(1,5))', () => {
  it('catálogo explícito tem 64 codewords', () => {
    expect(codewordCatalog()).toHaveLength(64);
  });

  it('distância mínima de Hamming >= 10 (teórica 16)', () => {
    const catalog = codewordCatalog();
    expect(minimumDistance(catalog)).toBe(CODEWORD_MIN_DISTANCE);
    expect(minimumDistance(catalog)).toBeGreaterThanOrEqual(10);
  });

  it('codewords distintas são todas distintas entre si', () => {
    const catalog = codewordCatalog();
    expect(new Set(catalog).size).toBe(catalog.length);
  });

  it('derivação é determinística e versionada', () => {
    const digest = new Uint8Array(32).fill(0xab);
    const a = deriveCodeword(digest);
    const b = deriveCodeword(digest);
    expect(a).toEqual(b);
    expect(a.version).toBe(CODEWORD_VERSION);
  });

  it('rejeita digest que não seja SHA-256 de 32 bytes', () => {
    expect(() => deriveCodeword(new Uint8Array(16))).toThrow(TypeError);
  });

  it('seletores distintos produzem codewords distantes', () => {
    const catalog = codewordCatalog();
    for (let i = 0; i < catalog.length; i += 1) {
      for (let j = i + 1; j < catalog.length; j += 1) {
        expect(hammingDistance(catalog[i] ?? 0, catalog[j] ?? 0)).toBeGreaterThanOrEqual(
          CODEWORD_MIN_DISTANCE,
        );
      }
    }
  });
});
