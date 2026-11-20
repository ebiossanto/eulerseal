# Produto e aplicação

## Nome de trabalho

**EulerSeal** — selo multissensorial para confirmação de operações.

## Usuário e comprador inicial

- Usuário: operador financeiro ou administrativo que aprova uma ação de alto impacto.
- Comprador: fintech, banco, healthtech, ERP ou indústria com fraude por alteração de dados e necessidade de evidência de consentimento.
- Primeira vertical recomendada: aprovação B2B em ERP/tesouraria, porque valores são altos, os campos são estruturados e já existe fluxo de dupla aprovação.

## Caso piloto

Uma transferência contém:

- pagador: CNPJ interno;
- favorecido: CNPJ/CPF e conta;
- valor e moeda;
- data de execução;
- identificador da fatura;
- domínio do sistema;
- desafio aleatório e expiração.

O navegador e um segundo dispositivo recebem o mesmo envelope por canais independentes. Ambos mostram o mesmo EulerSeal. Alterar R$ 18.450,00 para R$ 81.450,00 muda o digest e, por construção, altera múltiplos atributos do selo. A aprovação WebAuthn assina o desafio ligado ao digest.

## Valor entregue

- reduz aprovação de conteúdo alterado;
- oferece confirmação acessível por visão e audição;
- gera recibo auditável do conteúdo aprovado;
- integra-se a passkeys, sem inventar um autenticador próprio;
- detecta corrupção ou inconsistência do renderizador pela validação topológica.

## O que não prometer

- reconhecimento perfeito do selo;
- prevenção de fraude quando ambos os canais estão comprometidos;
- segurança baseada apenas na memória humana;
- que `V-E+F=2` autentica alguém;
- substituição de WebAuthn, assinatura digital ou controles antifraude.

## MVP de 12 semanas

1. Semanas 1–2: protocolo, esquema CBOR/JSON canônico e biblioteca de teste.
2. Semanas 3–5: renderizador WebGL e sonificação Web Audio.
3. Semanas 6–7: app autenticador PWA e QR de emparelhamento.
4. Semanas 8–9: integração WebAuthn e recibo COSE/JWS.
5. Semanas 10–11: estudo de usabilidade com 30–50 participantes.
6. Semana 12: piloto fechado e relatório de segurança.

## Critérios de avanço

- 100% dos vetores canônicos idênticos em navegador e servidor;
- zero falso “igual” em 10.000 pares gerados por mutação de campo;
- pelo menos 20 pontos percentuais de melhora na detecção de alteração em relação a uma tela textual de controle;
- tempo mediano de decisão inferior a 8 segundos após aprendizado;
- SUS >= 70;
- nenhum dado sensível registrado em telemetria.

## Modelo comercial inicial

SDK B2B + serviço de recibos. Cobrar piloto de integração e depois por organização ou por lote de aprovações. O motor local deve continuar funcional sem enviar dados da operação para o fornecedor.
