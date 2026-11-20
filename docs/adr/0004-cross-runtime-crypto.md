# ADR 0004: Criptografia cross-runtime (Web Crypto + adaptador Node)

- Status: aceito
- Data: 2026-11-20

## Contexto

`digestEnvelope` e `createChallenge` usavam `node:crypto` (Buffer, randomBytes, createHash), o que impedia o uso do protocolo no navegador. O AGENTS.md orienta preferir Web Crypto no navegador e `node:crypto` apenas em adaptadores de servidor/teste.

## Decisão

- Remover `node:crypto` do grafo estático do pacote `@eulerseal/protocol`.
- SHA-256 injetável (`type Sha256 = (data: Uint8Array) => Promise<Uint8Array>`):
  - `sha256WebCrypto` (padrão) usa `crypto.subtle.digest`, disponível em navegadores e Node 20+;
  - `sha256Node` (arquivo separado `hash-node.ts`) usa `node:crypto`, para testes e servidor.
- `digestEnvelope` passa a ser assíncrono e retorna `Uint8Array`.
- `createChallenge` usa `crypto.getRandomValues` (Web Crypto).
- Codificação (hex, base64url, utf8) implementada sem `Buffer`, em `encoding.ts`.
- `sensoryCode`/`deriveCodeword` aceitam `Uint8Array` (Buffer é subtipo).

## Consequências

- O protocolo roda idêntico no navegador e em Node; a demo web valida isso em tempo real (o digest no navegador coincide com o vetor dourado).
- `digestEnvelope` é assíncrono; chamadores precisam `await`.
- O vetor dourado é verificado com as duas implementações (`sha256WebCrypto` e `sha256Node`), garantindo equivalência.

## Alternativas rejeitadas

- SHA-256 puro em TypeScript: caminho único, porém mais código crítico para auditar.
- Manter dois `digestEnvelope` separados: duplica a lógica de canonicalização+digest.
