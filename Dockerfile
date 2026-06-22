# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# ─── Dependencies ─────────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY apps/admin/package.json ./apps/admin/
COPY apps/worker/package.json ./apps/worker/
COPY packages/config/package.json ./packages/config/
COPY packages/types/package.json ./packages/types/
COPY packages/db/package.json ./packages/db/
RUN pnpm install --frozen-lockfile 2>/dev/null || pnpm install

# ─── Builder ──────────────────────────────────────────────────────────────────
FROM deps AS builder
COPY . .
ENV DATABASE_URL=postgresql://qazan:qazan@postgres:5432/qazan_motors?schema=public
RUN pnpm --filter @qazan/types build
RUN pnpm --filter @qazan/db generate
RUN pnpm --filter @qazan/db build
RUN pnpm --filter @qazan/api build
RUN pnpm --filter @qazan/web build
RUN pnpm --filter @qazan/admin build
RUN pnpm --filter @qazan/worker build
RUN pnpm deploy --filter @qazan/api --prod /prod/api
RUN pnpm deploy --filter @qazan/worker --prod /prod/worker

# ─── API ──────────────────────────────────────────────────────────────────────
FROM base AS api
RUN apk add --no-cache postgresql-client wget
WORKDIR /app
COPY --from=builder /prod/api ./
COPY scripts/docker-api-entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENV NODE_ENV=production
EXPOSE 4000
ENTRYPOINT ["/entrypoint.sh"]

# ─── Web ──────────────────────────────────────────────────────────────────────
FROM base AS web
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/messages ./apps/web/messages
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "apps/web/server.js"]

# ─── Admin ────────────────────────────────────────────────────────────────────
FROM base AS admin
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/apps/admin/.next/standalone ./
COPY --from=builder /app/apps/admin/.next/static ./apps/admin/.next/static
EXPOSE 3001
ENV PORT=3001
ENV HOSTNAME=0.0.0.0
CMD ["node", "apps/admin/server.js"]

# ─── Worker ───────────────────────────────────────────────────────────────────
FROM base AS worker
WORKDIR /app
COPY --from=builder /prod/worker ./
ENV NODE_ENV=production
CMD ["node", "dist/index.js"]
