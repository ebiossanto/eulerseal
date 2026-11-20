# Plano de validação

## Hipótese principal

EulerSeal aumenta a detecção de alteração de campos críticos sem elevar excessivamente tempo, erro ou carga cognitiva.

## Estudo A/B

- Participantes: 48 no estudo exploratório; 120+ para estimativa mais estreita.
- Condições: texto apenas; texto + selo visual; texto + selo visual/sonoro em segundo canal.
- Tarefas: 24 aprovações por participante, com 25% contendo alteração em valor, favorecido, moeda ou domínio.
- Desfecho primário: taxa de detecção de adulteração.
- Secundários: falso alarme, tempo, SUS, NASA-TLX e retenção após 7 dias.
- Randomização: ordem e condição contrabalançadas.
- Exclusão pré-definida: falha técnica ou abandono, nunca desempenho ruim.

## Gate

Avançar se a condição multissensorial melhorar a detecção em >= 20 pontos percentuais, com falso alarme <= 5% e mediana de confirmação <= 8 s após treinamento.

## Segurança técnica

- 1 milhão de envelopes aleatórios sem divergência entre implementações;
- fuzzing do parser e canonicalizador;
- property tests: mudança em campo crítico muda digest;
- 10.000 mutações de campo sem repetição de codeword observável completa;
- teste de replay, expiração, origin/RP incorretos e downgrade;
- revisão independente antes de piloto com dinheiro real.

## Privacidade e ética

Consentimento informado, dados sintéticos, nenhuma senha real, possibilidade de retirada, relatório de acessibilidade e tratamento conforme LGPD.
