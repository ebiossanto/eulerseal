import { canonicalize, normalizeNfc } from './jcs.js';
import { deriveCodeword } from './codeword.js';
import { sha256WebCrypto, type Sha256 } from './hash.js';
import { base64urlToBytes, bytesToBase64url, randomBytes, utf8 } from './encoding.js';

export { canonicalize, normalizeNfc };
export { sha256WebCrypto } from './hash.js';
export type { Sha256 } from './hash.js';
export {
  base64urlToBytes,
  bytesToBase64url,
  bytesToHex,
  hexToBytes,
  randomBytes,
  utf8,
} from './encoding.js';
export {
  CODEWORD_LENGTH,
  CODEWORD_MIN_DISTANCE,
  CODEWORD_VERSION,
  codewordCatalog,
  deriveCodeword,
  hammingDistance,
  minimumDistance,
} from './codeword.js';
export type { Codeword } from './codeword.js';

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

/** D = SHA-256("EulerSeal/1\0" || canonicalEnvelope) (PROTOCOL.md §3). */
export async function digestEnvelope(
  envelope: EulerSealEnvelope,
  hash: Sha256 = sha256WebCrypto,
): Promise<Uint8Array> {
  return hash(utf8(DOMAIN_SEPARATOR + canonicalize(envelope)));
}

/** Challenge de 256 bits em base64url. Uso único, vinculado pelo servidor ao digest. */
export function createChallenge(): string {
  return bytesToBase64url(randomBytes(32));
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
    rp: normalizeNfc(params.rp) as string,
    action: normalizeNfc(params.action) as string,
    subject: normalizeNfc(params.subject) as string,
    critical: normalizeNfc(params.critical) as CriticalPaymentFields,
    challenge: createChallenge(),
    issued_at: params.now,
    expires_at: params.now + ENVELOPE_TTL_SECONDS,
  };
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

const isSafeInt = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value);

const isValidChallenge = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    return base64urlToBytes(value).length === 32;
  } catch {
    return false;
  }
};

/**
 * Valida um envelope não confiável (vem de JSON.parse) e afunila o tipo.
 * Rejeita campos null/vazios; qualquer violação levanta erro.
 */
export function validateEnvelope(value: unknown, now: number): asserts value is EulerSealEnvelope {
  if (typeof value !== 'object' || value === null) throw new Error('envelope invalido');
  const e = value as Record<string, unknown>;

  if (e['v'] !== PROTOCOL_VERSION) throw new Error('versao');

  const rp = e['rp'];
  const action = e['action'];
  const subject = e['subject'];
  if (!isNonEmptyString(rp)) throw new Error('rp invalido');
  if (!isNonEmptyString(action)) throw new Error('acao invalida');
  if (!isNonEmptyString(subject)) throw new Error('subject invalido');

  const critical = e['critical'];
  if (typeof critical !== 'object' || critical === null) throw new Error('critical invalido');
  const c = critical as Record<string, unknown>;

  const currency = c['currency'];
  const payeeId = c['payee_id'];
  if (!isNonEmptyString(currency)) throw new Error('moeda invalida');
  if (!isNonEmptyString(payeeId)) throw new Error('favorecido invalido');

  const amountMinor = c['amount_minor'];
  if (!isSafeInt(amountMinor) || amountMinor < 0) throw new Error('Valor monetario invalido');

  const challenge = e['challenge'];
  if (!isValidChallenge(challenge)) throw new Error('Challenge deve conter 32 bytes');

  const issuedAt = e['issued_at'];
  const expiresAt = e['expires_at'];
  if (!isSafeInt(issuedAt) || !isSafeInt(expiresAt)) throw new Error('tempo invalido');
  if (issuedAt > now + 30) throw new Error('issued_at no futuro');
  if (expiresAt < now) throw new Error('Envelope expirado');
  if (expiresAt - issuedAt > ENVELOPE_TTL_SECONDS) throw new Error('Validade excede 300 s');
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

function field(cw: number, start: number, width: number): number {
  let value = 0;
  for (let i = 0; i < width; i += 1) {
    value = (value << 1) | ((cw >>> (start + i)) & 1);
  }
  return value;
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
 * Codeword sensorial v1 (PROTOCOL.md §5): 30 bits observáveis derivados da
 * codeword perceptual (RM(1,5)), não diretamente de bits adjacentes do digest.
 * Não é primitiva de segurança; é controle humano de detecção.
 */
export function sensoryCode(digest: Uint8Array): SensoryCode {
  const codeword = deriveCodeword(digest);
  const cw = codeword.bits;
  const mesh = MESHES[field(cw, 0, 2) % MESHES.length];
  if (mesh === undefined) throw new Error('malha indisponivel');
  return {
    version: 1,
    mesh: mesh.name,
    landmarks: [field(cw, 2, 5), field(cw, 7, 5), field(cw, 12, 5)],
    palette: field(cw, 17, 4),
    pulse: field(cw, 21, 5),
    melody: field(cw, 26, 4),
    chi: mesh.V - mesh.E + mesh.F,
  };
}
