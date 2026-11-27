import { Indicators, LoadingPage } from '@/components';
import StructureCard from '@/components/StructureCard/StructureCard';
import { indicators } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getCommonIndicatorsById } from '@/store/asyncMethods';
import { changeIndicatorLoadingState, indicatorsDepartmentsMap } from '@/store/slices/government.store';
import { useEffect, useState } from 'react';
import styles from './Structure.module.css';

const Structure = () => {
  const { structure, organizations } = useAppSelector((state) => state.government);
  const dispatch = useAppDispatch();
  const [indicator, setIndicator] = useState(indicators[0].value);
  const [page, setPage] = useState('loading');

  useEffect(() => {
    const fetchIndicators = () => {
      if (!indicator) return;

      const indicatorId = indicatorsDepartmentsMap[indicator];
      if (!indicatorId) return;

      dispatch(changeIndicatorLoadingState(indicator as any));
      const listOfOrgId: string[] = organizations ? organizations.filter((org) => !!org.organization_type).map((org) => org.organization_id) : [];
      getCommonIndicatorsById(indicatorId, listOfOrgId);
    };

    fetchIndicators();
  }, [indicator]);

  useEffect(() => {
    if (organizations && structure) {
      structure?.length ? setPage('default') : setPage('loading');
    } else setPage('no-orgs');
  }, [organizations, structure]);

  return (
    <div>
      {page === 'default' ? (
        <div className={styles.container}>
          <div className={styles.employees}>
            <div className={styles.vertical_line}></div>
            {structure?.map((item, i) => (
              <StructureCard employee={item} key={item.profile_data.profile_id + i} indicator={indicator} />
            ))}
          </div>
          <Indicators indicators={indicators} indicator={indicator} setIndicator={setIndicator} />
        </div>
      ) : page === 'no-orgs' ? (
        <>Вы не имеете доступ ни к одной из организаций.</>
      ) : page === 'loading' ? (
        <LoadingPage />
      ) : (
        <></>
      )}
    </div>
  );
};

export default Structure;
