# Comece aqui

## Windows (PowerShell)

Pré-requisitos: Node.js 20+, Git e OpenCode (`npm install -g opencode-ai`).

```powershell
cd eulerseal_v2
npm install
npm run check
opencode
```

Se o PowerShell bloquear scripts (`npm.ps1`), a política de execução do usuário
deve estar em `RemoteSigned`:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

## Linux, macOS ou WSL2

```bash
unzip EulerSeal_OpenCode_Workspace.zip
cd eulerseal_opencode_workspace
./setup-opencode.sh
opencode
```

Dentro do OpenCode:

1. execute `/connect`;
2. escolha OpenCode Go;
3. informe sua API key;
4. confirme `opencode-go/deepseek-v4-pro`;
5. use modo Plan;
6. cole o conteúdo de `OPENCODE_MASTER_PROMPT.md`;
7. somente depois de revisar o plano, mude para Build.

O script não cria conta, não compra assinatura e não conhece sua API key.
