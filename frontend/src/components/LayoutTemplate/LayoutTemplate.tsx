import { createRef } from 'react';
import ReactGridLayout, { Responsive, WidthProvider } from 'react-grid-layout';
import { cloneDeep } from '@/utils/cloneDeep';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { IWidget, ElementWidgetProps } from '@/types';
import { ElementWidgetCreator } from '../ElementWidgets/ElementWidgetCreator';

const ResponsiveGridLayout = WidthProvider(Responsive);

type Props = {
  widgets: IWidget[] | ElementWidgetProps[];
  widgetType?: string;
  containerClassName: string;
  pageName: string;
  layout: {
    rowHeight: number;
    lgCols: number;
    margin: number;
    grid: ReactGridLayout.Layouts;
  };
};

const LayoutTemplate = (props: Props) => {
  const layout = props.layout;

  const renderdWidget = (item: IWidget | ElementWidgetProps) => {
    const ref = createRef<HTMLDivElement>();
    
    if (props.widgetType === 'chart') {
      return (
        <WidgetCreator
          ref={ref}
          key={`${props.pageName}-${item.id}`}
          {...cloneDeep(item)}
          className={`${item.id} ${item.type}`}
        />
      );
    } else {
      return (
        <ElementWidgetCreator
          ref={ref}
          key={`${props.pageName}-${item.id}`}
          {...cloneDeep(item)}
          className={`${item.id}`}
        />
      );
    }
  };

  return (
    <ResponsiveGridLayout
      autoSize
      layouts={layout.grid}
      breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
      cols={{ lg: layout.lgCols, md: 10, sm: 6, xs: 4, xxs: 2 }}
      rowHeight={layout.rowHeight}
      containerPadding={[0, 0]}
      margin={[layout.margin || 0, layout.margin || 0]}
      allowOverlap={true}
      className={props.containerClassName}
    >
      {props.widgets.map((item) => renderdWidget(item))}
    </ResponsiveGridLayout>
  );
};

export default LayoutTemplate;
