import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  PROTOCOL_VERSION,
  bytesToHex,
  codewordCatalog,
  deriveCodeword,
  digestEnvelope,
  newEnvelope,
  sensoryCode,
  validateEnvelope,
  type CriticalPaymentFields,
  type EulerSealEnvelope,
} from '../packages/protocol/src/index.js';

const digestHex = async (e: EulerSealEnvelope): Promise<string> =>
  bytesToHex(await digestEnvelope(e));

const criticalArb = fc.record({
  amount_minor: fc.nat({ max: Number.MAX_SAFE_INTEGER }),
  currency: fc.string({ minLength: 1, maxLength: 8 }),
  payee_id: fc.string({ minLength: 1, maxLength: 32 }),
});

const digestArb = fc
  .array(fc.integer({ min: 0, max: 255 }), { minLength: 32, maxLength: 32 })
  .map((bytes) => new Uint8Array(bytes));

const envelopeFrom = (
  critical: CriticalPaymentFields,
  partial: Partial<EulerSealEnvelope> = {},
): EulerSealEnvelope => ({
  v: PROTOCOL_VERSION,
  rp: 'tesouraria.exemplo.br',
  action: 'payment.approve',
  subject: 'invoice-9841',
  critical,
  challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  issued_at: 1_795_046_400,
  expires_at: 1_795_046_700,
  ...partial,
});

describe('propriedades do protocolo', () => {
  it('mutação de qualquer campo crítico muda o digest', async () => {
    await fc.assert(
      fc.asyncProperty(
        criticalArb,
        fc.nat({ max: Number.MAX_SAFE_INTEGER }),
        async (critical, newAmount) => {
          fc.pre(newAmount !== critical.amount_minor);
          const base = envelopeFrom(critical);
          expect(await digestHex(envelopeFrom({ ...critical, amount_minor: newAmount }))).not.toBe(
            await digestHex(base),
          );
          expect(
            await digestHex(envelopeFrom({ ...critical, payee_id: `${critical.payee_id}!` })),
          ).not.toBe(await digestHex(base));
          expect(
            await digestHex(envelopeFrom({ ...critical, currency: `${critical.currency}!` })),
          ).not.toBe(await digestHex(base));
        },
      ),
    );
  });

  it('codeword sensorial respeita invariantes para qualquer digest', () => {
    fc.assert(
      fc.property(digestArb, (digest) => {
        const code = sensoryCode(digest);
        expect(code.version).toBe(1);
        expect(code.chi).toBe(2);
        expect(['tetra', 'octa', 'icosa']).toContain(code.mesh);
        for (const landmark of code.landmarks) {
          expect(landmark).toBeGreaterThanOrEqual(0);
          expect(landmark).toBeLessThan(32);
        }
        expect(code.palette).toBeGreaterThanOrEqual(0);
        expect(code.palette).toBeLessThan(16);
        expect(code.pulse).toBeGreaterThanOrEqual(0);
        expect(code.pulse).toBeLessThan(32);
        expect(code.melody).toBeGreaterThanOrEqual(0);
        expect(code.melody).toBeLessThan(16);
        expect(sensoryCode(digest)).toEqual(code);
      }),
    );
  });

  it('codeword derivada pertence sempre ao catálogo', () => {
    fc.assert(
      fc.property(digestArb, (digest) => {
        expect(codewordCatalog()).toContain(deriveCodeword(digest).bits);
      }),
    );
  });

  it('envelope gerado valida dentro da janela e expira depois', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 32 }),
        fc.string({ minLength: 1, maxLength: 32 }),
        fc.nat({ max: 2 ** 31 }),
        criticalArb,
        (rp, action, now, critical) => {
          const e = newEnvelope({ rp, action, subject: 's', critical, now });
          expect(() => {
            validateEnvelope(e, now);
          }).not.toThrow();
          expect(() => {
            validateEnvelope(e, now + 300);
          }).not.toThrow();
          expect(() => {
            validateEnvelope(e, now + 301);
          }).toThrow('expirado');
        },
      ),
    );
  });
});
