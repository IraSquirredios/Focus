/**
 * Tessera — виджет-система Sigma.
 *
 * Виджет описывается JSON-объектом (IWidget), рендерится компонентом,
 * зарегистрированным в реестре под своим `type`.
 *
 * JSON-конфигурация сериализуема: без функций, без классов, без ссылок на модули. 
 * Всё, что не сериализуется (callbacks, трансформации) — именованные хендлеры, зарегистрированные отдельно.
 *
 * ВАЖНО: это НЕ v1 (`@/types`). v1 — legacy, живёт отдельно, со временем уйдёт. 
 * Новый код — только через `@core/tessera`.
 */

export type WidgetType = string;
export type WidgetId = string;
export type WidgetData = unknown;

export type WidgetDisplaySettings = {
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  color?: string;
  backgroundColor?: string;
  className?: string;
  [key: string]: unknown;
};

export type WidgetDescriptionSettings = {
  title?: string;
  subTitle?: string;
  description?: string;
  icon?: string;
  helpLink?: string;
};

export type WidgetDataSource = {
  method: string;
  params?: Record<string, unknown>;
  onSuccess?: string;
  onError?: string;
  transform?: string;
};

export type WidgetDependency = {
  widgetId: WidgetId;
  data?: unknown;
};

export type IWidget<TData = WidgetData> = {
  id: WidgetId;
  type: WidgetType;

  display?: WidgetDisplaySettings;
  description?: WidgetDescriptionSettings;

  data?: TData;
  dataSource?: WidgetDataSource;
  dependencies?: WidgetDependency[];
  settings?: Record<string, unknown>;
};

export type WidgetProps<TData = WidgetData> = {
  widget: IWidget<TData>;
  onUpdate?: (data: TData) => void;
};

export type WidgetGroup = {
  id: string;
  title: string;
  description?: string;
  widgets: IWidget[];
};
