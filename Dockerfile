# syntax=docker/dockerfile:1.7

FROM node:20-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN apt-get update \
  && apt-get install -y --no-install-recommends protobuf-compiler ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable \
  && corepack prepare pnpm@10.33.0 --activate

WORKDIR /usr/src/app

FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/gateway/package.json apps/gateway/package.json
COPY apps/pledge-service/package.json apps/pledge-service/package.json
COPY apps/catalog-service/package.json apps/catalog-service/package.json
COPY apps/consumers-service/package.json apps/consumers-service/package.json
COPY apps/client/package.json apps/client/package.json
COPY packages/grpc-contracts/package.json packages/grpc-contracts/package.json

RUN pnpm install --frozen-lockfile

FROM deps AS builder

COPY . .

# Shared packages are generated and built once here. Runtime targets only copy
# this build output instead of rebuilding contracts per service image.
RUN pnpm --filter grpc-contracts gen:proto \
  && pnpm --filter grpc-contracts build \
  && pnpm --filter consumers-service build \
  && pnpm --filter catalog-service build \
  && pnpm --filter pledge-service build \
  && pnpm --filter gateway build \
  && pnpm --filter client build

FROM node:20-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /usr/src/app

COPY --from=builder /usr/src/app /usr/src/app

FROM runtime AS pledge-service
EXPOSE 50058
CMD ["node", "apps/pledge-service/dist/src/main.js"]

FROM runtime AS catalog-service
EXPOSE 50059
CMD ["node", "apps/catalog-service/dist/src/main.js"]

FROM runtime AS consumers-service
EXPOSE 50060
CMD ["node", "apps/consumers-service/dist/src/main.js"]

FROM runtime AS gateway
EXPOSE 3000
CMD ["node", "apps/gateway/dist/src/main.js"]

FROM nginx:1.27-alpine AS client
COPY --from=builder /usr/src/app/apps/client/dist /usr/share/nginx/html
COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
