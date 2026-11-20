# Rascunho técnico para avaliação de patente

**Aviso:** material de engenharia para discussão com agente de propriedade industrial. Não é parecer de patenteabilidade nem texto final de depósito.

## Título

Método e sistema para confirmação multissensorial, vinculada a conteúdo, de operações eletrônicas.

## Problema técnico

Interfaces de aprovação podem apresentar ou assinar conteúdo diferente do pretendido, e representações textuais extensas têm baixa saliência para alterações pontuais. Há necessidade de uma representação independente, determinística e verificável, vinculada ao conteúdo e à cerimônia criptográfica.

## Reivindicação independente de método, versão de trabalho

1. Método computacional de confirmação de uma operação eletrônica, compreendendo: receber campos críticos da operação; formar representação canônica incluindo identificador de parte confiável, tipo de ação, desafio não repetível e validade; calcular digest criptográfico; mapear uma palavra de código derivada do digest para uma malha fechada e para uma sequência sonora, sendo a palavra selecionada de catálogo com distância mínima predeterminada; validar a malha mediante incidência de faces, conectividade e característica de Euler; apresentar representações correspondentes em canais computacionais independentes; receber confirmação por credencial de chave pública vinculada ao desafio e ao digest; e emitir recibo assinado contendo o digest confirmado.

## Dependentes candidatas

- catálogo com distância de Hamming mínima >= limiar configurado;
- landmarks não colineares e paleta acessível;
- representação sonora relativa independente de oitava;
- supressão de exibição quando invariantes falham;
- QR apenas para emparelhamento, sem transportar segredo;
- segundo canal em dispositivo distinto;
- recibo COSE/JWS com política e tempo;
- adaptação acessível que preserva a mesma codeword;
- detecção de divergência entre digest local e servidor;
- aplicação em pagamento, prescrição, comando industrial ou assinatura documental.

## Figuras a produzir

1. arquitetura servidor, navegador e autenticador;
2. fluxo de canonicalização, digest, codeword e renderização;
3. malha com landmarks e checagem de invariantes;
4. máquina de estados da cerimônia;
5. recibo e verificação posterior;
6. comparação entre operação original e campo adulterado.

## Evidência técnica para fortalecer suficiência descritiva

- vetores de teste entre plataformas;
- algoritmo completo de seleção de codewords;
- definição formal da distância multimodal;
- resultados experimentais;
- exemplos de malhas válidas e inválidas;
- tempos e requisitos computacionais.
