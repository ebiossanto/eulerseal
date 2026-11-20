/**
 * Codeword perceptual v1 — código de Reed-Muller RM(1,5).
 *
 * A codeword é a representação perceptual (malha, landmarks, paleta, áudio),
 * separada da segurança criptográfica. v1 usa RM(1,5):
 * - comprimento 32 bits, 64 codewords, distância mínima de Hamming 16 (>= 10 exigido
 *   por PROTOCOL.md §6);
 * - o seletor (6 bits do digest) é espalhado pela codeword, de modo que uma variação
 *   no seletor produz uma codeword muito distante — nunca atributos derivados de bits
 *   adjacentes do hash.
 *
 * Limitação documentada (ADR 0003): o catálogo v1 tem 64 codewords; enriquecer o
 * espaço perceptual (ex.: RM(2,6) ou código maior) é trabalho futuro.
 */

export const CODEWORD_VERSION = 1 as const;
export const CODEWORD_LENGTH = 32;
export const CODEWORD_MIN_DISTANCE = 16;

const RM_M = 5;

export interface Codeword {
  readonly version: typeof CODEWORD_VERSION;
  readonly bits: number; // codeword de 32 bits, 0..2^32-1
}

/** Codifica mensagem de RM_M+1 bits em codeword de 2^RM_M bits (RM(1, RM_M)). */
function encodeRm1(msg: number): number {
  let cw = 0;
  for (let x = 0; x < 1 << RM_M; x += 1) {
    let bit = msg & 1;
    for (let i = 0; i < RM_M; i += 1) {
      const ai = (msg >>> (i + 1)) & 1;
      const xi = (x >>> i) & 1;
      bit ^= ai & xi;
    }
    cw |= bit << x;
  }
  return cw >>> 0;
}

function readBits(buf: Buffer, start: number, n: number): number {
  let x = 0;
  for (let i = 0; i < n; i += 1) {
    const p = start + i;
    x = (x << 1) | (((buf[p >> 3] ?? 0) >> (7 - (p & 7))) & 1);
  }
  return x;
}

/** Deriva a codeword perceptual do digest SHA-256 (32 bytes). */
export function deriveCodeword(digest: Buffer): Codeword {
  if (!Buffer.isBuffer(digest) || digest.length !== 32) {
    throw new TypeError('digest SHA-256 requerido');
  }
  const selector = readBits(digest, 0, RM_M + 1);
  return { version: CODEWORD_VERSION, bits: encodeRm1(selector) };
}

/** Catálogo explícito: todas as 64 codewords v1 (para o teste de distância mínima). */
export function codewordCatalog(): readonly number[] {
  const catalog: number[] = [];
  for (let msg = 0; msg < 1 << (RM_M + 1); msg += 1) {
    catalog.push(encodeRm1(msg));
  }
  return catalog;
}

/** Distância de Hamming entre duas codewords (quantidade de bits distintos). */
export function hammingDistance(a: number, b: number): number {
  let x = (a ^ b) >>> 0;
  let n = 0;
  while (x !== 0) {
    x &= x - 1;
    n += 1;
  }
  return n;
}

/** Menor distância de Hamming entre todos os pares do catálogo. */
export function minimumDistance(catalog: readonly number[]): number {
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < catalog.length; i += 1) {
    for (let j = i + 1; j < catalog.length; j += 1) {
      const a = catalog[i];
      const b = catalog[j];
      if (a === undefined || b === undefined) continue;
      const d = hammingDistance(a, b);
      if (d < min) min = d;
    }
  }
  return min === Number.POSITIVE_INFINITY ? 0 : min;
}
