import { LayoutTemplate } from '@core/honeycomb';
import { WidgetCreator } from '@core/tessera';
import type { IWidget } from '@core/tessera';
import { opusOverviewLayout } from './layout';
import widgetsJson from './widgets.json';

const widgets = widgetsJson as IWidget[];

export const Overview = () => {
  return (
    <LayoutTemplate
      layout={opusOverviewLayout}
      items={widgets.map((widget) => ({
        id: widget.id,
        render: () => <WidgetCreator key={widget.id} widget={widget} />,
      }))}
    />
  );
};
