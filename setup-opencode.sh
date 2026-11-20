#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

echo "[1/6] Verificando ferramentas"
command -v git >/dev/null || { echo "ERRO: instale Git."; exit 1; }
command -v node >/dev/null || { echo "ERRO: instale Node.js 20+."; exit 1; }
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || { echo "ERRO: Node.js 20+ requerido."; exit 1; }
command -v npm >/dev/null || { echo "ERRO: npm nao encontrado."; exit 1; }

if ! command -v opencode >/dev/null; then
  echo "OpenCode nao encontrado. Instalando via npm..."
  npm install -g opencode-ai
fi

echo "[2/6] Inicializando Git"
if [ ! -d .git ]; then git init; fi

echo "[3/6] Criando estrutura"
mkdir -p apps/web apps/mobile packages/protocol packages/renderer packages/receipts tests/vectors docs/adr research .opencode/agents .opencode/commands

echo "[4/6] Instalando dependencias do prototipo"
npm install

echo "[5/6] Executando testes de base"
npm test

echo "[6/6] Preparando Git"
cat > .gitignore <<'EOF'
node_modules/
dist/
coverage/
.env
.env.*
!.env.example
*.pem
*.key
*.p12
.DS_Store
EOF

git add AGENTS.md opencode.jsonc .opencode README.md PRODUCT.md PROTOCOL.md NOVELTY.md PATENT_DRAFT.md THREAT_MODEL.md VALIDATION_PLAN.md src test package.json package-lock.json .gitignore 2>/dev/null || true

cat <<'EOF'

Area de trabalho preparada.

Proximos passos manuais:
1. Execute: opencode
2. Dentro do OpenCode, use: /connect
3. Selecione OpenCode Go e cole sua API key.
4. Confirme o modelo opencode-go/deepseek-v4-pro.
5. Abra OPENCODE_MASTER_PROMPT.md e cole o prompt em modo Plan.
6. Depois de revisar o plano, mude para Build e autorize somente comandos esperados.

Nao coloque API keys, chaves privadas ou dados reais no repositorio.
EOF
