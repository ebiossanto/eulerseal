import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  canonicalize,
  digestEnvelope,
  sensoryCode,
  type EulerSealEnvelope,
} from '../packages/protocol/src/index.js';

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

  it('digest corresponde ao vetor', () => {
    expect(digestEnvelope(golden.envelope).toString('hex')).toBe(golden.digest);
  });

  it('codeword sensorial corresponde ao vetor', () => {
    expect(sensoryCode(Buffer.from(golden.digest, 'hex'))).toEqual(golden.sensory);
  });
});
