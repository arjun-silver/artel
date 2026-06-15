<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  jobId: number;
}>();

const toast = useToast();

const { data, pending, error, refresh } = await useAsyncData(
  () => `job-applications-${props.jobId}`,
  () => useTrpc().applications.listForJob.query({ jobId: props.jobId }),
);

const applications = computed(() => data.value ?? []);

const isForbidden = computed(() =>
  Boolean(error.value && /FORBIDDEN|доступ|403/i.test(String((error.value as Error).message))),
);

// Если какой-то отклик принят — креатор уже выбран.
const acceptedApplication = computed(() =>
  applications.value.find((a) => a.status === 'accepted') ?? null,
);
const hasSelectedCreator = computed(() => Boolean(acceptedApplication.value));

const statusMeta: Record<string, { label: string; color: 'success' | 'error' | 'neutral' }> = {
  pending: { label: 'на рассмотрении', color: 'neutral' },
  accepted: { label: 'принят', color: 'success' },
  rejected: { label: 'отклонён', color: 'error' },
};

const busyId = ref<number | null>(null);

const formatPrice = (price: number) => `${price.toLocaleString('ru-RU')} ₽`;

const selectCreator = async (creatorId: number, applicationId: number) => {
  busyId.value = applicationId;
  try {
    await useTrpc().jobs.selectCreator.mutate({ jobId: props.jobId, creatorId });
    toast.add({ title: 'Креатор выбран', color: 'success' });
    await refresh();
  } catch (err) {
    toast.add({
      title: 'Не удалось выбрать креатора',
      description: err instanceof Error ? err.message : undefined,
      color: 'error',
    });
  } finally {
    busyId.value = null;
  }
};

const updateStatus = async (applicationId: number, status: 'accepted' | 'rejected') => {
  busyId.value = applicationId;
  try {
    await useTrpc().applications.updateStatus.mutate({ id: applicationId, status });
    toast.add({ title: 'Статус отклика обновлён', color: 'success' });
    await refresh();
  } catch (err) {
    toast.add({
      title: 'Не удалось обновить отклик',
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
  h2.text-xl.font-semibold.mb-4 Отклики ({{ applications.length }})

  div(v-if="pending")
    p.text-muted Загрузка…

  UAlert(
    v-else-if="isForbidden"
    color="warning"
    variant="soft"
    title="Доступ к откликам есть только у владельца задачи"
  )

  UAlert(
    v-else-if="error"
    color="error"
    variant="soft"
    title="Не удалось загрузить отклики"
  )

  div.text-center.py-10(v-else-if="applications.length === 0")
    UIcon.text-3xl.text-muted(name="i-lucide-inbox")
    p.text-muted.mt-2 Пока нет откликов

  div.space-y-4(v-else)
    //- Контакт выбранного исполнителя — главная развязка приложения.
    div(
      v-if="acceptedApplication"
      class="bg-inverted ring-2 ring-inverted p-5 space-y-4"
    )
      p.eyebrow(class="text-[#d92518]") Исполнитель выбран — свяжитесь с ним
      div.flex.items-center.gap-3
        UAvatar(
          :src="acceptedApplication.creator.avatarUrl || undefined"
          :alt="acceptedApplication.creator.displayName"
          size="lg"
        )
        div
          p.font-display.text-2xl(class="text-[#f4efe2]") {{ acceptedApplication.creator.displayName }}
          p.text-sm(v-if="acceptedApplication.creator.bio" class="text-[#f4efe2]/70") {{ acceptedApplication.creator.bio.slice(0, 80) }}{{ acceptedApplication.creator.bio.length > 80 ? '…' : '' }}

      div.rule(class="bg-[#d92518]")

      div.space-y-2
        div.flex.items-center.gap-2(v-if="acceptedApplication.creator.email")
          UIcon(name="i-lucide-mail" class="text-[#d92518]")
          a.font-mono.text-sm.underline.underline-offset-2(
            :href="`mailto:${acceptedApplication.creator.email}`"
            class="text-[#f4efe2] hover:text-[#d92518]"
          ) {{ acceptedApplication.creator.email }}
        div.flex.items-center.gap-2(v-if="acceptedApplication.creator.contact")
          UIcon(name="i-lucide-at-sign" class="text-[#d92518]")
          span.font-mono.text-sm(class="text-[#f4efe2]") {{ acceptedApplication.creator.contact }}

    UCard(v-for="app in applications" :key="app.id")
      div.flex.flex-col.gap-3
        div.flex.items-start.justify-between.gap-3
          div.flex.items-center.gap-3
            UAvatar(
              :src="app.creator.avatarUrl || undefined"
              :alt="app.creator.displayName"
              size="md"
            )
            div
              NuxtLink.font-semibold.text-primary(:to="`/creators/${app.creator.id}`") {{ app.creator.displayName }}
              p.text-xs.text-muted(v-if="app.creator.bio") {{ app.creator.bio.slice(0, 80) }}{{ app.creator.bio.length > 80 ? '…' : '' }}
          UBadge(
            :color="statusMeta[app.status]?.color || 'neutral'"
            variant="subtle"
          ) {{ statusMeta[app.status]?.label || app.status }}

        div.flex.flex-wrap.gap-1(v-if="app.creator.skills && app.creator.skills.length")
          UBadge(
            v-for="skill in app.creator.skills"
            :key="skill"
            color="neutral"
            variant="soft"
            size="sm"
          ) {{ skill }}

        div.flex.items-center.gap-2
          UIcon.text-muted(name="i-lucide-wallet")
          span.font-semibold {{ formatPrice(app.proposedPrice) }}

        p.text-sm.whitespace-pre-line {{ app.message }}

        div.flex.flex-wrap.gap-2.pt-1(v-if="!hasSelectedCreator")
          UButton(
            color="primary"
            icon="i-lucide-check"
            :loading="busyId === app.id"
            @click="selectCreator(app.creatorId, app.id)"
          ) Выбрать
          UButton(
            color="error"
            variant="ghost"
            icon="i-lucide-x"
            :disabled="busyId === app.id"
            @click="updateStatus(app.id, 'rejected')"
          ) Отклонить
        div(v-else-if="app.status === 'accepted'")
          UBadge(color="success" variant="subtle" icon="i-lucide-check-circle") Этот креатор выбран
</template>
