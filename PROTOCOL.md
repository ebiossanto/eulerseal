# Protocolo EulerSeal/1

## 1. Envelope

Campos mínimos:

```json
{
  "v": 1,
  "rp": "tesouraria.exemplo.br",
  "action": "payment.approve",
  "subject": "invoice-9841",
  "critical": { "amount_minor": 1845000, "currency": "BRL", "payee_id": "..." },
  "challenge": "base64url(32 bytes)",
  "issued_at": 1795046400,
  "expires_at": 1795046700
}
```

## 2. Canonicalização

O protocolo usa RFC 8785 (JCS): chaves ordenadas por unidades de código UTF-16, apenas inteiros seguros (I-JSON), escape mínimo e nenhuma normalização Unicode na serialização. A normalização Unicode NFC é aplicada na fronteira de entrada do envelope (`normalizeNfc`), não no serializador. Vetores dourados em `tests/vectors/`.

## 3. Digest

`D = SHA-256("EulerSeal/1\0" || canonicalEnvelope)`.

## 4. Binding de autenticação

O servidor mantém `challenge -> D, rp, expires_at, estado`. A aprovação WebAuthn só é aceita se:

- challenge coincide;
- `origin` e RP ID esperados;
- operação não expirou;
- contador/flags e política do autenticador são válidos;
- desafio não foi consumido;
- recibo inclui exatamente D.

## 5. Código sensorial

O digest não é reduzido a um único sólido. Ele alimenta atributos independentes:

- família de malha;
- três landmarks não colineares;
- permutação de paleta com contraste;
- padrão de pulsos;
- contorno melódico relativo;
- ritmo.

A versão 1 produz um vetor de 30 bits observáveis, distribuídos entre modalidades. Isso não equivale a 30 bits de segurança humana. A segurança criptográfica continua no digest e na assinatura; o código sensorial é um controle de detecção.

A codeword perceptual v1 é derivada do digest via Reed-Muller RM(1,5): um seletor de 6 bits do digest é espalhado em uma codeword de 32 bits, e os atributos (malha, landmarks, paleta, pulsos, melodia) são lidos dessa codeword — nunca de bits adjacentes do hash.

## 6. Distância

A codeword perceptual v1 usa RM(1,5): 64 codewords de 32 bits com distância mínima de Hamming 16 (>= 10 exigido). O teste automatizado (`tests/codeword.test.ts`) verifica a distância mínima do catálogo. Ao projetar os 30 bits observáveis, a distância mínima cai no máximo para 14, permanecendo >= 10.

## 7. Invariante topológico

Cada malha do catálogo deve satisfazer:

- conectividade;
- faces não degeneradas;
- cada aresta em exatamente duas faces;
- orientação consistente;
- `chi = V-E+F = 2` para gênero zero;
- ausência de autointerseção no modelo geométrico publicado.

Falha em qualquer invariante produz `RENDER_INVALID`, nunca um selo parcial. `certifyMesh` em `packages/renderer` já verifica faces válidas, conectividade, duas faces por aresta, orientação consistente e `chi = 2`; a ausência de autointerseção depende do modelo geométrico publicado.

## 8. Recibo

O recibo assinado contém: versão, digest, identidade da RP, ação, instante, credential ID pseudonimizado, resultado e identificador da política. Use COSE_Sign1 ou JWS com chave rotacionável e cadeia de auditoria.
