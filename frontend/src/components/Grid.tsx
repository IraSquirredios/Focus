//src/Grid.tsx
import * as React from 'react';
// import { Element } from './gridEl.tsx';
import { Responsive, WidthProvider } from 'react-grid-layout';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { useAppSelector } from '@/hooks';
import { cloneDeep } from '@/utils/cloneDeep';
import { IWidget } from '@/types';

const keys = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];

const ResponsiveGridLayout = WidthProvider(Responsive);

const MyFirstGrid = () => {
  const { widgets, widgetsLoaded } = useAppSelector((state) => state.government);

  // const layout = {
  //   lg: [
  //     { i: '0', x: 0, y: 0, w: 2, h: 2.6, static: true },
  //     { i: '1', x: 2.03, y: 0, w: 2.95, h: 3.2, static: true },
  //     { i: '2', x: 0, y: 2.63, w: 2, h: 0.57, static: true },
  //     { i: '3', x: 0, y: 3.3, w: 4.98, h: 9, static: true },
  //     { i: '4', x: 7, y: 0, w: 1, h: 1, static: true },
  //     { i: '5', x: 7, y: 1.1, w: 1, h: 1, static: true },
  //     { i: '6', x: 7, y: 2.2, w: 1, h: 1, static: true },
  //     { i: '7', x: 7, y: 3.3, w: 1, h: 1, static: true },
  //     { i: '8', x: 7, y: 4.4, w: 1, h: 1, static: true },
  //     { i: '9', x: 7, y: 5.5, w: 1, h: 1, static: true }
  //   ]
  // };

  //...

  // const renderGridWidget = () => {
  //   const ref = React.createRef<HTMLDivElement>(); //<--- create ref for custom child component
  //   return <Element ref={ref} key="d" content="hello" />;
  // };

  const renderdWidget = (item: IWidget, i: number) => {
    const ref = React.createRef<HTMLDivElement>(); //<--- create ref for custom child component
    return <WidgetCreator ref={ref} {...cloneDeep(item)} key={keys[i]} className={`${item.id}`} />;
  };

  const layout = {
    lg: [
      { i: 'a', x: 1, y: 2, w: 4, h: 7, static: true },
      { i: 'b', x: 7, y: 2, w: 6, h: 8, static: true },
      { i: 'c', x: 1, y: 9, w: 3, h: 2, static: true },
      { i: 'd', x: 1, y: 11, w: 12, h: 20, static: true },
      { i: 'e', x: 15, y: 2, w: 2, h: 2, static: true },
      { i: 'f', x: 15, y: 2, w: 2, h: 2, static: true },
      { i: 'g', x: 15, y: 3, w: 2, h: 2, static: true },
      { i: 'h', x: 15, y: 4, w: 2, h: 2, static: true },
      { i: 'i', x: 15, y: 4, w: 2, h: 2, static: true }
    ]
  };

  return (
    <ResponsiveGridLayout className="layout" layouts={layout} breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }} cols={{ lg: 15, md: 10, sm: 6, xs: 4, xxs: 2 }} rowHeight={30}>
      {/* {renderGridWidget()} */}
      {widgetsLoaded && widgets.map((item, i) => renderdWidget(item, i))}
    </ResponsiveGridLayout>
  );
};

export default MyFirstGrid;
