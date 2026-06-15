<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';
import { CATEGORIES, categorySchema } from '../../shared/categories';

export interface JobFormValues {
  title: string;
  description: string;
  category: string;
  budget: number;
  deadline: string | null;
}

const props = defineProps<{
  // Начальные значения (для режима редактирования).
  initial?: Partial<JobFormValues>;
  // Текст кнопки отправки.
  submitLabel?: string;
  loading?: boolean;
}>();

const emit = defineEmits<{
  submit: [values: JobFormValues];
}>();

const schema = z.object({
  title: z.string().trim().min(1, 'Укажите название'),
  description: z.string().trim().min(1, 'Опишите задачу'),
  category: categorySchema,
  budget: z.coerce.number().int('Бюджет должен быть целым числом').positive('Бюджет должен быть больше нуля'),
  deadline: z.string().optional(),
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  title: props.initial?.title ?? '',
  description: props.initial?.description ?? '',
  category: props.initial?.category ?? undefined,
  budget: props.initial?.budget ?? undefined,
  deadline: props.initial?.deadline ?? undefined,
});

// Обновить значения, если initial подгрузился асинхронно.
watch(
  () => props.initial,
  (initial) => {
    if (!initial) return;
    state.title = initial.title ?? '';
    state.description = initial.description ?? '';
    state.category = initial.category ?? undefined;
    state.budget = initial.budget ?? undefined;
    state.deadline = initial.deadline ?? undefined;
  },
);

const categoryItems = CATEGORIES.map((c) => ({ label: c.label, value: c.value }));

const onSubmit = (event: FormSubmitEvent<Schema>) => {
  emit('submit', {
    title: event.data.title,
    description: event.data.description,
    category: event.data.category,
    budget: event.data.budget,
    deadline: event.data.deadline ? event.data.deadline : null,
  });
};
</script>

<template lang="pug">
UForm(:schema="schema" :state="state" class="space-y-4" @submit="onSubmit")
  UFormField(label="Название" name="title")
    UInput(
      v-model="state.title"
      placeholder="Например, логотип для кофейни"
      class="w-full"
    )

  UFormField(label="Описание" name="description")
    UTextarea(
      v-model="state.description"
      :rows="6"
      placeholder="Опишите, что нужно сделать"
      class="w-full"
    )

  UFormField(label="Категория" name="category")
    USelectMenu(
      v-model="state.category"
      :items="categoryItems"
      value-key="value"
      placeholder="Выберите категорию"
      class="w-full"
    )

  UFormField(label="Бюджет, ₽" name="budget")
    UInput(
      v-model="state.budget"
      type="number"
      min="1"
      placeholder="10000"
      class="w-full"
    )

  UFormField(label="Срок (необязательно)" name="deadline")
    UInput(
      v-model="state.deadline"
      type="date"
      class="w-full"
    )

  UButton(
    type="submit"
    block
    :loading="loading"
  ) {{ submitLabel || 'Сохранить' }}
</template>
