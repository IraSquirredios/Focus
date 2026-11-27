import { useAppDispatch, useAppSelector } from '@/hooks';
import { setFilters, setFilterDeputies } from '@/store/slices/government.store';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import styles from './Filters.module.css';
import { useParams } from 'react-router-dom';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';
import Multiselect from '../Multiselect/Multiselect';
import Checkbox from '../Checkbox/CheckboxNew';

interface Props {
  selectOptions: any[];
  selectOptions2?: any[];
  onChange: (arg1: any[], arg2?: any[]) => void;
  heading?: string;
  title?: string;
  btnReset?: boolean;
  btnMulti?: boolean;
  btnMain?: boolean;
  marginTop?: string;
  width?: string;
  title2?: string;
  btnLoading?: boolean;
  checkBox?: boolean;
  setBlocks?: (arg: boolean) => void;
  blocks?: boolean;
  noTags?: boolean;
  maxSelect?: number;
}

const Filters = forwardRef((props: Props, ref) => {
  const [selected1, setSelected1] = useState<{ value: string; label: string; labelShort?: string }[]>([]);
  const [selected2, setSelected2] = useState<{ value: string; label: string; labelShort?: string; orgs: string[] }[]>([]);
  const dispatch = useAppDispatch();
  const { filterIds, filterIds2, filterType, filterType2 } = useParams();
  const { filters, filterDeputies } = useAppSelector((state) => state.government);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [descOpen, setDescOpen] = useState(false);

  useEffect(() => {
    const block = window.location.pathname.split('/').includes('block');
    props.setBlocks ? props.setBlocks(block) : {};
    if (
      (filterType === 'o' && !props.selectOptions.length) ||
      (filterType2 === 'o' && !props.selectOptions.length) ||
      (filterType === 'p' && !props.selectOptions2?.length) ||
      (filterType2 === 'p' && !props.selectOptions2?.length)
    )
      return;
    let orgUrlIds: string[] = [];
    let depOrgsFull: any[] = [];
    if (filterType === 'o' || filterType2 === 'o') {
      let urlIds;
      if (filterType === 'o') urlIds = filterIds?.split(',');
      if (filterType2 === 'o') urlIds = filterIds2?.split(',');
      const urlParams = urlIds?.map((el) => {
        return props.selectOptions.find((item) => item.value === el);
      });
      orgUrlIds = urlIds ? urlIds : [];
      // dispatch(setIsInBlocks(block));
      dispatch(setFilters(urlIds ? urlIds : []));
      setSelected1(urlParams ? urlParams : []);
    }
    if (filterType === 'p' || filterType2 === 'p') {
      let depIds;
      if (filterType === 'p') depIds = filterIds?.split(',');
      if (filterType2 === 'p') depIds = filterIds2?.split(',');
      const depOrgs = depIds?.map((el) => {
        const found = props.selectOptions2?.find((item) => item.value === el);
        return found;
      });
      depOrgsFull = depOrgs ? depOrgs : [];
      // dispatch(setIsInBlocks(block));
      dispatch(setFilterDeputies(depIds ? depIds : []));

      setSelected2(depOrgs ? depOrgs : []);
    }
    if (depOrgsFull.length || orgUrlIds.length) props.onChange(orgUrlIds, depOrgsFull);
  }, [props.selectOptions, props.selectOptions2]);

  const handleClickOutside = () => setDescOpen(false);

  const refClick = useOutsideClick(handleClickOutside);

  // useImperativeHandle(ref, () => ({ reset }));

  useImperativeHandle(ref, () => {
    if (!filterIds) {
      return {
        reset
      };
    }
  });

  function submit() {
    if (props.maxSelect) {
      const selected = selected1.slice(0, props.maxSelect);
      props.onChange(selected);
      setSelected1([]);
      return;
    }
    props.onChange(
      selected1.map((el) => el.value),
      selected2
    );
    dispatch(setFilters(selected1.map((el) => el.value)));
    dispatch(setFilterDeputies(selected2.map((el) => el.value)));
  }

  function reset() {
    setSelected1([]);
    setSelected2([]);
    props.setBlocks ? props.setBlocks(false) : {};
    dispatch(setFilters([]));
    dispatch(setFilterDeputies([]));
    props.onChange([], []);
  }

  const removeOption = (item: string | string[], selectedOption: number) => {
    if (selectedOption === 1) {
      const newSelected = selected1.filter((el) => el.value !== item);
      setSelected1(newSelected);
    } else {
      const newSelected = selected2.filter((el) => el.value !== item);
      setSelected2(newSelected);
    }
  };

  useEffect(() => {
    if (!selected1.length && !selected2.length) {
      setBtnDisabled(true);
      return;
    }
    const selectedIds = selected1.map((el) => el.value);
    const filteredIds = [...filters];
    const selectedDeputies = selected2.map((el) => el.value);
    const filteredDeputies = [...filterDeputies];
    if (filteredDeputies.length || filteredIds.length) {
      if (selectedIds.sort().join(',') === filteredIds.sort().join(',') && selectedDeputies.sort().join(',') === filteredDeputies.sort().join(',')) setBtnDisabled(true);
      else setBtnDisabled(false);
    } else setBtnDisabled(false);
  }, [selected1, selected2]);

  useEffect(() => {
    setBtnDisabled(false);
  }, [props.blocks]);

  return (
    <div className={styles.filters_wrapper} style={{ marginTop: props.marginTop, width: props.width }}>
      <h4 style={!props.heading ? { display: 'none' } : {}}>{props.heading}</h4>
      {props.title2 ? (
        <div className={styles.filter_container}>
          <div className={styles.filter_items_wrapper}>
            <div className={styles.filter_item}>
              {/* @ts-ignore */}
              <div className={styles.filter_select_container}>
                {props.selectOptions2?.length ? (
                  <Multiselect options={props.selectOptions2} label={props.title2} placeholder="Выбрать..." selected={selected2} setSelected={setSelected2} submit={submit} btn={props.btnMulti} />
                ) : (
                  <></>
                )}
              </div>
            </div>
          </div>
          <div className={styles.filter_tags}>
            {selected2 ? (
              selected2.map((el) => {
                return (
                  <div className={styles.filter_tag} key={typeof el.value === 'string' ? el.value : el.value[0]}>
                    <span>{el.labelShort}</span>
                    <button className={styles.filter_tag_btn} onClick={() => removeOption(el.value, 2)}></button>
                  </div>
                );
              })
            ) : (
              <></>
            )}
          </div>
        </div>
      ) : (
        <></>
      )}
      {props.checkBox ? (
        <div className={styles.checkBox_container}>
          <Checkbox label="Объединить в блоки" value="" marginBottom="24px" isChecked={props.setBlocks} checked={props.blocks} />
          {/* @ts-ignore */}
          <button className={styles.help_btn} onClick={() => setDescOpen(!descOpen)} ref={refClick}></button>
          <div className={styles.indicator_description} style={descOpen ? {} : { display: 'none' }}>
            Объединение в блоки позволяет увидеть средние значения параметров организаций, сгруппированных по заместителям губернатора, которые их курируют.
          </div>
        </div>
      ) : (
        <></>
      )}
      <div className={styles.filter_container}>
        <div className={styles.filter_items_wrapper}>
          <div className={styles.filter_item}>
            {/* @ts-ignore */}
            <div className={styles.filter_select_container}>
              {props.selectOptions.length ? (
                <Multiselect options={props.selectOptions} label={props.title} placeholder="Выбрать..." selected={selected1} setSelected={setSelected1} submit={submit} btn={props.btnMulti} />
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
        {!props.noTags && (
          <div className={styles.filter_tags}>
            {selected1 ? (
              selected1.map((el) => {
                return (
                  <div className={styles.filter_tag} key={typeof el.value === 'string' ? el.value : el.value[0]}>
                    <span>{el.labelShort}</span>
                    <button className={styles.filter_tag_btn} onClick={() => removeOption(el.value, 1)}></button>
                  </div>
                );
              })
            ) : (
              <></>
            )}
          </div>
        )}
      </div>

      {/* <div className={styles.btns} style={selectOpen && selected.length < 10 ? { position: 'absolute', bottom: '30%' } : {}}> */}
      <div className={styles.btns}>
        {props.btnMain ? (
          <button
            className={styles.submit_btn}
            disabled={btnDisabled}
            onClick={() => {
              // selectOpen && setSelectOpen ? setSelectOpen(false) : {};
              submit();
            }}
          >
            Применить
          </button>
        ) : (
          <></>
        )}
        {props.btnReset ? (
          <p className={styles.reset_btn} onClick={reset}>
            Сбросить фильтры
          </p>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
});

export default Filters;
