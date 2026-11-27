import { CSSProperties, forwardRef } from 'react';
import { Skill } from '@/pages/Search/Search';
import { SelectSelected } from '@/types';
import styles from './styles/Inputs.module.css';

type Props = {
  label?: string;
  selected: SelectSelected | Skill | string | null;
  setSelected: (arg: string) => void;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  display?: boolean;
  options?: { value: string; label: string }[];
  specStyle?: CSSProperties;
};

const Select = forwardRef((props: Props, ref) => {
  const { specStyle, setSelected, options, label, required, display, selected, ...rest } = props;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelected(value);
  };

  return (
    <div ref={ref as any} {...rest}>
      <label 
        className={styles.select_container}
        style={display !== undefined && !display ? { display: 'none' } : {}}
      >
        <span className={styles.select_label}>{label}</span>
        <span style={required ? { color: '#E65443' } : { display: 'none' }}>*</span>
        
        <select 
          className={styles.select_input}
          value={selected as string || ''}
          onChange={handleChange}
          style={specStyle}
        >
          <option value="">Выберите из списка</option>
          {options?.map((o) => (
            <option 
              className={styles.select_option}
              label={o.label}
              value={o.value}
              key={o.value}
            >
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
});

export default Select;
