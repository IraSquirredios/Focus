import type { ReactNode } from 'react';

/**
 * Honeycomb — сетка дашборда.
 *
 * Layout описывает структуру страницы: сетку, куда кладутся элементы (виджеты, компоненты, что угодно).
 *
 * Layout не знает про `tessera`. Он рендерит `items` по сетке.
 * Если элемент — виджет, рендер виджета делает `WidgetCreator` (tessera).
 *
 * Breakpoints (по возрастанию):
 *   xxs: 0     2 колонки
 *   xs:  480   4 колонки
 *   sm:  768   6 колонок
 *   md:  996   10 колонок
 *   lg:  1200  layout.lgCols (по умолчанию 12)
 *   xl:  1600  layout.xlCols (по умолчанию 16)
 */

export type HoneycombGridItem = {
  /** ID элемента — совпадает с `id` виджета или с ключом компонента. */
  i: string;
  /** Позиция в сетке. */
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
};

export type HoneycombGrid = {
  xl?: HoneycombGridItem[];
  lg?: HoneycombGridItem[];
  md?: HoneycombGridItem[];
  sm?: HoneycombGridItem[];
  xs?: HoneycombGridItem[];
  xxs?: HoneycombGridItem[];
};

export type HoneycombLayout = {
  /** Высота строки в пикселях. */
  rowHeight: number;
  /** Число колонок на больших экранах (≥ 1200px). По умолчанию 12. */
  lgCols: number;
  /** Число колонок на очень больших экранах (≥ 1600px). По умолчанию 16. */
  xlCols?: number;
  /** Отступ между элементами в пикселях. */
  margin?: number;
  /** Внутренние отступы контейнера сетки. */
  containerPadding?: [number, number];
  /** Позиции элементов по breakpoints. */
  grid: HoneycombGrid;
};

export type HoneycombItem = {
  id: string;
  render: () => ReactNode;
};
