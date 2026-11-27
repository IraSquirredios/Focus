import { getWidget } from './registry';
import type { IWidget } from './types';

type Props = {
  widget: IWidget;
};

export const WidgetCreator = ({ widget }: Props) => {
  const registration = getWidget(widget.type);

  if (!registration) {
    return (
      <div style={{ padding: 16, color: '#e65443', fontSize: 14 }}>
        Неизвестный тип виджета: <code>{widget.type}</code>
      </div>
    );
  }

  const Component = registration.component;
  return <Component widget={widget} />;
};
