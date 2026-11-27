import { Responsive, WidthProvider } from 'react-grid-layout';
import type { HoneycombItem, HoneycombLayout } from './Layout.types';

const ResponsiveGridLayout = WidthProvider(Responsive);

type Props = {
  layout: HoneycombLayout;
  items: HoneycombItem[];
};

export const LayoutTemplate = ({ layout, items }: Props) => {
  return (
    <ResponsiveGridLayout
      autoSize
      layouts={layout.grid}
      breakpoints={{ xl: 1600, lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
      cols={{
        xl: layout.xlCols ?? 16,
        lg: layout.lgCols,
        md: 10,
        sm: 6,
        xs: 4,
        xxs: 2,
      }}
      rowHeight={layout.rowHeight}
      containerPadding={layout.containerPadding ?? [0, 0]}
      margin={[layout.margin ?? 0, layout.margin ?? 0]}
      allowOverlap
    >
      {items.map((item) => (
        <div key={item.id}>{item.render()}</div>
      ))}
    </ResponsiveGridLayout>
  );
};
