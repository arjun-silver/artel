<script setup lang="ts">
import { ref } from 'vue';
import { categoryLabel } from '../../../shared/categories';

const toast = useToast();

const { data: jobs, pending, refresh } = await useAsyncData('my-jobs', () =>
  useTrpc().jobs.myJobs.query(),
);

const statusMeta: Record<string, { label: string; color: 'success' | 'warning' | 'neutral' }> = {
  open: { label: 'открыта', color: 'success' },
  in_progress: { label: 'в работе', color: 'warning' },
  closed: { label: 'закрыта', color: 'neutral' },
};

const formatBudget = (budget: number) => `${budget.toLocaleString('ru-RU')} ₽`;

const busyId = ref<number | null>(null);

const setStatus = async (id: number, status: 'open' | 'closed', successTitle: string) => {
  busyId.value = id;
  try {
    await useTrpc().jobs.updateStatus.mutate({ id, status });
    toast.add({ title: successTitle, color: 'success' });
    await refresh();
  } catch (err) {
    toast.add({
      title: 'Не удалось обновить статус задачи',
      description: err instanceof Error ? err.message : undefined,
      color: 'error',
    });
  } finally {
    busyId.value = null;
  }
};
</script>

<template lang="pug">
div
  div.flex.items-center.justify-between.mb-6
    div
      h1.text-2xl.font-bold Мои задачи
      p.text-muted.mt-1 Управляйте задачами и откликами на них.
    UButton(to="/jobs/new" icon="i-lucide-plus") Новая задача

  div(v-if="pending")
    p.text-muted Загрузка…

  div.text-center.py-16(v-else-if="!jobs || jobs.length === 0")
    UIcon.text-4xl.text-muted(name="i-lucide-clipboard-list")
    h2.text-lg.font-semibold.mt-3 Пока нет задач
    p.text-muted.mt-1 Создайте первую задачу, чтобы получить отклики.
    UButton.mt-4(to="/jobs/new" icon="i-lucide-plus") Создать задачу

  div.grid.gap-4(v-else)
    UCard(v-for="job in jobs" :key="job.id")
      div.flex.flex-col.gap-3
        div.flex.items-start.justify-between.gap-3
          div
            h2.text-lg.font-semibold {{ job.title }}
            div.flex.flex-wrap.items-center.gap-2.mt-2
              UBadge(color="primary" variant="subtle") {{ categoryLabel(job.category) }}
              UBadge(
                :color="statusMeta[job.status]?.color || 'neutral'"
                variant="subtle"
              ) {{ statusMeta[job.status]?.label || job.status }}
          div.text-right.shrink-0
            p.font-semibold {{ formatBudget(job.budget) }}

        p.text-sm.text-muted {{ job.applicationsCount }} откликов

        //- Контакт выбранного исполнителя — чтобы связаться без лишних кликов.
        div(
          v-if="job.selectedCreator"
          class="bg-inverted ring-2 ring-inverted p-4 space-y-2"
        )
          p.eyebrow(class="text-[#d92518]") Исполнитель
          div.flex.items-center.gap-2
            UAvatar(
              :src="job.selectedCreator.avatarUrl || undefined"
              :alt="job.selectedCreator.displayName"
              size="sm"
            )
            NuxtLink.font-display.text-lg(:to="`/creators/${job.selectedCreator.id}`" class="text-[#f4efe2]") {{ job.selectedCreator.displayName }}
          div.flex.items-center.gap-2(v-if="job.selectedCreator.email")
            UIcon(name="i-lucide-mail" class="text-[#d92518]")
            a.font-mono.text-sm.underline.underline-offset-2(
              :href="`mailto:${job.selectedCreator.email}`"
              class="text-[#f4efe2] hover:text-[#d92518]"
            ) {{ job.selectedCreator.email }}
          div.flex.items-center.gap-2(v-if="job.selectedCreator.contact")
            UIcon(name="i-lucide-at-sign" class="text-[#d92518]")
            span.font-mono.text-sm(class="text-[#f4efe2]") {{ job.selectedCreator.contact }}

        div.flex.flex-wrap.gap-2.pt-1
          UButton(:to="`/jobs/${job.id}`" variant="outline" color="neutral" icon="i-lucide-eye") Открыть и отклики
          UButton(:to="`/jobs/${job.id}/edit`" variant="ghost" color="neutral" icon="i-lucide-pencil") Редактировать
          UButton(
            v-if="job.status === 'in_progress'"
            color="primary"
            icon="i-lucide-check-check"
            :loading="busyId === job.id"
            @click="setStatus(job.id, 'closed', 'Задача завершена')"
          ) Завершить задачу
          UBadge(
            v-else-if="job.status === 'closed'"
            color="neutral"
            variant="subtle"
            icon="i-lucide-check-circle"
          ) Завершена
          UButton(
            v-if="job.status === 'closed'"
            variant="ghost"
            color="neutral"
            icon="i-lucide-rotate-ccw"
            :loading="busyId === job.id"
            @click="setStatus(job.id, 'open', 'Задача снова открыта')"
          ) Открыть снова
</template>
