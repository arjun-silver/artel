<script setup lang="ts">
import { computed, ref } from 'vue';
import type { JobFormValues } from '../../../components/JobForm.vue';

const route = useRoute();
const toast = useToast();
const { user } = useAuth();

const jobId = computed(() => Number(route.params.id));

const { data: job, pending, error } = await useAsyncData(
  () => `job-edit-${jobId.value}`,
  () => useTrpc().jobs.getById.query({ id: jobId.value }),
);

const isOwner = computed(
  () => Boolean(job.value) && job.value!.clientId === user.value?.id,
);

const initial = computed<Partial<JobFormValues> | undefined>(() => {
  if (!job.value) return undefined;
  return {
    title: job.value.title,
    description: job.value.description,
    category: job.value.category,
    budget: job.value.budget,
    deadline: job.value.deadline ? job.value.deadline.slice(0, 10) : null,
  };
});

const statusItems = [
  { label: 'Открыта', value: 'open' },
  { label: 'В работе', value: 'in_progress' },
  { label: 'Закрыта', value: 'closed' },
];

const status = ref<string>('');
watchEffect(() => {
  if (job.value) status.value = job.value.status;
});

const isSaving = ref(false);
const isDeleting = ref(false);
const isStatusSaving = ref(false);
const showDeleteModal = ref(false);

const onSubmit = async (values: JobFormValues) => {
  isSaving.value = true;
  try {
    await useTrpc().jobs.update.mutate({
      id: jobId.value,
      title: values.title,
      description: values.description,
      category: values.category as never,
      budget: values.budget,
      deadline: values.deadline ?? undefined,
    });
    toast.add({ title: 'Задача обновлена', color: 'success' });
    await navigateTo('/my/jobs');
  } catch (err) {
    toast.add({
      title: 'Не удалось сохранить',
      description: err instanceof Error ? err.message : undefined,
      color: 'error',
    });
  } finally {
    isSaving.value = false;
  }
};

const saveStatus = async () => {
  isStatusSaving.value = true;
  try {
    await useTrpc().jobs.updateStatus.mutate({
      id: jobId.value,
      status: status.value as never,
    });
    toast.add({ title: 'Статус обновлён', color: 'success' });
  } catch (err) {
    toast.add({
      title: 'Не удалось изменить статус',
      description: err instanceof Error ? err.message : undefined,
      color: 'error',
    });
  } finally {
    isStatusSaving.value = false;
  }
};

const removeJob = async () => {
  isDeleting.value = true;
  try {
    await useTrpc().jobs.remove.mutate({ id: jobId.value });
    toast.add({ title: 'Задача удалена', color: 'success' });
    await navigateTo('/my/jobs');
  } catch (err) {
    toast.add({
      title: 'Не удалось удалить',
      description: err instanceof Error ? err.message : undefined,
      color: 'error',
    });
  } finally {
    isDeleting.value = false;
    showDeleteModal.value = false;
  }
};
</script>

<template lang="pug">
div(class="max-w-2xl mx-auto")
  div.mb-6
    h1.text-2xl.font-bold Редактирование задачи

  div(v-if="pending")
    p.text-muted Загрузка…

  UAlert(
    v-else-if="error"
    color="error"
    variant="soft"
    title="Задача не найдена"
  )

  UAlert(
    v-else-if="!isOwner"
    color="warning"
    variant="soft"
    title="Это не ваша задача"
  )

  div.space-y-6(v-else)
    UCard
      JobForm(
        :initial="initial"
        submit-label="Сохранить изменения"
        :loading="isSaving"
        @submit="onSubmit"
      )

    UCard
      template(#header)
        h2.font-semibold Статус задачи
      div.flex.items-end.gap-3
        UFormField.flex-1(label="Статус")
          USelectMenu(
            v-model="status"
            :items="statusItems"
            value-key="value"
            class="w-full"
          )
        UButton(:loading="isStatusSaving" @click="saveStatus") Обновить статус

    UCard
      template(#header)
        h2.font-semibold.text-error Опасная зона
      div.flex.items-center.justify-between.gap-4
        p.text-sm.text-muted Удаление задачи необратимо.
        UButton(
          color="error"
          variant="outline"
          icon="i-lucide-trash-2"
          @click="showDeleteModal = true"
        ) Удалить задачу

  UModal(v-model:open="showDeleteModal" title="Удалить задачу?")
    template(#body)
      p.text-sm.text-muted Это действие необратимо. Все отклики на задачу также будут удалены.
    template(#footer)
      div.flex.justify-end.gap-2.w-full
        UButton(variant="ghost" color="neutral" @click="showDeleteModal = false") Отмена
        UButton(color="error" :loading="isDeleting" @click="removeJob") Удалить
</template>
