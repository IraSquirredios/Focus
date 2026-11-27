// Публичный API виджет-системы Tessera.
//
// Импорт снаружи — только отсюда. 
// Внутренние модули (registry, WidgetCreator, widgets/*) — не импортировать напрямую.
//
// ВАЖНО: регистрация виджетов — через `register-all` (side-effect),
// который подключается в `main.tsx` отдельно. `index.ts` — без side-effects.

export { WidgetCreator } from './WidgetCreator';
export { registerWidget, getWidget, hasWidget, listWidgets } from './registry';

export type {
  IWidget,
  WidgetProps,
  WidgetType,
  WidgetId,
  WidgetData,
  WidgetDisplaySettings,
  WidgetDescriptionSettings,
  WidgetDataSource,
  WidgetDependency,
  WidgetGroup,
} from './types';

export type { WidgetRegistration } from './registry';