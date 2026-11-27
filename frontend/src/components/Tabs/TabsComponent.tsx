import { Tabs, Text, Box } from '@radix-ui/themes';
import Content from '../../pages/Main/Content/Content';
import './TabsComponent.css';
import Indicators from '../Indicators/Indicators';
import { useState, useEffect } from 'react';
import { TabComponentContentOrg } from '@/types';
import { useAppSelector } from '@/hooks';

type Props = {
  tabs: {
    name: string;
    value: string;
  }[];
  indicators: {
    name: string;
    value: string;
    description: string;
  }[];
  indicator: string;
  setIndicator: (arg: string) => void;
  page: string;
  // indicatorDescription: string;
  // setIndicatorDescription: (arg: string) => void;
};

const TabsComponent = (props: Props) => {
  const [allOrgs, setAllOrgs] = useState<TabComponentContentOrg[]>([]);
  const [contentOrgs, setContentOrgs] = useState<TabComponentContentOrg[]>([]);
  const [chosenTab, setChosenTab] = useState(props.tabs[0]?.value ?? '');
  const { organizations } = useAppSelector((state) => state.government);
  const { teams } = useAppSelector((state) => state.department);

  useEffect(() => {
    if (props.page === 'organization') {
      if (!teams.length) {
        setAllOrgs([]);
        return;
      }

      const orgs = teams.map((el) => ({
        id: el.team_id,
        title: el.title,
        type: el.team_type
      }));
      setAllOrgs(orgs);
      return;
    }

    if (!organizations?.length) {
      setAllOrgs([]);
      return;
    }

    const orgs = organizations
      .filter((el) => !!el.organization_type)
      .map((el) => ({
        id: el.organization_id,
        title: el.title,
        type: el.organization_type
      }));

    setAllOrgs(orgs);
  }, [teams, organizations, props.page]);

  useEffect(() => {
    if (!props.tabs.length) {
      setChosenTab('');
      return;
    }

    setChosenTab((prev) => {
      if (prev && props.tabs.some((tab) => tab.value === prev)) {
        return prev;
      }

      return props.tabs[0].value;
    });
  }, [props.tabs]);

  useEffect(() => {
    if (!chosenTab || !allOrgs.length) {
      setContentOrgs([]);
      return;
    }
    if (chosenTab === 'all') {
      setContentOrgs(allOrgs);
      return;
    }
    const result = allOrgs.filter((org) => org.type === chosenTab);
    setContentOrgs(result);
  }, [chosenTab, allOrgs]);

  return (
    <Tabs.Root value={chosenTab} onValueChange={setChosenTab} className="TabsRoot">
      <Tabs.List className="TabsList">
        {props.tabs.map((item: { name: string; value: string }) => {
          return (
            <Tabs.Trigger key={item.value} className="TabsTrigger" id="TabsTrigger" value={item.value}>
              {item.name}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
      <div className="content_container">
        <Box pt="3" className="container">
          {props.tabs.map((item: { name: string; value: string }) => {
            return (
              <Tabs.Content key={item.value} value={item.value} className="TabsContent">
                <Text className="Text">
                  <Content orgs={contentOrgs} indicator={props.indicator} tab={item.value} page={props.page} />
                </Text>
              </Tabs.Content>
            );
          })}
        </Box>
        <Indicators
          indicators={props.indicators}
          indicator={props.indicator}
          setIndicator={props.setIndicator}
          // indicatorDescription={props.indicatorDescription}
          // setIndicatorDescription={props.setIndicatorDescription}
        />
      </div>
    </Tabs.Root>
  );
};

export default TabsComponent;
