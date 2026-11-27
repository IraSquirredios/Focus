import { registerWidget } from './registry';
import { SimpleWidget } from './widgets/Simple/SimpleWidget';
import { SubmoduleListWidget } from './widgets/SubmoduleList/SubmoduleListWidget';
import { ServiceStatusWidget } from './widgets/ServiceStatus/ServiceStatusWidget';

registerWidget('simple', {
  component: SimpleWidget,
  version: '1.0.0',
});

registerWidget('submodule.list', {
  component: SubmoduleListWidget,
  version: '1.0.0',
});

registerWidget('service.status', {
  component: ServiceStatusWidget,
  version: '1.0.0',
});
