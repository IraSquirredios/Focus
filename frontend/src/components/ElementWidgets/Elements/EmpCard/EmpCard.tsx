import { forwardRef } from 'react';
import { ProfileInfo } from '@/types';
import Avatar from '@/components/Avatar/Avatar';
import styles from './EmpCard.module.css';

type Props = {
  onClickArg?: (arg: ProfileInfo) => void;
  empInfo?: ProfileInfo;
  chosenEmp?: boolean;
  backgroundColor?: string;
  heading?: string;
  fontSize?: string;
  imgSize?: string;
};

const EmpCard = forwardRef<HTMLDivElement, Props>((props: Props, ref) => {
  const { fontSize, imgSize, heading, empInfo, ...rest } = props;

  if (!props.empInfo) return;

  return (
    <div
      ref={ref}
      {...rest}
    >
      <button
        className={props.onClickArg ? `${styles.employee} ${styles.employee_clickable}` : `${styles.employee}`}
        onClick={() => (props.onClickArg && props.empInfo ? props.onClickArg(props.empInfo) : {})}
        style={props.chosenEmp ? { backgroundColor: '#ECEDF0' } : { backgroundColor: props.backgroundColor }}
      >
        <Avatar
          img_small={props.empInfo.img}
          width={imgSize}
          height={imgSize}
        />
        <div className={styles.employee_info}>
          <div
            className={styles.employee_name}
            style={{ fontWeight: `${heading}`, fontSize: `${fontSize}` }}
          >
            {props.empInfo.name}
          </div>
          <div className={styles.employee_work}>
            {empInfo?.organizationData?.map((el) => (
              <div key={el.id}>{`${el.specialties.map((item) => item.title).join(', ')}, ${el.title}`}</div>
            ))}
          </div>
        </div>
      </button>
    </div>
  );
});

export default EmpCard;
