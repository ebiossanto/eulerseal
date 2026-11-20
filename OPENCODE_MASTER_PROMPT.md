# Prompt mestre para iniciar o desenvolvimento

Cole o texto abaixo na primeira sessão do OpenCode, em modo **Plan**. Depois de aprovar o plano, alterne para **Build**.

```text
Você é o engenheiro principal do EulerSeal. Desenvolva um MVP seguro e mensurável de confirmação multissensorial vinculada ao conteúdo para aprovação B2B de pagamentos.

Leia integralmente AGENTS.md, README.md, PRODUCT.md, PROTOCOL.md, NOVELTY.md, PATENT_DRAFT.md, THREAT_MODEL.md e VALIDATION_PLAN.md. Trate esses documentos como requisitos, mas sinalize inconsistências. Não trate o protótipo em src/eulerseal.mjs como código de produção.

Objetivo da primeira milestone:
1. Criar um monorepo TypeScript estrito com apps/web, apps/mobile, packages/protocol, packages/renderer e packages/receipts.
2. Implementar em packages/protocol o schema EulerSeal/1, canonicalização padrão RFC 8785 ou CBOR determinístico, SHA-256 com domain separation e vetores dourados.
3. Implementar a derivação versionada de uma codeword perceptual. Ela deve ser separada da segurança criptográfica, ter catálogo explícito e teste automatizado da distância mínima.
4. Criar validador de malha que exija faces válidas, conectividade, duas faces por aresta, orientação consistente e chi=2. Malha inválida deve falhar fechada.
5. Criar uma demonstração web local com duas operações sintéticas, uma autêntica e outra com um campo crítico alterado. Não implementar dinheiro real.
6. Criar testes unitários, property-based e vetores compartilhados entre Node e navegador.
7. Documentar cada decisão relevante em docs/adr.

Restrições:
- Não implementar criptografia caseira.
- Não usar valores monetários em ponto flutuante.
- Não coletar dados pessoais.
- Não declarar patenteabilidade ou eficácia humana sem evidência.
- Não usar Euler como autenticação.
- Não adicionar banco de dados ou nuvem nesta milestone.
- Não registrar campos críticos, challenge ou credenciais em logs.

Antes de editar:
A. Faça inventário do repositório.
B. Proponha árvore final e dependências exatas, explicando cada uma.
C. Defina critérios de aceitação verificáveis.
D. Liste ameaças cobertas e não cobertas.
E. Divida em commits pequenos.

Após aprovação, implemente a milestone. Rode formatador, typecheck, testes, property tests e build. Use @security-reviewer antes de concluir. Corrija achados críticos e altos. Ao final, entregue relatório com arquivos, comandos, resultados, riscos residuais e próxima milestone.
```
