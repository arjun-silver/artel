<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { CATEGORIES, categoryLabel } from '../../../shared/categories';

interface JobListItem {
  id: number;
  title: string;
  description: string;
  category: string;
  budget: number;
  client: { id: number; displayName: string | null; avatarUrl: string | null };
  applicationsCount: number;
}

const search = ref('');
const category = ref<string>('all');

const categoryOptions = [
  { value: 'all', label: 'Все категории' },
  ...CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
];

const { data: jobs, pending, refresh } = await useAsyncData(
  'jobs-list',
  () =>
    useTrpc().jobs.list.query({
      search: search.value.trim() || undefined,
      category: category.value === 'all' ? undefined : category.value,
    }) as Promise<JobListItem[]>,
  { watch: [search, category] },
);

const formatBudget = (value: number) =>
  `${value.toLocaleString('ru-RU')} ₽`;

const jobItems = computed<JobListItem[]>(() => jobs.value ?? []);

const avatarText = (name: string | null) =>
  (name ?? '?').trim().charAt(0).toUpperCase();
</script>

<template lang="pug">
div.space-y-6
  div
    h1.text-3xl.font-bold Открытые задачи
    p.text-muted.mt-1 Найдите подходящий проект и откликнитесь.

  div.flex.flex-col.gap-3(class="sm:flex-row")
    UInput(
      v-model="search"
      icon="i-lucide-search"
      placeholder="Поиск по названию"
      class="flex-1"
    )
    USelect(
      v-model="category"
      :items="categoryOptions"
      value-key="value"
      class="sm:w-64"
    )

  div.text-center.py-16(v-if="pending")
    UIcon.text-3xl.text-muted.animate-spin(name="i-lucide-loader-circle")

  div.grid.gap-4(v-else-if="jobItems.length" class="sm:grid-cols-2")
    UCard(v-for="job in jobItems" :key="job.id")
      div.flex.flex-col.h-full.gap-3
        div.flex.items-start.justify-between.gap-3
          h2.text-lg.font-semibold.line-clamp-2 {{ job.title }}
          UBadge(color="neutral" variant="subtle") {{ categoryLabel(job.category) }}

        p.text-sm.text-muted.line-clamp-3.flex-1 {{ job.description }}

        div.flex.items-center.gap-2
          UAvatar(:src="job.client.avatarUrl ?? undefined" :text="avatarText(job.client.displayName)" size="xs")
          span.text-sm {{ job.client.displayName || 'Без имени' }}

        div.flex.items-center.justify-between.gap-3
          span.font-semibold.text-primary {{ formatBudget(job.budget) }}
          span.text-sm.text-muted
            UIcon.align-middle(name="i-lucide-users")
            |  {{ job.applicationsCount }}

        UButton(:to="`/jobs/${job.id}`" block variant="outline" color="neutral") Подробнее

  div.text-center.py-16(v-else)
    UIcon.text-4xl.text-muted(name="i-lucide-inbox")
    p.text-muted.mt-2 Пока нет открытых задач.
</template>
