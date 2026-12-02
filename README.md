# SpaceDonate

Páginas de apoio para streamers, checkout Pix e alertas privados para OBS. Stack: Next.js 16, React 19, Prisma e PostgreSQL. O modo padrão é de demonstração, sem movimentação financeira.

## Desenvolvimento

Use Node 24 e `npm ci`. Copie `.env.example` para `.env` local, configure um banco de desenvolvimento e gere um segredo aleatório de ao menos 32 bytes para `JWT_SECRET`. Aplique `npx prisma migrate deploy` **apenas no banco de desenvolvimento preparado para isso**. `LEDGER_ENABLED=true` habilita o histórico e os alertas. `npm run dev` abre o site na porta 3000.

## Testes

Rode `npm run build`. Configure `TEST_DATABASE_URL` para um PostgreSQL **descartável**, no localhost, com banco chamado `spacedonate_test`; rode `npm test`. A suíte aplica migrations e cria usuários de teste nesse banco. As chamadas externas de pagamento são substituídas por um provedor simulado. O CI usa um PostgreSQL isolado por execução.

## Operação

Consulte [o roteiro de ativação](VERCEL_ENV_SETUP.md). Os arquivos de `docs/legado` não fazem parte da aplicação. A fonte de verdade para o banco é `prisma/schema.prisma` com suas migrations. O total do painel é bruto; não é saldo sacável.
