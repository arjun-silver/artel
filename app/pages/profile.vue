<script setup lang="ts">
import { reactive, ref, computed } from 'vue';

const toast = useToast();
const { user, isCreator } = useAuth();

interface PortfolioItem {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  imageUrl: string;
}

// --- Профиль ---
const profileState = reactive({
  displayName: '',
  bio: '',
  avatarUrl: null as string | null,
  contact: '',
  skills: [] as string[],
});

const { data: me, refresh: refreshMe } = await useAsyncData('profile-me', () =>
  useTrpc().profile.getMe.query(),
);

const applyProfile = () => {
  if (!me.value) return;
  profileState.displayName = me.value.displayName ?? '';
  profileState.bio = me.value.bio ?? '';
  profileState.avatarUrl = me.value.avatarUrl ?? null;
  profileState.contact = me.value.contact ?? '';
  profileState.skills = Array.isArray(me.value.skills) ? [...me.value.skills] : [];
};
applyProfile();

const skillInput = ref('');

const addSkill = () => {
  const value = skillInput.value.trim();
  if (!value) return;
  if (!profileState.skills.includes(value)) {
    profileState.skills.push(value);
  }
  skillInput.value = '';
};

const removeSkill = (skill: string) => {
  profileState.skills = profileState.skills.filter((s) => s !== skill);
};

const isSavingProfile = ref(false);

const saveProfile = async () => {
  isSavingProfile.value = true;
  try {
    await useTrpc().profile.update.mutate({
      displayName: profileState.displayName.trim(),
      bio: profileState.bio.trim(),
      avatarUrl: profileState.avatarUrl ?? undefined,
      contact: profileState.contact.trim() || null,
      ...(isCreator.value ? { skills: profileState.skills } : {}),
    });
    await refreshMe();
    applyProfile();
    toast.add({ title: 'Профиль сохранён', color: 'success' });
  } catch (error) {
    toast.add({
      title: 'Не удалось сохранить профиль',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    isSavingProfile.value = false;
  }
};

// --- Портфолио ---
const { data: portfolio, refresh: refreshPortfolio } = await useAsyncData(
  'profile-portfolio',
  async () => {
    if (!isCreator.value || !user.value) return [] as PortfolioItem[];
    return (await useTrpc().portfolio.list.query({
      userId: user.value.id,
    })) as PortfolioItem[];
  },
);

const isFormOpen = ref(false);
const editingId = ref<number | null>(null);
const isSavingWork = ref(false);

const workState = reactive({
  title: '',
  description: '',
  imageUrl: null as string | null,
});

const resetWorkForm = () => {
  workState.title = '';
  workState.description = '';
  workState.imageUrl = null;
  editingId.value = null;
};

const openAddForm = () => {
  resetWorkForm();
  isFormOpen.value = true;
};

const openEditForm = (item: PortfolioItem) => {
  editingId.value = item.id;
  workState.title = item.title;
  workState.description = item.description ?? '';
  workState.imageUrl = item.imageUrl;
  isFormOpen.value = true;
};

const closeForm = () => {
  isFormOpen.value = false;
  resetWorkForm();
};

const saveWork = async () => {
  if (!workState.title.trim()) {
    toast.add({ title: 'Укажите название работы', color: 'error' });
    return;
  }
  if (!workState.imageUrl) {
    toast.add({ title: 'Загрузите изображение работы', color: 'error' });
    return;
  }
  isSavingWork.value = true;
  try {
    if (editingId.value !== null) {
      await useTrpc().portfolio.update.mutate({
        id: editingId.value,
        title: workState.title.trim(),
        description: workState.description.trim(),
        imageUrl: workState.imageUrl,
      });
      toast.add({ title: 'Работа обновлена', color: 'success' });
    } else {
      await useTrpc().portfolio.add.mutate({
        title: workState.title.trim(),
        description: workState.description.trim(),
        imageUrl: workState.imageUrl,
      });
      toast.add({ title: 'Работа добавлена', color: 'success' });
    }
    await refreshPortfolio();
    closeForm();
  } catch (error) {
    toast.add({
      title: 'Не удалось сохранить работу',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  } finally {
    isSavingWork.value = false;
  }
};

const removeWork = async (item: PortfolioItem) => {
  if (!window.confirm(`Удалить работу «${item.title}»?`)) return;
  try {
    await useTrpc().portfolio.remove.mutate({ id: item.id });
    await refreshPortfolio();
    toast.add({ title: 'Работа удалена', color: 'success' });
  } catch (error) {
    toast.add({
      title: 'Не удалось удалить работу',
      description: error instanceof Error ? error.message : undefined,
      color: 'error',
    });
  }
};

const portfolioItems = computed<PortfolioItem[]>(() => portfolio.value ?? []);
</script>

<template lang="pug">
div.space-y-8
  div
    h1.text-3xl.font-bold Мой профиль
    p.text-muted.mt-1 Расскажите о себе и покажите свои работы.

  UCard
    template(#header)
      h2.text-lg.font-semibold Основная информация

    div.space-y-4
      UFormField(label="Имя")
        UInput(v-model="profileState.displayName" placeholder="Как вас зовут" class="w-full")

      UFormField(label="Аватар")
        AppImageUpload(v-model="profileState.avatarUrl")

      UFormField(label="О себе")
        UTextarea(
          v-model="profileState.bio"
          :rows="4"
          placeholder="Несколько слов о вашем опыте"
          class="w-full"
        )

      UFormField(
        label="Контакт"
        help="Покажем заказчику только после того, как он вас выберет."
      )
        UInput(
          v-model="profileState.contact"
          placeholder="Telegram, Behance или e-mail для связи"
          class="w-full"
        )

      UFormField(v-if="isCreator" label="Навыки")
        div.space-y-3
          div.flex.gap-2
            UInput(
              v-model="skillInput"
              placeholder="Например, Photoshop"
              class="flex-1"
              @keydown.enter.prevent="addSkill"
            )
            UButton(variant="outline" color="neutral" icon="i-lucide-plus" @click="addSkill") Добавить
          div.flex.flex-wrap.gap-2(v-if="profileState.skills.length")
            UBadge(
              v-for="skill in profileState.skills"
              :key="skill"
              color="primary"
              variant="subtle"
            )
              span {{ skill }}
              UIcon.ml-1.cursor-pointer(name="i-lucide-x" @click="removeSkill(skill)")
          p.text-sm.text-muted(v-else) Пока нет навыков.

      div.flex.justify-end
        UButton(:loading="isSavingProfile" @click="saveProfile") Сохранить

  template(v-if="isCreator")
    UCard
      template(#header)
        div.flex.items-center.justify-between
          h2.text-lg.font-semibold Портфолио
          UButton(icon="i-lucide-plus" @click="openAddForm") Добавить работу

      div(v-if="portfolioItems.length")
        div.grid.gap-4(class="sm:grid-cols-2 lg:grid-cols-3")
          UCard(v-for="item in portfolioItems" :key="item.id")
            div.space-y-3
              div.aspect-video.rounded-lg.overflow-hidden.bg-muted
                img.size-full.object-cover(:src="item.imageUrl" :alt="item.title")
              h3.font-semibold {{ item.title }}
              p.text-sm.text-muted.line-clamp-3(v-if="item.description") {{ item.description }}
              div.flex.gap-2
                UButton(
                  variant="outline"
                  color="neutral"
                  size="sm"
                  icon="i-lucide-pencil"
                  @click="openEditForm(item)"
                ) Изменить
                UButton(
                  variant="ghost"
                  color="error"
                  size="sm"
                  icon="i-lucide-trash-2"
                  @click="removeWork(item)"
                ) Удалить
      div.text-center.py-8(v-else)
        p.text-muted Пока нет работ в портфолио.

  UAlert(
    v-else
    color="info"
    variant="soft"
    icon="i-lucide-info"
    title="Портфолио доступно креаторам"
    description="Раздел навыков и портфолио доступен только исполнителям."
  )

  UModal(v-model:open="isFormOpen" :title="editingId ? 'Редактировать работу' : 'Новая работа'")
    template(#body)
      div.space-y-4
        UFormField(label="Название")
          UInput(v-model="workState.title" placeholder="Название работы" class="w-full")
        UFormField(label="Описание")
          UTextarea(
            v-model="workState.description"
            :rows="3"
            placeholder="Короткое описание"
            class="w-full"
          )
        UFormField(label="Изображение")
          AppImageUpload(v-model="workState.imageUrl")
    template(#footer)
      div.flex.justify-end.gap-2.w-full
        UButton(variant="ghost" color="neutral" @click="closeForm") Отмена
        UButton(:loading="isSavingWork" @click="saveWork") Сохранить
</template>
