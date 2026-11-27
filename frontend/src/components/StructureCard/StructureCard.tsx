// import { Card } from '@/components/Card/Card';
import type { Props as DepartmentProps } from '@/components/DepartmentCard/DepartmentCard';
import { useAppSelector } from '@/hooks';
import type { Employee } from '@/types';
import { getFullname } from '@/utils';
import { Link } from 'react-router-dom';
import DepartmentCard from '../DepartmentCard/DepartmentCard';
import { useState } from 'react';
import { appSettings } from '@/settings';
import Avatar from '../Avatar/Avatar';
import styles from './StructureCard.module.css';

type Props = {
  employee: Employee;
  indicator: string;
};

const StructureCard = (props: Props) => {
  const { organizations, indicatorsDepartments, indicatorsLoadingState } = useAppSelector((state) => state.government);
  const info = props.employee;
  const [descOpen, setDescOpen] = useState(false);

  function getDeparmentProps(organizationId: string): DepartmentProps {
    const org = organizations?.find((org) => org.organization_id === organizationId);
    if (!org) return { title: '', to: '', backgroundImg: '', mode: '' };

    // const employeeGovId = employee.organization_data.find((el) => el.organization_id === appSettings.governmentId);

    const _indicatorObj = indicatorsDepartments[organizationId] || {};
    const indicatorValue = _indicatorObj[props.indicator];
    const loading = (indicatorValue === undefined || indicatorValue === null) && indicatorsLoadingState[props.indicator] === 'loading';

    return {
      title: org.title,
      to: `/organization/${org.organization_id}/stats`,
      // backgroundImg: props.indicator === 'default' ? `url(/imgs/main/main.png)` : '',
      indicator: _indicatorObj[props.indicator] || '',
      indicatorPostFix: '',
      loading,
      mode: ''
    };
  }

  return (
    <div className={styles.container}>
      <div className={styles.horizontal_line} style={info.link_weight === 0.9 ? { display: 'none' } : {}}></div>
      <div>
        <div className={styles.employee_container} style={info.link_weight !== 0.9 ? { width: '460px', marginLeft: '40px' } : {}}>
          <div className={styles.inner_container}>
            <Link
              to={`/reports/staff/filter/p/${info.profile_data.profile_id}`}
              className={descOpen ? `${styles.help_btn} ${styles.help_btn_open}` : `${styles.help_btn}`}
              style={props.employee.link_weight === 0.8 && props.employee._organizations.length ? {} : { display: 'none' }}
              onMouseOver={() => setDescOpen(true)}
              onMouseLeave={() => setDescOpen(false)}
            ></Link>
            <div className={styles.help_description} style={descOpen ? {} : { display: 'none' }}>
              Статистика кадровых показателей подчиненных ведомств.
            </div>
            <Link to={`/employee/${info.profile_data.profile_id}/info`} className={styles.img_container}>
              <Avatar
                img_small={info.profile_data?.photo_small}
                img_main={info.profile_data?.photo_main}
                alt={info.profile_data?.first_name}
                className={styles.img}
              />
            </Link>

            <Link to={`/employee/${info.profile_data.profile_id}/info`} className={styles.info}>
              {' '}
              <h3 className={styles.name} style={info.link_weight !== 0.9 ? { fontSize: '24px', lineHeight: '32px', letterSpacing: 0 } : {}}>
                {getFullname(info.profile_data?.first_name, info.profile_data?.last_name, info.profile_data?.middle_name)}
              </h3>
              <p className={styles.job_title} style={info.link_weight !== 0.9 ? { fontSize: '14px', lineHeight: '24px', fontWeight: 400 } : {}}>
                {info.specialty_data[0].title || info.specialty_data[0].description}
              </p>
            </Link>
          </div>
        </div>
      </div>
      <div className={styles.organizations}>
        {info.organization_data.map((organization: any) => {
          if (organization.organization_id === appSettings.governmentId) return;
          return <DepartmentCard {...getDeparmentProps(organization.organization_id)} key={organization.organization_id} mode={props.indicator} />;
        })}
      </div>
    </div>
  );
};

export default StructureCard;
