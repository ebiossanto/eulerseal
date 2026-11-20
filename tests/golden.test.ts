import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  bytesToHex,
  canonicalize,
  digestEnvelope,
  hexToBytes,
  sensoryCode,
  type EulerSealEnvelope,
} from '../packages/protocol/src/index.js';
import { sha256Node } from '../packages/protocol/src/hash-node.js';

interface GoldenVector {
  readonly envelope: EulerSealEnvelope;
  readonly canonical: string;
  readonly digest: string;
  readonly sensory: ReturnType<typeof sensoryCode>;
}

const golden = JSON.parse(
  readFileSync(new URL('./vectors/golden.json', import.meta.url), 'utf8'),
) as GoldenVector;

describe('vetores dourados (cross-runtime)', () => {
  it('canonicalização corresponde ao vetor', () => {
    expect(canonicalize(golden.envelope)).toBe(golden.canonical);
  });

  it('digest corresponde ao vetor (Web Crypto)', async () => {
    expect(bytesToHex(await digestEnvelope(golden.envelope))).toBe(golden.digest);
  });

  it('digest corresponde ao vetor (adaptador node:crypto)', async () => {
    expect(bytesToHex(await digestEnvelope(golden.envelope, sha256Node))).toBe(golden.digest);
  });

  it('codeword sensorial corresponde ao vetor', () => {
    expect(sensoryCode(hexToBytes(golden.digest))).toEqual(golden.sensory);
  });
});
