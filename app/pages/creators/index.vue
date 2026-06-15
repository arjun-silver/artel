<script setup lang="ts">
import { ref, watch } from 'vue';

const search = ref('');
const skill = ref('');

const { data: creators, pending, refresh } = await useAsyncData(
  'creators-list',
  () =>
    useTrpc().profile.listCreators.query({
      search: search.value || undefined,
      skill: skill.value || undefined,
    }),
);

// Дебаунс повторных запросов при вводе.
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
watch([search, skill], () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    refresh();
  }, 300);
});
</script>

<template lang="pug">
div
  div.mb-6
    h1.text-2xl.font-bold Креаторы
    p.text-muted.mt-1 Найдите талантливых исполнителей для вашей задачи.

  div.grid.gap-3.mb-6(class="sm:grid-cols-2")
    UInput(
      v-model="search"
      icon="i-lucide-search"
      placeholder="Поиск по имени"
      class="w-full"
    )
    UInput(
      v-model="skill"
      icon="i-lucide-sparkles"
      placeholder="Навык, например иллюстрация"
      class="w-full"
    )

  div(v-if="pending")
    p.text-muted Загрузка…

  div.text-center.py-16(v-else-if="!creators || creators.length === 0")
    UIcon.text-4xl.text-muted(name="i-lucide-users")
    h2.text-lg.font-semibold.mt-3 Ничего не найдено
    p.text-muted.mt-1 Попробуйте изменить параметры поиска.

  div.grid.gap-4(v-else class="sm:grid-cols-2 lg:grid-cols-3")
    UCard(v-for="creator in creators" :key="creator.id")
      div.flex.flex-col.h-full.gap-3
        div.flex.items-center.gap-3
          UAvatar(
            :src="creator.avatarUrl || undefined"
            :alt="creator.displayName"
            size="lg"
          )
          div
            h2.font-semibold {{ creator.displayName }}
            p.text-xs.text-muted {{ creator.portfolioCount }} работ

        p.text-sm.text-muted.flex-1(v-if="creator.bio") {{ creator.bio.slice(0, 120) }}{{ creator.bio.length > 120 ? '…' : '' }}
        p.text-sm.text-muted.flex-1(v-else) Без описания

        div.flex.flex-wrap.gap-1(v-if="creator.skills && creator.skills.length")
          UBadge(
            v-for="s in creator.skills.slice(0, 5)"
            :key="s"
            color="neutral"
            variant="soft"
            size="sm"
          ) {{ s }}

        UButton(:to="`/creators/${creator.id}`" block variant="outline" color="neutral") Смотреть профиль
</template>
