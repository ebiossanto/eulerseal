# ADR 0003: Codeword perceptual com Reed-Muller RM(1,5)

- Status: aceito para protótipo
- Data: 2026-11-20

## Contexto

A codeword perceptual (malha, landmarks, paleta, áudio) deve ser separada da segurança criptográfica e ter distância de Hamming mínima, para que operações diferentes produzam selos perceptualmente distantes. Derivar os atributos de bits adjacentes do hash (como no protótipo inicial) gera códigos próximos para hashes próximos.

## Decisão

Derivar a codeword via código de Reed-Muller RM(1,5):

- seletor de 6 bits do digest é espalhado em uma codeword de 32 bits;
- 64 codewords, distância mínima de Hamming 16 (>= 10 exigido por PROTOCOL.md §6);
- os 30 bits observáveis são lidos da codeword; ao descartar 2 bits, a distância mínima cai no máximo para 14 (ainda >= 10).

O catálogo é explícito (`codewordCatalog`) e a distância mínima é verificada por teste automatizado (`tests/codeword.test.ts`).

## Consequências

- Construção padrão e provável: a distância mínima de RM(1,5) é 2^(5-1) = 16, verificável sem depender de sorte.
- Limitação: o catálogo v1 tem 64 codewords, o que conflita com a meta do VALIDATION_PLAN de "10.000 mutações sem repetição de codeword completa". Essa riqueza exige uma codeword mais longa.
- A segurança continua no digest (256 bits) e na assinatura; a codeword é apenas controle de detecção.

## Alternativas e caminho futuro

- RM(2,6): 64 bits de comprimento, 4M de codewords, distância mínima 16 — enriquece o espaço perceptual sem perder distância; exige ampliar o vetor perceptual além de 30 bits.
- BCH (ex.: [63,36,11]) ou busca gulosa: catálogos maiores, porém com implementação mais complexa.
