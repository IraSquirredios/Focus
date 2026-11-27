import type { HoneycombLayout } from '@core/honeycomb';

export const opusOverviewLayout: HoneycombLayout = {
  rowHeight: 100,
  lgCols: 12,
  xlCols: 16,
  margin: 16,
  grid: {
    xl: [
      { i: 'opus-title', x: 0, y: 0, w: 5, h: 1.2, static: true },
      { i: 'opus-version', x: 5, y: 0, w: 5, h: 1.2, static: true },
      { i: 'opus-description', x: 10, y: 0, w: 6, h: 1.2, static: true },
      { i: 'opus-submodules', x: 0, y: 1.4, w: 8, h: 4, static: true },
      { i: 'opus-services', x: 8, y: 1.4, w: 8, h: 4, static: true },
    ],
    lg: [
      { i: 'opus-title', x: 0, y: 0, w: 4, h: 1.2, static: true },
      { i: 'opus-version', x: 4, y: 0, w: 4, h: 1.2, static: true },
      { i: 'opus-description', x: 8, y: 0, w: 4, h: 1.2, static: true },
      { i: 'opus-submodules', x: 0, y: 1.4, w: 6, h: 4, static: true },
      { i: 'opus-services', x: 6, y: 1.4, w: 6, h: 4, static: true },
    ],
    md: [
      { i: 'opus-title', x: 0, y: 0, w: 5, h: 1.2, static: true },
      { i: 'opus-version', x: 5, y: 0, w: 5, h: 1.2, static: true },
      { i: 'opus-description', x: 0, y: 1.4, w: 10, h: 1.4, static: true },
      { i: 'opus-submodules', x: 0, y: 3.0, w: 10, h: 4, static: true },
      { i: 'opus-services', x: 0, y: 7.2, w: 10, h: 4, static: true },
    ],
    sm: [
      { i: 'opus-title', x: 0, y: 0, w: 6, h: 1.2, static: true },
      { i: 'opus-version', x: 0, y: 1.4, w: 6, h: 1.2, static: true },
      { i: 'opus-description', x: 0, y: 2.8, w: 6, h: 1.4, static: true },
      { i: 'opus-submodules', x: 0, y: 4.4, w: 6, h: 4, static: true },
      { i: 'opus-services', x: 0, y: 8.6, w: 6, h: 4, static: true },
    ],
    xs: [
      { i: 'opus-title', x: 0, y: 0, w: 4, h: 1.2, static: true },
      { i: 'opus-version', x: 0, y: 1.4, w: 4, h: 1.2, static: true },
      { i: 'opus-description', x: 0, y: 2.8, w: 4, h: 1.4, static: true },
      { i: 'opus-submodules', x: 0, y: 4.4, w: 4, h: 4, static: true },
      { i: 'opus-services', x: 0, y: 8.6, w: 4, h: 4, static: true },
    ],
    xxs: [
      { i: 'opus-title', x: 0, y: 0, w: 2, h: 1.2, static: true },
      { i: 'opus-version', x: 0, y: 1.4, w: 2, h: 1.2, static: true },
      { i: 'opus-description', x: 0, y: 2.8, w: 2, h: 1.4, static: true },
      { i: 'opus-submodules', x: 0, y: 4.4, w: 2, h: 4, static: true },
      { i: 'opus-services', x: 0, y: 8.6, w: 2, h: 4, static: true },
    ],
  },
};
