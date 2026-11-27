import { useEffect, useState } from 'react';
import { MultiSelect } from 'primereact/multiselect';
// import styles from './Multiselect2.module.css';
import './Multiselect2.css';
import { numberPlural } from '@/utils';

type Option = { name: string; id: string };

type Props = {
  options: Option[];
  setSelected: (arg: Option[]) => void;
  label: string;
  placeholder: string;
  selectAllLabel: string;
  selectedItemsLabel: string[];
  emptyMessage: string;
};
const MultiSelect2 = (props: Props) => {
  const [selectAll, setSelectAll] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Option[]>([]);

  useEffect(() => {
    props.setSelected(selectedItems);
  }, [selectedItems]);

  const getSelectedItemsLabel = () => {
    const labels = props.selectedItemsLabel;
    const word = numberPlural(selectedItems.length, labels[0], labels[1], labels[2]);
    return `Выбрано ${selectedItems.length} ${word}`;
  };

  // const onSelectAll = () => {
  //   console.log('[e[e[e');
  // };

  // useEffect(() => {
  //   console.log(selectAll);
  // }, [selectAll]);

  return (
    <div className="multiselect_container">
      <div className="label">{props.label}</div>
      <MultiSelect
        value={selectedItems}
        onChange={(e) => {
          setSelectedItems(e.value);
          setSelectAll(e.value.length === props.options.length);
        }}
        options={props.options}
        optionLabel="name"
        selectAll={selectAll}
        // onSelectAll={onSelectAll}
        onSelectAll={(e) => {
          setSelectedItems(e.checked ? [] : props.options);
          setSelectAll(!selectAll);
        }}
        placeholder={props.placeholder}
        maxSelectedLabels={1}
        selectAllLabel={props.selectAllLabel}
        className="multiselect"
        selectedItemsLabel={getSelectedItemsLabel()}
        // showSelectAll={true}
        emptyMessage={props.emptyMessage}
      />
    </div>
  );
};

export default MultiSelect2;
