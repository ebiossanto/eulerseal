# ADR 0002: Canonicalização RFC 8785 (JCS)

- Status: aceito
- Data: 2026-11-20

## Contexto

O protótipo usava um canonicalizador simplificado que NFC-normalizava chaves e valores, proibia `null` e ordenava chaves com `localeCompare`. Isso é difícil de reproduzir em outras linguagens e mistura duas responsabilidades: normalização de entrada e serialização determinística.

## Decisão

Adotar RFC 8785 (JCS) para serialização canônica:

- chaves ordenadas por unidades de código UTF-16;
- apenas inteiros seguros (I-JSON), sem ponto flutuante, NaN ou infinito;
- escape mínimo do JSON e sem espaços em branco;
- `null` é serializado como `null` (JSON válido), não rejeitado pelo serializador.

A normalização Unicode NFC deixa de ocorrer no serializador e passa a ser aplicada na fronteira de entrada do envelope (`normalizeNfc` usado por `newEnvelope`), para manter o selo estável entre canais.

## Consequências

- Serialização byte-exata e reproduzível entre runtimes (Node e navegador), pré-requisito dos vetores dourados.
- Rejeição de `null`/campos vazios passa a ser responsabilidade de `validateEnvelope`, não do serializador.
- Digest de envelopes ASCII não muda; apenas entradas com formas Unicode distintas passam a exigir normalização explícita na entrada.

## Alternativas rejeitadas

- CBOR determinístico: interoperabilidade e auditabilidade piores para o MVP; pode ser reavaliado.
- Manter o canonicalizador próprio: risco de divergência entre linguagens e ausência de vetores oficiais.
