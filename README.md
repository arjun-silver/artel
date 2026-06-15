# Artel

Nuxt 4 fullstack MVP for a creative freelance marketplace — clients post jobs, creators
showcase portfolios and apply.

## Stack

- Nuxt 4 (SPA, `ssr: false`)
- TypeScript
- Pug
- @nuxt/ui v4 (Tailwind v4)
- PostgreSQL + Orchid ORM
- tRPC
- nuxt-auth-utils (cookie sessions, scrypt password hashing)
- Bun

## Features

- Email/password auth with two roles: **client** and **creator**
- Creator profiles: display name, avatar, bio, skills, portfolio
- Local image uploads (avatars and portfolio images)
- Jobs: title, description, category, budget, deadline, status
- Applications: message + proposed price; clients review and select a creator

## Development

```bash
mise install
bun install
cp .env.example .env          # set DATABASE_URL if needed
createdb artel                # create the Postgres database
bun run db up                 # run migrations
bun run dev                   # http://localhost:3000
```

## Useful commands

```bash
bun run db up         # apply migrations
bun run db rollback   # roll back the last migration
bun run build         # production build (also serves as a typecheck/build smoke test)
```
