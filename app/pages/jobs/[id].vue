<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { categoryLabel } from '../../../shared/categories';

const route = useRoute();
const toast = useToast();
const { user, loggedIn, isCreator } = useAuth();

const jobId = Number(route.params.id);

interface JobDetail {
  id: number;
  clientId: number;
  title: string;
  description: string;
  category: string;
  budget: number;
  deadline: string | null;
  status: 'open' | 'in_progress' | 'closed';
  client: {
    id: number;
    displayName: string | null;
    avatarUrl: string | null;
    bio: string | null;
  };
  applicationsCount: number;
}

const { data: job, refresh: refreshJob } = await useAsyncData(`job-${jobId}`, async () => {
  if (!Number.isFinite(jobId)) return null;
  try {
    return (await useTrpc().jobs.getById.query({ id: jobId })) as JobDetail;
  } catch (error) {
    toast.add({
      title: 'Задача не найдена',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
    await navigateTo('/jobs');
    return null;
  }
});

// Проверка, откликался ли уже текущий креатор.
const alreadyApplied = ref(false);

if (isCreator.value) {
  try {
    const apps = await useTrpc().applications.myApplications.query();
    alreadyApplied.value = apps.some(
      (a: { job: { id: number } }) => a.job.id === jobId,
    );
  } catch {
    // Игнорируем — форма отклика всё равно обработает CONFLICT.
  }
}

const isOwner = computed(
  () =>
    Boolean(job.value) &&
    user.value?.id === job.value?.clientId,
);

const statusMeta: Record<string, { label: string; color: 'success' | 'warning' | 'neutral' }> = {
  open: { label: 'Открыта', color: 'success' },
  in_progress: { label: 'В работе', color: 'warning' },
  closed: { label: 'Закрыта', color: 'neutral' },
};

const formatBudget = (value: number) => `${value.toLocaleString('ru-RU')} ₽`;

const formatDeadline = (value: string | null) => {
  if (!value) return 'не указан';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const avatarText = (name: string | null) =>
  (name ?? '?').trim().charAt(0).toUpperCase();

// --- Форма отклика ---
const applyState = reactive({
  message: '',
  proposedPrice: undefined as number | undefined,
});
const isApplying = ref(false);

const canApply = computed(
  () =>
    isCreator.value &&
    !isOwner.value &&
    job.value?.status === 'open' &&
    !alreadyApplied.value,
);

const isClosing = ref(false);

const closeJob = async () => {
  if (!job.value) return;
  isClosing.value = true;
  try {
    await useTrpc().jobs.updateStatus.mutate({ id: job.value.id, status: 'closed' });
    toast.add({ title: 'Задача завершена', color: 'success' });
    await refreshJob();
  } catch (error) {
    toast.add({
      title: 'Не удалось завершить задачу',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    isClosing.value = false;
  }
};

const submitApplication = async () => {
  if (!job.value) return;
  if (!applyState.message.trim()) {
    toast.add({ title: 'Напишите сообщение заказчику', color: 'error' });
    return;
  }
  if (!applyState.proposedPrice || applyState.proposedPrice <= 0) {
    toast.add({ title: 'Укажите предлагаемую цену', color: 'error' });
    return;
  }
  isApplying.value = true;
  try {
    await useTrpc().applications.create.mutate({
      jobId: job.value.id,
      message: applyState.message.trim(),
      proposedPrice: applyState.proposedPrice,
    });
    alreadyApplied.value = true;
    toast.add({ title: 'Отклик отправлен', color: 'success' });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Не удалось отправить отклик';
    if (message.includes('уже откликнулись')) {
      alreadyApplied.value = true;
    }
    toast.add({ title: message, color: 'error' });
  } finally {
    isApplying.value = false;
  }
};
</script>

<template lang="pug">
div.space-y-6(v-if="job")
  div
    UButton(to="/jobs" variant="link" color="neutral" icon="i-lucide-arrow-left" class="px-0") К списку задач

  UCard
    template(#header)
      div.flex.items-start.justify-between.gap-4
        div.space-y-2
          div.flex.items-center.gap-2
            UBadge(color="neutral" variant="subtle") {{ categoryLabel(job.category) }}
            UBadge(:color="statusMeta[job.status].color" variant="subtle") {{ statusMeta[job.status].label }}
          h1.text-2xl.font-bold {{ job.title }}
        span.text-xl.font-semibold.text-primary.whitespace-nowrap {{ formatBudget(job.budget) }}

    div.space-y-6
      div
        h2.text-sm.font-medium.text-muted.mb-1 Описание
        p.whitespace-pre-line {{ job.description }}

      div.grid.gap-4(class="sm:grid-cols-2")
        div
          h2.text-sm.font-medium.text-muted.mb-1 Срок
          p {{ formatDeadline(job.deadline) }}
        div
          h2.text-sm.font-medium.text-muted.mb-1 Откликов
          p {{ job.applicationsCount }}

      div
        h2.text-sm.font-medium.text-muted.mb-2 Заказчик
        div.flex.items-start.gap-3
          UAvatar(:src="job.client.avatarUrl ?? undefined" :text="avatarText(job.client.displayName)")
          div
            p.font-medium {{ job.client.displayName || 'Без имени' }}
            p.text-sm.text-muted(v-if="job.client.bio") {{ job.client.bio }}

  //- Владелец задачи — панель откликов (компонент другого агента, Phase 2E)
  template(v-if="isOwner")
    div.flex.justify-end(v-if="job.status === 'in_progress'")
      UButton(
        color="primary"
        icon="i-lucide-check-check"
        :loading="isClosing"
        @click="closeJob"
      ) Завершить задачу
    JobApplicationsPanel(:job-id="job.id")

  //- Креатор может откликнуться
  template(v-else-if="canApply")
    UCard
      template(#header)
        h2.text-lg.font-semibold Откликнуться на задачу
      div.space-y-4
        UFormField(label="Сообщение заказчику")
          UTextarea(
            v-model="applyState.message"
            :rows="4"
            placeholder="Расскажите, почему вы подходите"
            class="w-full"
          )
        UFormField(label="Предлагаемая цена, ₽")
          UInput(
            v-model.number="applyState.proposedPrice"
            type="number"
            min="0"
            placeholder="50000"
            class="w-full"
          )
        div.flex.justify-end
          UButton(:loading="isApplying" @click="submitApplication") Отправить отклик

  UAlert(
    v-else-if="isCreator && alreadyApplied"
    color="success"
    variant="soft"
    icon="i-lucide-check"
    title="Вы уже откликнулись"
    description="Ваш отклик на эту задачу отправлен."
  )

  UAlert(
    v-else-if="isCreator && job.status !== 'open'"
    color="neutral"
    variant="soft"
    icon="i-lucide-lock"
    title="Заявки закрыты"
    description="На эту задачу больше нельзя откликнуться."
  )

  UAlert(
    v-else-if="!loggedIn"
    color="info"
    variant="soft"
    icon="i-lucide-log-in"
  )
    template(#description)
      span Войдите как креатор, чтобы откликнуться.
      |
      NuxtLink.text-primary.font-medium(to="/login") Войти
</template>
