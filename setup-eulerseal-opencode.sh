#!/usr/bin/env bash
# EulerSeal + OpenCode workspace bootstrap
# Supported: Ubuntu/Debian, WSL2, macOS, Windows (Git Bash). Requires Bash 4+, Git, Node.js 20+ and npm.
set -Eeuo pipefail
IFS=$'\n\t'

PROJECT_NAME="eulerseal"
TARGET_DIR="${PWD}/${PROJECT_NAME}"
FORCE=0
SKIP_INSTALL=0
SKIP_OPENCODE_INSTALL=0

usage() {
  cat <<'USAGE'
Uso:
  bash setup-eulerseal-opencode.sh [opcoes]

Opcoes:
  --dir CAMINHO             Diretorio do projeto (padrao: ./eulerseal)
  --force                   Sobrescreve arquivos de configuracao gerados
  --skip-install            Nao executa npm install
  --skip-opencode-install   Nao instala o OpenCode globalmente
  -h, --help                Exibe esta ajuda

Exemplos:
  bash setup-eulerseal-opencode.sh
  bash setup-eulerseal-opencode.sh --dir "$HOME/projetos/eulerseal"
  bash setup-eulerseal-opencode.sh --dir ./eulerseal --force
USAGE
}

log()  { printf '\033[1;36m[EulerSeal]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[AVISO]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[ERRO]\033[0m %s\n' "$*" >&2; exit 1; }

on_error() {
  local code=$?
  printf '\033[1;31m[ERRO]\033[0m Falha na linha %s, comando: %s (codigo %s)\n' \
    "${BASH_LINENO[0]:-?}" "${BASH_COMMAND:-?}" "$code" >&2
  exit "$code"
}
trap on_error ERR

while (($#)); do
  case "$1" in
    --dir)
      (($# >= 2)) || die "--dir requer um caminho."
      TARGET_DIR="$2"
      shift 2
      ;;
    --force) FORCE=1; shift ;;
    --skip-install) SKIP_INSTALL=1; shift ;;
    --skip-opencode-install) SKIP_OPENCODE_INSTALL=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) die "Opcao desconhecida: $1" ;;
  esac
done

expand_path() {
  case "$1" in
    ~) printf '%s\n' "$HOME" ;;
    ~/*) printf '%s/%s\n' "$HOME" "${1#~/}" ;;
    /*) printf '%s\n' "$1" ;;
    *) printf '%s/%s\n' "$PWD" "$1" ;;
  esac
}
TARGET_DIR="$(expand_path "$TARGET_DIR")"

command_exists() { command -v "$1" >/dev/null 2>&1; }

write_file() {
  local path="$1"
  local mode="${2:-0644}"
  mkdir -p "$(dirname "$path")"
  if [[ -e "$path" && "$FORCE" -ne 1 ]]; then
    warn "Preservado (ja existe): ${path#$TARGET_DIR/}"
    cat >/dev/null
    return 0
  fi
  cat >"$path"
  chmod "$mode" "$path"
  log "Criado: ${path#$TARGET_DIR/}"
}

check_platform() {
  local os
  os="$(uname -s)"
  case "$os" in
    Linux|Darwin) ;;
    MINGW*|MSYS*|CYGWIN*) log "Ambiente Windows (Git Bash) detectado." ;;
    *) die "Sistema nao suportado diretamente: $os. No Windows use Git Bash, WSL2 ou Ubuntu." ;;
  esac

  if [[ -r /proc/version ]] && grep -qi microsoft /proc/version; then
    log "Ambiente WSL detectado."
  fi
}

check_prerequisites() {
  command_exists git || die "Git nao encontrado. Instale git e execute novamente."
  command_exists node || die "Node.js nao encontrado. Instale Node.js 20 LTS ou superior."
  command_exists npm || die "npm nao encontrado. Instale uma distribuicao completa do Node.js."

  local major
  major="$(node -p 'Number(process.versions.node.split(".")[0])')"
  [[ "$major" =~ ^[0-9]+$ ]] || die "Nao foi possivel identificar a versao do Node.js."
  ((major >= 20)) || die "Node.js 20+ requerido; encontrado: $(node --version)."

  log "Git: $(git --version)"
  log "Node.js: $(node --version)"
  log "npm: $(npm --version)"
}

install_opencode() {
  if command_exists opencode; then
    log "OpenCode encontrado: $(opencode --version 2>/dev/null || printf 'versao nao informada')"
    return
  fi
  if ((SKIP_OPENCODE_INSTALL)); then
    warn "OpenCode nao instalado por causa de --skip-opencode-install."
    return
  fi
  log "Instalando OpenCode com npm global..."
  npm install --global opencode-ai
  command_exists opencode || die "A instalacao terminou, mas 'opencode' nao entrou no PATH. Abra novo terminal ou ajuste o PATH do npm."
}

create_directories() {
  mkdir -p "$TARGET_DIR"/{apps/{web,mobile},packages/{protocol,renderer,receipts},tests/vectors,docs/adr,research,scripts}
  mkdir -p "$TARGET_DIR/.opencode"/{agents,commands}
}

create_root_files() {
  write_file "$TARGET_DIR/package.json" <<'EOF'
{
  "name": "eulerseal",
  "version": "0.1.0",
  "private": true,
  "description": "Confirmacao multissensorial vinculada ao conteudo para operacoes de alto risco",
  "type": "module",
  "packageManager": "npm@10",
  "engines": { "node": ">=20" },
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "build": "npm run build --workspaces --if-present",
    "clean": "node scripts/clean.mjs",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "lint": "eslint \"packages/**/*.ts\" \"tests/**/*.ts\" --max-warnings=0",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "typecheck": "tsc --build --pretty false",
    "check": "npm run format:check && npm run lint && npm run typecheck && npm test && npm run build"
  },
  "devDependencies": {
    "@eslint/js": "^9.0.0",
    "@types/node": "^22.0.0",
    "@vitest/coverage-v8": "^3.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.7.0",
    "typescript-eslint": "^8.0.0",
    "vitest": "^3.0.0"
  }
}
EOF

  write_file "$TARGET_DIR/tsconfig.base.json" <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "noPropertyAccessFromIndexSignature": true,
    "useUnknownInCatchVariables": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "skipLibCheck": true
  }
}
EOF

  write_file "$TARGET_DIR/tsconfig.json" <<'EOF'
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": { "noEmit": true },
  "include": ["tests/**/*.ts"],
  "references": [
    { "path": "./packages/protocol" },
    { "path": "./packages/renderer" },
    { "path": "./packages/receipts" }
  ]
}
EOF

  write_file "$TARGET_DIR/eslint.config.js" <<'EOF'
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/coverage/**', '**/node_modules/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error'
    }
  }
);
EOF

  write_file "$TARGET_DIR/.prettierrc.json" <<'EOF'
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
EOF

  write_file "$TARGET_DIR/.prettierignore" <<'EOF'
node_modules
dist
coverage
package-lock.json
EOF

  write_file "$TARGET_DIR/.gitignore" <<'EOF'
node_modules/
dist/
coverage/
.vite/
*.tsbuildinfo
.env
.env.*
!.env.example
*.pem
*.key
*.p12
*.pfx
.DS_Store
Thumbs.db
.opencode/session/
EOF

  write_file "$TARGET_DIR/.env.example" <<'EOF'
# Apenas exemplos. Nunca coloque chaves reais no Git.
EULERSEAL_RP_ID=localhost
EULERSEAL_ORIGIN=http://localhost:5173
EULERSEAL_RECEIPT_KEY_ID=development-only
EOF

  write_file "$TARGET_DIR/scripts/clean.mjs" <<'EOF'
import { rm } from 'node:fs/promises';
import { glob } from 'node:fs/promises';

for await (const path of glob(['**/dist', '**/coverage', '**/*.tsbuildinfo'], {
  exclude: ['node_modules/**'],
})) {
  await rm(path, { recursive: true, force: true });
}
EOF
}

create_packages() {
  for pkg in protocol renderer receipts; do
    mkdir -p "$TARGET_DIR/packages/$pkg/src"
    write_file "$TARGET_DIR/packages/$pkg/package.json" <<EOF
{
  "name": "@eulerseal/$pkg",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } },
  "scripts": {
    "build": "tsc --build",
    "typecheck": "tsc --build --pretty false"
  }
}
EOF
    write_file "$TARGET_DIR/packages/$pkg/tsconfig.json" <<'EOF'
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src/**/*.ts"]
}
EOF
  done

  write_file "$TARGET_DIR/packages/protocol/src/index.ts" <<'EOF'
import { createHash, randomBytes } from 'node:crypto';

export const PROTOCOL_VERSION = 1 as const;
export const DOMAIN_SEPARATOR = 'EulerSeal/1\0';

export interface CriticalPaymentFields {
  readonly amountMinor: number;
  readonly currency: string;
  readonly payeeId: string;
}

export interface EulerSealEnvelope {
  readonly v: typeof PROTOCOL_VERSION;
  readonly rp: string;
  readonly action: 'payment.approve';
  readonly subject: string;
  readonly critical: CriticalPaymentFields;
  readonly challenge: string;
  readonly issuedAt: number;
  readonly expiresAt: number;
}

function normalize(value: unknown): unknown {
  if (typeof value === 'string') return value.normalize('NFC');
  if (typeof value === 'boolean') return value;
  if (Number.isSafeInteger(value)) return value;
  if (Array.isArray(value)) return value.map(normalize);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => {
          if (item === null || item === undefined) throw new TypeError('null/undefined proibido');
          return [key.normalize('NFC'), normalize(item)];
        }),
    );
  }
  throw new TypeError('Tipo nao permitido no envelope canonico');
}

/** Protótipo estrito. Substituir por RFC 8785 ou CBOR determinístico antes de produção. */
export function canonicalize(value: unknown): string {
  return JSON.stringify(normalize(value));
}

export function digestEnvelope(envelope: EulerSealEnvelope): string {
  return createHash('sha256')
    .update(DOMAIN_SEPARATOR, 'utf8')
    .update(canonicalize(envelope), 'utf8')
    .digest('hex');
}

export function createChallenge(): string {
  return randomBytes(32).toString('base64url');
}

export function validateEnvelope(envelope: EulerSealEnvelope, now: number): void {
  if (!Number.isSafeInteger(envelope.critical.amountMinor) || envelope.critical.amountMinor < 0) {
    throw new Error('Valor monetario invalido');
  }
  if (Buffer.from(envelope.challenge, 'base64url').length !== 32) {
    throw new Error('Challenge deve conter 32 bytes');
  }
  if (envelope.issuedAt > now + 30) throw new Error('issuedAt no futuro');
  if (envelope.expiresAt < now) throw new Error('Envelope expirado');
  if (envelope.expiresAt - envelope.issuedAt > 300) throw new Error('Validade excede 300 s');
}
EOF

  write_file "$TARGET_DIR/packages/renderer/src/index.ts" <<'EOF'
export interface Mesh {
  readonly vertices: ReadonlyArray<readonly [number, number, number]>;
  readonly faces: ReadonlyArray<readonly [number, number, number]>;
}

const edgeKey = (a: number, b: number): string =>
  a < b ? `${String(a)},${String(b)}` : `${String(b)},${String(a)}`;

export interface MeshCertificate {
  readonly vertices: number;
  readonly edges: number;
  readonly faces: number;
  readonly chi: number;
  readonly connected: boolean;
  readonly twoFacesPerEdge: boolean;
  readonly validFaces: boolean;
  readonly valid: boolean;
}

export function certifyMesh(mesh: Mesh): MeshCertificate {
  const vertexCount = mesh.vertices.length;
  const incidence = new Map<string, number>();
  let validFaces = true;

  for (const face of mesh.faces) {
    if (new Set(face).size !== 3 || face.some((index) => index < 0 || index >= vertexCount)) {
      validFaces = false;
      continue;
    }
    for (let index = 0; index < 3; index += 1) {
      const next = (index + 1) % 3;
      const key = edgeKey(face[index] ?? -1, face[next] ?? -1);
      incidence.set(key, (incidence.get(key) ?? 0) + 1);
    }
  }

  const adjacency = Array.from({ length: vertexCount }, () => new Set<number>());
  for (const key of incidence.keys()) {
    const [leftText, rightText] = key.split(',');
    const left = Number(leftText);
    const right = Number(rightText);
    adjacency[left]?.add(right);
    adjacency[right]?.add(left);
  }

  const seen = new Set<number>();
  const queue = vertexCount > 0 ? [0] : [];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined || seen.has(current)) continue;
    seen.add(current);
    for (const neighbor of adjacency[current] ?? []) queue.push(neighbor);
  }

  const edges = incidence.size;
  const faces = mesh.faces.length;
  const chi = vertexCount - edges + faces;
  const connected = seen.size === vertexCount;
  const twoFacesPerEdge = [...incidence.values()].every((count) => count === 2);

  return {
    vertices: vertexCount,
    edges,
    faces,
    chi,
    connected,
    twoFacesPerEdge,
    validFaces,
    valid: validFaces && connected && twoFacesPerEdge && chi === 2,
  };
}
EOF

  write_file "$TARGET_DIR/packages/receipts/src/index.ts" <<'EOF'
export interface ReceiptPayload {
  readonly version: 1;
  readonly digest: string;
  readonly rp: string;
  readonly action: string;
  readonly approvedAt: number;
  readonly policyId: string;
}

/** Interface apenas. Assinatura COSE_Sign1/JWS sera implementada apos ADR e revisao. */
export interface ReceiptSigner {
  sign(payload: ReceiptPayload): Promise<Uint8Array>;
  verify(receipt: Uint8Array): Promise<ReceiptPayload>;
}
EOF
}

create_tests() {
  write_file "$TARGET_DIR/tests/protocol.test.ts" <<'EOF'
import { describe, expect, it } from 'vitest';
import {
  canonicalize,
  createChallenge,
  digestEnvelope,
  validateEnvelope,
  type EulerSealEnvelope,
} from '../packages/protocol/src/index.js';

const base = (): EulerSealEnvelope => ({
  v: 1,
  rp: 'tesouraria.exemplo.br',
  action: 'payment.approve',
  subject: 'invoice-9841',
  critical: { amountMinor: 1_845_000, currency: 'BRL', payeeId: 'SYNTHETIC-001' },
  challenge: createChallenge(),
  issuedAt: 1_795_046_400,
  expiresAt: 1_795_046_700,
});

describe('EulerSeal/1 protocol', () => {
  it('canonicaliza independentemente da ordem das chaves', () => {
    expect(canonicalize({ b: 2, a: 1 })).toBe(canonicalize({ a: 1, b: 2 }));
  });

  it('muda o digest quando um campo critico muda', () => {
    const first = base();
    const second = { ...first, critical: { ...first.critical, amountMinor: 8_145_000 } };
    expect(digestEnvelope(first)).not.toBe(digestEnvelope(second));
  });

  it('gera challenge de 256 bits', () => {
    expect(Buffer.from(createChallenge(), 'base64url')).toHaveLength(32);
  });

  it('rejeita envelope expirado', () => {
    expect(() => {
      validateEnvelope(base(), 1_795_046_701);
    }).toThrow('expirado');
  });
});
EOF

  write_file "$TARGET_DIR/tests/renderer.test.ts" <<'EOF'
import { describe, expect, it } from 'vitest';
import { certifyMesh, type Mesh } from '../packages/renderer/src/index.js';

const tetrahedron: Mesh = {
  vertices: [
    [1, 1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, -1, -1],
  ],
  faces: [
    [0, 2, 1],
    [0, 1, 3],
    [0, 3, 2],
    [1, 2, 3],
  ],
};

describe('mesh certificate', () => {
  it('certifica tetraedro fechado', () => {
    expect(certifyMesh(tetrahedron)).toMatchObject({
      vertices: 4,
      edges: 6,
      faces: 4,
      chi: 2,
      valid: true,
    });
  });

  it('falha fechada quando uma face e removida', () => {
    expect(certifyMesh({ ...tetrahedron, faces: tetrahedron.faces.slice(1) }).valid).toBe(false);
  });
});
EOF
}

create_docs() {
  write_file "$TARGET_DIR/README.md" <<'EOF'
# EulerSeal

Camada experimental de confirmação multissensorial vinculada ao conteúdo para operações eletrônicas de alto risco. O primeiro caso é aprovação B2B de pagamentos com dados sintéticos.

## Segurança

O selo visual/sonoro não autentica, não é chave pública e não substitui WebAuthn. A segurança deve vir de canonicalização determinística, digest, challenge de uso único, validação de origin/RP ID, credencial de chave pública e recibo assinado.

## Comandos

```bash
npm install
npm run check
opencode
```

Leia `AGENTS.md` e `OPENCODE_MASTER_PROMPT.md` antes da primeira implementação.
EOF

  write_file "$TARGET_DIR/AGENTS.md" <<'EOF'
# Regras de desenvolvimento do EulerSeal

## Missão
Construir uma camada de confirmação multissensorial vinculada ao conteúdo para operações de alto risco. A primeira vertical é aprovação B2B de pagamentos.

## Restrições inegociáveis
- Nunca afirmar que `V - E + F = 2` autentica usuário ou operação.
- A característica de Euler é apenas um dos invariantes de integridade do renderizador.
- Nunca chamar a malha de chave pública, assinatura ou prova de senha.
- O selo sensorial é controle humano de detecção, não primitiva criptográfica.
- Não armazenar nem registrar secrets, challenges, credenciais, identificadores pessoais ou campos críticos reais.
- Não inventar propriedades de segurança. Exigir teste, prova, padrão ou hipótese explícita.

## Fronteiras
- `packages/protocol`: schema, canonicalização, digest, challenge, codeword e vetores.
- `packages/renderer`: renderização e validação de malha; não recebe segredos.
- `packages/receipts`: COSE_Sign1/JWS, verificação e rotação de chaves.
- `apps/web`: RP demonstrativa e cerimônia WebAuthn.
- `apps/mobile`: segundo canal independente.
- `tests/vectors`: vetores dourados entre runtimes.

## Padrões
- TypeScript strict e Node.js 20+.
- Valores monetários somente em unidades menores inteiras.
- Challenge com 32 bytes aleatórios, uso único e validade máxima padrão de 300 s.
- Produção deve usar RFC 8785 JCS ou CBOR determinístico.
- Validar challenge, origin, RP ID, UV/UP, expiração, replay e allowlist de algoritmos WebAuthn.
- Recibos versionados, assinados e com chave rotacionável. Nunca versionar chave privada.

## Gate de conclusão
1. Format, lint, typecheck, testes e build aprovados.
2. Teste para cada invariante alterado.
3. ADR para decisões arquiteturais ou criptográficas.
4. Modelo de ameaças atualizado.
5. Relatório de arquivos, comandos, resultados e riscos residuais.
EOF

  write_file "$TARGET_DIR/docs/adr/0001-project-boundaries.md" <<'EOF'
# ADR 0001: Fronteiras iniciais do EulerSeal

- Status: aceito para protótipo
- Data: gerada pelo bootstrap; revisar antes do primeiro commit funcional

## Decisão
Separar protocolo, renderizador, recibos, aplicação web e segundo canal. O renderizador recebe apenas uma codeword validada, nunca credenciais ou dados críticos em claro.

## Consequências
A representação sensorial pode falhar ou ser substituída sem alterar a verificação criptográfica. Vetores dourados deverão impedir divergência entre plataformas.
EOF

  write_file "$TARGET_DIR/THREAT_MODEL.md" <<'EOF'
# Modelo de ameaças inicial

## Cobrir no MVP
- alteração de valor, moeda, favorecido, domínio ou ação;
- replay e expiração;
- divergência de canonicalização;
- malha inválida exibida como válida;
- vazamento em logs;
- downgrade de versão.

## Fora do MVP
- compromisso simultâneo dos dois canais;
- coerção;
- endpoint totalmente controlado;
- movimentação de dinheiro real;
- recuperação de conta e ciclo de vida completo de credencial.
EOF

  write_file "$TARGET_DIR/OPENCODE_MASTER_PROMPT.md" <<'EOF'
# Prompt mestre

Use primeiro no agente **Plan** e somente depois no agente **Build**.

```text
Você é o engenheiro principal do EulerSeal. Leia integralmente AGENTS.md, README.md, THREAT_MODEL.md, docs/adr e o código atual.

Objetivo da primeira milestone:
1. Consolidar o monorepo TypeScript estrito.
2. Substituir o canonicalizador provisório por RFC 8785 JCS ou CBOR determinístico, com justificativa em ADR.
3. Publicar vetores dourados compartilhados entre Node e navegador.
4. Projetar uma codeword perceptual versionada e um catálogo com distância mínima automatizadamente verificada.
5. Completar o validador de malha com orientação consistente e testes negativos.
6. Criar demonstração local somente com dados sintéticos.
7. Não implementar banco, nuvem, dinheiro real ou criptografia própria.

Antes de editar, entregue inventário, árvore proposta, dependências exatas, critérios verificáveis, ameaças cobertas/não cobertas e sequência de commits. Depois da aprovação, implemente a menor fatia vertical completa.

Rode `npm run check`. Chame @security-reviewer. Corrija achados críticos e altos confirmados. Não enfraqueça testes. Finalize com arquivos alterados, comandos, resultados, riscos residuais e próximo passo.
```
EOF
}

create_opencode_config() {
  write_file "$TARGET_DIR/opencode.jsonc" <<'EOF'
{
  "$schema": "https://opencode.ai/config.json",
  "model": "opencode-go/deepseek-v4-pro",
  "default_agent": "eulerseal",
  "autoupdate": true,
  "permission": {
    "edit": "allow",
    "shell": "ask"
  },
  "agents": {
    "eulerseal": {
      "description": "Agente principal de engenharia do EulerSeal",
      "mode": "primary",
      "model": "opencode-go/deepseek-v4-pro"
    }
  }
}
EOF

  write_file "$TARGET_DIR/.opencode/agents/security-reviewer.md" <<'EOF'
---
description: Revisa seguranca, binding criptografico, replay, privacidade e alegacoes
mode: subagent
model: opencode-go/deepseek-v4-pro
permissions:
  - action: edit
    resource: "*"
    effect: deny
  - action: shell
    resource: "*"
    effect: deny
---
Revise como adversario. Liste achados por severidade, com arquivo e linha. Verifique canonicalizacao, replay, challenge/digest binding, RP/origin, recibos, logs, privacidade, downgrade, primitivas inseguras, fronteiras do renderizador e alegacoes sem evidencia. Nao edite arquivos.
EOF

  write_file "$TARGET_DIR/.opencode/agents/test-engineer.md" <<'EOF'
---
description: Implementa testes deterministas, de propriedade, fuzz e cross-runtime
mode: subagent
model: opencode-go/deepseek-v4.1-flash
---
Crie testes executaveis e fixtures sinteticas minimas. Cubra normalizacao Unicode, mutacao de campo critico, replay, expiração, envelope malformado, vetores dourados, distancia de codeword, rejeicao de malha e fallbacks de acessibilidade. Nunca enfraqueca assercoes apenas para passar.
EOF

  write_file "$TARGET_DIR/.opencode/commands/next-slice.md" <<'EOF'
Leia AGENTS.md, README.md, THREAT_MODEL.md, ADRs e testes. Planeje e implemente a proxima menor fatia vertical completa. Declare criterios de aceitacao; execute `npm run check`; use @security-reviewer; corrija achados criticos/altos confirmados; finalize com arquivos, comandos/resultados, riscos residuais e proxima fatia.
EOF
}

initialize_git() {
  cd "$TARGET_DIR"
  if [[ ! -d .git ]]; then
    git init
    log "Repositorio Git inicializado."
  fi
  git config --local core.autocrlf input
  git add .
  log "Arquivos adicionados ao staging. Revise com: git status && git diff --cached"
}

install_dependencies_and_test() {
  cd "$TARGET_DIR"
  if ((SKIP_INSTALL)); then
    warn "npm install e verificacoes ignorados por --skip-install."
    return
  fi
  log "Instalando dependencias npm..."
  npm install
  log "Formatando arquivos gerados..."
  npm run format
  log "Executando verificacao inicial..."
  npm run check
}

print_next_steps() {
  cat <<EOF

============================================================
EulerSeal preparado em:
  $TARGET_DIR

Proximos passos:
  cd "$TARGET_DIR"
  opencode

Dentro do OpenCode:
  1. Execute /connect
  2. Selecione OpenCode Go e informe sua API key
  3. Confirme o modelo opencode-go/deepseek-v4-pro
  4. Selecione o agente Plan
  5. Cole o conteudo de OPENCODE_MASTER_PROMPT.md
  6. Revise o plano antes de mudar para Build

Antes do primeiro commit:
  git status
  git diff --cached
  git commit -m "chore: bootstrap secure EulerSeal workspace"

Seguranca:
  - Nunca versione API keys ou chaves privadas.
  - Use apenas dados sinteticos no MVP.
  - Mantenha comandos shell em modo ask.
============================================================
EOF
}

main() {
  log "Iniciando setup completo do EulerSeal para OpenCode."
  check_platform
  check_prerequisites
  install_opencode
  create_directories
  create_root_files
  create_packages
  create_tests
  create_docs
  create_opencode_config
  initialize_git
  install_dependencies_and_test
  print_next_steps
}

main "$@"
