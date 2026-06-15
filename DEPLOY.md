# Бесплатный деплой Artel

Стек: **Render** (хостинг приложения, Docker) + **Neon** (Postgres). Полностью бесплатно, без банковской карты. Картинки хранятся в БД, поэтому переживают перезапуски и не нужен отдельный сервис хранения.

Время на всё — ~20–30 минут.

---

## 1. База данных — Neon

1. Зайти на <https://neon.tech>, войти через GitHub/Google (карта не нужна).
2. **Create project** → имя любое, регион — поближе (EU Central / Frankfurt).
3. После создания открыть **Connection Details** и скопировать **connection string**. Выглядит так:
   ```
   postgresql://user:pass@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   > Важно: берите **прямую** строку (без `-pooler` в хосте). Драйвер `postgres-js` использует prepared statements, которые конфликтуют с пулером Neon. И убедитесь, что в конце есть `?sslmode=require`.

Эту строку вставим в Render как `DATABASE_URL`.

---

## 2. Код — в GitHub

В корне проекта:

```bash
git init
git add -A
git commit -m "Artel MVP"
gh repo create artel --private --source=. --push
# либо вручную: создать репозиторий на github.com и
# git remote add origin <url> && git push -u origin main
```

---

## 3. Хостинг — Render

1. Зайти на <https://render.com>, войти через GitHub (карта не нужна для free).
2. **New → Blueprint** → выбрать репозиторий `artel`.
3. Render найдёт `render.yaml` и предложит создать сервис `artel`. Подтвердить (**Apply**).
4. На шаге переменных задать **`DATABASE_URL`** — вставить строку из Neon.
   `NUXT_SESSION_PASSWORD` создаётся автоматически.
5. Дождаться сборки (первый билд ~5–8 минут). Миграции применяются автоматически при старте контейнера.
6. Открыть выданный URL вида `https://artel.onrender.com`. Готово.

---

## Нюансы бесплатного тарифа

- **Холодный старт.** После 15 минут без трафика сервис засыпает; первый запрос потом идёт ~30–60 секунд. Для демо/валидации это нормально.
- **Картинки** хранятся в Postgres (bytea) и отдаются через `/uploads/<id>`. Лимит Neon free — 0.5 ГБ, для MVP с запасом.
- **Миграции** гоняются на каждом старте (`db-script.ts up`) — это идемпотентно.
- **Обновления.** `git push` в main → Render пересобирает и деплоит автоматически (`autoDeploy: true`).

## Локальный прогон продакшен-образа (опционально)

Если запущен Docker:

```bash
docker build -t artel .
docker run -p 3000:3000 \
  -e DATABASE_URL="<строка Neon>" \
  -e NUXT_SESSION_PASSWORD="$(openssl rand -hex 32)" \
  artel
# открыть http://localhost:3000
```
