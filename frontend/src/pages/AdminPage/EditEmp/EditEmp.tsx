import { ProfileInfo } from '@/types';
import styles from './EditEmp.module.css';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Select } from '@/components';
import { Skill } from '@/pages/Search/Search';
import { Checkbox } from '@/components';
import { Option } from '@/components/Select/Select';
import { SuccessPage, ErrorPage, LoadingPage } from '@/components';
import { getEmpInfo } from '@/utils';
import { useAppSelector } from '@/hooks';
import { fetchSpecialties, postEmpNewSpecialty } from '@/requests';

type Props = {
  setStep: (arg: number) => void;
};

const EditEmp = (props: Props) => {
  const { section, block, action, empId } = useParams();
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [page, setPage] = useState('loading');
  const [specialtiesData, setSpecialtiesData] = useState<Option[]>([]);
  const [selectedSpec, setSelectedSpec] = useState<Skill>({ state: 1, value: '', data: [0, 100], op: '' });
  const [selectedDate, setSelectedDate] = useState('');
  const [isDisabled, setIsDisabled] = useState(false);
  const [isConcurrent, setIsConcurrent] = useState(false);
  const { token } = useAppSelector((state) => state.government);
  const navigate = useNavigate();
  const location = useLocation();

  const getSpecialties = async () => {
    if (!token) return;
    setPage('default');

    const specialties = await fetchSpecialties(token);
    const formattedSpecialties = specialties.data.map((el: any) => {
      return {
        skill_id: el.specialty_id,
        value: el.specialty_id,
        label: el.title.RU || el.title.EN || el.title.ru || el.title.en
      };
    });
    setSpecialtiesData(formattedSpecialties);
  };

  useEffect(() => {
    if (!empId) {
      navigate(`/w/search/${section}/${block}/${action}/`);
      return;
    }
    getEmpInfo(empId, setEmpInfo);
    getSpecialties();
  }, []);

  const handleSendInfo = async () => {
    if (!token) return;
    if (!selectedSpec.value || !selectedDate || !empId || !empInfo) return;
    const data = {
      profile_id: empId,
      specialty_id: selectedSpec.value,
      start_date: selectedDate,
      concurrent: isConcurrent
      // organization_id: empInfo.organization_id
    };
    const result = await postEmpNewSpecialty(data, token);
    if (result.status === 200) setPage('success');
    else setPage('error');
  };

  useEffect(() => {
    if (!selectedSpec.value || !selectedDate) setIsDisabled(true);
    else setIsDisabled(false);
  }, [selectedSpec, selectedDate]);

  useEffect(() => {
    if (page === 'default' || page === 'loading') props.setStep(2);
    else {
      setSelectedSpec({ state: 1, value: '', data: [0, 100], op: '' });
      setSelectedDate('');
      props.setStep(3);
    }
  }, [page]);

  return (
    <>
      {page === 'default' && empInfo ? (
        <main className={styles.main}>
          <p className={styles.text}>Сотрудник</p>
          <EmpCard empInfo={empInfo} />
          <div className={styles.inputs_container}>
            <div className={styles.select_container}>
              <p className={styles.text}>
                Новая должность <span className={styles.red}>*</span>
              </p>
              {/* @ts-ignore */}
              <Select selected={selectedSpec} setSelected={setSelectedSpec} options={specialtiesData} />
            </div>
            <div className={styles.date_container}>
              <p className={styles.text}>
                Дата вступления в должность <span className={styles.red}>*</span>
              </p>
              <input type="date" className={styles.input_date} onChange={(e) => setSelectedDate(e.target.value)} />
            </div>
          </div>
          <Checkbox label="Совмещение должностей (профессий)" value={'isConcurrent'} isChecked={setIsConcurrent} />
          <div className={styles.btns_container}>
            <button className={styles.back_btn} onClick={() => navigate(location?.state?.prevUrl ? location?.state?.prevUrl : `/w/search/employee/${empId}`)}>
              Назад
            </button>
            <button className={styles.save_btn} disabled={isDisabled} onClick={handleSendInfo}>
              Сохранить
            </button>
          </div>
        </main>
      ) : page === 'loading' ? (
        <LoadingPage />
      ) : page === 'success' ? (
        <SuccessPage />
      ) : page === 'error' ? (
        <ErrorPage setPage={setPage} />
      ) : (
        <LoadingPage />
      )}
    </>
  );
};

export default EditEmp;
