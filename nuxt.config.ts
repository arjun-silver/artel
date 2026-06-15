import { fileURLToPath } from "node:url"

import type { VueTSConfig } from "nuxt/schema"

const webRoot = fileURLToPath(new URL(".", import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: "2026-01-21",

  //
  // Build, imports, language
  //

  ssr: false,

  experimental: {
    // С ssr:false Nuxt 4.4 не создаёт серверный vite-инстанс и не настраивает
    // vite-node IPC сокет, из-за чего дев-сервер падает на рендере SPA-оболочки.
    // Этот флаг заставляет настроить сокет через клиентский инстанс.
    viteEnvironmentApi: true,
  },

  alias: {
    "#web": webRoot,
  },

  typescript: {
    tsConfig: {
      vueCompilerOptions: {
        plugins: ["@vue/language-plugin-pug"],
      },
    },
  },

  nitro: {
    esbuild: {
      options: {
        // для top-level await
        target: "ESNext",
      },
    },
    hooks: {
      "types:extend": ({ tsConfig }) => {
        fixTsConfig(tsConfig!)
      },
    },
  },

  hooks: {
    "prepare:types": ({ tsConfig, nodeTsConfig, sharedTsConfig }) => {
      [tsConfig, nodeTsConfig, sharedTsConfig].forEach(fixTsConfig)
    },
  },

  css: [
    "~/assets/css/main.css",
  ],

  //
  // Modules & config
  //

  modules: [
    "@nuxt/ui",
    "nuxt-auth-utils",
  ],

  //
  // Runtime config
  //

  runtimeConfig: {
    session: {
      name: "artel-session",
      // NUXT_SESSION_PASSWORD
      // Generate with: openssl rand -hex 32
      password: "",
    },
    public: {
      // NUXT_PUBLIC_BASE_URL
      baseUrl: "",
    },
  },

  $development: {
    runtimeConfig: {
      session: {
        // Токен обязателен, иначе nuxt-auth-utils создаст сам случайный токен и запишет его в .env
        password: "0".repeat(32),
      },
      public: {
        baseUrl: "http://localhost:5321",
      },
    },
  },
})

function fixTsConfig(tsConfig: VueTSConfig) {
  tsConfig.include ??= []
  tsConfig.compilerOptions ??= {}
  tsConfig.compilerOptions.paths ??= {}

  // убрать лишние стандартные алиасы, чтобы остался ровно один ~, который и будем использовать
  for (const p of ["~~", "@@", "@", "#server", "#shared"]) {
    delete tsConfig.compilerOptions.paths[p]
    delete tsConfig.compilerOptions.paths[p + "/*"]
  }

  // добавляем bun, чтобы работали тесты
  tsConfig.compilerOptions.types ??= []
  tsConfig.compilerOptions.types.push("bun")
}
