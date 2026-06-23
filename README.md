# Finanças da Família

App de gestão financeira pessoal e familiar. Substitui a planilha anual por um
livro-razão de eventos: tudo é um **Lançamento** (entrada/saída), com cartões
modelados como **faturas**, reembolsos como **dívidas entre pessoas**, e cada
família num **espaço isolado** (multi-tenant).

> **Status:** Fase 1 (Acesso e Cadastros) — scaffold da fundação.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions, TypeScript) |
| UI | Tailwind CSS v4 + shadcn/ui + lucide-react |
| Banco | PostgreSQL (Neon) |
| ORM | Prisma 6 |
| Auth | Auth.js (NextAuth v5) — Credentials + sessão JWT |
| Hash de senha | bcryptjs |
| Validação | Zod |
| Hospedagem | Vercel + Neon |
| Tooling | ESLint, tsx (seed) |

## Pré-requisitos

- Node 20+
- Uma conta no [Neon](https://neon.tech) (Postgres grátis)
- **Não rode dentro de pastas do OneDrive/Dropbox** (o `node_modules` quebra o sync).

## Setup

```bash
npm install

# 1. Configurar variáveis
cp .env.example .env
#   preencha DATABASE_URL / DIRECT_URL (Neon) e gere o AUTH_SECRET:
npx auth secret

# 2. Criar as tabelas e popular dados iniciais
npm run db:migrate      # cria a primeira migration
npm run db:seed         # cria a "Família da Angela" + cadastros base

# 3. Rodar
npm run dev             # http://localhost:3000
```

Login inicial (após o seed): `angela.oliveira.rcc@gmail.com` / `trocar123`
(troque a senha — e o hash do seed — assim que a Auth estiver no ar).

## Scripts

| Comando | O quê |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` / `start` | produção |
| `npm run db:migrate` | cria/aplica migrations |
| `npm run db:push` | sincroniza schema sem migration (protótipo) |
| `npm run db:seed` | popula dados iniciais |
| `npm run db:studio` | abre o Prisma Studio |

## Estrutura

```
app/            rotas (App Router)
lib/db.ts       cliente Prisma (singleton)
lib/session.ts  getCtx() — resolve usuário + família da sessão (multi-tenant)
lib/utils.ts    helper cn() do shadcn
prisma/         schema + seed
```

## Roadmap (fases)

1. **Acesso e cadastros** ← você está aqui
2. Lançamentos avulsos (pago/pendente)
3. Recorrências e parcelamentos
4. Cartão, fatura, rateio e livro de dívidas
5. Painel e fechamento mensal (fim do MVP)
6+. Planejamento, metas, investimentos
