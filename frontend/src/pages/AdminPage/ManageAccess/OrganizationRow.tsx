import styles from './ManageAccess.module.css';
import SwitchComp from '@/components/Switch/Switch';
import { Organization } from './ManageAccess';

type Props = {
  orgs: Organization[];
  setNewOrgs: (arg: Organization[]) => void;
  org: Organization;
};

const OrganizationRow = (props: Props) => {
  const toggleRow = (value: boolean) => {
    const newData = [...props.orgs];
    const match = newData.find((el) => el.title === props.org.title);
    const matchIndex = newData.findIndex((el) => el.title === props.org.title);

    if (!match) return;
    match.accessAllowed = value;
    match.isChanged = true;

    newData[matchIndex] = match;
    props.setNewOrgs(newData);
  };

  return (
    <li className={styles.organization_row} style={!props.org.accessAllowed ? { opacity: 0.5 } : {}}>
      <h3>{props.org.title}</h3>
      <SwitchComp currentValue={props.org.accessAllowed} onClick={toggleRow} />
    </li>
  );
};

export default OrganizationRow;
