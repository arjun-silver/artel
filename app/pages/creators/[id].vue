<script setup lang="ts">
import { computed } from 'vue';

const route = useRoute();
const creatorId = computed(() => Number(route.params.id));

const { data: creator, pending, error } = await useAsyncData(
  () => `creator-${creatorId.value}`,
  () => useTrpc().profile.getById.query({ id: creatorId.value }),
);
</script>

<template lang="pug">
div(class="max-w-4xl mx-auto")
  div(v-if="pending")
    p.text-muted Загрузка…

  UAlert(
    v-else-if="error || !creator"
    color="error"
    variant="soft"
    title="Профиль не найден"
  )

  div.space-y-8(v-else)
    UCard
      div.flex.flex-col.gap-4(class="sm:flex-row sm:items-start")
        UAvatar(
          :src="creator.avatarUrl || undefined"
          :alt="creator.displayName"
          size="3xl"
        )
        div.flex-1.space-y-3
          h1.text-2xl.font-bold {{ creator.displayName }}
          p.text-muted.whitespace-pre-line(v-if="creator.bio") {{ creator.bio }}
          p.text-muted(v-else) Без описания
          div.flex.flex-wrap.gap-1(v-if="creator.skills && creator.skills.length")
            UBadge(
              v-for="s in creator.skills"
              :key="s"
              color="neutral"
              variant="soft"
            ) {{ s }}

    div
      h2.text-xl.font-semibold.mb-4 Портфолио

      div.text-center.py-10(v-if="!creator.portfolioItems || creator.portfolioItems.length === 0")
        UIcon.text-3xl.text-muted(name="i-lucide-image-off")
        p.text-muted.mt-2 Пока нет работ в портфолио

      div.grid.gap-4(v-else class="sm:grid-cols-2 lg:grid-cols-3")
        UCard(v-for="item in creator.portfolioItems" :key="item.id")
          div.flex.flex-col.gap-2
            div.aspect-video.rounded-lg.overflow-hidden.bg-muted.flex.items-center.justify-center
              img.size-full.object-cover(
                v-if="item.imageUrl"
                :src="item.imageUrl"
                :alt="item.title"
              )
              UIcon.text-2xl.text-muted(v-else name="i-lucide-image")
            h3.font-semibold {{ item.title }}
            p.text-sm.text-muted(v-if="item.description") {{ item.description }}
</template>
