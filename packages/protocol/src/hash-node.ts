import type { Sha256 } from './hash.js';

/**
 * SHA-256 via node:crypto — adaptador Node para testes e uso no servidor.
 * Mantido fora do grafo estático do protocolo para não poluir o bundle do navegador.
 */
export const sha256Node: Sha256 = async (data) => {
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(data).digest();
};
