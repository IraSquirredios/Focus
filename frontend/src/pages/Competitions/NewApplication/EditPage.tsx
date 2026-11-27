import { useEffect, useState } from 'react';
import cn from 'classnames';
import { useAppSelector } from '@/hooks';
import { EditPageInfo, ICompetition } from '@/types';
import { editingConfig } from './EditingConfig';
import { errorSectionMap } from './ErrorSectionMap';
import LoadingPage from '@/components/ResultPages/LoadingPage';
import EditHeader from './EditHeader';
import EditSideBar from './EditSideBar';
import styles from './styles/Editting.module.css';

type Props = {
  mode: string;
  competition?: ICompetition;
};

const EditPage = ({ mode, competition }: Props) => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [pageInfo, setPageInfo] = useState<EditPageInfo>();
  const [editPage, setEditPage] = useState<string>(editingConfig[0].section);
  const [error, setError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasChanged, setHasChanged] = useState<boolean>(false);

  const callComponent = () => {
    if (!pageInfo) return;

    const props = {
      error: error,
      setError: setError,
      hasChanged: hasChanged,
      setHasChanged: setHasChanged,
      competition: competition,
      mode: mode
    };

    return pageInfo.info.page({ ...props });
  };

  useEffect(() => {
    const currentInfo = editingConfig.find((conf) => conf.section === editPage);

    if (!currentInfo) return;

    setPageInfo(currentInfo);
  }, [editPage]);

  /** ищем вкладку, в которой обраружена ошибка */
  const handleValidationError = (errors: Record<string, string>) => {
    const errorSection = errorSectionMap.sections.find((section) =>
      Object.keys(errors).some((field) => section.fields.includes(field))
    );

    if (!errorSection) return;

    setEditPage(errorSection.section);
  };

  return (
    pageInfo && (
      <div className={styles.container}>
        <EditHeader
          mode={mode}
          competition={competition}
          sideSmall={isMenuSmall}
          save={mode === 'create' ? 'Создать заявку' : 'Сохранить изменения'}
          nextLink={pageInfo.info.nextLink}
          setPage={setEditPage}
          error={error}
          loading={loading}
          setLoading={setLoading}
          onValidationError={handleValidationError}
        />
        {loading ? (
          <LoadingPage />
        ) : (
          <>
            <EditSideBar
              mainSideSmall={isMenuSmall}
              page={editPage}
              setPage={setEditPage}
              error={error}
              setError={setError}
            />
            <main className={!isMenuSmall ? cn(styles.main, styles.main_small) : `${styles.main}`}>
              <form
                action=""
                onChange={() => setHasChanged(true)}
                onSubmit={(e) => e.preventDefault()}
              >
                {callComponent()}
              </form>
              <div className={styles.btn_container}>
                <button
                  disabled={!pageInfo.info.prevLink}
                  className={styles.header_btnNext}
                  onClick={() => {
                    setEditPage(pageInfo.info.prevLink);
                  }}
                >
                  Назад
                </button>
                <button
                  disabled={!pageInfo.info.nextLink}
                  className={styles.header_btnNext}
                  onClick={() => {
                    if (!error) setEditPage(pageInfo.info.nextLink);
                  }}
                >
                  Далeе
                </button>
              </div>
            </main>
          </>
        )}
      </div>
    )
  );
};

export default EditPage;
