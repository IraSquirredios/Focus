import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import { useState, useEffect, ReactNode } from 'react';
import { Sidebar, CompareBtn, LoadingPage } from '../../components/index';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import { SearchComp, SearchPopup } from '../../components/index';
import styles from './polls.module.css';
import EditPage from './Editting/EditPage';
import { fetchTemplateById, fetchPollById } from '@/requests';
import { Template, EditPollInfo } from '@/types';
import {
  addCompanyId,
  addUserId,
  addActive,
  addFinalDescription,
  addFinalHeading,
  addPollDescription,
  addPollName,
  addQuestions,
  addTemplateId,
  addThemeColor
  // addAdminHeading,
  // addAdminDescription,
  // addDateStart,
  // addDateEnd,
  // setSegmentation,
  // changeSegmentExperience,
  // changeSegmentTeams
} from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import Preview from './Editting/Preview';
// import Preview from './Editting/Preview';

const Polls = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [templateInfo, setTemplateInfo] = useState<Template>();
  const [pollInfo, setPollInfo] = useState<EditPollInfo>();
  const [breadcrumbs, setBreadcrumbs] = useState<ReactNode[]>([]);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const userId = localStorage.getItem('userId');
  const companyId = localStorage.getItem('companyId');
  const dispatch = useAppDispatch();
  const { mode, id } = useParams();
  const navigate = useNavigate();

  const getTitle = () => {
    switch (mode) {
      case 'edit':
        return 'Режим редактирования опроса';
      case 'create':
        return 'Режим создания опроса';
      case 'preview':
        return templateInfo?.templateName || '';
    }
  };

  const baseBreadcrumbs = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to={`/templates`} style={{ marginRight: '8px', marginLeft: '8px' }}>
      Список шаблонов
    </Link>,
    <Link to={`/poll/preview/${id}`} style={{ marginRight: '8px', marginLeft: '8px' }}>
      {templateInfo?.templateName}
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      {getTitle()}
    </span>
  ];

  const editBreadcrumbs = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to={`/polls/account`} style={{ marginRight: '8px', marginLeft: '8px' }}>
      Все опросы
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      {getTitle()}
    </span>
  ];

  const breadcrumbsPreview = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to={`/templates`} style={{ marginRight: '8px', marginLeft: '8px' }}>
      Список шаблонов
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      {getTitle()}
    </span>
  ];

  useEffect(() => {
    mode === 'preview' ? setBreadcrumbs(breadcrumbsPreview) : mode === 'create' ? setBreadcrumbs(baseBreadcrumbs) : setBreadcrumbs(editBreadcrumbs);
  }, [mode, templateInfo]);

  const getTemplate = async (id: string) => {
    const result = await fetchTemplateById(id);
    if (result) setTemplateInfo(result);
  };

  const getPoll = async (id: string) => {
    const result = await fetchPollById(id);
    if (result) setPollInfo(result);
  };

  useEffect(() => {
    if (userId && companyId) {
      dispatch(addUserId({ userId: userId }));
      dispatch(addCompanyId({ companyId: companyId }));
      dispatch(addActive({ active: true }));
      if (id) {
        if (mode === 'create' || mode === 'preview') {
          localStorage.setItem('templateId', id);
          getTemplate(id);
          dispatch(addTemplateId({ templateId: id }));
        } else getPoll(id);
      } else {
        const templateId = localStorage.getItem('templateId');
        if (templateId) {
          getTemplate(templateId);
          dispatch(addTemplateId({ templateId: templateId }));
        }
      }
    } else navigate('/authorization');
  }, []);

  useEffect(() => {
    if (templateInfo !== undefined) {
      dispatch(addQuestions({ questions: templateInfo.questions }));
      dispatch(addPollName({ pollName: templateInfo.templateName }));
      dispatch(addPollDescription({ pollDescription: templateInfo.templateDescription }));
      dispatch(addFinalHeading({ finalHeading: 'Спасибо за участие в опросе. Нам было важно узнать ваше мнение. Страницу можно закрывать' }));
      dispatch(
        addFinalDescription({
          finalDescription:
            'Вы можете принять участие в других опросах нашей компании. Для этого перейдите на доску “опросы” в таск-трекере и найдите опрос, в котором вы не принимали участие. С заботой о вас, команда HR-специалистов'
        })
      );
      dispatch(addThemeColor({ themeColor: '#7589B1' }));
    }
  }, [templateInfo]);

  return mode ? (
    <div className={styles.container}>
      <Helmet>
        <title>{getTitle()}</title>
      </Helmet>
      <Sidebar />
      {templateInfo || pollInfo ? (
        <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
          <BackToTopBtn />
          <div className={styles.top_container}>
            <Breadcrumb breadcrumbs={breadcrumbs} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
            <div className={styles.top_container_right}>
              <CompareBtn />
              <SearchComp setOpen={setSearchOpen} />
            </div>
          </div>
          <div className={styles.edit_container}>
            {mode === 'preview' ? <Preview /> : templateInfo || pollInfo ? <EditPage mode={mode} templateInfo={templateInfo} pollInfo={pollInfo} /> : <LoadingPage />}
          </div>
          <SearchPopup active={searchOpen} setActive={setSearchOpen} />
        </main>
      ) : (
        <LoadingPage />
      )}
    </div>
  ) : (
    <></>
  );
};

export default Polls;
