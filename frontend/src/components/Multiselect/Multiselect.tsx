import styles from './Multiselect.module.css';
import { useCallback, useState } from 'react';
import { Combobox, MenuItem } from '@heathmont/moon-core-tw';
import { ControlsChevronDownSmall } from '@heathmont/moon-icons-tw';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';

const filter = (query: string, options: org[]) => {
  return query === '' ? options : options.filter(({ label }) => label.toLowerCase().replace(/\s+/g, '').includes(query.toLowerCase().replace(/\s+/g, '')));
};

type org = { value: string | string[]; label: string; labelShort?: string };

type Props = {
  label?: string;
  placeholder: string;
  options: org[] | any[];
  selected: org[] | any[];
  setSelected: ((arg: org[]) => void) | ((arg: any[]) => void);
  //   selectOpen?: boolean;
  //   setSelectOpen?: (arg: boolean) => void;
  submit?: () => void;
  btn?: boolean;
};

const Multiselect = (props: Props) => {
  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredOptions = filter(query, props.options);

  const handleClickOutside = () => setIsOpen(false);

  const refClick = useOutsideClick(handleClickOutside);

  /*@ts-ignore */ return (
    <div ref={refClick}>
      <Combobox
        value={props.selected}
        onChange={props.setSelected}
        onQueryChange={setQuery}
        onClear={useCallback(() => props.setSelected([]), [props.setSelected])}
        className={`${styles.combobox}`}
        size="lg"
        multiple
      >
        {({ open = isOpen }) => (
          <>
            <Combobox.MultiSelect
              open={open}
              label={props.label}
              placeholder={props.placeholder}
              displayValue={({ label }) => label}
              //   onClose={() => console.log('hello')}
              className={isOpen ? `${styles.multiselect_focus}` : `${styles.multiselect}`}
            >
              <ControlsChevronDownSmall onClick={() => setIsOpen(true)} />
            </Combobox.MultiSelect>
            <Combobox.Transition>
              <div className={styles.multiselect_options_container}>
                <Combobox.Options className={isOpen ? `${styles.multiselect_options}` : `${styles.multiselect_options_closed}`}>
                  {/* <Combobox.Options className={styles.multiselect_options}> */}
                  {filteredOptions?.length === 0 && query !== '' ? (
                    <div className="relative cursor-default select-none py-2 px-4 text-trunks">Ничего не найдено</div>
                  ) : (
                    filteredOptions?.map((option, index) => (
                      <Combobox.Option value={option} key={index}>
                        {({ selected, active }) => (
                          <MenuItem
                            // onClick={() => (props.setSelectOpen ? props.setSelectOpen(true) : {})}
                            isActive={active}
                            isSelected={selected}
                            data-testid={`test-${index}`}
                            className={styles.multiselect_item}
                          >
                            <MenuItem.Title>{option.label}</MenuItem.Title>
                            <MenuItem.Checkbox isSelected={selected} className={selected ? `${styles.filter_checkbox_checked}` : `${styles.filter_checkbox}`} />
                          </MenuItem>
                        )}
                      </Combobox.Option>
                    ))
                  )}
                  {props.btn ? (
                    <button
                      className={styles.submit_btn}
                      onClick={() => {
                        setIsOpen(false);
                        props.submit ? props.submit() : {};
                      }}
                    >
                      Применить
                    </button>
                  ) : (
                    <></>
                  )}
                </Combobox.Options>
              </div>
            </Combobox.Transition>
          </>
        )}
      </Combobox>
    </div>
  );
};

export default Multiselect;
