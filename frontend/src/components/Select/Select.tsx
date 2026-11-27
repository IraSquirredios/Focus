import { useEffect, useState } from 'react';
import { Combobox, MenuItem } from '@heathmont/moon-core-tw';
import { ControlsChevronDownSmall } from '@heathmont/moon-icons-tw';
import styles from './Select.module.css';
import { Skill } from '@/pages/Search/Search';
import { SelectSelected } from '@/types';
import * as React from 'react';

const filter = (query: string, options: { label: string; value: string; labelShort?: string }[]) => {
  return query === '' ? options : options.filter(({ label }) => label.toLowerCase().replace(/\s+/g, '').includes(query.toLowerCase().replace(/\s+/g, '')));
};

export type Option = { value: string; label: string; labelShort?: string; range?: number[] };

type Props = {
  label?: string;
  required?: boolean;
  // placeholder?: string;
  options: Option[];
  selected: SelectSelected | Skill;
  setSelected: (arg: SelectSelected | Skill) => void;
  index?: number;
  disabled?: boolean;
  submit?: () => void;
};

const Select = React.forwardRef((props: Props, ref) => {
  const [selected, setLocalSelected] = useState<Option>({ value: '', label: '' });

  const [query0, setQuery0] = useState<string>('');

  const filteredOptions = filter(query0, props.options);

  useEffect(() => {
    if (!selected.value) return;
    if (selected.value === props.selected.value) return;
    const newSelected = Object.assign({}, props.selected);
    newSelected.value = selected.value;
    props.setSelected(newSelected);
  }, [selected]);

  useEffect(() => {
    if (!props.selected) return;
    if (!props.selected?.value) {
      setLocalSelected({ value: '', label: '' });
      return;
    }
    const selectedOption = props.options?.find((el) => el.value === props.selected?.value);
    selectedOption ? setLocalSelected(selectedOption) : {};
  }, [props.selected]);

  const { setSelected, ...rest } = props;

  return (
    // @ts-ignore
    <div className="flex flex-col lg:flex-row lg:justify-center items-center w-full gap-4" ref={ref} {...rest}>
      <div className={styles.label_container}>
        <span className={styles.label}>{props.label}</span>
        <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
      </div>
      <Combobox value={selected} onChange={setLocalSelected} onQueryChange={setQuery0} className={`${styles.container}`} disabled={props.disabled ? props.disabled : false}>
        {({ open }) => (
          <>
            {/* <Combobox.Trigger open={open} onClose={console.log}> */}
            <Combobox.Trigger open={open} className={styles.btn_container}>
              <Combobox.Button open={open} className={styles.button}>
                <Combobox.Input open={open} placeholder={'Выберите...'} displayValue={({ label }) => label} />

                {/* click */}
                <ControlsChevronDownSmall className={styles.btn_arrow} />
              </Combobox.Button>
            </Combobox.Trigger>
            <Combobox.Transition>
              <Combobox.Options className={styles.options}>
                {filteredOptions.length === 0 && query0 !== '' ? (
                  <div className="relative cursor-default select-none py-2 px-4 text-trunks">Ничего не найдено</div>
                ) : (
                  filteredOptions.map((option, index) => (
                    <Combobox.Option value={option} key={index}>
                      {({ selected, active }) => (
                        <div>
                          <MenuItem isActive={active} isSelected={selected}>
                            {option.label}
                          </MenuItem>
                        </div>
                      )}
                    </Combobox.Option>
                  ))
                )}
              </Combobox.Options>
            </Combobox.Transition>
          </>
        )}
      </Combobox>
    </div>
  );
});

export default Select;
