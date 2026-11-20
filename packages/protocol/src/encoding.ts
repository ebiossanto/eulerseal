/**
 * Utilitários de codificação cross-runtime (navegador e Node), sem dependência
 * de node:crypto nem de Buffer. Base para digest, challenge e vetores dourados.
 */

const textEncoder = new TextEncoder();

const HEX = '0123456789abcdef';
const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function utf8(text: string): Uint8Array {
  return textEncoder.encode(text);
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) {
    out += HEX[byte >> 4] ?? '';
    out += HEX[byte & 15] ?? '';
  }
  return out;
}

export function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new TypeError('hex deve ter comprimento par');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    const hi = HEX.indexOf(hex[i * 2] ?? '');
    const lo = HEX.indexOf(hex[i * 2 + 1] ?? '');
    if (hi < 0 || lo < 0) throw new TypeError('hex invalido');
    out[i] = (hi << 4) | lo;
  }
  return out;
}

export function bytesToBase64url(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i] ?? 0;
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    out += B64URL.charAt(b0 >> 2);
    out += B64URL.charAt(((b0 & 3) << 4) | ((b1 ?? 0) >> 4));
    if (b1 !== undefined) {
      out += B64URL.charAt(((b1 & 15) << 2) | ((b2 ?? 0) >> 6));
      if (b2 !== undefined) out += B64URL.charAt(b2 & 63);
    }
  }
  return out;
}

function base64urlChar(ch: string | undefined): number {
  return ch === undefined ? -1 : B64URL.indexOf(ch);
}

export function base64urlToBytes(text: string): Uint8Array {
  const clean = text.replace(/=+$/, '');
  const chunks: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = base64urlChar(clean[i]);
    const c1 = base64urlChar(clean[i + 1]);
    const c2 = base64urlChar(clean[i + 2]);
    const c3 = base64urlChar(clean[i + 3]);
    if (c0 < 0 || c1 < 0) throw new TypeError('base64url invalido');
    const triple = (c0 << 18) | (c1 << 12) | (c2 < 0 ? 0 : c2 << 6) | (c3 < 0 ? 0 : c3);
    chunks.push((triple >> 16) & 0xff);
    if (c2 >= 0) chunks.push((triple >> 8) & 0xff);
    if (c3 >= 0) chunks.push(triple & 0xff);
  }
  return new Uint8Array(chunks);
}

/** Bytes aleatórios criptograficamente seguros via Web Crypto (navegador e Node). */
export function randomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length);
  crypto.getRandomValues(out);
  return out;
}
