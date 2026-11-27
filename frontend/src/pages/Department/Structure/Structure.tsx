import { TabsComponent } from '@/components';
import { indicators } from '@/constants';
import { useState } from 'react';

const minorTabs = [
  {
    name: 'Все команды',
    value: 'all'
  },
  {
    name: 'Подразделения',
    value: 'department'
  },
  {
    name: 'Проектные команды',
    value: 'team'
  },
  {
    name: 'Рабочие группы',
    value: 'group'
  }
];

const Structure = () => {
  const [indicator, setIndicator] = useState(indicators[0].value);

  return (
    <div style={{ height: 'calc(100vh - 255px)' }}>
      <TabsComponent page="organization" indicators={indicators} tabs={minorTabs} indicator={indicator} setIndicator={setIndicator} />
    </div>
  );
};

export default Structure;
