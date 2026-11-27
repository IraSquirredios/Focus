import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import styles from './Checkboxnew.module.css';
import { CheckFilter } from '@/pages/Search/Search';

interface CheckboxProps {
  label: string;
  value: string;
  orgValue?: string;
  onChange?: (checked: boolean, value: string, label: string) => void;
  specialties?: { organizationId: string; specialtyId: string; active: boolean }[];
  setSpecialties?: (arg: { organizationId: string; specialtyId: string; active: boolean }[]) => void;
  addCheck?: (arg: CheckFilter) => void;
  isChecked?: (arg: boolean) => void;
  checkedValues?: CheckFilter;
  marginBottom?: string;
  disabled?: boolean;
  checked?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = forwardRef((props, ref) => {
  const [checked, setChecked] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.target;
    setChecked(checked);
    if (props.setSpecialties && props.specialties && props.orgValue) {
      const specs = [...props.specialties];
      const matchSpec = specs.find((spec) => spec.specialtyId === props.value && spec.organizationId === props.orgValue);
      const matchSpecIndex = specs.findIndex((spec) => spec.specialtyId === props.value && spec.organizationId === props.orgValue);

      const matchOrg = specs.filter((spec) => spec.organizationId === props.value);
      if (matchSpec) {
        checked ? (matchSpec.active = false) : (matchSpec.active = true);
        specs.splice(matchSpecIndex, 1, matchSpec);
        props.setSpecialties(specs);
      } else if (matchOrg) {
        matchOrg.forEach((el) => (checked ? (el.active = false) : (el.active = true)));
        specs.forEach((element) => {
          const match = matchOrg.find((el) => el.organizationId === element.organizationId && el.specialtyId === element.specialtyId);
          if (match) element.active = match.active;
        });
        props.setSpecialties(specs);
      }

      // const matchOrg = specs.find((spec) => spec.organizationId === props.value);
      // const matchOrgIndex = specs.findIndex((spec) => spec.organizationId === props.value);
      // if (!matchOrg) return;
    } else if (props.onChange) props.onChange(checked, props.value, props.label);
    else if (props.addCheck) {
      const alreadyChecked = props.checkedValues?.data.find((el) => el === props.value);
      if (alreadyChecked) {
        const newChecked = props.checkedValues?.data.filter((el) => el !== props.value);
        const newObject = Object.assign({}, props.checkedValues);
        newObject.data = newChecked ? newChecked : [];
        props.addCheck(newObject);
      } else {
        const newObject = Object.assign({}, props.checkedValues);
        newObject.data.push(props.value);
        props.addCheck(newObject);
      }
      // const alreadyChecked = props.checkedValues?.find((el) => el.value === props.value);
      // if (alreadyChecked) {
      //   const newChecked = props.checkedValues?.filter((el) => el.value !== props.value);
      //   newChecked ? props.addCheck(newChecked) : {};
      // } else {
      //   props.checkedValues ? props.addCheck([...props.checkedValues, { label: props.label, value: props.value }]) : {};
      // }
    }
  };

  useImperativeHandle(ref, () => ({
    setChecked
  }));

  useEffect(() => {
    if (props.isChecked === undefined) return;
    props.isChecked(checked);
  }, [checked]);

  useEffect(() => {
    if (props.checkedValues && !props.checkedValues?.data.length) setChecked(false);
  }, [props.checkedValues?.data]);

  // useEffect(() => {
  //   if (props.checked === undefined) return;
  //   setChecked(props.checked);
  // }, [props.checked]);

  return (
    <label className={props.disabled ? `${styles.label} ${styles.disabled}` : `${styles.label}`} style={{ marginBottom: props.marginBottom }}>
      <input
        type="checkbox"
        value={props.value}
        checked={props.checked || checked}
        onChange={handleChange}
        className={`${styles.input} ${checked || props.checked ? styles.inputchecked : ''}`}
        disabled={props.disabled}
      />
      <p className={styles.text}>{props.label}</p>
    </label>
  );
});

export default Checkbox;
