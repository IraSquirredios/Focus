import Loader from '@/components/Loader/Loader';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getCommonIndicatorsById } from '@/store/asyncMethods';
import { changeIndicatorLoadingState, indicatorsDepartmentsMap } from '@/store/slices/government.store';
import type { IOrganizationType, TabComponentContentOrg } from '@/types';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import styles from './Content.module.css';
import { getClass } from '@/utils';

const tabs = [
  {
    name: 'подразделение',
    value: 'department'
  },
  {
    name: 'проектная команда',
    value: 'team'
  },
  {
    name: 'рабочая группа',
    value: 'group'
  }
];

type Props = {
  indicator: string;
  tab: IOrganizationType | string;
  page: string;
  orgs: TabComponentContentOrg[];
};

const Content = (props: Props) => {
  // этот компонент отрисовывает список ведомств на странице правительства
  const dispatch = useAppDispatch();
  const indicator = props.indicator;
  const { indicatorsDepartments, indicatorsLoadingState } = useAppSelector((state) => state.government);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const { orgId } = useParams();

  useEffect(() => {
    const fetchIndicators = () => {
      if (!indicator) return;

      const indicatorId = indicatorsDepartmentsMap[indicator];
      if (!indicatorId) return;

      dispatch(changeIndicatorLoadingState(indicator as any));
      // const listOfOrgId: string[] = organizations ? organizations.map((org) => org.organization_id) : [];
      const listOfOrgId: string[] = props.orgs ? props.orgs.map((org) => org.id) : [];
      getCommonIndicatorsById(indicatorId, listOfOrgId);
      // getCommonIndicatorsById(indicatorId, listOfOrgId);
    };

    fetchIndicators();
  }, [indicator]);

  function getIndicatorValue(orgId: string) {
    const _indicatorObj = indicatorsDepartments[orgId] || {};
    const indicatorValue = _indicatorObj[indicator];
    const loading = (indicatorValue === undefined || indicatorValue === null) && indicatorsLoadingState[indicator] === 'loading';
    return loading ? <Loader /> : <div className={`${styles.indicator} ${styles[getClass(props.indicator, indicatorValue)]}`}>{indicatorValue}</div>;
  }

  return (
    <ul className={styles.container}>
      {!!props.orgs.length &&
        props.orgs.map((item) => {
          return (
            <li key={item.id} className={isMenuSmall ? `${styles.item} ${styles.item_menu_small}` : `${styles.item}`}>
              <Link to={props.page === 'main' ? `/organization/${item.id}/employees` : `/organization/${orgId}/team/${item.id}/employees`} className={styles.item_link}>
                <div>
                  {props.page === 'organization' ? <div className={styles.item_type}>{tabs.find((el) => el.value === item.type)?.name}</div> : <></>}
                  <div className={styles.text}>{item.title}</div>
                </div>

                {getIndicatorValue(item.id)}
                {/* <div className={styles.backgroundImg} style={indicator === 'default' ? { backgroundImage: 'url(/imgs/main/main.png)' } : {}}></div> */}
              </Link>
            </li>
          );
        })}
    </ul>
  );
};

export default Content;
