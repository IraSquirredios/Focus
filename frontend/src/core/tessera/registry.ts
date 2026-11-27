import type { ComponentType } from 'react';
import type { WidgetProps, WidgetType } from './types';

export type WidgetRegistration = {
  /** Компонент рендера виджета. */
  component: ComponentType<WidgetProps<any>>;
  /** Версия виджета (опционально). */
  version?: string;
  /** Родительский тип (композиция: этот тип расширяет родительский). */
  extends?: WidgetType;
};

const registry = new Map<WidgetType, WidgetRegistration>();

export function registerWidget(type: WidgetType, registration: WidgetRegistration): void {
  if (registry.has(type)) {
    console.warn(`[tessera] Widget "${type}" уже зарегистрирован — перезапись.`);
  }
  registry.set(type, registration);
}

export function getWidget(type: WidgetType): WidgetRegistration | undefined {
  return registry.get(type);
}

export function hasWidget(type: WidgetType): boolean {
  return registry.has(type);
}

export function listWidgets(): WidgetType[] {
  return Array.from(registry.keys());
}
