export default defineAppConfig({
  ui: {
    colors: {
      primary: 'red',
      neutral: 'bone',
    },
    // Конструктивизм: острые углы, жирные чёрные рамки, прописные кнопки.
    card: {
      slots: {
        root: 'bg-elevated ring-2 ring-inverted rounded-none',
      },
    },
    button: {
      slots: {
        base: 'rounded-none font-semibold uppercase tracking-wide',
      },
      defaultVariants: {
        size: 'md',
      },
    },
    input: {
      slots: {
        root: 'w-full',
        base: 'rounded-none ring-2 ring-inverted',
      },
    },
    textarea: {
      slots: {
        base: 'rounded-none ring-2 ring-inverted',
      },
    },
    badge: {
      slots: {
        base: 'rounded-none font-mono uppercase tracking-wide',
      },
    },
    selectMenu: {
      slots: {
        base: 'rounded-none ring-2 ring-inverted',
      },
    },
  },
})
