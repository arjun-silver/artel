<script setup lang="ts">
import { computed } from 'vue';

const route = useRoute();
const { user, loggedIn, isClient, isCreator, logout } = useAuth();

interface NavLink {
  label: string;
  to: string;
}

const navLinks = computed<NavLink[]>(() => {
  if (!loggedIn.value) return [];

  if (isCreator.value) {
    return [
      { label: 'Задачи', to: '/jobs' },
      { label: 'Креаторы', to: '/creators' },
      { label: 'Отклики', to: '/my/applications' },
    ];
  }

  if (isClient.value) {
    return [
      { label: 'Мои задачи', to: '/my/jobs' },
      { label: 'Креаторы', to: '/creators' },
      { label: 'Новая задача', to: '/jobs/new' },
    ];
  }

  return [];
});

const isActive = (to: string) =>
  to === '/' ? route.path === '/' : route.path.startsWith(to);

const displayName = computed(() => user.value?.displayName || user.value?.email || 'Профиль');

const avatarText = computed(() => {
  const name = user.value?.displayName || user.value?.email || '?';
  return name.trim().charAt(0).toUpperCase();
});

const roleLabel = computed(() => (isCreator.value ? 'Креатор' : isClient.value ? 'Заказчик' : ''));

const userMenuItems = computed(() => [
  [{ label: 'Профиль', icon: 'i-lucide-user', to: '/profile' }],
  [
    {
      label: 'Выйти',
      icon: 'i-lucide-log-out',
      onSelect: () => {
        void logout();
      },
    },
  ],
]);
</script>

<template lang="pug">
div.min-h-screen.flex.flex-col
  //- Чёрная шапка-плашка
  header.sticky.top-0.z-40(class="bg-inverted")
    UContainer
      div.flex.items-center.justify-between.gap-6(class="h-[4.25rem]")
        NuxtLink.flex.items-center(to="/" class="gap-2.5")
          span.inline-block.bg-red-500(class="w-3.5 h-3.5")
          span.font-display.text-2xl.tracking-tight(class="text-[#f4efe2]") АРТЕЛЬ

        nav.hidden.items-stretch(v-if="loggedIn" class="md:flex self-stretch")
          NuxtLink.flex.items-center.px-4.text-sm.font-medium.uppercase.tracking-wide.transition-colors(
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            :class="isActive(link.to) ? 'text-[#f4efe2] bg-red-500' : 'text-[#c9bd9d] hover:text-[#f4efe2]'"
          ) {{ link.label }}

        div.flex.items-center(v-if="loggedIn")
          UDropdownMenu(:items="userMenuItems" :ui="{ content: 'rounded-none ring-2 ring-inverted' }")
            button.flex.items-center.group(type="button" class="gap-2.5")
              div.hidden.text-right.leading-none(class="sm:block")
                div.text-sm.font-medium(class="text-[#f4efe2]") {{ displayName }}
                div.font-mono.uppercase.tracking-widest(class="text-[0.65rem] mt-1 text-[#938870]") {{ roleLabel }}
              span.flex.items-center.justify-center.bg-red-500.font-display.text-lg(class="w-9 h-9 text-[#f4efe2]") {{ avatarText }}

        div.flex.items-center.gap-3(v-else)
          NuxtLink.text-sm.uppercase.tracking-wide.font-medium(to="/login" class="text-[#c9bd9d] hover:text-[#f4efe2]") Войти
          UButton(to="/register" color="primary") Регистрация

  //- сигнальная красная линейка
  div.h-1.bg-red-500

  main.flex-1
    UContainer.py-10
      div.artel-rise
        slot

  //- Чёрный подвал
  footer.mt-auto(class="bg-inverted")
    UContainer
      div.flex.flex-col.gap-4.py-8(class="sm:flex-row sm:items-center sm:justify-between")
        div.flex.items-center(class="gap-2.5")
          span.inline-block.bg-red-500(class="w-3 h-3")
          span.font-display.text-xl(class="text-[#f4efe2]") АРТЕЛЬ
        p.font-mono.text-xs.uppercase(class="tracking-[0.2em] text-[#938870]") Артель творческих мастеров
        p.font-mono.text-xs(class="text-[#6c6453]") © {{ new Date().getFullYear() }}
</template>
