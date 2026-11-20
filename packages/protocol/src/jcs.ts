/**
 * RFC 8785 — JSON Canonicalization Scheme (JCS).
 *
 * Serialização byte-exata e determinística:
 * - chaves de objeto ordenadas por unidades de código UTF-16 (ordem lexicográfica de strings);
 * - apenas inteiros seguros (I-JSON), sem ponto flutuante, NaN ou infinito;
 * - sem espaços em branco; strings com o escape mínimo do JSON (ES2019+);
 * - nenhuma normalização Unicode na serialização — isso é responsabilidade da fronteira de entrada.
 */

function serialize(value: unknown): string {
  switch (typeof value) {
    case 'string':
      return JSON.stringify(value);
    case 'boolean':
      return value ? 'true' : 'false';
    case 'number': {
      if (!Number.isSafeInteger(value)) {
        throw new TypeError('JCS permite apenas inteiros seguros (I-JSON)');
      }
      return JSON.stringify(value);
    }
    case 'object': {
      if (value === null) return 'null';
      if (Array.isArray(value)) {
        return `[${value.map(serialize).join(',')}]`;
      }
      const keys = Object.keys(value).sort();
      const record = value as Record<string, unknown>;
      return `{${keys.map((key) => `${JSON.stringify(key)}:${serialize(record[key])}`).join(',')}}`;
    }
    default:
      throw new TypeError('tipo nao permitido em JCS');
  }
}

/** Serialização canônica conforme RFC 8785 (JCS). */
export function canonicalize(value: unknown): string {
  return serialize(value);
}

/**
 * Normalização Unicode NFC recursiva para a fronteira de entrada do envelope.
 * JCS é byte-exata e não normaliza; aplicar NFC aqui mantém o selo estável
 * entre canais quando a entrada chega em formas equivalentes (ex.: NFC vs NFD).
 */
export function normalizeNfc(value: unknown): unknown {
  if (typeof value === 'string') return value.normalize('NFC');
  if (Array.isArray(value)) return value.map(normalizeNfc);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeNfc(item)]),
    );
  }
  return value;
}
