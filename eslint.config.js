// @ts-check

import { defineConfig } from "@ilyasemenov/eslint-config"
import { mdcLint } from "mdclint"

export default defineConfig({
  vue: true,
  vuePug: true,
  formatters: {
    markdown: true,
  },
  rules: {
    "ts/no-empty-object-type": "off",
  },
})
  .override("antfu/formatter/markdown", {
    ignores: ["apps/web/content/**/*.md"],
  })
  .append(await mdcLint({
    files: ["apps/web/content/**/*.md"],
    preset: "mdc",
  }))
