import { useAppDispatch, useAppSelector } from '@/hooks';
import { apiService } from '@/services';
import { indicatorsDepartmentsMap, setIndicatorName, setupEmployeesIndicators } from '@/store/slices/department.store';
import { useEffect, useState } from 'react';
import Indicators from '../../components/Indicators/Indicators';
import styles from './Employess.module.css';
import Table from './Table';
import { useNavigate } from 'react-router-dom';
import MenuBtn from '@/components/MenuBtn/MenuBtn';
import { LoadingPage } from '@/components';
import { EmployeeFull } from '@/types';
import { setIndicatorNameTeam, setupMembersIndicators } from '@/store/slices/team.store';

const indicators = [
  {
    name: 'Потенциал',
    value: 'potential',
    description: ''
  },
  {
    name: 'Компетентность, %',
    value: 'threeSixty',
    description:
      'Оценка уровня развития компетенций методом 360 градусов. Позволяет получить объективную картину о сильных и слабых сторонах сотрудника. В качестве оценщиков выступает деловое окружение: руководитель, коллеги, подчиненные и сам оцениваемый.'
  },
  {
    name: 'Тип мышления',
    value: 'typeOfThinking',
    description:
      'Определение способности к обработке и структурированию информации. Особенности формата мышления влияют на скорость обработки информации и принятия решений, масштаб проектов и тип деятельности, в которых сотрудник будет наиболее эффективен'
  },
  {
    name: 'Лидер корпоративной культуры',
    value: 'corpCultureLeader',
    description: ''
  },
  {
    name: 'Роль в команде',
    value: 'teamRole',
    description:
      'Классификация ролей, которые играют участники команды. Для успешного функционирования команды необходимо, чтобы в ней были представлены различные роли, соответствующие специфическим умениям и характеристикам каждого участника'
  },
  {
    name: 'Уровень выгорания',
    value: 'burnoutLevel',
    description:
      'Выраженность и распространенность синдрома выгорания среди сотрудников. Тестирование проводится для определения ресурсности состояния, способности сотрудника проявлять эмпатию, управлять своими эмоциями'
  },
  {
    name: 'Контакты',
    value: 'contacts',
    description: ''
  }
];

type Props = {
  loading: boolean;
  employees: EmployeeFull[];
  page: string;
};

const Employees = (props: Props) => {
  const [fetchedIndicators, setFetchedIndicators] = useState<string[]>([]);
  const [indicator, setIndicator] = useState(indicators[0].value);
  // const [btnPopupActive, setBtnPopupActive] = useState(false);
  // const employees = useAppSelector((state) => state.department.employees);
  const employeeComparison = useAppSelector((state) => state.department.employeesComparison);
  const [employeesToCompare, setEmployeesToCompare] = useState<string[]>([]);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const checkLocalStoarge = () => {
      const empsString = localStorage.getItem('employeesToCompare');
      const employees = empsString?.split(',');
      employees ? setEmployeesToCompare(employees) : {};
    };
    checkLocalStoarge();
    window.addEventListener('storage', checkLocalStoarge);
    return () => {
      window.removeEventListener('storage', checkLocalStoarge);
    };
  }, []);

  const btns = [
    {
      label: 'Сравнить выбранных',
      onClick: () => {
        navigate(`/employees/comparison/${employeeComparison.join(',')}`);
      },
      disabled: employeeComparison.length ? false : true,
      display: true
    },
    {
      label: 'Добавить к сравнению',
      subLabel: ` ${employeesToCompare.length}`,
      onClickArg: (employeeIds: string[]) => {
        if (!localStorage.getItem('employeesToCompare')) {
          if (employeeIds.length) {
            localStorage.setItem('employeesToCompare', employeeIds.join(','));
            window.dispatchEvent(new Event('storage'));
          }
        } else if (employeeIds.length) {
          const addedEmpsString = localStorage.getItem('employeesToCompare');
          const addedEmps = addedEmpsString?.split(',');
          const overlapEmps = addedEmps?.filter((emp) => employeeIds.includes(emp));
          if (!overlapEmps || !overlapEmps.length) {
            const newEmps = addedEmps?.concat(employeeIds);
            newEmps ? localStorage.setItem('employeesToCompare', newEmps?.join(',')) : {};
            window.dispatchEvent(new Event('storage'));
          } else {
            const purifiedNewEmps = employeeIds.filter((el) => !overlapEmps.includes(el));
            const finalEmps = addedEmps?.concat(purifiedNewEmps);
            finalEmps ? localStorage.setItem('employeesToCompare', finalEmps?.join(',')) : {};
            window.dispatchEvent(new Event('storage'));
          }
        }
      },
      disabled: false,
      display: true
    }
    // {
    //   label: 'Выгрузить в PDF',
    //   onClick: () => {},
    //   disabled: true
    // }
  ];

  useEffect(() => {
    const fetchSkills = async () => {
      if (fetchedIndicators.includes(indicator) || !props.employees.length) return;
      try {
        const { data }: any = await apiService.request({
          name: 'getSkills',
          pathParams: {
            evaluatedIdList: props.employees.map((emp) => emp.profile_id),
            skill_id: indicatorsDepartmentsMap[indicator]
          }
        });
        if (props.page === 'organization') {
          dispatch(setIndicatorName(indicator));
          dispatch(setupEmployeesIndicators(data.data));
        } else if (props.page === 'team') {
          dispatch(setIndicatorNameTeam(indicator));
          dispatch(setupMembersIndicators(data.data));
        }

        setFetchedIndicators([...fetchedIndicators, indicator]);
      } catch {
        console.log('getSkills error');
      }
    };

    fetchSkills();
  }, [indicator, props.employees.length]);

  return props.loading ? (
    <LoadingPage />
  ) : (
    <div className={styles.container}>
      {props.employees?.length ? (
        <Table page={props.page} employeeList={props.employees} mode={indicator} />
      ) : (
        <div>{props.page === 'team' ? 'В команде пока нет сотрудников' : 'К организации пока не прикреплены сотрудники'}</div>
      )}

      {/* <Indicators indicators={indicators} indicator={indicator} setIndicator={setIndicator} /> */}
      <div className={styles.container_right}>
        {' '}
        <div className={styles.btns}>
          <MenuBtn items={btns} empIds={employeeComparison} />
        </div>
        {/*
          <button className={styles.btn_other} onClick={() => setBtnPopupActive(!btnPopupActive)}></button>
          <ul className={styles.btn_popup} style={btnPopupActive ? { display: 'block' } : {}}>
            <li className={styles.btn_popup_option}>
              <Link
                to={`/employeeComparison/${employeeComparison.join(',')}`}
                className={employeeComparison.length !== 0 ? `${styles.btn_popup_option_link}` : `${styles.btn_popup_option_link} ${styles.disabled}`}
              >
                Сравнить сотрудников
              </Link>
            </li>
          </ul>
         */}
        <Indicators indicators={indicators} indicator={indicator} setIndicator={setIndicator} marginTop="16px" width="280px" />
      </div>
    </div>
  );
};

export default Employees;
