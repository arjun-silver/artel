<script setup lang="ts">
import { reactive, ref } from 'vue';
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

definePageMeta({ layout: false });

const toast = useToast();
const { refresh } = useAuth();

const schema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  email: '',
  password: '',
});

const isLoading = ref(false);
const errorMessage = ref('');

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  errorMessage.value = '';
  isLoading.value = true;

  try {
    await useTrpc().auth.login.mutate({
      email: event.data.email,
      password: event.data.password,
    });

    await refresh();
    toast.add({ title: 'Добро пожаловать!', color: 'success' });
    await navigateTo('/');
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Не удалось войти';
  } finally {
    isLoading.value = false;
  }
};
</script>

<template lang="pug">
div.min-h-screen.grid(class="lg:grid-cols-[1.1fr_1fr]")
  //- Плакат
  aside.relative.hidden.overflow-hidden.p-10(class="lg:flex lg:flex-col lg:justify-between bg-inverted")
    //- геометрия
    div.absolute.rounded-full.bg-red-500(class="w-[36rem] h-[36rem] -right-48 -top-40")
    div.absolute.stripes(class="w-[22rem] h-40 bottom-24 -left-10 rotate-[-8deg] opacity-90")
    div.absolute.bg-red-500(class="w-1.5 top-0 bottom-0 left-[42%]")

    div.relative.z-10.flex.items-center(class="gap-2.5")
      span.inline-block.bg-red-500(class="w-4 h-4")
      span.font-display.text-2xl(class="text-[#f4efe2]") АРТЕЛЬ
    span.vertical.absolute.font-mono.text-xs.uppercase.z-10(class="tracking-[0.3em] top-28 right-8 text-[#f4efe2]/70") Биржа труда · 1920
    div.relative.z-10
      p.eyebrow(class="text-red-300") // труд + талант
      h1.mt-4(class="text-[4.5rem] leading-[0.86] text-[#f4efe2]")
        | Здесь
        br
        span(class="text-red-400") работа
        br
        | находит
        br
        | мастера
    div.relative.z-10.flex.gap-10.font-mono(class="text-[#f4efe2]")
      div
        div.text-3xl.font-bold.text-red-400 01
        div.text-xs.uppercase.tracking-widest.mt-1(class="text-[#938870]") Портфолио
      div
        div.text-3xl.font-bold.text-red-400 02
        div.text-xs.uppercase.tracking-widest.mt-1(class="text-[#938870]") Отклик

  //- Форма
  div.flex.items-center.justify-center.p-6(class="bg-[var(--ui-bg)]")
    div.w-full(class="max-w-sm")
      div.flex.items-center.mb-12(class="lg:hidden gap-2.5")
        span.inline-block.bg-red-500(class="w-4 h-4")
        span.font-display.text-2xl АРТЕЛЬ
      p.eyebrow // Вход
      h1.mt-3(class="text-[3rem] leading-[0.9]") С возвращением
      div.rule.mt-6.mb-8(class="w-16")

      UForm(:schema="schema" :state="state" class="space-y-5" @submit="onSubmit")
        UFormField(name="email")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Email
          UInput(v-model="state.email" type="email" autocomplete="email" placeholder="you@artel.local" size="lg" class="w-full")
        UFormField(name="password")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Пароль
          UInput(v-model="state.password" type="password" autocomplete="current-password" placeholder="Минимум 6 символов" size="lg" class="w-full")

        UAlert(v-if="errorMessage" color="error" variant="soft" :title="errorMessage")

        UButton(type="submit" block size="lg") Войти

      p.text-sm.text-center.text-muted.mt-8.font-mono.uppercase.tracking-wide(class="text-xs")
        | Нет аккаунта?{{ ' ' }}
        NuxtLink.text-red-600.font-bold(class="hover:underline" to="/register") Регистрация
</template>
