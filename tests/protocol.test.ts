import { describe, expect, it } from 'vitest';
import {
  ENVELOPE_TTL_SECONDS,
  PROTOCOL_VERSION,
  base64urlToBytes,
  bytesToHex,
  canonicalize,
  createChallenge,
  digestEnvelope,
  newEnvelope,
  sensoryCode,
  validateEnvelope,
  type EulerSealEnvelope,
} from '../packages/protocol/src/index.js';

const envelope = (overrides: Partial<EulerSealEnvelope> = {}): EulerSealEnvelope => ({
  v: PROTOCOL_VERSION,
  rp: 'tesouraria.exemplo.br',
  action: 'payment.approve',
  subject: 'invoice-9841',
  critical: { amount_minor: 1_845_000, currency: 'BRL', payee_id: 'SYNTHETIC-001' },
  challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  issued_at: 1_795_046_400,
  expires_at: 1_795_046_700,
  ...overrides,
});

const digestHex = async (e: EulerSealEnvelope): Promise<string> =>
  bytesToHex(await digestEnvelope(e));

describe('canonicalização', () => {
  it('independe da ordem das chaves', () => {
    expect(canonicalize({ b: 2, a: 1 })).toBe(canonicalize({ a: 1, b: 2 }));
  });

  it('rejeita floats', () => {
    expect(() => canonicalize({ x: 1.2 })).toThrow();
  });
});

describe('digest do envelope', () => {
  it('muda quando um campo crítico muda', async () => {
    const first = envelope();
    const second = envelope({
      critical: { amount_minor: 8_145_000, currency: 'BRL', payee_id: 'SYNTHETIC-001' },
    });
    expect(await digestHex(first)).not.toBe(await digestHex(second));
  });

  it('muda quando o challenge muda', async () => {
    expect(await digestHex(envelope())).not.toBe(
      await digestHex(envelope({ challenge: createChallenge() })),
    );
  });
});

describe('challenge', () => {
  it('possui 256 bits', () => {
    expect(base64urlToBytes(createChallenge())).toHaveLength(32);
  });

  it('rejeita challenge malformado', () => {
    expect(() => {
      validateEnvelope(envelope({ challenge: 'short' }), 1_795_046_401);
    }).toThrow('32 bytes');
  });
});

describe('validação de envelope', () => {
  it('aceita envelope dentro da janela', () => {
    expect(() => {
      validateEnvelope(envelope(), 1_795_046_401);
    }).not.toThrow();
  });

  it('rejeita envelope expirado', () => {
    expect(() => {
      validateEnvelope(envelope(), 1_795_046_701);
    }).toThrow('expirado');
  });

  it('rejeita issued_at no futuro', () => {
    expect(() => {
      validateEnvelope(envelope({ issued_at: 1_795_046_500 }), 1_795_046_401);
    }).toThrow('futuro');
  });

  it('rejeita downgrade de versão', () => {
    expect(() => {
      validateEnvelope(envelope({ v: 2 as unknown as 1 }), 1_795_046_401);
    }).toThrow('versao');
  });

  it('rejeita validade maior que 300 s', () => {
    expect(() => {
      validateEnvelope(envelope({ expires_at: 1_795_046_701 }), 1_795_046_401);
    }).toThrow('300 s');
  });

  it('rejeita valor monetário negativo ou fracionário', () => {
    expect(() => {
      validateEnvelope(
        envelope({ critical: { amount_minor: -1, currency: 'BRL', payee_id: 'SYNTHETIC-001' } }),
        1_795_046_401,
      );
    }).toThrow('invalido');
    expect(() => {
      validateEnvelope(
        envelope({ critical: { amount_minor: 10.5, currency: 'BRL', payee_id: 'SYNTHETIC-001' } }),
        1_795_046_401,
      );
    }).toThrow('invalido');
  });
});

describe('rejeita campos null/vazios', () => {
  const now = 1_795_046_401;

  it('rejeita envelope não objeto', () => {
    expect(() => {
      validateEnvelope(null, now);
    }).toThrow('envelope invalido');
    expect(() => {
      validateEnvelope('x', now);
    }).toThrow('envelope invalido');
  });

  it('rejeita rp vazio', () => {
    expect(() => {
      validateEnvelope(envelope({ rp: '' }), now);
    }).toThrow('rp invalido');
  });

  it('rejeita moeda vazia', () => {
    expect(() => {
      validateEnvelope(
        envelope({ critical: { amount_minor: 1, currency: '', payee_id: 'SYNTHETIC-001' } }),
        now,
      );
    }).toThrow('moeda invalida');
  });

  it('rejeita favorecido vazio', () => {
    expect(() => {
      validateEnvelope(
        envelope({ critical: { amount_minor: 1, currency: 'BRL', payee_id: '' } }),
        now,
      );
    }).toThrow('favorecido invalido');
  });

  it('rejeita critical null', () => {
    const bad = { ...envelope(), critical: null };
    expect(() => {
      validateEnvelope(bad, now);
    }).toThrow('critical invalido');
  });
});

describe('novo envelope', () => {
  it('expira em 300 segundos', () => {
    const e = newEnvelope({
      rp: 'tesouraria.exemplo.br',
      action: 'payment.approve',
      subject: 'invoice-9841',
      critical: { amount_minor: 1, currency: 'BRL', payee_id: 'SYNTHETIC-001' },
      now: 1000,
    });
    expect(e.expires_at - e.issued_at).toBe(ENVELOPE_TTL_SECONDS);
    expect(() => {
      validateEnvelope(e, 1100);
    }).not.toThrow();
    expect(() => {
      validateEnvelope(e, 1400);
    }).toThrow('expirado');
  });

  it('normaliza strings para NFC', () => {
    const e = newEnvelope({
      rp: 'e\u0301x',
      action: 'payment.approve',
      subject: 's',
      critical: { amount_minor: 1, currency: 'BRL', payee_id: 'e\u0301' },
      now: 1000,
    });
    expect(e.rp).toBe('éx');
    expect(e.critical.payee_id).toBe('é');
  });
});

describe('selo sensorial', () => {
  it('é determinístico e topologicamente válido', async () => {
    const d = await digestEnvelope(envelope());
    const code = sensoryCode(d);
    expect(code).toEqual(sensoryCode(d));
    expect(code.chi).toBe(2);
    expect(code.version).toBe(1);
  });

  it('rejeita digest que não seja SHA-256 de 32 bytes', () => {
    expect(() => sensoryCode(new Uint8Array(16))).toThrow(TypeError);
  });
});
