import { ProfileInfo } from '@/types';
import styles from './DynamicElements.module.css';
import { forwardRef } from 'react';
import Checkbox from '@/components/Checkbox/CheckboxNew';

type Props = {
  empInfo?: ProfileInfo;
  specialties?: { organizationId: string; specialtyId: string; active: boolean }[];
  setSpecialties?: (arg: { organizationId: string; specialtyId: string; active: boolean }[]) => void;
  orgs?: { id: string; active: boolean }[];
  setOrgs?: (arg: { id: string; active: boolean }[]) => void;
};

const CheckboxList = forwardRef((props: Props, ref) => {
  const { orgs, setOrgs, setSpecialties, empInfo, ...rest } = props;

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      {empInfo?.organizationData?.map((el) => (
        <div key={el.id} className={styles.checkbox_list_item}>
          <b>
            <Checkbox label={el.title} value={el.id} marginBottom="8px" specialties={props.specialties} setSpecialties={props.setSpecialties} orgValue={el.id} />
          </b>
          <div className={styles.checkbox_sublist}>
            {el.specialties.map((spec) => {
              const active = props.specialties?.find((item) => item.specialtyId === spec.id && item.organizationId === el.id)?.active;
              return <Checkbox label={spec.title} value={spec.id} key={el.id} orgValue={el.id} specialties={props.specialties} setSpecialties={props.setSpecialties} checked={!active} />;
            })}
          </div>
        </div>
      ))}
    </div>
  );
});

export default CheckboxList;
