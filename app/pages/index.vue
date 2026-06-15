<script setup lang="ts">
import { computed } from 'vue';

const { user, loggedIn, isClient, isCreator } = useAuth();

const greetingName = computed(() => user.value?.displayName || user.value?.email || '');

interface QuickAction {
  title: string;
  description: string;
  to: string;
  cta: string;
}

const actions = computed<QuickAction[]>(() => {
  if (isCreator.value) {
    return [
      { title: 'Найти задачи', description: 'Подберите подходящие креативные проекты и откликнитесь.', to: '/jobs', cta: 'Смотреть задачи' },
      { title: 'Мои отклики', description: 'Отслеживайте статус отправленных откликов.', to: '/my/applications', cta: 'К откликам' },
      { title: 'Профиль и портфолио', description: 'Расскажите о себе и покажите лучшие работы.', to: '/profile', cta: 'Редактировать' },
    ];
  }

  if (isClient.value) {
    return [
      { title: 'Новая задача', description: 'Опубликуйте креативную задачу и получите отклики.', to: '/jobs/new', cta: 'Создать' },
      { title: 'Мои задачи', description: 'Управляйте задачами и выбирайте исполнителей.', to: '/my/jobs', cta: 'Открыть' },
      { title: 'Найти креаторов', description: 'Просмотрите портфолио талантливых мастеров.', to: '/creators', cta: 'Смотреть' },
    ];
  }

  return [];
});

const pad = (i: number) => String(i + 1).padStart(2, '0');
</script>

<template lang="pug">
div(v-if="loggedIn")
  //- Заголовок-плакат
  div.flex.items-end.justify-between.gap-4.flex-wrap
    div
      p.eyebrow // {{ isCreator ? 'Кабинет креатора' : 'Кабинет заказчика' }}
      h1.mt-3(class="text-[3rem] sm:text-[4.5rem] leading-[0.88]")
        | Здравствуйте,
        br
        span(class="text-red-600") {{ greetingName }}
    p.font-mono.text-xs.uppercase.tracking-widest.text-muted.text-right.hidden(class="sm:block max-w-[12rem]")
      template(v-if="isCreator") Готовы найти новый проект?
      template(v-else) Готовы найти мастера?

  div.rule.my-8

  //- Индексированные блоки
  div.grid.gap-px.bg-inverted(class="sm:grid-cols-3 ring-2 ring-inverted")
    NuxtLink.group.block.p-7.bg-elevated.transition-colors(
      v-for="(action, i) in actions"
      :key="action.to"
      :to="action.to"
      class="hover:bg-inverted"
    )
      div.flex.flex-col.h-full
        div.flex.items-start.justify-between
          span.font-display.text-red-600(class="text-5xl leading-none") {{ pad(i) }}
          span.font-mono.text-xl.transition-transform.duration-200(class="text-bone-400 group-hover:translate-x-1 group-hover:text-[#f4efe2]") →
        h2.font-display.mt-6(class="text-2xl text-highlighted group-hover:text-[#f4efe2]") {{ action.title }}
        p.text-sm.mt-2.flex-1(class="text-muted group-hover:text-[#c9bd9d]") {{ action.description }}
        span.mt-5.font-mono.text-xs.uppercase.tracking-widest.font-bold.text-red-600(class="group-hover:text-red-400") {{ action.cta }}

div(v-else)
  div.py-20.text-center
    p.eyebrow // Артель творческих мастеров
    h1.mt-4(class="text-[3.5rem] sm:text-[6rem] leading-[0.85]")
      | Работа
      br
      span(class="text-red-600") находит мастера
    p.font-mono.text-sm.uppercase.tracking-widest.text-muted.mt-6 Биржа, где заказчик и креатор находят друг друга
    div.flex.justify-center.gap-3.mt-8
      UButton(to="/register" size="lg") Начать
      UButton(to="/login" size="lg" variant="outline" color="neutral") Войти
</template>
