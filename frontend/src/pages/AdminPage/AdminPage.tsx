/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { setToken } from '@/store/slices/government.store';
import { requestStorageAccess } from '@/utils';
import { useAppDispatch } from '@/hooks';
import { adminConfig } from './AdminConfig';
import styles from './AdminPage.module.css';

interface IPageInfo {
  action?: string;
  heading: string;
  description?: string;
  btns?: {
    text: string;
    type: string;
    section: string;
    block: string;
    action: string;
  }[],
  stepAmount?: number;
}

type TypeRaw = {
  type?: string;
  section?: string;
  block?: string;
  action?: string;
  empId?: string;
}

const AdminPage = () => {
  const [step, setStep] = useState<number>(1);
  const [title, setTitle] = useState<string>('');
  const [pageInfo, setPageInfo] = useState<IPageInfo>();
  const [searchExtended, setSearchExtended] = useState<boolean>(false);
  const raw = useParams<TypeRaw>();
  const dispatch = useAppDispatch();

  const isUUID = (v?: string) =>
    !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

  const type = raw.type;
  const section = raw.section;
  const block = raw.block;

  const { action } = (() => {
    const a = raw.action;
    const e = raw.empId;
    if (isUUID(a) && !isUUID(e)) {
      return {
        action: e
      }
    }

    return {
      action: a
    };
  })();

  const getToken = async () => {
    const result = await requestStorageAccess();
    if (result) {
      dispatch(setToken(result));
    }
  };

  useEffect(() => {
    getToken();
  }, []);

  useEffect(() => {
    if (!section) return;

    const neededInfo =
      adminConfig.find(t => t.type === type)?.sections.find(s => s.section === section)?.info;

      // console.log(neededInfo); // undefined

    if (!neededInfo) {
      setPageInfo(undefined);
      return;
    }

    if (type === 'search' && searchExtended) {
      // @ts-expect-errors any
      setPageInfo(neededInfo?.defaultExtended);
      return;
    }

    if (block && action) {
      const page =
        neededInfo?.specified?.find((b: any) =>
          b.block === block)?.actions.find((x: any) => x.action === action);
      if (page) {
        setPageInfo(page);
        return;
      }
    }

    if (type === 'search') {
      // @ts-expect-errors any
      setPageInfo(neededInfo?.default);
      return;
    }

    setPageInfo(undefined);
  }, [type, section, block, action, searchExtended]);

  useEffect(() => {
    if (!pageInfo) return;
    setTitle(pageInfo?.heading);
  }, [pageInfo]);

  const callComponent = () => {
    if (!pageInfo) return;
    // @ts-expect-errors any
    return pageInfo.page(pageInfo.btns, setSearchExtended, setStep);
  };

  return (
    <main className={styles.main}>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      {pageInfo ? (
        <>
          <header className={styles.header}>
            <h1 className={styles.heading}>{pageInfo?.heading}</h1>
            {pageInfo.stepAmount ? (
              <span
                className={styles.step_count}
                style={
                  !pageInfo.stepAmount || step === 0
                    ? { display: 'none' }
                    : {}
                }
              >
                {step}/{pageInfo.stepAmount + 2}
              </span>
            ) : (
              <></>
            )}
          </header>
          <p
            className={styles.subheading}
            style={
              (pageInfo.stepAmount === 1 && step === 3)
                || (pageInfo.heading === 'Результаты оценок' && step === 2)
                  ? { display: 'none' }
                  : {}
            }>
            {pageInfo?.description}
          </p>
          {callComponent()}
          {/* <div className={styles.btns_container} style={pageInfo.heading === 'Увольнение сотрудника' ? {} : { display: 'none' }}>
            {pageInfo.btns.map((el) => (
              <button className={styles.btn}>{el.text}</button>
            ))}
          </div> */}
        </>
      ) : (
        <></>
      )}
    </main>
  );
};

export default AdminPage;
