import { useAppSelector } from '@/hooks';
import { formatDate, formatPhone, getDateDifference } from '@/utils';
import Card from '@/components/Card/Card';
import MenuBtn from '@/components/MenuBtn/MenuBtn';
import DataRow from '@/components/DataRow/DataRow';
import styles from '../Employee.module.css';

type Props = {
  compareBtnItems: {
    display: boolean;
    label: string;
    onClick: () => void;
    disabled: boolean;
  }[];
  reportAvialable: boolean;
  radarUrl: string;
  chartUrl: string;
  isVisible?: boolean;
};

export type ReportInfo = {
  name: string;
  jobTitle: string;
  image: string;
  organization: string;
  category: string;
  phoneNumber: string;
  email: string;
  controlledOrgs: string[];
  thinkingFormat: string;
  thinkingFormatDesc: string;
  teamRole: string;
  teamRoleDesc: string;
  burnoutLevel: string;
  burnoutLevelDesc: string;
  radarUrl: string;
  chartUrl: string;
};

const Info = (props: Props) => {
  const { employee, employeeOrgs } = useAppSelector((state) => state.employee);
  const employeeSocial = employee.profile_data?.social_media;
  const employeePhones = employee.profile_data?.contact_phone;
  const employeeEmailes = employee.profile_data?.contact_email;
  const employeeSpecialties = employee.specialty_data;

  return (
    employee && (
      <article
        className={styles.content}
        id="element-to-print"
        style={{ display: props.isVisible ? 'flex' : 'none' }}
      >
        <div className={styles.rightside}>
          <div className={styles.rightside_employee_info}>
            <div className={styles.rightside_employee_info_content}>
              <div className={styles.employee_info_row}>
                <div className={styles.employee_info_row_content}>
                  <DataRow
                    title="О сотруднике"
                    rowStyle={{ marginBottom: '0px' }}
                    titleStyle={{ marginTop: '0px', marginBottom: '20px' }}
                  />
                  {/** если нет должности */}
                  {!employeeSpecialties?.length && (
                    <DataRow
                      label="должность"
                      value={'-'}
                    />
                  )}
                  {employeeSpecialties?.length > 0 && (
                    <DataRow
                      label="должность"
                      labelStyle={{ marginBottom: '-30px' }}
                    />
                  )}
                  {employeeSpecialties?.map((specialty) => (
                    <DataRow
                      key={specialty.title}
                      value={specialty.title}
                      valueStyle={{ whiteSpace: 'normal', position: 'relative', top: '-12px' }}
                    />
                  ))}
                  <DataRow
                    label="отдел"
                    value={'-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="организация"
                    value={employee.organization_data?.[0]?.title || '-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                </div>
                <div className={styles.employee_info_row_content}>
                  <DataRow
                    title="Условия работы"
                    label="график работы"
                    value={'-'}
                    titleStyle={{ marginTop: '0px', marginBottom: '20px' }}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="формат работы"
                    value={'-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                </div>
              </div>
              <div
                className={styles.employee_info_row}
                style={{ marginBottom: '0px' }}
              >
                <div className={styles.employee_info_row_content}>
                  <DataRow
                    title="Основная информация"
                    label="день рождения"
                    value={formatDate(employee.profile_data?.birth_date) || '-'}
                    titleStyle={{ marginTop: '0px', marginBottom: '20px' }}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="пол"
                    value={
                      employee.profile_data?.sex === 'female'
                        ? 'женский'
                        : employee.profile_data?.sex === 'male'
                          ? 'мужской'
                          : '-'
                    }
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="сем. положение"
                    value={'-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="образование"
                    value={employee.profile_data?.info?.education?.value || '-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="трудовой стаж"
                    value={'-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                  <DataRow
                    label="стаж в компании"
                    value={getDateDifference(employee.organization_data?.[0].specialties?.[0].start_date) || '-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                </div>
                <div className={styles.employee_info_row_content}>
                  <DataRow title="Контакты" />
                  {/** если нет телефона */}
                  {!employeePhones?.length && (
                    <DataRow
                      label="телефон"
                      value={'-'}
                    />
                  )}
                  {employeePhones?.map((phone) => (
                    <DataRow
                      key={phone.value}
                      label={phone.title}
                      value={formatPhone(phone.value)}
                      valueStyle={{ whiteSpace: 'normal' }}
                    />
                  ))}
                  {/** если нет почты */}
                  {!employeeEmailes?.length && (
                    <DataRow
                      label="почта"
                      value={'-'}
                    />
                  )}
                  {employeeEmailes?.map((email) => (
                    <DataRow
                      key={email.value}
                      label={email.title}
                      value={email.value}
                      valueStyle={{ whiteSpace: 'normal' }}
                    />
                  ))}
                  {/** социальные сети */}
                  {employeeSocial?.map((item) => (
                    <DataRow
                      key={item.title}
                      label={item.title}
                      value={item.value}
                      valueStyle={{ whiteSpace: 'normal' }}
                    />
                  ))}
                  {employee?.organization_data?.[0]?.address_legal && (
                    <DataRow
                      label="адрес"
                      value={employee?.organization_data?.[0]?.address_legal.slice(7) || '-'}
                      valueStyle={{ whiteSpace: 'normal' }}
                    />
                  )}
                  <DataRow
                    label="часовой пояс"
                    value={'-'}
                    valueStyle={{ whiteSpace: 'normal' }}
                  />
                </div>
              </div>
            </div>
            <MenuBtn items={props.compareBtnItems} />
          </div>

          {!!employeeOrgs.length && (
            <>
              <p className={styles.rightside_communications_title}>Непосредственно координирует</p>

              <div className={styles.rightside_communications}>
                {employeeOrgs.map((org, i) => (
                  <Card
                    to={`/organization/${org?.organization_data[0].organization_id}/stats`}
                    title={org.organization_data[0].title || ''}
                    key={i}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </article>
    )
  );
};

export default Info;
