<script setup lang="ts">
import { reactive, ref } from 'vue';
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

definePageMeta({ layout: false });

const toast = useToast();
const { refresh } = useAuth();

const schema = z.object({
  displayName: z.string().trim().min(1, 'Укажите имя'),
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
  role: z.enum(['client', 'creator']),
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  displayName: '',
  email: '',
  password: '',
  role: 'client',
});

const isLoading = ref(false);
const errorMessage = ref('');

const setRole = (role: 'client' | 'creator') => {
  state.role = role;
};

const onSubmit = async (event: FormSubmitEvent<Schema>) => {
  errorMessage.value = '';
  isLoading.value = true;

  try {
    await useTrpc().auth.register.mutate({
      email: event.data.email,
      password: event.data.password,
      // Роль выбирается кастомными кнопками (не штатным полем формы),
      // поэтому берём её напрямую из state, а не из event.data.
      role: state.role!,
      displayName: event.data.displayName,
    });

    await refresh();
    toast.add({ title: 'Аккаунт создан!', color: 'success' });
    await navigateTo('/');
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Не удалось зарегистрироваться';
  } finally {
    isLoading.value = false;
  }
};

const roles = [
  { value: 'client' as const, num: '01', title: 'Заказчик', hint: 'Публикую задачи' },
  { value: 'creator' as const, num: '02', title: 'Креатор', hint: 'Беру проекты' },
];
</script>

<template lang="pug">
div.min-h-screen.grid(class="lg:grid-cols-[1fr_1.1fr]")
  //- Форма
  div.flex.items-center.justify-center.p-6(class="bg-[var(--ui-bg)] order-2 lg:order-1")
    div.w-full(class="max-w-sm")
      div.flex.items-center.mb-12(class="lg:hidden gap-2.5")
        span.inline-block.bg-red-500(class="w-4 h-4")
        span.font-display.text-2xl АРТЕЛЬ
      p.eyebrow // Регистрация
      h1.mt-3(class="text-[3rem] leading-[0.9]") В артель
      div.rule.mt-6.mb-8(class="w-16")

      UForm(:schema="schema" :state="state" class="space-y-5" @submit="onSubmit")
        UFormField(name="role")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Я
          div.grid.grid-cols-2.gap-3
            button.text-left.p-4.transition-all(
              v-for="r in roles"
              :key="r.value"
              type="button"
              :class="state.role === r.value ? 'bg-red-500 text-[#f4efe2]' : 'bg-elevated ring-2 ring-inverted hover:bg-accented'"
              @click="setRole(r.value)"
            )
              div.font-mono.text-xs.font-bold.opacity-70 {{ r.num }}
              div.font-display.text-2xl.mt-1 {{ r.title }}
              div.text-xs.mt-1(:class="state.role === r.value ? 'text-[#f4efe2]/80' : 'text-muted'") {{ r.hint }}

        UFormField(name="displayName")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Имя
          UInput(v-model="state.displayName" placeholder="Как вас зовут" size="lg" class="w-full")
        UFormField(name="email")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Email
          UInput(v-model="state.email" type="email" autocomplete="email" placeholder="you@artel.local" size="lg" class="w-full")
        UFormField(name="password")
          template(#label)
            span.font-mono.text-xs.uppercase.tracking-widest Пароль
          UInput(v-model="state.password" type="password" autocomplete="new-password" placeholder="Минимум 6 символов" size="lg" class="w-full")

        UAlert(v-if="errorMessage" color="error" variant="soft" :title="errorMessage")

        UButton(type="submit" block size="lg") Зарегистрироваться

      p.text-center.mt-8.font-mono.uppercase.tracking-wide(class="text-xs text-muted")
        | Уже есть аккаунт?{{ ' ' }}
        NuxtLink.text-red-600.font-bold(class="hover:underline" to="/login") Войти

  //- Плакат
  aside.relative.hidden.overflow-hidden.p-10(class="lg:flex lg:flex-col lg:justify-between bg-inverted order-1 lg:order-2")
    div.absolute.bg-red-500(class="w-[40rem] h-44 -right-20 top-1/3 rotate-[-12deg]")
    div.absolute.rounded-full.border-red-500(class="border-[14px] w-72 h-72 -bottom-24 -left-20")
    div.absolute.stripes-dark(class="w-full h-full opacity-20")

    div.relative.z-10.flex.items-center.justify-end(class="gap-2.5")
      span.font-display.text-2xl(class="text-[#f4efe2]") АРТЕЛЬ
      span.inline-block.bg-red-500(class="w-4 h-4")
    div.relative.z-10
      p.eyebrow(class="text-red-300") // соберись
      h1.mt-4(class="text-[4.5rem] leading-[0.86] text-[#f4efe2]")
        | Профиль.
        br
        span(class="text-red-400") Работы.
        br
        | Проекты.
      p.mt-6.max-w-sm.font-mono.text-sm(class="text-[#938870]") Всё ремесло в одном месте — чтобы заказчик и мастер нашли друг друга.
    div.relative.z-10.font-mono.text-xs.uppercase(class="tracking-[0.25em] text-[#938870]") Без комиссий · Прямой контакт
</template>
