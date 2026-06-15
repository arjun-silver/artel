import { z } from 'zod';

// Категории креативных направлений Artel.
// Используются и на клиенте (фильтры, формы), и на сервере (валидация).
export const CATEGORIES = [
  { value: 'illustration', label: 'Иллюстрация' },
  { value: 'graphic_design', label: 'Графический дизайн' },
  { value: 'ui_ux', label: 'UI/UX дизайн' },
  { value: 'motion', label: 'Моушн-дизайн' },
  { value: '3d', label: '3D-графика' },
  { value: 'animation', label: 'Анимация' },
  { value: 'photography', label: 'Фотография' },
  { value: 'branding', label: 'Брендинг' },
  { value: 'other', label: 'Другое' },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]['value'];

export const CATEGORY_VALUES = CATEGORIES.map((c) => c.value) as [
  CategoryValue,
  ...CategoryValue[],
];

export const categorySchema = z.enum(CATEGORY_VALUES);

export const categoryLabel = (value: string): string =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value;
