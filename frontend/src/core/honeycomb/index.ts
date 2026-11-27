// Публичный API сетки Honeycomb.
//
// Импорт снаружи — только отсюда. 
// Внутренние модули (LayoutTemplate) — не импортировать напрямую.

export { LayoutTemplate } from './LayoutTemplate';

export type {
  HoneycombLayout,
  HoneycombGrid,
  HoneycombGridItem,
  HoneycombItem,
} from './Layout.types';
