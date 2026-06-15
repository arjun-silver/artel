# syntax=docker/dockerfile:1

# ---------- Сборка ----------
# Базируемся на Node (надёжно собирает Nuxt и запускает Nitro),
# а Bun ставим глобально для установки зависимостей и прогона миграций (TS).
FROM node:22-slim AS build
WORKDIR /app

RUN npm install -g bun@1

# Сначала зависимости (кэш слоя). --ignore-scripts: пропускаем собственный
# postinstall проекта (он завязан на локальный путь к node); native-бинарники
# esbuild ставятся через optionalDependencies и в скрипте не нуждаются.
COPY package.json bun.lock ./
RUN bun install --ignore-scripts

# Исходники и сборка
COPY . .
RUN node node_modules/@nuxt/cli/bin/nuxi.mjs prepare \
 && node node_modules/@nuxt/cli/bin/nuxi.mjs build

# ---------- Рантайм ----------
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0

RUN npm install -g bun@1

# Серверная сборка Nitro
COPY --from=build /app/.output ./.output
# node_modules + исходники БД нужны, чтобы прогнать миграции при старте
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/server ./server
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/bun.lock ./bun.lock
COPY docker-entrypoint.sh ./docker-entrypoint.sh

# Render/хостинг прокидывает PORT; Nitro его уважает (по умолчанию 3000).
EXPOSE 3000
CMD ["sh", "./docker-entrypoint.sh"]
