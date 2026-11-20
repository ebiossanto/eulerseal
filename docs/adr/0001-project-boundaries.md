# ADR 0001: Fronteiras iniciais do EulerSeal

- Status: aceito para protótipo
- Data: gerada pelo bootstrap; revisar antes do primeiro commit funcional

## Decisão

Separar protocolo, renderizador, recibos, aplicação web e segundo canal. O renderizador recebe apenas uma codeword validada, nunca credenciais ou dados críticos em claro.

## Consequências

A representação sensorial pode falhar ou ser substituída sem alterar a verificação criptográfica. Vetores dourados deverão impedir divergência entre plataformas.
