import { useEffect, useState } from 'react';
import { addCompanyId, setDepartmentId } from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getTeams } from '@/requests';
import { SelectOption } from '@/types';
import Select from '@/components/ElementWidgets/Elements/Inputs/Select';
import styles from './Sections.module.css';

const Org = () => {
  const { organizations } = useAppSelector((s) => s.government);
  const { companyId, departmentId } = useAppSelector((s) => s.templateEdit);
  const [orgs, setOrgs] = useState<SelectOption[]>([]);
  const [chosenOrg, setChosenOrg] = useState<string | null>(companyId || null);
  const [departments, setDepartments] = useState<SelectOption[]>([]);
  const [chosenDep, setChosenDep] = useState<string>('');
  const dispatch = useAppDispatch();

  // загрузка департаментов
  const getDeps = async () => {
    if (!chosenOrg) return;

    try {
      const deps = await getTeams(chosenOrg);
      const formattedDeps = deps.map((el: any) => ({
        label: el.title || '',
        value: el.team_id
      }));

      setDepartments(formattedDeps);
    } catch (error) {
      console.error("Ошибка загрузки подразделений:", error);
    }
  };

  const handleSelectOrg = (value: string) => {
    setChosenOrg(value === '' ? null : value);
  };

  useEffect(() => {
    if (chosenOrg !== companyId) {
      dispatch(addCompanyId({ companyId: chosenOrg }));
    }

    if (chosenOrg) {
      getDeps();
    } else {
      setDepartments([]);
      setChosenDep('');      

      if (departmentId !== '') {
        dispatch(setDepartmentId(''))
      }
    }
  }, [chosenOrg, dispatch, companyId]);

  // форматирование списка организаций
  useEffect(() => {
    if (!organizations?.length) return;

    const formattedOrgs = organizations.map((el) => ({
      label: el.additional_info?.title_abbreviation || el.title,
      value: el.organization_id
    }));

    setOrgs(formattedOrgs);
  }, [organizations]);


  useEffect(() => {
    if (!orgs.length) return;

    if (!companyId || !chosenOrg) {
      setChosenOrg('');
    } else {
      const orgMatch = orgs.find((el) => el.value === companyId);
      if (orgMatch) {
        setChosenOrg(orgMatch.value);
      } else {
        setChosenOrg('');
      }
    }
  }, [orgs, companyId]);


  useEffect(() => {
    if (chosenDep !== departmentId) {
      dispatch(setDepartmentId(chosenDep));
    }
  }, [chosenDep, dispatch, departmentId]);


  useEffect(() => {
    if (!departments.length) return;

    if (!departmentId) {
      setChosenDep('');
    } else {
      const depMatch = departments.find((el) => el.value === departmentId);
      
      if (depMatch) {
        setChosenDep(depMatch.value);
      } else {
        setChosenDep('');
      }
    }
  }, [departments, departmentId]);


  useEffect(() => {
    if (companyId !== chosenOrg) setChosenOrg(companyId || null);
  }, [companyId, chosenOrg]);


  useEffect(() => {
    if (departmentId !== chosenDep) setChosenDep(departmentId || '');
  }, [departmentId, chosenDep]);

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>Выбор организации, для которой создаете опрос</h2>
      <p className={styles.description}>
        Вы можете запустить опрос на все организации вашего аккаунта – такая функция выбрана по умолчанию. Если нужно запустить опрос только в одной организации, выберите ее в списке и нажмите «Далее»
      </p>
      <Select
        label="Организация"
        options={orgs}
        selected={chosenOrg}
        setSelected={handleSelectOrg}
        specStyle={departments.length ? { marginBottom: '32px' } : {}}
      />
      {departments.length ? (
        <Select
          label="Подразделение"
          options={departments}
          selected={chosenDep}
          setSelected={setChosenDep}
        />
      ) : (
        <></>
      )}
    </div>
  );
};

export default Org;
