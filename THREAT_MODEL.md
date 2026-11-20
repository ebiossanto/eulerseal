# Modelo de ameaças

## Ativos

Conteúdo da operação, intenção do usuário, credencial WebAuthn, chave de recibo, challenge e registro de auditoria.

## Ameaças e controles

- **Phishing de origem:** RP ID e origin validados por WebAuthn; domínio entra no envelope.
- **Alteração de valor/destino:** campos críticos entram no digest e são mostrados em texto e selo.
- **Replay:** challenge de 256 bits, expiração de 5 minutos e consumo único.
- **Comprometimento do navegador:** comparação em segundo dispositivo por canal independente.
- **Comprometimento dos dois canais:** fora da proteção; exigir revisão humana adicional ou hardware confiável.
- **Colisão visual:** catálogo com distância mínima e comparação criptográfica no backend; selo nunca substitui digest.
- **Deficiência visual/auditiva:** modalidades redundantes, rótulo textual e modo de alto contraste.
- **Manipulação de malha:** checagem topológica e hash de ativos do catálogo.
- **Telemetria sensível:** registrar somente identificadores pseudônimos, tempos e resultado; nunca campos críticos em claro.
- **Downgrade:** versão e política assinadas; rejeitar versão desconhecida.

## Limites

Não protege contra coerção, dispositivo completamente controlado, engenharia social sem inspeção, malware em todos os canais ou chave do servidor comprometida.
