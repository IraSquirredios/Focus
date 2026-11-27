import { EmployeeInfo } from '@/types';
import { getFullname } from '@/utils';
import Avatar from '../Avatar/Avatar';
import MenuBtn from '../MenuBtn/MenuBtn';
import styles from './EmpHeader.module.css';

type Props = {
  employee: EmployeeInfo;
  isLeader: boolean;
  compareBtnItems?: {
    display: boolean;
    label: string;
    onClick: () => void;
    disabled: boolean;
  }[];
};

const EmpHeader = (props: Props) => {
  const employee = props.employee;
  
  return (
    <div className={styles.person}>
      <Avatar
        img_small={employee?.profile_data?.photo_small}
        img_main={employee?.profile_data?.photo_main}
        alt={`${getFullname(employee?.profile_data?.first_name, employee?.profile_data?.last_name, employee?.profile_data?.middle_name)}`}
        width="68px"
        height="68px"
        marginRight="20px"
      />
      <div className={styles.person_info}>
        <div className={styles.person_title}>
          <h1
            className={styles.person_heading}
          >{`${getFullname(employee?.profile_data?.first_name, employee?.profile_data?.last_name, employee?.profile_data?.middle_name)}`}</h1>{' '}
          {props.isLeader && <div className={styles.leader_plaque}>Лидер корпоративной культуры</div>}
        </div>
        <p className={styles.person_description}>
          {employee?.specialty_data?.length ? employee?.specialty_data[0].title : ''}
        </p>
      </div>
      <div className={styles.btn_container}>
        {props.compareBtnItems?.length && <MenuBtn items={props.compareBtnItems} />}
      </div>
    </div>
  );
};

export default EmpHeader;
