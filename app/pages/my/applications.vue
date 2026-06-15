<script setup lang="ts">
import { computed, ref } from 'vue';
import { categoryLabel } from '../../../shared/categories';

interface MyApplication {
  id: number;
  message: string;
  proposedPrice: number;
  status: 'pending' | 'accepted' | 'rejected';
  job: {
    id: number;
    title: string;
    category: string;
    budget: number;
    status: string;
    client: {
      id: number;
      displayName: string;
      avatarUrl: string | null;
      email: string | null;
      contact: string | null;
    };
  };
}

const toast = useToast();

const { data: applications, pending, refresh } = await useAsyncData(
  'my-applications',
  () => useTrpc().applications.myApplications.query() as Promise<MyApplication[]>,
);

const items = computed<MyApplication[]>(() => applications.value ?? []);

const withdrawingId = ref<number | null>(null);

const withdraw = async (app: MyApplication) => {
  if (!window.confirm('Отозвать ваш отклик на эту задачу?')) return;
  withdrawingId.value = app.id;
  try {
    await useTrpc().applications.withdraw.mutate({ id: app.id });
    await refresh();
    toast.add({ title: 'Отклик отозван', color: 'success' });
  } catch (error) {
    toast.add({
      title: 'Не удалось отозвать отклик',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    withdrawingId.value = null;
  }
};

const statusMeta: Record<
  string,
  { label: string; color: 'warning' | 'success' | 'error' }
> = {
  pending: { label: 'на рассмотрении', color: 'warning' },
  accepted: { label: 'принят', color: 'success' },
  rejected: { label: 'отклонён', color: 'error' },
};

const formatPrice = (value: number) => `${value.toLocaleString('ru-RU')} ₽`;
</script>

<template lang="pug">
div.space-y-6
  div
    h1.text-3xl.font-bold Мои отклики
    p.text-muted.mt-1 Отслеживайте статус ваших откликов.

  div.text-center.py-16(v-if="pending")
    UIcon.text-3xl.text-muted.animate-spin(name="i-lucide-loader-circle")

  div.space-y-4(v-else-if="items.length")
    UCard(v-for="app in items" :key="app.id")
      div.flex.flex-col.gap-3
        div.flex.items-start.justify-between.gap-3
          div.space-y-1
            NuxtLink.text-lg.font-semibold.text-primary.hover_underline(:to="`/jobs/${app.job.id}`") {{ app.job.title }}
            div.flex.items-center.gap-2
              UBadge(color="neutral" variant="subtle") {{ categoryLabel(app.job.category) }}
          UBadge(:color="statusMeta[app.status].color" variant="subtle") {{ statusMeta[app.status].label }}

        p.text-sm.text-muted.line-clamp-2 {{ app.message }}

        div.flex.items-center.justify-between.gap-3.text-sm
          span.text-muted Ваша цена
          span.font-semibold {{ formatPrice(app.proposedPrice) }}

        //- Вас выбрали — раскрытие контактов заказчика
        div.bg-red-500.ring-2.ring-inverted.p-5.space-y-4(
          v-if="app.status === 'accepted'"
          class="text-[#f4efe2]"
        )
          div.flex.items-center.gap-2
            UIcon.text-xl(name="i-lucide-party-popper")
            span.eyebrow(class="text-[#f4efe2]") Вас выбрали!
          p.font-display.text-2xl.leading-tight Заказчик выбрал вас
          div.space-y-2
            div.flex.flex-col.gap-1
              span.font-mono.text-xs.uppercase.tracking-widest(class="opacity-80") Заказчик
              span.text-lg.font-semibold {{ app.job.client.displayName }}
            div.flex.flex-col.gap-1(v-if="app.job.client.email")
              span.font-mono.text-xs.uppercase.tracking-widest(class="opacity-80") E-mail
              a.text-lg.font-semibold.underline(
                :href="`mailto:${app.job.client.email}`"
                class="break-all hover:opacity-80"
              ) {{ app.job.client.email }}
            div.flex.flex-col.gap-1(v-if="app.job.client.contact")
              span.font-mono.text-xs.uppercase.tracking-widest(class="opacity-80") Контакт
              span.text-lg.font-semibold(class="break-all") {{ app.job.client.contact }}

        //- Отозвать отклик
        div.flex.justify-end(v-if="app.status === 'pending'")
          UButton(
            variant="outline"
            color="error"
            size="sm"
            icon="i-lucide-x"
            :loading="withdrawingId === app.id"
            @click="withdraw(app)"
          ) Отозвать отклик

  div.text-center.py-16(v-else)
    UIcon.text-4xl.text-muted(name="i-lucide-send")
    p.text-muted.mt-2 Вы пока не откликнулись ни на одну задачу.
    UButton.mt-4(to="/jobs") Найти задачи
</template>
