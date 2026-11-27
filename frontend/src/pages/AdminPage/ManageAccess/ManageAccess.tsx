/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  fetchOrgsByUserId,
  fetchOrgsByAccountId,
  postOrgsByUserId,
  deleteOrgsByUserId,
  fetchCorpAccountsById
} from '@/requests';
import { useAppSelector } from '@/hooks';
import { getEmpInfo } from '@/utils';
import { ICorpAccount, ProfileInfo, SelectSelected} from '@/types';
import { AdminBtns, ErrorPage, Select, SuccessPage, LoadingPage } from '@/components';
import { Option } from '@/components/Select/Select';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import OrganizationRow from './OrganizationRow';
import styles from './ManageAccess.module.css';

export type Organization = {
  id: string; title: string;
  accessAllowed: boolean;
  isChanged: boolean
};

type Props = {
  setStep: (arg: number) => void;
};

const headings = ['Организация', 'Доступ'];

const ManageAccess = (props: Props) => {
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [accounts, setAccounts] = useState<Option[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<SelectSelected>(
    accounts.length === 1
      ? { value: accounts[0].value }
      : { value: '' }
  );
  const [page, setPage] = useState<string>('loading');
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const { token } = useAppSelector(state => state.government);
  const { empId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const adminId = localStorage.getItem('userId');

  const getOrgs = async () => {
    if (!empId || !selectedAccount.value || !token) return;
    setPage('loading-small');

    const accountOrgs = await fetchOrgsByAccountId(selectedAccount.value, token);

    const acccountOrgsFormatted = accountOrgs.data.map((el: any) => ({
      id: el.organization_id,
      title: el.additional_info?.title_abbreviation || el.title
    }));

    const userOrgs = await fetchOrgsByUserId(empId, selectedAccount.value, token);

    let userOrgsFormatted: Organization[];

    if (userOrgs === 404) userOrgsFormatted = [];
    else
      userOrgsFormatted = userOrgs.data.map((el: any) => ({
        id: el.organization_id,
        title: el.additional_info?.title_abbreviation || el.title
      }));

    const finalOrgs = acccountOrgsFormatted.map((el: any) => {
      const isAllowed = userOrgsFormatted.find((org) => org.id === el.id);
      return {
        ...el,
        accessAllowed: isAllowed ? true : false,
        isChanged: false
      };
    });
    setOrganizations(finalOrgs);
    setPage('manage-access');
  };

  const handleFetchCorpAccounts = async() => {
    if (!adminId) return;

    try {
      const result: ICorpAccount[] = await fetchCorpAccountsById(adminId);
      const accounts = result.map(item => (
        {
          value: item.account_id,
          label: item.title
        }
      )) 
      setAccounts(accounts);
    } catch (error) {
      console.error("Ошибка запроса корпоративных аккаунтов ", error);
    }
  };

  const handleSendInfo = async () => {
    if (!empId || !token) return;
    if (page === 'default') getOrgs();
    else {
      setPage('loading');
      const changedValues = organizations.filter((el) => el.isChanged);
      const addedOrgs = changedValues.filter((el) => el.accessAllowed).map((el) => el.id);
      const deletedOrgs = changedValues.filter((el) => !el.accessAllowed).map((el) => el.id);
      let addOrgs;
      let deleteOrgs;
      if (addedOrgs.length) {
        addOrgs = await postOrgsByUserId(empId, selectedAccount.value, addedOrgs, token);
      }
      if (deletedOrgs.length) {
        deleteOrgs = await deleteOrgsByUserId(empId, selectedAccount.value, deletedOrgs, token);
      }
      if ((addOrgs && addOrgs.status !== 200) || (deleteOrgs && deleteOrgs.status !== 200)) setPage('error');
      else setPage('success');
    }
  };

  useEffect(() => {
    if (!empId) return;
    getEmpInfo(empId, setEmpInfo);
    handleFetchCorpAccounts();
  }, [empId]);

  useEffect(() => {
    if (!empInfo) return;
    setPage('default');
  }, [empInfo]);

  useEffect(() => {
    if (page !== 'manage-access') return;
    const changedValues = organizations.filter((el) => el.isChanged);
    if (!changedValues.length) setIsDisabled(true);
    else setIsDisabled(false);
  }, [organizations, page]);

  useEffect(() => {
    if (page !== 'default') return;
    if (!selectedAccount.value) setIsDisabled(true);
    else setIsDisabled(false);
  }, [selectedAccount, page]);

  useEffect(() => {
    switch (page) {
      case 'default':
        props.setStep(2);
        break;
      case 'manage-access':
        props.setStep(2);
        break;
      case 'error':
        props.setStep(3);
        break;
      case 'success':
        props.setStep(3);
        break;
      default:
        props.setStep(0);
    }
  }, [page, props]);

  return (
    <>
      {empInfo && empId && page !== 'error' && page !== 'success' && page !== 'loading' ? (
        <main>
          <p>Сотрудник</p>
          <EmpCard empInfo={empInfo} />
          <div className={styles.select_container}>
            <div className={styles.select_label}>
              Корпоративный аккаунт <span className={styles.red}>*</span>
            </div>
            <Select
              options={accounts}
              selected={selectedAccount}
              setSelected={setSelectedAccount}
            />
          </div>
          {page === 'manage-access' && organizations.length ? (
            <div className={styles.access_container}>
              <ul className={styles.headings}>
                {headings.map(el => (
                  <li
                    key={el}
                    className={styles.access_heading}
                  >
                    {el}
                  </li>
                ))}
              </ul>
              <ul className={styles.organizations}>
                {organizations.map(el => (
                  <OrganizationRow
                    key={el.title}
                    orgs={organizations}
                    org={el}
                    setNewOrgs={setOrganizations}
                  />
                ))}
              </ul>
            </div>
          ) : page === 'loading-small' ? (
            <LoadingPage height="calc(100vh - 380px)" />
          ) : (
            <></>
          )}
          {page !== 'loading-small' ? (
            <AdminBtns
              btnText="Продолжить"
              empId={empId}
              onClick={handleSendInfo}
              btnDisabled={isDisabled}
              backOnClick={() => {
                if (page === 'manage-access') setPage('default');
                else navigate(
                  location?.state?.prevUrl
                    ? location?.state?.prevUrl
                    : `/w/search/employee/${empId}`
                );
              }}
            />
          ) : (
            <></>
          )}
        </main>
      ) : page === 'loading' ? (
        <LoadingPage />
      ) : page === 'error' ? (
        <ErrorPage setPage={setPage} />
      ) : page === 'success' ? (
        <SuccessPage
          btnText="Изменить доступы другому пользователю"
          targetLink="/w/search/user"
        />
      ) : (
        <></>
      )}
    </>
  );
};

export default ManageAccess;
