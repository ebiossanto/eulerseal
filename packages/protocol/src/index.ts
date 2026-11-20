import { createHash, randomBytes } from 'node:crypto';

export const PROTOCOL_VERSION = 1 as const;
export const DOMAIN_SEPARATOR = 'EulerSeal/1\0';

/** Validade padrão do envelope em segundos. */
export const ENVELOPE_TTL_SECONDS = 300;

export interface CriticalPaymentFields {
  readonly amount_minor: number;
  readonly currency: string;
  readonly payee_id: string;
}

export interface EulerSealEnvelope {
  readonly v: typeof PROTOCOL_VERSION;
  readonly rp: string;
  readonly action: string;
  readonly subject: string;
  readonly critical: CriticalPaymentFields;
  readonly challenge: string;
  readonly issued_at: number;
  readonly expires_at: number;
}

function normalize(value: unknown): unknown {
  if (typeof value === 'string') return value.normalize('NFC');
  if (typeof value === 'boolean') return value;
  if (Number.isSafeInteger(value)) return value;
  if (Array.isArray(value)) return value.map(normalize);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => {
          if (item === null || item === undefined) throw new TypeError('null/undefined proibido');
          return [key.normalize('NFC'), normalize(item)];
        }),
    );
  }
  throw new TypeError('tipo nao permitido');
}

/**
 * Protótipo de JSON canônico simplificado (PROTOCOL.md §2).
 * Produção deve adotar RFC 8785 (JCS) ou CBOR determinístico antes do lançamento.
 */
export function canonicalize(value: unknown): string {
  return JSON.stringify(normalize(value));
}

/** D = SHA-256("EulerSeal/1\0" || canonicalEnvelope) (PROTOCOL.md §3). */
export function digestEnvelope(envelope: EulerSealEnvelope): Buffer {
  return createHash('sha256')
    .update(DOMAIN_SEPARATOR, 'utf8')
    .update(canonicalize(envelope), 'utf8')
    .digest();
}

/** Challenge de 256 bits em base64url. Uso único, vinculado pelo servidor ao digest. */
export function createChallenge(): string {
  return randomBytes(32).toString('base64url');
}

export function newEnvelope(params: {
  readonly rp: string;
  readonly action: string;
  readonly subject: string;
  readonly critical: CriticalPaymentFields;
  readonly now: number;
}): EulerSealEnvelope {
  return {
    v: PROTOCOL_VERSION,
    rp: params.rp,
    action: params.action,
    subject: params.subject,
    critical: params.critical,
    challenge: createChallenge(),
    issued_at: params.now,
    expires_at: params.now + ENVELOPE_TTL_SECONDS,
  };
}

/** Levanta erro em qualquer violação; retorna void quando válido. */
export function validateEnvelope(envelope: EulerSealEnvelope, now: number): void {
  // Defesa em profundidade: o envelope chega de JSON.parse e pode violar o tipo em runtime.
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (envelope.v !== PROTOCOL_VERSION) throw new Error('versao');
  if (!envelope.rp || !envelope.action || !envelope.subject) throw new Error('campos');
  if (!Number.isSafeInteger(envelope.critical.amount_minor) || envelope.critical.amount_minor < 0) {
    throw new Error('Valor monetario invalido');
  }
  if (Buffer.from(envelope.challenge, 'base64url').length !== 32) {
    throw new Error('Challenge deve conter 32 bytes');
  }
  if (envelope.issued_at > now + 30) throw new Error('issued_at no futuro');
  if (envelope.expires_at < now) throw new Error('Envelope expirado');
  if (envelope.expires_at - envelope.issued_at > ENVELOPE_TTL_SECONDS) {
    throw new Error('Validade excede 300 s');
  }
}

const MESHES: ReadonlyArray<{
  readonly name: string;
  readonly V: number;
  readonly E: number;
  readonly F: number;
}> = [
  { name: 'tetra', V: 4, E: 6, F: 4 },
  { name: 'octa', V: 6, E: 12, F: 8 },
  { name: 'icosa', V: 12, E: 30, F: 20 },
];

function bits(buf: Buffer, start: number, n: number): number {
  let x = 0;
  for (let i = 0; i < n; i += 1) {
    const p = start + i;
    x = (x << 1) | (((buf[p >> 3] ?? 0) >> (7 - (p & 7))) & 1);
  }
  return x;
}

export interface SensoryCode {
  readonly version: 1;
  readonly mesh: string;
  readonly landmarks: readonly [number, number, number];
  readonly palette: number;
  readonly pulse: number;
  readonly melody: number;
  readonly chi: number;
}

/**
 * Codeword sensorial v1 (PROTOCOL.md §5): 30 bits observáveis derivados do digest.
 * Não é primitiva de segurança; é controle humano de detecção.
 */
export function sensoryCode(digest: Buffer): SensoryCode {
  if (!Buffer.isBuffer(digest) || digest.length !== 32)
    throw new TypeError('digest SHA-256 requerido');
  const mesh = MESHES[bits(digest, 0, 2) % MESHES.length];
  if (mesh === undefined) throw new Error('malha indisponivel');
  return {
    version: 1,
    mesh: mesh.name,
    landmarks: [bits(digest, 2, 5), bits(digest, 7, 5), bits(digest, 12, 5)],
    palette: bits(digest, 17, 4),
    pulse: bits(digest, 21, 5),
    melody: bits(digest, 26, 4),
    chi: mesh.V - mesh.E + mesh.F,
  };
}
