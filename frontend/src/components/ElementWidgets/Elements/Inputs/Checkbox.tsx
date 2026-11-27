import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import styles from './styles/Inputs.module.css';
import { CheckFilter } from '@/pages/Search/Search';

interface CheckboxProps {
  label?: string;
  value?: string;
  onChange?: (checked: boolean, value: string, label: string) => void;
  addCheck?: (arg: CheckFilter) => void;
  addCheckMain?: (arg: { value: string; label: string }[]) => void;
  isChecked?: (arg: boolean) => void;
  checkedValues?: CheckFilter;
  checkedValuesMain?: { value: string; label: string }[];
  marginBottom?: string;
  disabled?: boolean;
  checked?: boolean;
  display?: boolean;
  border?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = forwardRef((props, ref) => {
  const [checked, setChecked] = useState(props.checked || false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!props.label || !props.value) return;
    const { checked } = event.target;
    setChecked(checked);
    if (props.onChange) props.onChange(checked, props.value, props.label);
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
    }
    if (props.addCheckMain && props.checkedValuesMain) {
      const alreadyChecked = props.checkedValuesMain?.find((el) => el.value === props.value);
      if (alreadyChecked) {
        const newChecked = props.checkedValuesMain?.filter((el) => el.value !== props.value);
        newChecked ? props.addCheckMain(newChecked) : props.addCheckMain([]);
      } else {
        const newObject = [...props.checkedValuesMain];
        newObject.push({ value: props.value, label: props.label });
        props.addCheckMain(newObject);
      }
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

  useEffect(() => {
    if (!props.checkedValuesMain?.length) return;
    const match = props.checkedValuesMain.find((el) => el.value === props.value);
    if (match && !checked) setChecked(true);
  }, [props.checkedValuesMain]);

  // useEffect(() => {
  //   if (props.checked === undefined) return;
  //   setChecked(props.checked);
  // }, [props.checked]);

  const { border, addCheckMain, checkedValuesMain, onChange, isChecked, display, ...rest } = props;

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <label
        className={!props.border ? `${styles.label}` : !checked ? `${styles.label} ${styles.border}` : `${styles.label} ${styles.border} ${styles.border_checked}`}
        style={props.display !== undefined && !props.display ? { display: 'none' } : { marginBottom: props.marginBottom }}
      >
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
    </div>
  );
});

export default Checkbox;
