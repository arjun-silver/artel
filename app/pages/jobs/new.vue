<script setup lang="ts">
import { ref } from 'vue';
import type { JobFormValues } from '../../components/JobForm.vue';

const toast = useToast();
const { isClient } = useAuth();

const isLoading = ref(false);

const onSubmit = async (values: JobFormValues) => {
  isLoading.value = true;
  try {
    await useTrpc().jobs.create.mutate({
      title: values.title,
      description: values.description,
      category: values.category as never,
      budget: values.budget,
      deadline: values.deadline ?? undefined,
    });
    toast.add({ title: 'Задача создана', color: 'success' });
    await navigateTo('/my/jobs');
  } catch (error) {
    toast.add({
      title: 'Не удалось создать задачу',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    isLoading.value = false;
  }
};
</script>

<template lang="pug">
div(class="max-w-2xl mx-auto")
  div.mb-6
    h1.text-2xl.font-bold Новая задача
    p.text-muted.mt-1 Опубликуйте задачу, чтобы получить отклики от креаторов.

  UAlert(
    v-if="!isClient"
    color="warning"
    variant="soft"
    title="Только заказчики могут создавать задачи"
  )

  UCard(v-else)
    JobForm(
      submit-label="Создать задачу"
      :loading="isLoading"
      @submit="onSubmit"
    )
</template>
