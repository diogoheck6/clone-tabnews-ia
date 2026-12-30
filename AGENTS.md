# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** é uma implementação do [TabNews](http://tabnews.com.br) para o [curso.dev](https://curso.dev), construída utilizando agentes de IA.

## Stack

- **Next.js** com App Router (diretório `app/`)
- **React**
- **Node.js** (versão definida em `.nvmrc`)
- JavaScript (sem TypeScript)
- **PostgreSQL** 19.0 via Docker Compose (`compose.yaml`), com credenciais locais em `.env.development`

As versões exatas das dependências estão no `package.json`.

## Comandos

```bash
docker compose up -d --wait  # sobe o banco local
docker compose down          # para o banco (os dados ficam no volume)

npm run dev    # servidor de desenvolvimento
npm run build  # build de produção
npm run start  # servidor de produção (após o build)
npm test       # build + testes (Vitest) contra o servidor de produção (requer o banco no ar)
```

## Convenções

- Idioma da interface e do conteúdo: português (pt-BR).
- Toda rota precisa de um teste E2E em `tests/`, que acessa o servidor e o banco de dados de verdade, sem mocks.
