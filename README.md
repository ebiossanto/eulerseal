# EulerSeal v2 — Confirmação Multissensorial de Operações

EulerSeal não transforma senha em arte. Ele transforma **o conteúdo exato de uma operação de risco** em um selo visual, sonoro e verificável, ligado criptograficamente a um desafio único e a uma assinatura digital.

## Problema

Usuários aprovam transferências, mudanças cadastrais, prescrições, comandos industriais e documentos sem perceber que destino, valor ou conteúdo foram alterados. Texto e OTP não oferecem uma segunda representação independente e memorável.

## Proposta

1. Canonicalizar os campos críticos da operação.
2. Vincular `challenge`, prazo e domínio do serviço.
3. Calcular SHA-256 do envelope.
4. Codificar parte do digest em uma malha topológica com landmarks, cores e uma frase sonora.
5. Exibir o mesmo selo em dois canais independentes, por exemplo navegador e aplicativo autenticador.
6. O usuário compara o selo e aprova com WebAuthn/passkey.
7. O servidor assina um recibo contendo o digest aprovado.

A fórmula de Euler deixa de ser “prova da senha” e passa a ser um **invariante de integridade do renderizador**. Se a malha recebida ou renderizada estiver corrompida, o selo não é exibido como válido.

## Executar

```bash
npm install
npm run check     # format + typecheck + lint + test + build
npm test          # apenas testes
npm run demo      # demonstração CLI com dados sintéticos
npm run dev:web   # demo web (Vite) em http://localhost:5173
```

Requer Node.js 20+.

A demo web (`apps/web`) mostra duas operações sintéticas com o mesmo challenge — uma
autêntica e outra com o valor crítico adulterado — e calcula o digest no navegador via
Web Crypto, produzindo o mesmo resultado que o Node (verificado pelo vetor dourado).

## Estrutura (monorepo TypeScript)

- `packages/protocol`: envelope, canonicalização (RFC 8785 JCS), digest cross-runtime (Web Crypto), challenge e codeword perceptual (RM 1,5).
- `packages/renderer`: certificação topológica da malha (faces, conectividade, orientação, chi = 2).
- `packages/receipts`: recibos assinados COSE_Sign1/JWS (interfaces; implementação futura).
- `apps/web`: demo local (Vite) com duas operações sintéticas.
- `apps/mobile`: segundo canal independente (PWA; esqueleto).
- `tests/`: testes Vitest, property-based (fast-check) e `tests/vectors` com vetores dourados cross-runtime.

## Conteúdo

- `PRODUCT.md`: produto, casos de uso, métricas e modelo comercial.
- `PROTOCOL.md`: protocolo criptográfico e formato canônico.
- `NOVELTY.md`: tese de inovação e limites frente ao estado da técnica.
- `PATENT_DRAFT.md`: rascunho técnico de reivindicações, não substitui agente de PI.
- `THREAT_MODEL.md`: ameaças e controles.
- `VALIDATION_PLAN.md`: experimentos para saber se o selo realmente ajuda.
- `AGENTS.md`: regras inegociáveis de desenvolvimento.
- `docs/adr`: decisões arquiteturais e criptográficas.
