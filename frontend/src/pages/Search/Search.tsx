/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronUp, ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import accountModules from '@/config/accountModules';
import { apiService } from '@/services';
import { useAppSelector } from '@/hooks';
import { getDataFromLocalStorage, getFullname } from '@/utils';
import { Sidebar, CompareBtn, SearchComp, SearchPopup } from '@/components';
import { TypeModule } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import Select from '@/components/Select/Select';
import InputSlider from '@/components/Slider/Slider';
import Checkbox from '@/components/Checkbox/CheckboxNew';
import CopmpareTable from '@/components/CompareTable/CopmpareTable';
import Loader from '@/components/Loader/Loader';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Search.module.css';

const breadcrumbs = [
  <Link to="/" aria-label="Home">
    <GenericHome className="text-moon-24" />
  </Link>,
  <span key="Current" style={{ marginLeft: '8px' }}>
    Поиск по компетенциям
  </span>
];

type SearchParam = { state?: number; value: string; data: string[] | number[]; op: string };
export type Skill = { state: number; value: string; data: number[]; op: string };
export type CheckFilter = { state?: number; value: string; data: string[]; op: string };

const skills = [
  {
    value: '15cc83fe-0da5-4daa-b28b-67f84c5a4f10',
    label: 'Компетентность'
  },
  {
    value: 'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
    label: 'Нацеленность на результат'
  },
  {
    value: '6603685d-8ab7-449e-a2c1-6381cf061968',
    label: 'Социальная ответственность'
  },
  {
    value: '1a57e0b5-406a-4d95-8198-1bd663c084e2',
    label: 'Стратегическое мышление'
  },
  {
    value: '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
    label: 'Коммуникация и влияние'
  },
  {
    value: '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
    label: 'Работа в команде'
  },
  {
    value: 'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
    label: 'Внедрение изменений'
  },
  {
    value: '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
    label: 'Руководящие навыки'
  },
  {
    value: 'b316afd3-d467-4b68-9017-506ab5cadc1a',
    label: 'Вдохновляющее лидерство'
  }
];

const elements = ['Компетенция 1', 'Компетенция 2', 'Компетенция 3', 'Компетенция 4'];

const checkboxFilters = [
  {
    value: '12858222-5167-42a7-8110-8ab440d0bbb0',
    title: 'Уровень выгорания',
    options: ['Низкий', 'Средний', 'Высокий']
  },
  {
    value: 'decd8404-1d2e-4a7e-9b06-5e730ea3589d',
    title: 'Роль в команде',
    options: ['Аналитик', 'Генератор идей', 'Душа команды', 'Завершитель', 'Искатель ресурсов', 'Исполнитель', 'Координатор', 'Мотиватор']
  },
  {
    value: '614e00cf-0706-421d-85bd-c1e13111ff8b',
    title: 'Формат мышления',
    options: [
      'Амбициозный',
      'Интеллектуальный',
      'Интуитивный',
      'Исследовательский',
      'Коммуникабельный',
      'Организаторский',
      'Практический',
      'Презентационный',
      'Профессиональный',
      'Рациональный',
      'Творческий',
      'Эмпатичный',
      'Эффективный'
    ]
  }
];

const Search = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const govStructure = useAppSelector((state) => state.government.structure);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchParam[]>([]);
  const [urlParams, setUrlParams] = useState<string[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [resultsCount, setResultsCount] = useState(0);
  const [nextResult, setNextResult] = useState('');
  const [selectedSkill1, setSelectedSkill1] = useState<Skill>({ state: 1, value: '', data: [0, 100], op: 'interval' });
  const [selectedSkill2, setSelectedSkill2] = useState<Skill>({ state: 2, value: '', data: [0, 100], op: 'interval' });
  const [selectedSkill3, setSelectedSkill3] = useState<Skill>({ state: 3, value: '', data: [0, 100], op: 'interval' });
  const [selectedSkill4, setSelectedSkill4] = useState<Skill>({ state: 4, value: '', data: [0, 100], op: 'interval' });
  const [burnoutLevel, setBurnoutLevel] = useState<CheckFilter>({
    value: checkboxFilters[0].value,
    data: [],
    op: 'list'
  });
  const [teamRole, setTeamRole] = useState<CheckFilter>({
    value: checkboxFilters[1].value,
    data: [],
    op: 'list'
  });
  const [thinkingFormat, setThinkingFormat] = useState<CheckFilter>({
    value: checkboxFilters[2].value,
    data: [],
    op: 'list'
  });
  const [formSmall, setFormSmall] = useState(false);
  const [searchResult, setSearchResult] = useState<any[]>();
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.search.is_blocked;

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, [govStructure]);

  useEffect(() => {
    searchResult ? setFormSmall(true) : {};
  }, [searchResult]);

  const onSearchParamsChange = (skill: Skill | CheckFilter) => {
    if (!skill.data.length) {
      const newParams = searchParams.filter((el) => el.value !== skill.value);
      setSearchParams(newParams);
      return;
    }
    if (skill.state) {
      const alreadySelectedState = searchParams.findIndex((el) => el.state === skill.state);
      if (alreadySelectedState > -1) {
        const newArray = [...searchParams];
        newArray[alreadySelectedState] = skill;
        setSearchParams(newArray);
      } else setSearchParams([...searchParams, skill]);
    } else {
      const alreadySelectedId = searchParams.findIndex((el) => el.value === skill.value);
      if (alreadySelectedId > -1) {
        if (skill.data.length === 0) {
          const newArray = searchParams.splice(alreadySelectedId, 1);
          setSearchParams(newArray);
        } else {
          const newArray = [...searchParams];
          newArray[alreadySelectedId].data = skill.data;
          setSearchParams(newArray);
        }
      } else {
        setSearchParams([...searchParams, skill]);
      }
    }
  };

  useEffect(() => {
    if (!selectedSkill1.value) return;
    onSearchParamsChange(selectedSkill1);
  }, [selectedSkill1]);

  useEffect(() => {
    if (!selectedSkill2.value) return;
    onSearchParamsChange(selectedSkill2);
  }, [selectedSkill2]);

  useEffect(() => {
    if (!selectedSkill3.value) return;
    onSearchParamsChange(selectedSkill3);
  }, [selectedSkill3]);

  useEffect(() => {
    if (!selectedSkill4.value) return;
    onSearchParamsChange(selectedSkill4);
  }, [selectedSkill4]);

  useEffect(() => {
    onSearchParamsChange(burnoutLevel);
  }, [burnoutLevel]);

  useEffect(() => {
    onSearchParamsChange(teamRole);
  }, [teamRole]);

  useEffect(() => {
    onSearchParamsChange(thinkingFormat);
  }, [thinkingFormat]);

  const setDisabled = (selected: Skill) => {
    if (!selected.value) return true;
    else false;
  };

  const sendSearch = async (params: any, next: boolean) => {
    try {
      const { data }: any = await apiService.request({
        name: 'getSearchByParams',
        pathParams: {
          url: next ? nextResult : undefined
        },
        payload: params
      });
      return data ? data : {};
    } catch {
      setLoading(false);
      console.log('sendSearch error');
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    const params = {
      skill_search_param: searchParams.map((el) => {
        return {
          skill_id: el.value,
          data: el.data,
          op: el.op
        };
      })
    };
    const result: any = await sendSearch(params, false);

    if (result) {
      const emps = result?.results?.map((item: any) => {
        return {
          person: {
            name: getFullname(item.profile_data?.first_name, item.profile_data?.last_name, item.profile_data?.middle_name) || 'Имени нет',
            photo_small: '',
            profile_id: item.evaluated_id,
            organization: item.organization_data ? item.organization_data[0].title : ''
          },
          organization_id: item.organization_data ? item.organization_data[0].organization_id : '',
          birth_date: item.profile_data?.birth_date || '',
          first_name: item.profile_data?.first_name,
          last_name: item.profile_data?.last_name,
          middle_name: item.profile_data?.middle_name,
          photo_small: item.profile_data?.photo_small || '',
          photo_main: item.profile_data?.photo_main || '',
          link_weight: item.link_weight || 0,
          profile_code: item.profile_data?.profile_code,
          profile_id: item.evaluated_id,
          profile_id_link: item.evaluated_id,
          profile_type: item.profile_data?.profile_type,
          sex: item.profile_data?.sex,
          jobTitle: item.specialty_data?.length ? item.specialty_data[0].title : '',
          category: item.profile_data?.project_info?.category,
          data: item.skills.map((skill: any) => {
            return {
              title: skill.title,
              value: skill.assessment.organization.value,
              id: skill.skill_id
            };
          })
        };
      });
      setLoading(false);
      setSearchResult(emps);
      setResultsCount(result.count);
      setNextResult(result.next);
    }
  };

  const onLoadMore = async () => {
    setLoading(true);
    const params = {
      skill_search_param: searchParams.map((el) => {
        return {
          skill_id: el.value,
          data: el.data,
          op: el.op
        };
      })
    };
    const result: any = await sendSearch(params, true);

    if (result) {
      const emps = result?.results?.map((item: any) => {
        return {
          person: {
            name: getFullname(item.profile_data?.first_name, item.profile_data?.last_name, item.profile_data?.middle_name) || 'Имени нет',
            photo_small: '',
            profile_id: item.evaluated_id,
            organization: item.organization_data ? item.organization_data[0].title : ''
            // (Array.isArray(item.organization_data)) ? item.organization_data[0].title : ''
          },
          organization_id: item.organization_data ? item.organization_data[0].organization_id : '',
          birth_date: item.profile_data?.birth_date || '',
          first_name: item.profile_data?.first_name,
          last_name: item.profile_data?.last_name,
          middle_name: item.profile_data?.middle_name,
          photo_small: item.profile_data?.photo_small || '',
          photo_main: item.profile_data?.photo_main || '',
          link_weight: item.link_weight || 0,
          profile_code: item.profile_data?.profile_code,
          profile_id: item.evaluated_id,
          profile_id_link: item.evaluated_id,
          profile_type: item.profile_data?.profile_type,
          sex: item.profile_data?.sex,
          jobTitle: item.specialty_data?.length ? item.specialty_data[0].title : '',
          category: item.profile_data?.project_info?.category,
          data: item.skills.map((skill: any) => {
            return {
              title: skill.title,
              value: skill.assessment.organization.value,
              id: skill.skill_id
            };
          })
        };
      });
      setLoading(false);
      searchResult ? setSearchResult([...searchResult, ...emps]) : {};
      setResultsCount(result.count);
      setNextResult(result.next);
    }
  };

  const onResetFilters = () => {
    setSearchParams([]);
    setSelectedSkill1({ state: 1, value: '', data: [0, 100], op: 'interval' });
    setSelectedSkill2({ state: 2, value: '', data: [0, 100], op: 'interval' });
    setSelectedSkill3({ state: 3, value: '', data: [0, 100], op: 'interval' });
    setSelectedSkill4({ state: 4, value: '', data: [0, 100], op: 'interval' });
    setBurnoutLevel({
      value: checkboxFilters[0].value,
      data: [],
      op: 'list'
    });
    setTeamRole({
      value: checkboxFilters[1].value,
      data: [],
      op: 'list'
    });
    setThinkingFormat({
      value: checkboxFilters[2].value,
      data: [],
      op: 'list'
    });
  };

  return (
    <section className={styles.container}>
      <Helmet>
        <title>Поиск по компетенциям</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`} style={formSmall && !searchResult ? { height: '100vh' } : {}}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb breadcrumbs={breadcrumbs} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>Поиск по компетенциям</h1>

        <AccessGuard hasAccess={isBlocked}>
          <form action="button" className={formSmall ? `${styles.form} ${styles.form_small}` : `${styles.form}`}>
            <button type="button" className={formSmall ? `${styles.btn_collapse} ${styles.btn_collapse_small}` : `${styles.btn_collapse}`} onClick={() => setFormSmall(!formSmall)}>
              <ControlsChevronUp className="text-moon-24" />
            </button>
            <h2 className={styles.form_heading}>Критерии поиска</h2>
            <h3 className={styles.form_subheading} style={formSmall ? { color: '#FFF' } : {}}>
              Компетенции
            </h3>
            <div className={styles.form_filters}>
              {elements.map((el, index) => {
                return (
                  <div key={index} className={styles.form_filter}>
                    <p className={styles.form_filter_heading}>{el}</p>
                    <Select
                      options={skills.sort((a, b) => a.label.localeCompare(b.label))}
                      selected={index === 0 ? selectedSkill1 : index === 1 ? selectedSkill2 : index === 2 ? selectedSkill3 : selectedSkill4}
                      // @ts-expect-error any
                      setSelected={index === 0 ? setSelectedSkill1 : index === 1 ? setSelectedSkill2 : index === 2 ? setSelectedSkill3 : setSelectedSkill4}
                      index={index}
                    />
                    <InputSlider
                      disabled={index === 0 ? setDisabled(selectedSkill1) : index === 1 ? setDisabled(selectedSkill2) : index === 2 ? setDisabled(selectedSkill3) : setDisabled(selectedSkill4)}
                      heading="Уровень"
                      values={index === 0 ? selectedSkill1 : index === 1 ? selectedSkill2 : index === 2 ? selectedSkill3 : selectedSkill4}
                      setValues={index === 0 ? setSelectedSkill1 : index === 1 ? setSelectedSkill2 : index === 2 ? setSelectedSkill3 : setSelectedSkill4}
                    />
                  </div>
                );
              })}
            </div>
            <div className={styles.divider}></div>
            <div className={styles.form_checkbox_filters}>
              {checkboxFilters.map((el) => (
                <div key={el.value} className={styles.form_checkbox_filter}>
                  <h4 className={styles.form_checkbox_filter_heading}>{el.title}</h4>
                  {el.options.map((option) => (
                    <Checkbox
                      label={option}
                      value={option}
                      marginBottom="12px"
                      checkedValues={el.value === '12858222-5167-42a7-8110-8ab440d0bbb0' ? burnoutLevel : el.value === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d' ? teamRole : thinkingFormat}
                      addCheck={el.value === '12858222-5167-42a7-8110-8ab440d0bbb0' ? setBurnoutLevel : el.value === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d' ? setTeamRole : setThinkingFormat}
                      key={option}
                      isChecked={() => {
                        if (!searchParams.length) return true;
                        else return false;
                      }}
                    />
                  ))}
                </div>
              ))}
              <div className={styles.form_checkbox_filter}></div>
            </div>
            <div className={styles.divider}></div>
            <div className={styles.form_bottom_container}>
              <button onClick={onResetFilters} disabled={!searchParams.length ? true : false} className={styles.reset_btn}>
                Сбросить фильтры
              </button>
              {loading ? (
                <Loader />
              ) : (
                <button type="button" onClick={onSubmit} disabled={!searchParams.length ? true : false} className={styles.form_btn}>
                  Поиск
                </button>
              )}
            </div>
          </form>
          {!searchResult ? (
            <></>
          ) : !searchResult.length ? (
            <div className={styles.no_results} style={formSmall ? { height: 'calc(100vh - 335px)' } : {}}>
              Мы не нашли ни одного сотрудника, который соответствует заданным критериям. <br />
              Попробуйте изменить критерии поиска и попробовать снова
            </div>
          ) : (
            <CopmpareTable employeesToCompare={searchResult} urlParams={urlParams} setUrlParams={setUrlParams} moreBtn deleteEmp={false} />
          )}
          {resultsCount && searchResult && resultsCount > searchResult?.length ? (
            <button onClick={onLoadMore} className={styles.load_btn}>
              {loading ? <Loader /> : 'Загрузить еще'}
            </button>
          ) : (
            <></>
          )}
        </AccessGuard>
      </main>
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </section>
  );
};

export default Search;
