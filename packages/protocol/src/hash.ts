/** Assinatura de um hash SHA-256 injetável, comum a navegador e Node. */
export type Sha256 = (data: Uint8Array) => Promise<Uint8Array>;

/**
 * SHA-256 via Web Crypto — disponível em navegadores modernos e em Node.js 20+.
 * É a implementação padrão cross-runtime.
 */
export const sha256WebCrypto: Sha256 = async (data) => {
  // Copia para um ArrayBuffer dedicado: crypto.subtle.digest exige BufferSource
  // (ArrayBufferView<ArrayBuffer>), enquanto Uint8Array pode ser SharedArrayBuffer.
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', copy));
};
