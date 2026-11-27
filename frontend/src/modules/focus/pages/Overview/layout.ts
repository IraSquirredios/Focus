import type { HoneycombLayout } from '@core/honeycomb';

export const focusOverviewLayout: HoneycombLayout = {
  rowHeight: 100,
  lgCols: 12,
  xlCols: 16,
  margin: 16,
  grid: {
    xl: [
      { i: 'focus-title', x: 0, y: 0, w: 5, h: 1.2, static: true },
      { i: 'focus-version', x: 5, y: 0, w: 5, h: 1.2, static: true },
      { i: 'focus-description', x: 10, y: 0, w: 6, h: 1.2, static: true },
      { i: 'focus-submodules', x: 0, y: 1.4, w: 8, h: 4, static: true },
      { i: 'focus-services', x: 8, y: 1.4, w: 8, h: 4, static: true },
    ],
    lg: [
      { i: 'focus-title', x: 0, y: 0, w: 4, h: 1.2, static: true },
      { i: 'focus-version', x: 4, y: 0, w: 4, h: 1.2, static: true },
      { i: 'focus-description', x: 8, y: 0, w: 4, h: 1.2, static: true },
      { i: 'focus-submodules', x: 0, y: 1.4, w: 6, h: 4, static: true },
      { i: 'focus-services', x: 6, y: 1.4, w: 6, h: 4, static: true },
    ],
    md: [
      { i: 'focus-title', x: 0, y: 0, w: 5, h: 1.2, static: true },
      { i: 'focus-version', x: 5, y: 0, w: 5, h: 1.2, static: true },
      { i: 'focus-description', x: 0, y: 1.4, w: 10, h: 1.4, static: true },
      { i: 'focus-submodules', x: 0, y: 3.0, w: 10, h: 4, static: true },
      { i: 'focus-services', x: 0, y: 7.2, w: 10, h: 4, static: true },
    ],
    sm: [
      { i: 'focus-title', x: 0, y: 0, w: 6, h: 1.2, static: true },
      { i: 'focus-version', x: 0, y: 1.4, w: 6, h: 1.2, static: true },
      { i: 'focus-description', x: 0, y: 2.8, w: 6, h: 1.4, static: true },
      { i: 'focus-submodules', x: 0, y: 4.4, w: 6, h: 4, static: true },
      { i: 'focus-services', x: 0, y: 8.6, w: 6, h: 4, static: true },
    ],
    xs: [
      { i: 'focus-title', x: 0, y: 0, w: 4, h: 1.2, static: true },
      { i: 'focus-version', x: 0, y: 1.4, w: 4, h: 1.2, static: true },
      { i: 'focus-description', x: 0, y: 2.8, w: 4, h: 1.4, static: true },
      { i: 'focus-submodules', x: 0, y: 4.4, w: 4, h: 4, static: true },
      { i: 'focus-services', x: 0, y: 8.6, w: 4, h: 4, static: true },
    ],
    xxs: [
      { i: 'focus-title', x: 0, y: 0, w: 2, h: 1.2, static: true },
      { i: 'focus-version', x: 0, y: 1.4, w: 2, h: 1.2, static: true },
      { i: 'focus-description', x: 0, y: 2.8, w: 2, h: 1.4, static: true },
      { i: 'focus-submodules', x: 0, y: 4.4, w: 2, h: 4, static: true },
      { i: 'focus-services', x: 0, y: 8.6, w: 2, h: 4, static: true },
    ],
  },
};
