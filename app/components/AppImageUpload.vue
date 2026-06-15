<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  modelValue: string | null;
  label?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
}>();

const toast = useToast();
const isUploading = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const pickFile = () => {
  fileInput.value?.click();
};

const onFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  isUploading.value = true;
  try {
    const form = new FormData();
    form.append('file', file);

    const res = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: form,
    });

    emit('update:modelValue', res.url);
    toast.add({ title: 'Изображение загружено', color: 'success' });
  } catch (error) {
    toast.add({
      title: 'Не удалось загрузить изображение',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    isUploading.value = false;
    // Сбросить input, чтобы повторный выбор того же файла сработал.
    if (fileInput.value) fileInput.value.value = '';
  }
};

const removeImage = () => {
  emit('update:modelValue', null);
};
</script>

<template lang="pug">
div.space-y-2
  p.text-sm.font-medium(v-if="label") {{ label }}

  div.flex.items-center.gap-4
    div.relative.size-24.rounded-lg.overflow-hidden.border.border-default.bg-muted.flex.items-center.justify-center(
      v-if="modelValue"
    )
      img.size-full.object-cover(:src="modelValue" alt="Превью")
    div.size-24.rounded-lg.border.border-dashed.border-default.bg-muted.flex.items-center.justify-center(
      v-else
    )
      UIcon.text-2xl.text-muted(name="i-lucide-image")

    div.flex.flex-col.gap-2
      UButton(
        variant="outline"
        color="neutral"
        icon="i-lucide-upload"
        :loading="isUploading"
        @click="pickFile"
      ) {{ modelValue ? 'Заменить' : 'Загрузить' }}
      UButton(
        v-if="modelValue"
        variant="ghost"
        color="error"
        icon="i-lucide-trash-2"
        :disabled="isUploading"
        @click="removeImage"
      ) Удалить

  input(
    ref="fileInput"
    type="file"
    accept="image/*"
    class="hidden"
    @change="onFileChange"
  )
</template>
